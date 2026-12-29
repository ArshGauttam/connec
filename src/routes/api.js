import crypto from "node:crypto";
import { IS_PROD, WEEKLY_REQUEST_CAP } from "../config.js";
import { normalizeEdge, uid, safeParseSkills, mapUserPublic } from "../db/helpers.js";
import { hashPassword, verifyPassword, hashPhone, createSessionToken } from "../lib/auth.js";
import { sendJson, parseJsonBody } from "../lib/http.js";
import { createDomainHelpers } from "../lib/graph.js";

/**
 * Registers all /api/* HTTP handlers against the active database adapter.
 */
export function createApiHandler(db) {
  const {
    getAuthUser,
    getWeeklyRequestCount,
    addScore,
    addNotification,
    getEdgeMap,
    getEdgeOrigin,
    isIdentityUnlockedFor,
    getBadgesForUser,
    matchesQuery,
    buildMePayload,
  } = createDomainHelpers(db);

  return async function handleApi(req, res, urlObj) {
    const method = req.method;
    const p = urlObj.pathname;

    // ------------------------------------------------------------------
    // Public / Health / Config
    // ------------------------------------------------------------------
    if (method === "GET" && p === "/api/health") {
      return sendJson(res, 200, {
        ok: true,
        mode: IS_PROD ? "production" : "demo",
        db: db.isPg ? "postgres" : "sqlite",
      });
    }

    if (method === "GET" && p === "/api/config") {
      return sendJson(res, 200, { demoMode: !IS_PROD });
    }

    if (method === "GET" && p === "/api/demo-accounts") {
      if (IS_PROD) return sendJson(res, 200, { accounts: [] });
      const rows = await db.all(
        "SELECT id, name, email, batch, role, is_alumni FROM users ORDER BY is_alumni DESC, batch ASC, name ASC"
      );
      return sendJson(res, 200, {
        accounts: rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          batch: r.batch,
          role: r.role,
          isAlumni: Boolean(r.is_alumni),
        })),
      });
    }

    // ------------------------------------------------------------------
    // Auth (Invite-only Signup, Login, Logout)
    // ------------------------------------------------------------------
    if (method === "POST" && p === "/api/auth/signup") {
      const body = await parseJsonBody(req);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const batch = String(body.batch || "Batch '23").trim();
      const school = String(body.school || "DPS Pilot").trim();
      const college = String(body.college || "").trim();
      const collegeBatch = String(body.collegeBatch || "").trim();
      const role = String(body.role || "Alumni Member").trim();
      const organization = String(body.organization || "").trim();
      const shareOrg = db.bool(body.shareOrg);
      const city = String(body.city || "Mumbai").trim();
      const domain = String(body.domain || "Product & Ops").trim();
      const phone = String(body.phone || "").trim();
      const skills = Array.isArray(body.skills)
        ? body.skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
        : String(body.skills || "")
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);

      if (!name || !email || password.length < 6) {
        return sendJson(res, 400, { error: "Name, valid email, and password (6+ chars) are required." });
      }
      if (!school || !batch || !college || !collegeBatch) {
        return sendJson(res, 400, { error: "Both school (with batch) and college (with batch) are required." });
      }
      if (await db.get("SELECT id FROM users WHERE email = ?", email)) {
        return sendJson(res, 409, { error: "An account with this email already exists." });
      }

      const phoneHash = hashPhone(phone);
      if (phoneHash && (await db.get("SELECT id FROM users WHERE phone_hash = ?", phoneHash))) {
        return sendJson(res, 409, { error: "This phone number is already registered." });
      }

      const inviteCode = String(body.inviteCode || "").trim().toUpperCase();
      if (!inviteCode) {
        return sendJson(res, 403, { error: "Connec is invite-only. A valid invite code is required to join." });
      }
      const invite = await db.get("SELECT * FROM invites WHERE UPPER(code) = ?", inviteCode);
      if (!invite) {
        return sendJson(res, 403, { error: "Invalid invite code. Ask an existing alumnus for an invite." });
      }
      if (Number(invite.uses_count) >= Number(invite.max_uses)) {
        return sendJson(res, 403, { error: "This invite code has already been used up." });
      }

      const id = uid("usr");
      await db.run(
        `INSERT INTO users (
          id, name, email, password_hash, phone_hash, school, batch, college, college_batch, role,
          blind_title, organization, share_org, city, domain, is_alumni, skills_json, snoozed, invited_by, invite_quota
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5)`,
        id, name, email, hashPassword(password), phoneHash, school, batch, college || null, collegeBatch || null, role,
        role, organization || null, shareOrg, city, domain, db.bool(true),
        JSON.stringify(skills), db.bool(false), invite.created_by
      );

      await db.run("UPDATE invites SET uses_count = uses_count + 1, used_by = ? WHERE code = ?", id, invite.code);

      const [ea, eb] = normalizeEdge(id, invite.created_by);
      await db.run(
        "INSERT OR IGNORE INTO edges (id, user_a, user_b, origin) VALUES (?, ?, ?, 'direct')",
        uid("edge"), ea, eb
      );

      const inviter = await db.get("SELECT name, batch FROM users WHERE id = ?", invite.created_by);
      await addScore(id, "onboarding_bonus", 10);
      await addScore(invite.created_by, "invite_accepted", 15);
      await addNotification(
        invite.created_by,
        `${name} (${batch}) joined with your invite ${invite.code}! Auto-connected on Layer 1 (+15 pts).`,
        "success"
      );
      await addNotification(
        id,
        `Welcome to connec! You are now directly connected with ${inviter.name} (${inviter.batch}) on Layer 1.`,
        "info"
      );

      const token = createSessionToken();
      await db.run("INSERT INTO sessions (token, user_id) VALUES (?, ?)", token, id);
      const userRow = await db.get("SELECT * FROM users WHERE id = ?", id);
      return sendJson(
        res,
        201,
        { token, user: await buildMePayload(userRow) },
        { "Set-Cookie": `connec_token=${token}; HttpOnly; SameSite=Lax; Path=/` }
      );
    }

    if (method === "POST" && p === "/api/auth/login") {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const userRow = await db.get("SELECT * FROM users WHERE email = ?", email);
      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        return sendJson(res, 401, { error: "Invalid email or password." });
      }
      const token = createSessionToken();
      await db.run("INSERT INTO sessions (token, user_id) VALUES (?, ?)", token, userRow.id);
      return sendJson(
        res,
        200,
        { token, user: await buildMePayload(userRow) },
        { "Set-Cookie": `connec_token=${token}; HttpOnly; SameSite=Lax; Path=/` }
      );
    }

    if (method === "POST" && p === "/api/auth/logout") {
      const auth = await getAuthUser(req);
      if (auth) await db.run("DELETE FROM sessions WHERE token = ?", auth.token);
      return sendJson(
        res,
        200,
        { ok: true },
        { "Set-Cookie": "connec_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" }
      );
    }

    // ------------------------------------------------------------------
    // Passwordless Email OTP Login (Resend API in prod, devOtp locally)
    // ------------------------------------------------------------------
    if (method === "POST" && p === "/api/auth/otp/request") {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      if (!email) return sendJson(res, 400, { error: "Please enter your account email." });

      const userRow = await db.get("SELECT id, name, email FROM users WHERE email = ?", email);
      if (!userRow) {
        // Generic success in prod so emails aren't enumerable
        if (IS_PROD) return sendJson(res, 200, { ok: true, delivery: "email" });
        return sendJson(res, 404, { error: "No account found with that email." });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const codeHash = crypto.createHash("sha256").update(`${email}:${code}`).digest("hex");
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await db.run("UPDATE login_otps SET used = ? WHERE email = ? AND used = ?", db.bool(true), email, db.bool(false));
      await db.run(
        `INSERT INTO login_otps (id, user_id, email, code_hash, expires_at, attempts, used)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        uid("otp"), userRow.id, email, codeHash, expiresAt, db.bool(false)
      );

      const resendKey = process.env.RESEND_API_KEY;
      if (resendKey) {
        const from = process.env.RESEND_FROM || "connec <onboarding@resend.dev>";
        const emailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [email],
            subject: `${code} is your connec sign-in code`,
            text: `Hi ${userRow.name},\n\nYour 6-digit sign-in code for connec is: ${code}\n\nIt expires in 10 minutes. If you didn't request this, you can safely ignore this email.`,
          }),
        });
        if (!emailRes.ok) {
          console.error("Resend OTP error:", emailRes.status, await emailRes.text().catch(() => ""));
          return sendJson(res, 502, { error: "Could not send OTP email right now. Try password login." });
        }
        return sendJson(res, 200, { ok: true, delivery: "email" });
      }

      if (!IS_PROD) {
        return sendJson(res, 200, { ok: true, delivery: "dev", devOtp: code });
      }
      return sendJson(res, 503, { error: "OTP email delivery is not configured yet (set RESEND_API_KEY on Render). Use password sign-in." });
    }

    if (method === "POST" && p === "/api/auth/otp/verify") {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").replace(/\D/g, "").slice(0, 6);
      if (!email || code.length !== 6) {
        return sendJson(res, 400, { error: "Enter your email and the 6-digit code." });
      }

      const otpRow = await db.get(
        `SELECT * FROM login_otps WHERE email = ? AND used = ? ORDER BY datetime(created_at) DESC LIMIT 1`,
        email, db.bool(false)
      );
      if (!otpRow) return sendJson(res, 401, { error: "No active code found. Request a new OTP." });
      if (Number(otpRow.attempts) >= 5) {
        await db.run("UPDATE login_otps SET used = ? WHERE id = ?", db.bool(true), otpRow.id);
        return sendJson(res, 429, { error: "Too many wrong attempts. Request a new OTP." });
      }
      if (new Date(otpRow.expires_at).getTime() < Date.now()) {
        await db.run("UPDATE login_otps SET used = ? WHERE id = ?", db.bool(true), otpRow.id);
        return sendJson(res, 401, { error: "This code expired. Request a new OTP." });
      }

      const expected = Buffer.from(otpRow.code_hash, "hex");
      const actual = Buffer.from(crypto.createHash("sha256").update(`${email}:${code}`).digest("hex"), "hex");
      const match = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
      if (!match) {
        await db.run("UPDATE login_otps SET attempts = attempts + 1 WHERE id = ?", otpRow.id);
        return sendJson(res, 401, { error: "Incorrect code. Please try again." });
      }

      await db.run("UPDATE login_otps SET used = ? WHERE id = ?", db.bool(true), otpRow.id);
      const userRow = await db.get("SELECT * FROM users WHERE id = ?", otpRow.user_id);
      const token = createSessionToken();
      await db.run("INSERT INTO sessions (token, user_id) VALUES (?, ?)", token, userRow.id);
      return sendJson(
        res,
        200,
        { token, user: await buildMePayload(userRow) },
        { "Set-Cookie": `connec_token=${token}; HttpOnly; SameSite=Lax; Path=/` }
      );
    }

    // Reset password using registered email + phone number (works with zero paid email cost)
    if (method === "POST" && p === "/api/auth/reset-password") {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const phone = String(body.phone || "").trim();
      const newPassword = String(body.newPassword || "");

      if (!email || !phone || newPassword.length < 6) {
        return sendJson(res, 400, { error: "Email, registered phone number, and new password (6+ chars) are required." });
      }
      const userRow = await db.get("SELECT id, phone_hash FROM users WHERE email = ?", email);
      const suppliedHash = hashPhone(phone);
      if (!userRow || !userRow.phone_hash || !suppliedHash || userRow.phone_hash !== suppliedHash) {
        return sendJson(res, 403, { error: "Email and phone number did not match our records." });
      }

      await db.run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(newPassword), userRow.id);
      await db.run("DELETE FROM sessions WHERE user_id = ?", userRow.id);
      await addNotification(userRow.id, "Your password was just reset. All previous sessions were signed out.", "info");
      return sendJson(res, 200, { ok: true });
    }

    // ------------------------------------------------------------------
    // Authenticated routes
    // ------------------------------------------------------------------
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { error: "Authentication required." });
    const me = auth.user;

    if (method === "POST" && p === "/api/auth/change-password") {
      const body = await parseJsonBody(req);
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (!currentPassword || newPassword.length < 6) {
        return sendJson(res, 400, { error: "Current password and new password (6+ chars) are required." });
      }
      if (!verifyPassword(currentPassword, me.password_hash)) {
        return sendJson(res, 403, { error: "Current password is incorrect." });
      }
      await db.run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(newPassword), me.id);
      await db.run("DELETE FROM sessions WHERE user_id = ? AND token != ?", me.id, auth.token);
      return sendJson(res, 200, { ok: true });
    }

    // Profile
    if (method === "GET" && p === "/api/me") {
      return sendJson(res, 200, { user: await buildMePayload(me) });
    }

    if (method === "PATCH" && p === "/api/me") {
      const body = await parseJsonBody(req);
      const role = body.role !== undefined ? String(body.role).trim() : me.role;
      const school = body.school !== undefined ? String(body.school).trim() || me.school : me.school;
      const college = body.college !== undefined ? String(body.college).trim() : (me.college || "");
      const collegeBatch = body.collegeBatch !== undefined ? String(body.collegeBatch).trim() : (me.college_batch || "");
      const organization = body.organization !== undefined ? String(body.organization).trim() : (me.organization || "");
      const shareOrg = db.bool(body.shareOrg !== undefined ? body.shareOrg : me.share_org);
      const city = body.city !== undefined ? String(body.city).trim() : me.city;
      const domain = body.domain !== undefined ? String(body.domain).trim() : me.domain;
      const snoozed = db.bool(body.snoozed !== undefined ? body.snoozed : me.snoozed);
      const skills =
        body.skills !== undefined
          ? Array.isArray(body.skills)
            ? body.skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
            : String(body.skills).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
          : safeParseSkills(me.skills_json);

      await db.run(
        `UPDATE users SET role = ?, blind_title = ?, school = ?, college = ?, college_batch = ?, organization = ?, share_org = ?, city = ?, domain = ?, snoozed = ?, skills_json = ?
         WHERE id = ?`,
        role, role, school, college || null, collegeBatch || null, organization || null, shareOrg, city, domain, snoozed, JSON.stringify(skills), me.id
      );

      const updated = await db.get("SELECT * FROM users WHERE id = ?", me.id);
      return sendJson(res, 200, { user: await buildMePayload(updated) });
    }

    // Discover (Layer 1 direct + strictly blind Layer 2)
    if (method === "GET" && p === "/api/discover") {
      const q = (urlObj.searchParams.get("q") || "").trim();
      const externalOnly = urlObj.searchParams.get("external") === "true";
      const allUsers = await db.all("SELECT * FROM users");
      const byId = new Map(allUsers.map((u) => [u.id, u]));
      const { adj, meta } = await getEdgeMap();
      const directSet = adj.get(me.id) || new Set();

      const layer1 = [];
      for (const id of directSet) {
        const u = byId.get(id);
        if (!u || (externalOnly && u.is_alumni)) continue;
        if (!matchesQuery(u, q) && !u.name.toLowerCase().includes(q.toLowerCase())) continue;
        layer1.push({ ...mapUserPublic(u, me.id), origin: getEdgeOrigin(meta, me.id, u.id) });
      }

      const l2Map = new Map();
      for (const cId of directSet) {
        for (const tId of adj.get(cId) || []) {
          if (tId === me.id || directSet.has(tId)) continue;
          if (!l2Map.has(tId)) l2Map.set(tId, []);
          l2Map.get(tId).push(cId);
        }
      }

      const layer2 = [];
      for (const [tId, connectorIds] of l2Map.entries()) {
        const u = byId.get(tId);
        if (!u || (externalOnly && u.is_alumni) || !matchesQuery(u, q)) continue;

        const revealed = await isIdentityUnlockedFor(me.id, tId, meta);
        const existingIntro = await db.get(
          `SELECT id, status, connector_id FROM intro_requests
           WHERE requester_id = ? AND target_id = ? AND status != 'declined'
           ORDER BY created_at DESC LIMIT 1`,
          me.id, tId
        );

        layer2.push({
          targetId: u.id,
          revealed,
          displayName: revealed ? u.name : `Hidden Expert · ${u.blind_title}`,
          organization: revealed && u.share_org ? u.organization || "" : "",
          email: revealed ? u.email : null,
          blindTitle: u.blind_title,
          role: revealed ? u.role : u.blind_title,
          city: u.city,
          domain: u.domain,
          isAlumni: Boolean(u.is_alumni),
          skills: safeParseSkills(u.skills_json),
          connectors: connectorIds.map((cid) => {
            const c = byId.get(cid);
            return { id: c.id, name: c.name, batch: c.batch, snoozed: Boolean(c.snoozed) };
          }),
          existingIntro: existingIntro
            ? { id: existingIntro.id, status: existingIntro.status, connectorId: existingIntro.connector_id }
            : null,
        });
      }

      return sendJson(res, 200, { query: q, layer1, layer2 });
    }

    // Warm Intro Requests
    if (method === "POST" && p === "/api/intros") {
      const body = await parseJsonBody(req);
      const connectorId = String(body.connectorId || "").trim();
      const targetId = String(body.targetId || "").trim();
      const goal = String(body.goal || "").trim();
      const note = String(body.note || "").trim();
      const timeAsk = String(body.timeAsk || "15-min call").trim();

      if (!connectorId || !targetId || !goal || !note) {
        return sendJson(res, 400, { error: "connectorId, targetId, goal, and note are required." });
      }
      if ((await getWeeklyRequestCount(me.id)) >= WEEKLY_REQUEST_CAP) {
        return sendJson(res, 429, { error: `Weekly limit reached (${WEEKLY_REQUEST_CAP}/week) to keep connector trust high.` });
      }

      const { adj } = await getEdgeMap();
      const myL1 = adj.get(me.id) || new Set();
      if (!myL1.has(connectorId)) return sendJson(res, 400, { error: "Connector must be a direct Layer 1 connection." });
      const conL1 = adj.get(connectorId) || new Set();
      if (!conL1.has(targetId) || targetId === me.id) return sendJson(res, 400, { error: "Target must be connected to the chosen connector." });
      if (myL1.has(targetId)) return sendJson(res, 400, { error: "This person is already in your Layer 1 network." });

      const connector = await db.get("SELECT name, snoozed FROM users WHERE id = ?", connectorId);
      if (connector.snoozed) return sendJson(res, 409, { error: `${connector.name} has snoozed incoming intro requests right now.` });

      const existing = await db.get(
        `SELECT id FROM intro_requests
         WHERE requester_id = ? AND target_id = ? AND status NOT IN ('declined', 'graduated')`,
        me.id, targetId
      );
      if (existing) return sendJson(res, 409, { error: "You already have an active intro request for this contact." });

      const id = uid("intro");
      await db.run(
        `INSERT INTO intro_requests (id, requester_id, connector_id, target_id, goal, note, time_ask, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_connector')`,
        id, me.id, connectorId, targetId, goal, note, timeAsk
      );

      const tgt = await db.get("SELECT name FROM users WHERE id = ?", targetId);
      await addNotification(connectorId, `${me.name} (${me.batch}) requested a warm intro to your contact ${tgt.name}.`, "action");
      return sendJson(res, 201, { id, status: "pending_connector" });
    }

    if (method === "GET" && p === "/api/intros") {
      const rows = await db.all(
        `SELECT * FROM intro_requests
         WHERE requester_id = ? OR connector_id = ? OR target_id = ?
         ORDER BY datetime(created_at) DESC`,
        me.id, me.id, me.id
      );

      const allUsers = await db.all("SELECT * FROM users");
      const byId = new Map(allUsers.map((u) => [u.id, u]));
      const { meta } = await getEdgeMap();

      const intros = [];
      for (const r of rows) {
        const reqU = byId.get(r.requester_id);
        const conU = byId.get(r.connector_id);
        const tgtU = byId.get(r.target_id);
        const revealed = me.id !== r.requester_id || (await isIdentityUnlockedFor(me.id, tgtU.id, meta));

        intros.push({
          id: r.id,
          goal: r.goal,
          note: r.note,
          connectorNote: r.connector_note || "",
          timeAsk: r.time_ask,
          status: r.status,
          helpfulRated: Boolean(r.helpful_rated),
          createdAt: r.created_at,
          myRole: me.id === r.connector_id ? "connector" : me.id === r.target_id ? "target" : "requester",
          requester: { id: reqU.id, name: reqU.name, batch: reqU.batch, role: reqU.role },
          connector: { id: conU.id, name: conU.name, batch: conU.batch },
          target: {
            id: tgtU.id,
            revealed,
            displayName: revealed ? tgtU.name : `Hidden Expert · ${tgtU.blind_title}`,
            blindTitle: tgtU.blind_title,
            city: tgtU.city,
            email: revealed ? tgtU.email : null,
            isAlumni: Boolean(tgtU.is_alumni),
          },
        });
      }
      return sendJson(res, 200, { intros });
    }

    const introActionMatch = p.match(/^\/api\/intros\/([^/]+)\/action$/);
    if (method === "POST" && introActionMatch) {
      const introId = introActionMatch[1];
      const body = await parseJsonBody(req);
      const action = String(body.action || "").trim();

      const intro = await db.get("SELECT * FROM intro_requests WHERE id = ?", introId);
      if (!intro) return sendJson(res, 404, { error: "Intro request not found." });

      const reqU = await db.get("SELECT name, batch FROM users WHERE id = ?", intro.requester_id);
      const conU = await db.get("SELECT name FROM users WHERE id = ?", intro.connector_id);
      const tgtU = await db.get("SELECT name FROM users WHERE id = ?", intro.target_id);

      if (action === "approve_connector") {
        if (me.id !== intro.connector_id) return sendJson(res, 403, { error: "Only the mutual connector can approve & forward this intro." });
        if (intro.status !== "pending_connector") return sendJson(res, 409, { error: "Intro is not awaiting connector approval." });
        const connectorNote = String(body.connectorNote || "").trim();
        await db.run(
          "UPDATE intro_requests SET status = 'pending_target', connector_note = ?, updated_at = datetime('now') WHERE id = ?",
          connectorNote || null, introId
        );
        await addScore(intro.connector_id, "connector_approved", 10, introId);
        const vouchSuffix = connectorNote ? ` — Vouch: "${connectorNote}"` : "";
        await addNotification(intro.target_id, `${conU.name} recommends ${reqU.name} (${reqU.batch}) for a warm intro${vouchSuffix}.`, "action");
        await addNotification(intro.requester_id, `${conU.name} approved and forwarded your intro request!`, "info");
        return sendJson(res, 200, { status: "pending_target", pointsAwarded: 10, connectorNote });
      }

      if (action === "decline") {
        const allowed =
          (intro.status === "pending_connector" && me.id === intro.connector_id) ||
          (intro.status === "pending_target" && me.id === intro.target_id);
        if (!allowed) return sendJson(res, 403, { error: "Not authorized to decline at this stage." });
        await db.run("UPDATE intro_requests SET status = 'declined', updated_at = datetime('now') WHERE id = ?", introId);
        await addNotification(intro.requester_id, `Your intro request via ${conU.name} was quietly declined. No points affected.`, "info");
        return sendJson(res, 200, { status: "declined" });
      }

      if (action === "accept_target") {
        if (me.id !== intro.target_id) return sendJson(res, 403, { error: "Only the Layer 2 target can accept this intro." });
        if (intro.status !== "pending_target") return sendJson(res, 409, { error: "Intro is not awaiting target opt-in." });
        await db.run("UPDATE intro_requests SET status = 'accepted', updated_at = datetime('now') WHERE id = ?", introId);
        await addScore(intro.connector_id, "target_accepted", 25, introId);
        await addNotification(intro.requester_id, `${tgtU.name} accepted your intro! Identity & email are now unlocked.`, "success");
        await addNotification(intro.connector_id, `${tgtU.name} accepted the intro you made! +25 Connector pts.`, "success");
        return sendJson(res, 200, { status: "accepted", pointsAwarded: 25 });
      }

      if (action === "rate_helpful") {
        if (me.id !== intro.requester_id) return sendJson(res, 403, { error: "Only the requester can mark this intro helpful." });
        if (intro.status !== "accepted") return sendJson(res, 409, { error: "Intro must be accepted before rating helpful." });
        await db.run(
          "UPDATE intro_requests SET status = 'completed', helpful_rated = ?, updated_at = datetime('now') WHERE id = ?",
          db.bool(true), introId
        );
        await addScore(intro.connector_id, "intro_helpful_connector", 40, introId);
        await addScore(intro.target_id, "intro_helpful_target", 20, introId);
        await addNotification(intro.connector_id, `${reqU.name} marked your intro to ${tgtU.name} Helpful! +40 pts.`, "success");
        await addNotification(intro.target_id, `${reqU.name} marked your chat Helpful! +20 pts.`, "success");
        return sendJson(res, 200, { status: "completed", pointsAwarded: 40 });
      }

      if (action === "graduate") {
        if (me.id !== intro.requester_id && me.id !== intro.target_id) return sendJson(res, 403, { error: "Only the matched pair can graduate to Layer 1." });
        if (intro.status !== "completed") return sendJson(res, 409, { error: "Rate the intro helpful before graduating to Layer 1." });
        const [a, b] = normalizeEdge(intro.requester_id, intro.target_id);
        await db.run("INSERT OR IGNORE INTO edges (id, user_a, user_b, origin) VALUES (?, ?, ?, 'graduated')", uid("edge"), a, b);
        await db.run("UPDATE intro_requests SET status = 'graduated', updated_at = datetime('now') WHERE id = ?", introId);
        await addScore(intro.connector_id, "graduated_connector", 50, introId);
        await addScore(intro.requester_id, "graduated_pair", 15, introId);
        await addScore(intro.target_id, "graduated_pair", 15, introId);
        await addNotification(intro.connector_id, `${reqU.name} & ${tgtU.name} graduated to Layer 1! +50 bonus pts!`, "success");
        return sendJson(res, 200, { status: "graduated", pointsAwarded: 50 });
      }

      return sendJson(res, 400, { error: "Unknown intro action." });
    }

    // Icebreaker Chat
    const introMsgsMatch = p.match(/^\/api\/intros\/([^/]+)\/messages$/);
    if (introMsgsMatch) {
      const introId = introMsgsMatch[1];
      const intro = await db.get("SELECT * FROM intro_requests WHERE id = ?", introId);
      if (!intro) return sendJson(res, 404, { error: "Intro request not found." });
      if (![intro.requester_id, intro.connector_id, intro.target_id].includes(me.id)) {
        return sendJson(res, 403, { error: "Only participants of this intro can access the chat." });
      }
      if (!["accepted", "completed", "graduated"].includes(intro.status)) {
        return sendJson(res, 409, { error: "Icebreaker chat unlocks after double opt-in is complete." });
      }

      if (method === "GET") {
        const rows = await db.all(
          `SELECT m.id, m.sender_id, m.body, m.created_at, u.name, u.batch
           FROM intro_messages m
           JOIN users u ON u.id = m.sender_id
           WHERE m.intro_id = ?
           ORDER BY datetime(m.created_at) ASC, m.rowid ASC`,
          introId
        );
        return sendJson(res, 200, {
          messages: rows.map((r) => ({
            id: r.id,
            senderId: r.sender_id,
            senderName: r.name,
            senderBatch: r.batch,
            body: r.body,
            isMe: r.sender_id === me.id,
            createdAt: r.created_at,
          })),
        });
      }

      if (method === "POST") {
        const body = await parseJsonBody(req);
        const text = String(body.body || "").trim();
        if (!text) return sendJson(res, 400, { error: "Message cannot be empty." });
        const msgId = uid("msg");
        await db.run("INSERT INTO intro_messages (id, intro_id, sender_id, body) VALUES (?, ?, ?, ?)", msgId, introId, me.id, text);
        for (const rId of [intro.requester_id, intro.target_id].filter((id) => id !== me.id)) {
          await addNotification(rId, `${me.name} sent a message in your warm-intro thread: "${text.slice(0, 60)}"`, "info");
        }
        return sendJson(res, 201, { id: msgId, senderId: me.id, senderName: me.name, senderBatch: me.batch, body: text, isMe: true });
      }
    }

    // Network Graph & Power Map
    if (method === "GET" && p === "/api/network") {
      const allUsers = await db.all("SELECT * FROM users");
      const byId = new Map(allUsers.map((u) => [u.id, u]));
      const { edges, adj, meta } = await getEdgeMap();
      const directSet = adj.get(me.id) || new Set();
      const l2Set = new Set();
      for (const cId of directSet) {
        for (const tId of adj.get(cId) || []) {
          if (tId !== me.id && !directSet.has(tId)) l2Set.add(tId);
        }
      }

      const nodes = [];
      const meU = byId.get(me.id);
      nodes.push({
        id: meU.id, label: "You", displayName: meU.name, layer: 0, origin: "self",
        batch: meU.batch, role: meU.role, city: meU.city, domain: meU.domain, isAlumni: Boolean(meU.is_alumni),
      });

      const domainCounts = {};
      for (const id of directSet) {
        const u = byId.get(id);
        if (!u) continue;
        domainCounts[u.domain] = (domainCounts[u.domain] || 0) + 1;
        nodes.push({
          id: u.id, label: u.name.split(" ")[0], displayName: u.name, layer: 1,
          origin: getEdgeOrigin(meta, me.id, u.id), batch: u.batch, role: u.role, city: u.city,
          domain: u.domain, skills: safeParseSkills(u.skills_json).slice(0, 2), isAlumni: Boolean(u.is_alumni),
        });
      }

      for (const id of l2Set) {
        const u = byId.get(id);
        if (!u) continue;
        domainCounts[u.domain] = (domainCounts[u.domain] || 0) + 1;
        const revealed = await isIdentityUnlockedFor(me.id, id, meta);
        nodes.push({
          id: u.id, label: revealed ? u.name.split(" ")[0] : "L2?",
          displayName: revealed ? u.name : `Hidden Expert · ${u.blind_title}`,
          layer: 2, origin: "blind", revealed, batch: u.batch,
          role: revealed ? u.role : u.blind_title, city: u.city,
          domain: u.domain, skills: safeParseSkills(u.skills_json).slice(0, 2), isAlumni: Boolean(u.is_alumni),
        });
      }

      const visibleIds = new Set(nodes.map((n) => n.id));
      return sendJson(res, 200, {
        nodes,
        edges: edges.filter((e) => visibleIds.has(e.user_a) && visibleIds.has(e.user_b)).map((e) => ({ a: e.user_a, b: e.user_b, origin: e.origin })),
        powerMap: Object.entries(domainCounts).map(([domain, count]) => ({ domain, count })).sort((a, b) => b.count - a.count),
      });
    }

    // Contacts Vault & Phone Hashing
    if (method === "POST" && p === "/api/contacts/sync") {
      const body = await parseJsonBody(req);
      const rawItems = Array.isArray(body.contacts)
        ? body.contacts
        : Array.isArray(body.phones)
        ? body.phones.map((ph) => ({ name: "", phone: ph, tags: [] }))
        : [];

      const matched = [];
      const unmatched = [];
      let hashedCount = 0;

      for (const item of rawItems) {
        const phoneDisplay = String(item.phone || "").trim();
        const h = hashPhone(phoneDisplay);
        if (!h) continue;
        hashedCount++;

        const contactName = String(item.name || "").trim() || `Contact (${phoneDisplay.slice(-4)})`;
        const tags = Array.isArray(item.tags)
          ? item.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
          : String(item.tags || "").split(/[,|]+/).map((t) => t.trim().toLowerCase()).filter(Boolean);

        const u = await db.get("SELECT id, name, batch, role FROM users WHERE phone_hash = ? AND id != ?", h, me.id);
        await db.run(
          `INSERT INTO user_contacts (id, owner_id, contact_name, phone_display, phone_hash, tags_json, matched_user_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(owner_id, phone_hash) DO UPDATE SET
             contact_name = CASE WHEN excluded.contact_name != '' THEN excluded.contact_name ELSE user_contacts.contact_name END,
             tags_json = CASE WHEN excluded.tags_json != '[]' THEN excluded.tags_json ELSE user_contacts.tags_json END,
             matched_user_id = COALESCE(excluded.matched_user_id, user_contacts.matched_user_id)`,
          uid("cnt"), me.id, contactName, phoneDisplay, h, JSON.stringify(tags), u ? u.id : null
        );

        if (u) {
          const [a, b] = normalizeEdge(me.id, u.id);
          const info = await db.run(
            "INSERT OR IGNORE INTO edges (id, user_a, user_b, origin) VALUES (?, ?, ?, 'contact_sync')",
            uid("edge"), a, b
          );
          if (info.changes > 0) {
            matched.push({ id: u.id, name: u.name, batch: u.batch, role: u.role, added: true });
            await addNotification(u.id, `${me.name} synced their contacts and connected with you on Layer 1.`, "info");
          } else {
            matched.push({ id: u.id, name: u.name, batch: u.batch, role: u.role, added: false });
          }
        } else {
          unmatched.push({ name: contactName, phone: phoneDisplay, tags });
        }
      }

      return sendJson(res, 200, { scanned: rawItems.length, hashedCount, matched, unmatched });
    }

    if (method === "GET" && p === "/api/contacts") {
      const rows = await db.all(
        `SELECT c.*, u.name AS matched_name, u.batch AS matched_batch, u.role AS matched_role,
                i.uses_count AS invite_uses, i.max_uses AS invite_max
         FROM user_contacts c
         LEFT JOIN users u ON u.id = c.matched_user_id
         LEFT JOIN invites i ON i.code = c.invited_code
         WHERE c.owner_id = ?
         ORDER BY (c.matched_user_id IS NULL) DESC, datetime(c.created_at) DESC`,
        me.id
      );

      return sendJson(res, 200, {
        contacts: rows.map((r) => ({
          id: r.id, name: r.contact_name, phone: r.phone_display, tags: safeParseSkills(r.tags_json),
          matchedUser: r.matched_user_id ? { id: r.matched_user_id, name: r.matched_name, batch: r.matched_batch, role: r.matched_role } : null,
          invitedCode: r.invited_code || null,
          inviteClaimed: r.invite_uses !== null && Number(r.invite_uses) >= Number(r.invite_max || 1),
          createdAt: r.created_at,
        })),
      });
    }

    const contactPatchMatch = p.match(/^\/api\/contacts\/([^/]+)$/);
    if (method === "PATCH" && contactPatchMatch) {
      const contactId = contactPatchMatch[1];
      const row = await db.get("SELECT * FROM user_contacts WHERE id = ? AND owner_id = ?", contactId, me.id);
      if (!row) return sendJson(res, 404, { error: "Contact not found." });
      const body = await parseJsonBody(req);
      const name = body.name !== undefined ? String(body.name).trim() || row.contact_name : row.contact_name;
      const tags = body.tags !== undefined
        ? (Array.isArray(body.tags) ? body.tags : String(body.tags).split(/[,|]+/)).map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : safeParseSkills(row.tags_json);
      await db.run("UPDATE user_contacts SET contact_name = ?, tags_json = ? WHERE id = ?", name, JSON.stringify(tags), contactId);
      return sendJson(res, 200, { id: contactId, name, tags });
    }

    const contactInviteMatch = p.match(/^\/api\/contacts\/([^/]+)\/invite$/);
    if (method === "POST" && contactInviteMatch) {
      const contactId = contactInviteMatch[1];
      const row = await db.get("SELECT * FROM user_contacts WHERE id = ? AND owner_id = ?", contactId, me.id);
      if (!row) return sendJson(res, 404, { error: "Contact not found." });
      if (row.invited_code) return sendJson(res, 200, { code: row.invited_code, contactName: row.contact_name, reused: true });

      const tags = safeParseSkills(row.tags_json);
      const batchHint = [row.contact_name, tags.slice(0, 2).join(", ")].filter(Boolean).join(" · ");
      const prefix = me.name.split(" ")[0].replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 5) || "ALUM";
      const code = `CN-${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      await db.run("INSERT INTO invites (code, created_by, batch_hint, max_uses, uses_count) VALUES (?, ?, ?, 1, 0)", code, me.id, batchHint);
      await db.run("UPDATE user_contacts SET invited_code = ? WHERE id = ?", code, contactId);
      return sendJson(res, 201, { code, contactName: row.contact_name, batchHint, reused: false });
    }

    // Invites
    if (method === "GET" && p === "/api/invites") {
      const rows = await db.all(
        `SELECT i.*, u.name AS used_by_name, u.batch AS used_by_batch
         FROM invites i LEFT JOIN users u ON u.id = i.used_by
         WHERE i.created_by = ? ORDER BY datetime(i.created_at) DESC`,
        me.id
      );
      const quota = Number(me.invite_quota ?? 5);
      return sendJson(res, 200, {
        quota, created: rows.length, left: Math.max(0, quota - rows.length),
        invites: rows.map((r) => ({
          code: r.code, batchHint: r.batch_hint, maxUses: Number(r.max_uses), usesCount: Number(r.uses_count),
          usedByName: r.used_by_name || null, usedByBatch: r.used_by_batch || null, createdAt: r.created_at,
        })),
      });
    }

    if (method === "POST" && p === "/api/invites") {
      const body = await parseJsonBody(req);
      const batchHint = String(body.batchHint || me.batch).trim();
      const quota = Number(me.invite_quota ?? 5);
      const countRow = await db.get("SELECT COUNT(*) AS count FROM invites WHERE created_by = ?", me.id);
      if (Number(countRow?.count || 0) >= quota) {
        return sendJson(res, 403, { error: `Invite limit reached (${quota}/${quota}). Help more alumni to earn more invites.` });
      }
      const prefix = me.name.split(" ")[0].replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 5) || "ALUM";
      const code = `CN-${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      await db.run("INSERT INTO invites (code, created_by, batch_hint, max_uses, uses_count) VALUES (?, ?, ?, 1, 0)", code, me.id, batchHint);
      return sendJson(res, 201, { code, batchHint, maxUses: 1, usesCount: 0 });
    }

    // Open Needs (2-layer circle)
    if (method === "GET" && p === "/api/needs") {
      const { adj, meta } = await getEdgeMap();
      const myL1 = adj.get(me.id) || new Set();
      const l2Connectors = new Map();
      for (const cId of myL1) {
        for (const tId of adj.get(cId) || []) {
          if (tId !== me.id && !myL1.has(tId) && !l2Connectors.has(tId)) l2Connectors.set(tId, cId);
        }
      }

      const rows = await db.all(
        `SELECT n.*, u.name, u.batch, u.role, u.blind_title, u.is_alumni
         FROM needs n JOIN users u ON u.id = n.user_id
         ORDER BY (n.status = 'open') DESC, datetime(n.created_at) DESC`
      );

      const needs = [];
      for (const r of rows) {
        let relation = null;
        let connectorId = null;
        let connectorName = null;
        let connectorBatch = null;
        if (r.user_id === me.id) relation = "self";
        else if (myL1.has(r.user_id)) relation = "layer1";
        else if (l2Connectors.has(r.user_id)) {
          relation = "layer2";
          connectorId = l2Connectors.get(r.user_id);
          const conU = await db.get("SELECT name, batch FROM users WHERE id = ?", connectorId);
          connectorName = conU?.name || null;
          connectorBatch = conU?.batch || null;
        } else continue;

        const revealed = relation !== "layer2" || (await isIdentityUnlockedFor(me.id, r.user_id, meta));
        const alreadyOffered = await db.get(
          "SELECT id FROM intro_requests WHERE target_id = ? AND requester_id = ? AND status != 'declined' LIMIT 1",
          me.id, r.user_id
        );
        needs.push({
          id: r.id, userId: r.user_id, relation, revealed,
          authorName: revealed ? r.name : `Hidden ${r.is_alumni ? "Alumnus" : "Expert"} · ${r.blind_title}`,
          authorBatch: r.batch, authorRole: revealed ? r.role : r.blind_title,
          connectorId, connectorName, connectorBatch, alreadyOffered: Boolean(alreadyOffered),
          title: r.title, details: r.details, domain: r.domain, status: r.status, createdAt: r.created_at,
        });
      }
      return sendJson(res, 200, { needs });
    }

    const needOfferMatch = p.match(/^\/api\/needs\/([^/]+)\/offer$/);
    if (method === "POST" && needOfferMatch) {
      const needId = needOfferMatch[1];
      const note = String((await parseJsonBody(req)).note || "").trim();
      if (!note) return sendJson(res, 400, { error: "Please include a short note on how you can help." });
      const need = await db.get("SELECT * FROM needs WHERE id = ?", needId);
      if (!need) return sendJson(res, 404, { error: "Need not found." });
      if (need.status !== "open") return sendJson(res, 409, { error: "This need is already solved." });
      if (need.user_id === me.id) return sendJson(res, 400, { error: "You cannot offer help on your own need." });

      const { adj } = await getEdgeMap();
      const myL1 = adj.get(me.id) || new Set();
      if (myL1.has(need.user_id)) {
        await addScore(me.id, "volunteer_offer_l1", 10);
        await addNotification(need.user_id, `${me.name} (${me.batch}) voluntarily offered to help with "${need.title}": ${note}`, "success");
        return sendJson(res, 201, { relation: "layer1", pointsAwarded: 10 });
      }

      let connectorId = null;
      for (const cId of myL1) {
        if ((adj.get(cId) || new Set()).has(need.user_id)) { connectorId = cId; break; }
      }
      if (!connectorId) return sendJson(res, 403, { error: "You are outside this user's 2-layer network." });

      const introId = uid("intro");
      await db.run(
        `INSERT INTO intro_requests (id, requester_id, connector_id, target_id, goal, note, time_ask, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Voluntary offer', 'accepted')`,
        introId, need.user_id, connectorId, me.id, `Open Need: ${need.title}`, note
      );
      await addScore(me.id, "volunteer_offer_l2", 15, introId);
      await addScore(connectorId, "passive_bridge_bonus", 10, introId);

      const conU = await db.get("SELECT name FROM users WHERE id = ?", connectorId);
      await addNotification(need.user_id, `${me.name} (via ${conU.name}) voluntarily offered to help with "${need.title}"! Contact unlocked in your Inbox.`, "success");
      await addNotification(connectorId, `Your contact ${me.name} stepped up to help on "${need.title}"! +10 Bridge pts.`, "info");
      return sendJson(res, 201, { relation: "layer2", introId, status: "accepted", pointsAwarded: 15 });
    }

    const needRecMatch = p.match(/^\/api\/needs\/([^/]+)\/recommend$/);
    if (method === "POST" && needRecMatch) {
      const needId = needRecMatch[1];
      const body = await parseJsonBody(req);
      const targetId = String(body.targetId || "").trim();
      const vouchNote = String(body.vouchNote || "").trim();
      if (!targetId) return sendJson(res, 400, { error: "Select a Layer 1 contact to recommend." });

      const need = await db.get("SELECT * FROM needs WHERE id = ?", needId);
      if (!need) return sendJson(res, 404, { error: "Need not found." });
      if (need.status !== "open") return sendJson(res, 409, { error: "This need is already solved." });
      if (need.user_id === me.id) return sendJson(res, 400, { error: "You cannot recommend someone for your own need." });
      if (targetId === need.user_id) return sendJson(res, 400, { error: "That person posted the need." });

      const { adj } = await getEdgeMap();
      if (!(adj.get(me.id) || new Set()).has(targetId)) {
        return sendJson(res, 403, { error: "You can only recommend someone from your Layer 1 direct connections." });
      }

      const targetU = await db.get("SELECT name, blind_title FROM users WHERE id = ?", targetId);
      const introId = uid("intro");
      await db.run(
        `INSERT INTO intro_requests (id, requester_id, connector_id, target_id, goal, note, connector_note, time_ask, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Recommended intro', 'pending_target')`,
        introId, need.user_id, me.id, targetId,
        `Open Need: ${need.title}`, need.details,
        vouchNote || `${me.name} recommended this match from their Layer 1 circle.`
      );
      await addScore(me.id, "recommend_intro", 15, introId);
      await addNotification(targetId, `${me.name} recommended you for an open need: "${need.title}"${vouchNote ? ` — "${vouchNote}"` : ""}`, "action");
      await addNotification(need.user_id, `${me.name} recommended a ${targetU.blind_title} from their circle for "${need.title}"! Waiting for them to opt in.`, "info");
      return sendJson(res, 201, { introId, status: "pending_target", pointsAwarded: 15 });
    }

    if (method === "POST" && p === "/api/needs") {
      const body = await parseJsonBody(req);
      const title = String(body.title || "").trim();
      const details = String(body.details || "").trim();
      const domain = String(body.domain || "Apparel & Supply Chain").trim();
      if (!title || !details) return sendJson(res, 400, { error: "Title and details are required." });
      const id = uid("need");
      await db.run("INSERT INTO needs (id, user_id, title, details, domain, status) VALUES (?, ?, ?, ?, ?, 'open')", id, me.id, title, details, domain);
      return sendJson(res, 201, { id });
    }

    const needSolveMatch = p.match(/^\/api\/needs\/([^/]+)\/solve$/);
    if (method === "PATCH" && needSolveMatch) {
      const needId = needSolveMatch[1];
      const need = await db.get("SELECT * FROM needs WHERE id = ?", needId);
      if (!need) return sendJson(res, 404, { error: "Need not found." });
      if (need.user_id !== me.id) return sendJson(res, 403, { error: "Only the author can mark this need solved." });
      await db.run("UPDATE needs SET status = 'solved' WHERE id = ?", needId);
      return sendJson(res, 200, { ok: true });
    }

    // Notifications
    if (method === "GET" && p === "/api/notifications") {
      const rows = await db.all(
        "SELECT * FROM notifications WHERE user_id = ? ORDER BY datetime(created_at) DESC LIMIT 30",
        me.id
      );
      return sendJson(res, 200, {
        notifications: rows.map((r) => ({ id: r.id, message: r.message, kind: r.kind, isRead: Boolean(r.is_read), createdAt: r.created_at })),
      });
    }

    if (method === "POST" && p === "/api/notifications/read-all") {
      await db.run("UPDATE notifications SET is_read = 1 WHERE user_id = ?", me.id);
      return sendJson(res, 200, { ok: true });
    }

    // Leaderboard & Score Ledger
    if (method === "GET" && p === "/api/leaderboard") {
      const batchRows = await db.all(
        `SELECT batch, SUM(points) AS score, COUNT(DISTINCT user_id) AS active_members
         FROM score_events WHERE is_alumni = 1 AND batch IS NOT NULL
         GROUP BY batch ORDER BY score DESC`
      );
      const connectorRows = await db.all(
        `SELECT u.id, u.name, u.batch, u.role, COALESCE(SUM(s.points), 0) AS score
         FROM users u LEFT JOIN score_events s ON s.user_id = u.id
         WHERE u.is_alumni = 1 GROUP BY u.id ORDER BY score DESC LIMIT 10`
      );
      const myLedger = await db.all(
        "SELECT event_type, points, created_at FROM score_events WHERE user_id = ? ORDER BY datetime(created_at) DESC LIMIT 15",
        me.id
      );

      const connectors = [];
      for (const c of connectorRows) {
        connectors.push({
          id: c.id, name: c.name, batch: c.batch, role: c.role,
          score: Number(c.score), badges: await getBadgesForUser(c.id),
        });
      }
      return sendJson(res, 200, {
        batches: batchRows.map((b) => ({ batch: b.batch, score: Number(b.score), activeMembers: Number(b.active_members) })),
        connectors,
        myLedger: myLedger.map((e) => ({ event_type: e.event_type, points: Number(e.points), created_at: e.created_at })),
      });
    }

    return sendJson(res, 404, { error: "API route not found." });
  };
}
