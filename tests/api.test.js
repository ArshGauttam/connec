import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/server.js";

async function startTestServer() {
  const { server, db } = await createApp(":memory:");
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  async function req(path, opts = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      ...opts,
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    });
    const body = await res.json().catch(() => ({}));
    return { status: res.status, body };
  }

  async function login(email, password = "connec123") {
    const { status, body } = await req("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    assert.equal(status, 200, `Login failed for ${email}`);
    return { token: body.token, user: body.user };
  }

  return {
    req,
    login,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await db.close();
    },
  };
}

test("strict blind Layer 2 privacy and full double opt-in graduation flow", async () => {
  const app = await startTestServer();
  try {
    const aarav = await app.login("aarav@demo.connec");
    const priya = await app.login("priya@demo.connec");
    const vikram = await app.login("vikram@external.connec");

    // 1. Discover enforces blind Layer 2 privacy
    const disc = await app.req("/api/discover?q=clothing%20brand", {
      headers: { Authorization: `Bearer ${aarav.token}` },
    });
    assert.equal(disc.status, 200);
    const vMatch = disc.body.layer2.find((x) => x.targetId === "vikram");
    assert.ok(vMatch, "Expected Vikram as Layer 2 match");
    assert.equal(vMatch.revealed, false);
    assert.equal(vMatch.email, null);
    assert.ok(!vMatch.displayName.includes("Vikram"), "Real name must not leak before opt-in");

    // 2. Wrong user cannot approve Priya's pending intro
    const wrongApprove = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${aarav.token}` },
      body: JSON.stringify({ action: "approve_connector" }),
    });
    assert.equal(wrongApprove.status, 403);

    // 3. Priya approves & forwards (+10 pts)
    const approve = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${priya.token}` },
      body: JSON.stringify({ action: "approve_connector" }),
    });
    assert.equal(approve.status, 200);
    assert.equal(approve.body.status, "pending_target");

    // 4. Vikram accepts intro (+25 pts to Priya) -> unlocks identity
    const accept = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${vikram.token}` },
      body: JSON.stringify({ action: "accept_target" }),
    });
    assert.equal(accept.status, 200);
    assert.equal(accept.body.status, "accepted");

    const discAfter = await app.req("/api/discover?q=fabric", {
      headers: { Authorization: `Bearer ${aarav.token}` },
    });
    const vRevealed = discAfter.body.layer2.find((x) => x.targetId === "vikram");
    assert.equal(vRevealed.revealed, true);
    assert.equal(vRevealed.displayName, "Vikram Kulkarni");
    assert.equal(vRevealed.email, "vikram@external.connec");

    // 5. Aarav rates helpful (+40 to Priya, +20 to Vikram)
    const rated = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${aarav.token}` },
      body: JSON.stringify({ action: "rate_helpful" }),
    });
    assert.equal(rated.status, 200);
    assert.equal(rated.body.status, "completed");

    // 6. Aarav graduates Vikram to permanent Layer 1 (+50 bonus to Priya)
    const grad = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${aarav.token}` },
      body: JSON.stringify({ action: "graduate" }),
    });
    assert.equal(grad.status, 200);
    assert.equal(grad.body.status, "graduated");

    // Verify Vikram is now in Layer 1
    const net = await app.req("/api/network", {
      headers: { Authorization: `Bearer ${aarav.token}` },
    });
    const vNode = net.body.nodes.find((n) => n.id === "vikram");
    assert.equal(vNode.layer, 1);
    assert.equal(vNode.origin, "graduated");

    // Verify Priya's score increased by 10 + 25 + 40 + 50 = 125
    const priyaMe = await app.req("/api/me", {
      headers: { Authorization: `Bearer ${priya.token}` },
    });
    assert.equal(priyaMe.body.user.score, 185 + 125);
  } finally {
    await app.close();
  }
});

test("invite-only signup, auto Layer 1 edge, privacy-safe contact sync, and open needs", async () => {
  const app = await startTestServer();
  try {
    // 1. Signup without invite code must be rejected
    const noInvite = await app.req("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        name: "No Invite",
        email: "noinvite@test.connec",
        password: "secretpassword",
        school: "DPS Pilot",
        batch: "Batch 2018",
        college: "IIT Bombay",
        collegeBatch: "Batch 2022",
      }),
    });
    assert.equal(noInvite.status, 403);

    // 2. Signup with invalid invite code must be rejected
    const badInvite = await app.req("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        inviteCode: "FAKE-CODE-99",
        name: "Bad Invite",
        email: "badinvite@test.connec",
        password: "secretpassword",
        school: "DPS Pilot",
        batch: "Batch 2018",
        college: "IIT Bombay",
        collegeBatch: "Batch 2022",
      }),
    });
    assert.equal(badInvite.status, 403);

    // 3. Signup with valid seeded invite code succeeds
    const signup = await app.req("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        inviteCode: "DPS-FOUNDER-1",
        name: "Riya Test",
        email: "riya@test.connec",
        password: "secretpassword",
        phone: "+91 98765 00999",
        school: "DPS Pilot",
        batch: "Batch 2018",
        college: "IIT Bombay",
        collegeBatch: "Batch 2022",
        role: "Fashion Designer",
        city: "Mumbai",
        domain: "Design & Brand",
        skills: "branding, lookbook",
      }),
    });
    assert.equal(signup.status, 201);
    const token = signup.body.token;
    assert.equal(signup.body.user.layer1Count, 1, "Should auto-connect with inviter (Aarav) on Layer 1");

    // 4. Inviter (Aarav) can generate a new single-use invite
    const aarav = await app.login("aarav@demo.connec");
    assert.equal(aarav.user.score, 50, "Aarav should receive +15 invite karma (35 + 15)");
    const gen = await app.req("/api/invites", {
      method: "POST",
      headers: { Authorization: `Bearer ${aarav.token}` },
      body: JSON.stringify({ batchHint: "Batch '23" }),
    });
    assert.equal(gen.status, 201);
    assert.ok(gen.body.code.startsWith("CN-"));

    // Contact sync matches Neha (9876543216)
    const sync = await app.req("/api/contacts/sync", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ phones: ["+91-98765-43216", "1111122222"] }),
    });
    assert.equal(sync.status, 200);
    assert.equal(sync.body.matched.length, 1);
    assert.equal(sync.body.matched[0].id, "neha");
    assert.equal(sync.body.matched[0].added, true);

    // Post and solve an open need
    const need = await app.req("/api/needs", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: "Need knitwear printer",
        details: "Small batch DTF printing in Mumbai",
        domain: "Apparel & Supply Chain",
      }),
    });
    assert.equal(need.status, 201);

    const solved = await app.req(`/api/needs/${need.body.id}/solve`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(solved.status, 200);
  } finally {
    await app.close();
  }
});

test("snoozed connector blocks new intro requests", async () => {
  const app = await startTestServer();
  try {
    const aarav = await app.login("aarav@demo.connec");
    const rohan = await app.login("rohan@demo.connec");

    const snooze = await app.req("/api/me", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${rohan.token}` },
      body: JSON.stringify({ snoozed: true }),
    });
    assert.equal(snooze.status, 200);
    assert.equal(snooze.body.user.snoozed, true);

    const blocked = await app.req("/api/intros", {
      method: "POST",
      headers: { Authorization: `Bearer ${aarav.token}` },
      body: JSON.stringify({
        connectorId: "rohan",
        targetId: "neha",
        goal: "Ask about streetwear launch",
        note: "Quick question on sizing",
      }),
    });
    assert.equal(blocked.status, 409);
  } finally {
    await app.close();
  }
});

test("Layer 2 user sees open circle need (blind) and can voluntarily offer help", async () => {
  const app = await startTestServer();
  try {
    const vikram = await app.login("vikram@external.connec");
    const priya = await app.login("priya@demo.connec");

    // Vikram (Layer 2 from Aarav via Priya) should see Aarav's seeded need as blind Layer 2
    const needsRes = await app.req("/api/needs", {
      headers: { Authorization: `Bearer ${vikram.token}` },
    });
    assert.equal(needsRes.status, 200);
    const aaravNeed = needsRes.body.needs.find((n) => n.id === "need_seed_1");
    assert.ok(aaravNeed, "Layer 2 contact should see Aarav's open need");
    assert.equal(aaravNeed.relation, "layer2");
    assert.equal(aaravNeed.revealed, false);
    assert.ok(!aaravNeed.authorName.includes("Aarav"), "Author name must remain blind in L2");

    // Vikram voluntarily offers help -> auto-accepted warm intro + karma to both Vikram & Priya
    const offer = await app.req("/api/needs/need_seed_1/offer", {
      method: "POST",
      headers: { Authorization: `Bearer ${vikram.token}` },
      body: JSON.stringify({ note: "I own a cotton mill in Tiruppur and can do 150-piece MOQs." }),
    });
    assert.equal(offer.status, 201);
    assert.equal(offer.body.relation, "layer2");
    assert.equal(offer.body.status, "accepted");
    assert.equal(offer.body.pointsAwarded, 15);

    const priyaMe = await app.req("/api/me", {
      headers: { Authorization: `Bearer ${priya.token}` },
    });
    assert.equal(priyaMe.body.user.score, 195, "Mutual connector Priya gets +10 Bridge pts");
  } finally {
    await app.close();
  }
});

test("connector vouch note and recommend someone on open needs", async () => {
  const app = await startTestServer();
  try {
    const priya = await app.login("priya@demo.connec");
    const approve = await app.req("/api/intros/intro_seed_1/action", {
      method: "POST",
      headers: { Authorization: `Bearer ${priya.token}` },
      body: JSON.stringify({
        action: "approve_connector",
        connectorNote: "Known Aarav since Class 11 — super reliable!",
      }),
    });
    assert.equal(approve.status, 200);
    assert.equal(approve.body.connectorNote, "Known Aarav since Class 11 — super reliable!");

    // Priya recommends Sandeep for Aarav's open need
    const rec = await app.req("/api/needs/need_seed_1/recommend", {
      method: "POST",
      headers: { Authorization: `Bearer ${priya.token}` },
      body: JSON.stringify({
        targetId: "sandeep",
        vouchNote: "Sandeep runs a great cut-and-sew sampling studio.",
      }),
    });
    assert.equal(rec.status, 201);
    assert.equal(rec.body.status, "pending_target");
    assert.equal(rec.body.pointsAwarded, 15);
  } finally {
    await app.close();
  }
});

test("password reset via email + phone and authenticated password change", async () => {
  const app = await startTestServer();
  try {
    // Wrong phone must be rejected
    const bad = await app.req("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: "aarav@demo.connec",
        phone: "0000000000",
        newPassword: "newpassword123",
      }),
    });
    assert.equal(bad.status, 403);

    // Valid email + phone succeeds
    const ok = await app.req("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: "aarav@demo.connec",
        phone: "9876543210",
        newPassword: "newpassword123",
      }),
    });
    assert.equal(ok.status, 200);

    // Login with new password succeeds
    const session = await app.login("aarav@demo.connec", "newpassword123");

    // Authenticated change-password works
    const chg = await app.req("/api/auth/change-password", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({
        currentPassword: "newpassword123",
        newPassword: "anotherpassword123",
      }),
    });
    assert.equal(chg.status, 200);
    await app.login("aarav@demo.connec", "anotherpassword123");
  } finally {
    await app.close();
  }
});

test("OTP-based passwordless login flow", async () => {
  const app = await startTestServer();
  try {
    // Request 6-digit OTP
    const reqOtp = await app.req("/api/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ email: "aarav@demo.connec" }),
    });
    assert.equal(reqOtp.status, 200);
    assert.ok(/^\d{6}$/.test(reqOtp.body.devOtp), "Expected 6-digit dev OTP in test mode");

    // Wrong OTP must fail
    const bad = await app.req("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email: "aarav@demo.connec", code: "000000" }),
    });
    assert.equal(bad.status, 401);

    // Valid OTP signs in and returns real session token
    const ok = await app.req("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email: "aarav@demo.connec", code: reqOtp.body.devOtp }),
    });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token);
    assert.equal(ok.body.user.id, "aarav");

    // Reusing the same OTP must be rejected
    const replay = await app.req("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email: "aarav@demo.connec", code: reqOtp.body.devOtp }),
    });
    assert.equal(replay.status, 401);
  } finally {
    await app.close();
  }
});
