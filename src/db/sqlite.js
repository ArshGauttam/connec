import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { hashPassword, hashPhone } from "../lib/auth.js";

export function createDatabase(dbPath) {
  const targetPath = dbPath || path.join(process.cwd(), "data", "connec.db");
  if (targetPath !== ":memory:") {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new DatabaseSync(targetPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone_hash TEXT UNIQUE,
      school TEXT NOT NULL DEFAULT 'DPS Pilot',
      batch TEXT NOT NULL,
      role TEXT NOT NULL,
      blind_title TEXT NOT NULL,
      city TEXT NOT NULL,
      domain TEXT NOT NULL,
      is_alumni INTEGER NOT NULL DEFAULT 1,
      skills_json TEXT NOT NULL DEFAULT '[]',
      snoozed INTEGER NOT NULL DEFAULT 0,
      invited_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      invite_quota INTEGER NOT NULL DEFAULT 5,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS invites (
      code TEXT PRIMARY KEY,
      created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      batch_hint TEXT,
      max_uses INTEGER NOT NULL DEFAULT 1,
      uses_count INTEGER NOT NULL DEFAULT 0,
      used_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS login_otps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS edges (
      id TEXT PRIMARY KEY,
      user_a TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_b TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      origin TEXT NOT NULL CHECK(origin IN ('direct', 'contact_sync', 'graduated')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_a, user_b)
    );

    CREATE TABLE IF NOT EXISTS intro_requests (
      id TEXT PRIMARY KEY,
      requester_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      connector_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      goal TEXT NOT NULL,
      note TEXT NOT NULL,
      time_ask TEXT NOT NULL DEFAULT '15-min call',
      status TEXT NOT NULL CHECK(status IN (
        'pending_connector',
        'pending_target',
        'accepted',
        'declined',
        'completed',
        'graduated'
      )),
      helpful_rated INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS score_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      batch TEXT,
      is_alumni INTEGER NOT NULL DEFAULT 1,
      event_type TEXT NOT NULL,
      points INTEGER NOT NULL,
      intro_id TEXT REFERENCES intro_requests(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS needs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      details TEXT NOT NULL,
      domain TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'solved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'info',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_contacts (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      contact_name TEXT NOT NULL,
      phone_display TEXT NOT NULL,
      phone_hash TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      matched_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      invited_code TEXT REFERENCES invites(code) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(owner_id, phone_hash)
    );

    CREATE TABLE IF NOT EXISTS intro_messages (
      id TEXT PRIMARY KEY,
      intro_id TEXT NOT NULL REFERENCES intro_requests(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed starter tables safely on existing DBs too
  ensureColumn(db, "users", "invited_by", "TEXT REFERENCES users(id) ON DELETE SET NULL");
  ensureColumn(db, "users", "invite_quota", "INTEGER NOT NULL DEFAULT 5");
  ensureColumn(db, "users", "organization", "TEXT");
  ensureColumn(db, "users", "share_org", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "users", "college", "TEXT");
  ensureColumn(db, "users", "college_batch", "TEXT");
  ensureColumn(db, "intro_requests", "connector_note", "TEXT");

  seedIfEmpty(db);
  seedExtraCommunityData(db);
  seedInvitesIfEmpty(db);
  seedSampleOrgs(db);
  return db;
}

function seedSampleOrgs(db) {
  const upd = db.prepare("UPDATE users SET organization = ?, share_org = 1 WHERE id = ? AND organization IS NULL");
  upd.run("Kulkarni Knits Mill", "vikram");
  upd.run("Studio Loom Retail", "priya");
  upd.run("Apex Consumer Ventures", "rahul");
  upd.run("Neha Streetwear Labs", "neha");
}

function ensureColumn(db, table, col, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def};`);
  }
}

function seedInvitesIfEmpty(db) {
  const row = db.prepare("SELECT COUNT(*) AS count FROM invites").get();
  if (row && row.count > 0) return;
  const insert = db.prepare(
    "INSERT OR IGNORE INTO invites (code, created_by, batch_hint, max_uses, uses_count) VALUES (?, ?, ?, ?, 0)"
  );
  insert.run("DPS-FOUNDER-1", "aarav", "Batch '20", 5);
  insert.run("BATCH19-PRIYA", "priya", "Batch '19", 3);
  insert.run("BATCH18-ROHAN", "rohan", "Batch '18", 3);
}

export function normalizeEdge(idA, idB) {
  return idA < idB ? [idA, idB] : [idB, idA];
}

export function uid(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

function seedExtraCommunityData(db) {
  const demoPw = hashPassword("connec123");
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (
      id, name, email, password_hash, phone_hash, school, batch, role,
      blind_title, city, domain, is_alumni, skills_json, snoozed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);

  const extraUsers = [
    ["tara", "Tara Malhotra", "tara@demo.connec", "9876543231", "DPS Pilot", "Batch '19", "Sustainable Packaging Lead", "Packaging Specialist", "Mumbai", "Apparel & Supply Chain", 1, ["packaging", "sustainable", "clothing brand", "boxes", "d2c"]],
    ["nikhil", "Nikhil Joshi", "nikhil@demo.connec", "9876543232", "DPS Pilot", "Batch '21", "Full-Stack & AI Engineer", "AI Product Engineer", "Bengaluru", "Tech & Engineering", 1, ["ai", "tech", "automation", "shopify", "website"]],
    ["simran", "Simran Kaur", "simran@demo.connec", "9876543233", "DPS Pilot", "Batch '18", "PR & Creator Partnerships", "Influencer PR Lead", "Delhi", "D2C & Growth", 1, ["pr", "influencer", "d2c marketing", "branding", "launch"]],
    ["varun", "Varun Deshmukh", "varun@demo.connec", "9876543234", "DPS Pilot", "Batch '20", "3PL & D2C Logistics Manager", "Logistics Ops Lead", "Pune", "Product & Ops", 1, ["logistics", "shipping", "operations", "warehouse", "d2c"]],
    ["ishita", "Ishita Banerjee", "ishita@demo.connec", "9876543235", "DPS Pilot", "Batch '22", "Brand Identity Designer", "Visual Designer", "Kolkata", "Design & Brand", 1, ["design", "logo", "branding", "clothing brand", "typography"]],
    ["kunal", "Kunal Arora", "kunal@demo.connec", "9876543236", "DPS Pilot", "Batch '17", "Fractional CFO & GST Advisor", "Startup CFO", "Gurugram", "Finance & Funding", 1, ["finance", "gst", "accounting", "seed funding", "pricing"]],
    ["pooja", "Pooja Reddy", "pooja@external.connec", "9876543237", "External Network", "External", "Owner · Dyeing & Embroidery Unit", "Fabric Finishing Owner", "Surat", "Apparel & Supply Chain", 0, ["fabric supplier", "dyeing", "embroidery", "clothing brand", "textile"]],
    ["manish", "Manish Tiwari", "manish@external.connec", "9876543238", "External Network", "External", "Multi-Brand Retail Buyer", "Wholesale Apparel Buyer", "Jaipur", "Apparel & Supply Chain", 0, ["wholesale", "retail", "distribution", "clothing brand", "buyers"]],
    ["zoya", "Zoya Khan", "zoya@demo.connec", "9876543239", "DPS Pilot", "Batch '23", "Reels & UGC Video Creator", "Content Creator", "Mumbai", "D2C & Growth", 1, ["content", "video", "reels", "d2c marketing", "launch"]],
    ["rahul", "Rahul Khanna", "rahul@demo.connec", "9876543240", "DPS Pilot", "Batch '16", "Consumer VC Principal", "Seed VC Principal", "Bengaluru", "Finance & Funding", 1, ["seed funding", "vc", "investor", "pitch deck", "fundraising"]],
  ];

  let addedAny = false;
  for (const u of extraUsers) {
    const res = insertUser.run(
      u[0], u[1], u[2], demoPw, hashPhone(u[3]), u[4], u[5], u[6],
      u[7], u[8], u[9], u[10], JSON.stringify(u[11])
    );
    if (res.changes > 0) addedAny = true;
  }

  // Only seed extra edges/scores/needs once (when new users were inserted)
  if (!addedAny) return;

  const insertEdge = db.prepare(
    "INSERT OR IGNORE INTO edges (id, user_a, user_b, origin) VALUES (?, ?, ?, 'direct')"
  );
  const extraEdges = [
    ["aarav", "varun"],
    ["aarav", "tara"],
    ["priya", "pooja"],
    ["priya", "manish"],
    ["rohan", "simran"],
    ["rohan", "rahul"],
    ["meera", "ishita"],
    ["meera", "zoya"],
    ["kabir", "kunal"],
    ["siddharth", "nikhil"],
    ["tara", "pooja"],
    ["simran", "zoya"],
    ["varun", "kunal"],
    ["neha", "manish"],
  ];
  for (const [x, y] of extraEdges) {
    const [a, b] = normalizeEdge(x, y);
    insertEdge.run(uid("edge"), a, b);
  }

  const insertScore = db.prepare(`
    INSERT INTO score_events (id, user_id, batch, is_alumni, event_type, points, intro_id)
    VALUES (?, ?, ?, ?, 'seed_history', ?, NULL)
  `);
  const extraScores = [
    ["rahul", "Batch '16", 1, 140],
    ["simran", "Batch '18", 1, 120],
    ["tara", "Batch '19", 1, 105],
    ["kunal", "Batch '17", 1, 90],
    ["varun", "Batch '20", 1, 80],
    ["nikhil", "Batch '21", 1, 70],
    ["ishita", "Batch '22", 1, 60],
    ["zoya", "Batch '23", 1, 45],
  ];
  for (const [userId, batch, isAlum, pts] of extraScores) {
    insertScore.run(uid("scr"), userId, batch, isAlum, pts);
  }

  const insertNeed = db.prepare(`
    INSERT OR IGNORE INTO needs (id, user_id, title, details, domain, status)
    VALUES (?, ?, ?, ?, ?, 'open')
  `);
  const extraNeeds = [
    ["need_extra_1", "simran", "Need a UGC / Reels creator for winter streetwear drop", "Launching 15 creator seeding boxes next month in Mumbai. Looking for authentic fashion video creators.", "D2C & Growth"],
    ["need_extra_2", "tara", "Looking for eco-friendly garment dyeing partner", "Testing biodegradable cotton dyes for a 300-unit capsule collection. Prefer Surat or Tiruppur.", "Apparel & Supply Chain"],
    ["need_extra_3", "varun", "Need Shopify checkout & COD automation help", "Trying to cut RTO rates by 15% with WhatsApp confirmation flows and smart pincode rules.", "Tech & Engineering"],
    ["need_extra_4", "kunal", "Looking for seed-stage consumer angel intros", "Advising a profitable D2C skincare alumni founder raising ₹1.5 Cr pre-seed.", "Finance & Funding"],
    ["need_extra_5", "ishita", "Need trademark filing advice for a clothing label", "Client is finalizing brand name in Class 25 apparel. Quick IP risk check before printing labels.", "Legal & Compliance"],
  ];
  for (const n of extraNeeds) {
    insertNeed.run(n[0], n[1], n[2], n[3], n[4]);
  }
}

function seedIfEmpty(db) {
  const row = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (row && row.count > 0) return;

  const demoPw = hashPassword("connec123");
  const insertUser = db.prepare(`
    INSERT INTO users (
      id, name, email, password_hash, phone_hash, school, batch, role,
      blind_title, city, domain, is_alumni, skills_json, snoozed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);

  const seedUsers = [
    ["aarav", "Aarav Verma", "aarav@demo.connec", "9876543210", "DPS Pilot", "Batch '20", "Aspiring Founder", "Aspiring Founder", "Mumbai", "Product & Ops", 1, ["product strategy", "clothing brand", "operations", "ops"]],
    ["priya", "Priya Nair", "priya@demo.connec", "9876543211", "DPS Pilot", "Batch '19", "Retail Merchandising Lead", "Retail Lead", "Bengaluru", "Apparel & Supply Chain", 1, ["clothing brand", "apparel", "retail", "merchandising", "supply chain", "fabric"]],
    ["rohan", "Rohan Mehta", "rohan@demo.connec", "9876543212", "DPS Pilot", "Batch '18", "D2C Brand Operator", "D2C Operator", "Mumbai", "D2C & Growth", 1, ["d2c marketing", "clothing brand", "branding", "ecommerce", "growth"]],
    ["kabir", "Kabir Sen", "kabir@demo.connec", "9876543213", "DPS Pilot", "Batch '20", "Startup Counsel Associate", "Startup Lawyer", "Delhi", "Legal & Compliance", 1, ["legal", "contracts", "incorporation", "compliance"]],
    ["meera", "Meera Iyer", "meera@demo.connec", "9876543214", "DPS Pilot", "Batch '21", "Creative Director", "Creative Director", "Mumbai", "Design & Brand", 1, ["design", "clothing brand", "lookbook", "creative", "branding"]],
    ["vikram", "Vikram Kulkarni", "vikram@external.connec", "9876543215", "External Network", "External", "Owner · Cotton & Knits Mill", "Textile Mill Owner", "Tiruppur", "Apparel & Supply Chain", 0, ["clothing brand", "fabric supplier", "cotton", "textile", "manufacturing", "moq"]],
    ["neha", "Neha Rao", "neha@demo.connec", "9876543216", "DPS Pilot", "Batch '17", "Co-founder · D2C Streetwear Brand", "Streetwear Founder", "Mumbai", "Apparel & Supply Chain", 1, ["clothing brand", "streetwear", "d2c marketing", "launch", "sizing"]],
    ["sandeep", "Sandeep Gupta", "sandeep@external.connec", "9876543217", "External Network", "External", "Founder · Cut-and-Sew Sampling", "Apparel Sampling Studio Lead", "Bengaluru", "Apparel & Supply Chain", 0, ["clothing brand", "sampling", "pattern making", "fabric supplier", "manufacturing"]],
    ["ananya", "Ananya Das", "ananya@demo.connec", "9876543218", "DPS Pilot", "Batch '22", "Lookbook & Campaign Photographer", "Fashion Photographer", "Mumbai", "Design & Brand", 1, ["clothing brand", "lookbook", "photography", "branding"]],
    ["arjun", "Arjun Bajaj", "arjun@external.connec", "9876543219", "External Network", "External", "Angel · Early D2C & Retail", "Consumer Angel Investor", "Mumbai", "Finance & Funding", 0, ["seed funding", "investor", "pitch deck", "d2c", "fundraising"]],
    ["kavita", "Kavita Sharma", "kavita@demo.connec", "9876543220", "DPS Pilot", "Batch '18", "Partner · Brand Trademarks", "IP & Trademark Lawyer", "Delhi", "Legal & Compliance", 1, ["legal", "trademark", "ip", "clothing brand"]],
    ["dev", "Dev Patel", "dev@external.connec", "9876543221", "External Network", "External", "Meta Ads & Retention Specialist", "D2C Performance Marketer", "Ahmedabad", "D2C & Growth", 0, ["d2c marketing", "meta ads", "shopify", "growth", "clothing brand"]],
    ["siddharth", "Siddharth Menon", "siddharth@demo.connec", "9876543222", "DPS Pilot", "Batch '19", "Independent Storefront Engineer", "Shopify & Tech Lead", "Bengaluru", "Tech & Engineering", 1, ["shopify", "website", "ecommerce", "tech"]],
  ];

  for (const u of seedUsers) {
    insertUser.run(
      u[0], u[1], u[2], demoPw, hashPhone(u[3]), u[4], u[5], u[6],
      u[7], u[8], u[9], u[10], JSON.stringify(u[11])
    );
  }

  const insertEdge = db.prepare(
    "INSERT INTO edges (id, user_a, user_b, origin) VALUES (?, ?, ?, ?)"
  );
  const seedEdges = [
    ["aarav", "priya", "direct"],
    ["aarav", "rohan", "direct"],
    ["aarav", "kabir", "direct"],
    ["aarav", "meera", "direct"],
    ["priya", "rohan", "direct"],
    ["priya", "vikram", "direct"],
    ["priya", "sandeep", "direct"],
    ["rohan", "neha", "direct"],
    ["rohan", "arjun", "direct"],
    ["kabir", "kavita", "direct"],
    ["kabir", "siddharth", "direct"],
    ["meera", "ananya", "direct"],
    ["meera", "dev", "direct"],
  ];
  for (const [x, y, origin] of seedEdges) {
    const [a, b] = normalizeEdge(x, y);
    insertEdge.run(uid("edge"), a, b, origin);
  }

  // Seed historical score events so leaderboard starts lively
  const insertScore = db.prepare(`
    INSERT INTO score_events (id, user_id, batch, is_alumni, event_type, points, intro_id)
    VALUES (?, ?, ?, ?, ?, ?, NULL)
  `);
  const seedScores = [
    ["priya", "Batch '19", 1, "seed_history", 185],
    ["rohan", "Batch '18", 1, "seed_history", 150],
    ["neha", "Batch '17", 1, "seed_history", 110],
    ["kabir", "Batch '20", 1, "seed_history", 95],
    ["meera", "Batch '21", 1, "seed_history", 75],
    ["kavita", "Batch '18", 1, "seed_history", 70],
    ["siddharth", "Batch '19", 1, "seed_history", 65],
    ["ananya", "Batch '22", 1, "seed_history", 40],
    ["aarav", "Batch '20", 1, "seed_history", 35],
  ];
  for (const [userId, batch, isAlum, evt, pts] of seedScores) {
    insertScore.run(uid("scr"), userId, batch, isAlum, evt, pts);
  }

  // Seed one active intro request (Aarav -> Priya -> Vikram)
  db.prepare(`
    INSERT INTO intro_requests (id, requester_id, connector_id, target_id, goal, note, time_ask, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "intro_seed_1",
    "aarav",
    "priya",
    "vikram",
    "Launch a cotton streetwear clothing brand",
    "Looking for advice on low-MOQ fabric sourcing and reliable knitting mills in Tiruppur.",
    "15-min call",
    "pending_connector"
  );

  // Seed open needs
  db.prepare(`
    INSERT INTO needs (id, user_id, title, details, domain, status)
    VALUES (?, ?, ?, ?, ?, 'open')
  `).run(
    "need_seed_1",
    "aarav",
    "Need low-MOQ organic cotton fabric supplier",
    "Starting a small-batch streetwear drop in Mumbai (150–250 tees). Looking for warm intros to reliable mills or sampling studios.",
    "Apparel & Supply Chain"
  );
  db.prepare(`
    INSERT INTO needs (id, user_id, title, details, domain, status)
    VALUES (?, ?, ?, ?, ?, 'open')
  `).run(
    "need_seed_2",
    "meera",
    "Looking for a D2C Meta Ads specialist",
    "Working with an emerging home-decor brand that wants to scale past ₹10L/month revenue.",
    "D2C & Growth"
  );

  // Seed notifications
  db.prepare(`
    INSERT INTO notifications (id, user_id, message, kind)
    VALUES (?, ?, ?, ?)
  `).run(
    uid("ntf"),
    "priya",
    "Aarav Verma (Batch '20) requested a warm intro to your contact Vikram Kulkarni.",
    "action"
  );
  db.prepare(`
    INSERT INTO notifications (id, user_id, message, kind)
    VALUES (?, ?, ?, ?)
  `).run(
    uid("ntf"),
    "aarav",
    "Welcome to Connec Alumni Pilot! Your 4 Layer 1 connections unlock 8 Layer 2 experts.",
    "info"
  );
}
