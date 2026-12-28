# Connec — 1-Page PRD & MVP Spec (Alumni Pilot)

## 1. Product Vision
**Connec** turns a user's real-world trusted contacts into a live, privacy-safe **warm-intro graph**. Instead of cold-DMing strangers on LinkedIn or spamming noisy WhatsApp groups, users see *who in their extended circle can help* and request a structured warm introduction through a mutual friend.

**Initial Wedge:** School alumni networks (1 school, 2–3 adjacent batches first).
- **Why alumni first:** Instant overlapping contact density, built-in trust (*"same school"*), and higher willingness to help.
- **Unfair advantage over LinkedIn Alumni / WhatsApp:** Unlocks not just other alumni, but the **trusted non-alumni contacts** (suppliers, investors, lawyers, operators) sitting one hop behind your classmates.

---

## 2. Layer Model
| Layer | Definition | Visibility |
| :--- | :--- | :--- |
| **Layer 1 (Direct)** | Friends, classmates, seniors/juniors you actually know and connect with mutually. | Full profile, direct messaging/contact, and ability to request intros. |
| **Layer 2 (Extended)** | Contacts of your Layer 1 friends (alumni *or* external experts). | **Blind preview only:** Role/skill tags, city, and mutual connector (`via Priya '19`). No name, phone, or email until double opt-in. |
| **Graduated → Layer 1** | A Layer 2 contact after a completed, positively rated warm intro where both sides agree to connect directly. | Promotes permanently into both users' Layer 1, expanding each network. |

---

## 3. Core User Flow (Clothing Brand Example)
1. **Search / Post a Need:** User searches *"clothing brand"* or *"fabric supplier"*.
2. **Blind Discovery:** App shows Layer 1 matches first, then anonymized Layer 2 paths (e.g., `2 matches via Priya '19 · 1 via Rohan '18`).
3. **Structured Intro Request:** Requester sends a concise card: **Goal**, **Why this match**, and **Time ask** (e.g., 15-min call).
4. **Double Opt-In:**
   - **Step A (Connector):** Layer 1 friend taps **Approve & Forward** or **Quiet Decline** (no awkward notification pressure).
   - **Step B (Layer 2 Target):** Recipient sees the mutual friend's endorsement + ask card, and taps **Accept Intro** or **Pass**.
5. **Outcome & Graduation:** After connecting, both sides mark the intro **Helpful** and can tap **Become Direct Connection (Layer 1)**. Points and Batch Leaderboard update automatically.

---

## 4. Privacy, Trust & Anti-Spam Rules
- **No raw phonebook exposure:** Uploaded/synced contacts are hashed/matched privately; users never browse someone else's full contact list.
- **Double opt-in by default:** Layer 2 identity and contact details stay hidden until *both* the Layer 1 connector and Layer 2 target approve.
- **Connector fatigue guardrails:** Soft weekly cap on outgoing requests per user (e.g., 5/week), one-tap **Snooze / Quiet Decline**, and pre-formatted ask cards.
- **School + Batch verification:** Lightweight badge (`Class of '20`) establishes immediate context.

---

## 5. Gamification & Scoring System
Gamification rewards **trust and helpful outcomes**, never raw intro spam.

| Event | Points | Awarded To |
| :--- | :---: | :--- |
| Layer 1 friend approves & forwards intro | +10 | Connector |
| Layer 2 target accepts the intro | +25 | Connector |
| Intro rated **Helpful** by requester | +40 | Connector (+20 to Helper) |
| Pair **graduates to Layer 1** | +50 | Connector (+15 each to Pair) |
| Bad/spammy intro flagged | -30 | Requester (reputation throttle) |

- **Batch Leaderboard:** Aggregates monthly trusted intros across batches (`Batch '19`, `Batch '20`, etc.) to spark organic school pride.
- **Network Power Map:** Shows each user the skill/industry inventory unlocked by their 1st + 2nd layers (e.g., *Apparel & Supply Chain: 4 · D2C Marketing: 3 · Legal/IP: 2*).
- **Badges:** *First Bridge* (1 completed intro), *Super-Connector* (5+ helpful intros), *Batch Champion* (top connector in batch).

---

## 6. Core Data Model (MVP)
```text
User        (id, name, batch, school, role, city, isAlumni, skills[], connectorScore, snoozed)
Edge        (id, userAId, userBId, origin: 'direct'|'graduated', createdAt)
IntroReq    (id, requesterId, connectorId, targetId, query, note,
             status: 'pending_connector'|'pending_target'|'accepted'|'declined'|'completed'|'graduated',
             helpfulRated, createdAt)
ScoreEvent  (id, userId, batch, eventType, points, introReqId, createdAt)
```

---

## 7. MVP Scope & Launch Playbook
**In-Scope (v1):**
- Onboarding with School/Batch, role, 3 *"I can help with"* tags, and 1 current need.
- Search + blind Layer 2 path preview.
- Structured Intro Request + Double Opt-In + Quiet Decline.
- Graduation to Layer 1.
- Connector Score, Network Power Map, and Batch Leaderboard.

**Out-of-Scope (v1):**
- Public social feed / posts, group chats, algorithmic recommendations, open non-invited signups.

**Zero-to-One Launch (First 30 Days):**
1. Launch inside **1 school, 2–3 adjacent batches**.
2. Seed **20–30 super-connectors** (class reps, fest heads, hostel seniors) first.
3. Facilitate **5–10 real warm intros in Week 1** and highlight the wins in batch groups to drive organic invites.

**North Star Metric:** *Completed helpful warm intros per active user per month* (secondary: *% of accepted intros that graduate to Layer 1*).

---

## 8. Running the Full-Stack MVP
Built with **zero external dependencies** on Node.js 24 (`node:http`, `node:sqlite`, `node:crypto`).

```bash
node server.js
# Open http://localhost:3000
```

Run automated end-to-end API tests:
```bash
node --test tests/api.test.js
```

**Demo accounts (password `connec123`):**
- `aarav@demo.connec` (Batch '20 — Aspiring Founder)
- `priya@demo.connec` (Batch '19 — Connector)
- `rohan@demo.connec` (Batch '18 — Connector)
- `vikram@external.connec` (External Layer 2 Textile Mill Owner)

