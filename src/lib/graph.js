import { WEEKLY_REQUEST_CAP } from "../config.js";
import { normalizeEdge, uid, safeParseSkills, mapUserPublic } from "../db/helpers.js";
import { parseCookies } from "./http.js";

/**
 * Creates shared domain helpers bound to the active database adapter.
 */
export function createDomainHelpers(db) {
  async function getAuthUser(req) {
    const authHeader = req.headers.authorization || "";
    let token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      const cookies = parseCookies(req.headers.cookie);
      token = cookies.connec_token || "";
    }
    if (!token) return null;
    const row = await db.get(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
      token
    );
    return row ? { user: row, token } : null;
  }

  async function getScoreForUser(userId) {
    const row = await db.get(
      "SELECT COALESCE(SUM(points), 0) AS total FROM score_events WHERE user_id = ?",
      userId
    );
    return row ? Number(row.total) : 0;
  }

  async function getWeeklyRequestCount(userId) {
    const row = await db.get(
      `SELECT COUNT(*) AS count FROM intro_requests
       WHERE requester_id = ? AND datetime(created_at) >= datetime('now', '-7 days')`,
      userId
    );
    return row ? Number(row.count) : 0;
  }

  async function addScore(userId, eventType, points, introId = null) {
    const u = await db.get("SELECT batch, is_alumni FROM users WHERE id = ?", userId);
    if (!u) return;
    await db.run(
      `INSERT INTO score_events (id, user_id, batch, is_alumni, event_type, points, intro_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      uid("scr"), userId, u.batch, db.bool(u.is_alumni), eventType, points, introId
    );
  }

  async function addNotification(userId, message, kind = "info") {
    await db.run(
      `INSERT INTO notifications (id, user_id, message, kind)
       VALUES (?, ?, ?, ?)`,
      uid("ntf"), userId, message, kind
    );
  }

  async function getEdgeMap() {
    const edges = await db.all("SELECT user_a, user_b, origin FROM edges");
    const adj = new Map();
    const meta = new Map();
    for (const e of edges) {
      if (!adj.has(e.user_a)) adj.set(e.user_a, new Set());
      if (!adj.has(e.user_b)) adj.set(e.user_b, new Set());
      adj.get(e.user_a).add(e.user_b);
      adj.get(e.user_b).add(e.user_a);
      const [a, b] = normalizeEdge(e.user_a, e.user_b);
      meta.set(`${a}|${b}`, e.origin);
    }
    return { edges, adj, meta };
  }

  function getEdgeOrigin(meta, idA, idB) {
    const [a, b] = normalizeEdge(idA, idB);
    return meta.get(`${a}|${b}`) || null;
  }

  async function isIdentityUnlockedFor(requesterId, targetId, meta) {
    if (requesterId === targetId) return true;
    if (getEdgeOrigin(meta, requesterId, targetId)) return true;
    const row = await db.get(
      `SELECT id FROM intro_requests
       WHERE requester_id = ? AND target_id = ?
         AND status IN ('accepted', 'completed', 'graduated')
       LIMIT 1`,
      requesterId, targetId
    );
    return Boolean(row);
  }

  async function getBadgesForUser(userId) {
    const score = await getScoreForUser(userId);
    const helpfulRow = await db.get(
      `SELECT COUNT(*) AS count FROM intro_requests
       WHERE connector_id = ? AND helpful_rated = 1`,
      userId
    );
    const gradRow = await db.get(
      `SELECT COUNT(*) AS count FROM intro_requests
       WHERE (connector_id = ? OR requester_id = ? OR target_id = ?) AND status = 'graduated'`,
      userId, userId, userId
    );
    const helpfulCount = Number(helpfulRow?.count || 0);
    const gradCount = Number(gradRow?.count || 0);

    const badges = [];
    if (score >= 10) badges.push("First Bridge");
    if (helpfulCount >= 1 || score >= 140) badges.push("Super-Connector");
    if (gradCount >= 1) badges.push("Network Builder");
    if (score >= 180) badges.push("Batch Champion");
    return badges;
  }

  function matchesQuery(userRow, query) {
    if (!query) return true;
    const skills = safeParseSkills(userRow.skills_json);
    const hay = [
      userRow.blind_title,
      userRow.role,
      userRow.city,
      userRow.domain,
      userRow.batch,
      ...skills,
    ]
      .join(" ")
      .toLowerCase();
    return query
      .toLowerCase()
      .split(/\s+/)
      .some((tok) => tok.length > 1 && hay.includes(tok));
  }

  async function buildMePayload(userRow) {
    const { adj } = await getEdgeMap();
    const l1Set = adj.get(userRow.id) || new Set();
    const l2Set = new Set();
    for (const cId of l1Set) {
      for (const tId of adj.get(cId) || []) {
        if (tId !== userRow.id && !l1Set.has(tId)) l2Set.add(tId);
      }
    }
    const unreadRow = await db.get(
      "SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0",
      userRow.id
    );
    const pendingRow = await db.get(
      `SELECT COUNT(*) AS count FROM intro_requests
       WHERE (connector_id = ? AND status = 'pending_connector')
          OR (target_id = ? AND status = 'pending_target')
          OR (requester_id = ? AND status IN ('accepted', 'completed'))`,
      userRow.id, userRow.id, userRow.id
    );
    const invitesRow = await db.get(
      "SELECT COUNT(*) AS count FROM invites WHERE created_by = ?",
      userRow.id
    );
    const invitesCreated = Number(invitesRow?.count || 0);
    const quota = Number(userRow.invite_quota ?? 5);

    return {
      ...mapUserPublic(userRow, userRow.id),
      score: await getScoreForUser(userRow.id),
      badges: await getBadgesForUser(userRow.id),
      layer1Count: l1Set.size,
      layer2Count: l2Set.size,
      weeklyUsed: await getWeeklyRequestCount(userRow.id),
      weeklyCap: WEEKLY_REQUEST_CAP,
      inviteQuota: quota,
      invitesCreated,
      invitesLeft: Math.max(0, quota - invitesCreated),
      unreadNotifications: Number(unreadRow?.count || 0),
      pendingActions: Number(pendingRow?.count || 0),
    };
  }

  return {
    getAuthUser,
    getScoreForUser,
    getWeeklyRequestCount,
    addScore,
    addNotification,
    getEdgeMap,
    getEdgeOrigin,
    isIdentityUnlockedFor,
    getBadgesForUser,
    matchesQuery,
    buildMePayload,
  };
}
