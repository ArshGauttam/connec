(function () {
  const TOKEN_KEY = "connec_mvp_token";
  const QUICK_CHIPS = [
    "clothing brand",
    "fabric supplier",
    "D2C marketing",
    "legal",
    "seed funding",
    "shopify",
  ];

  const INDUSTRIES = [
    "Apparel & Supply Chain",
    "D2C & Growth",
    "Retail & E-Commerce",
    "Design & Brand",
    "Tech & Software",
    "AI & Data Science",
    "Finance & Funding",
    "Legal & Compliance",
    "Product & Ops",
    "Manufacturing & Hardware",
    "Logistics & Mobility",
    "Media, PR & Creators",
    "Healthcare & Biotech",
    "Education & EdTech",
    "Real Estate & Construction",
    "Food & Beverage",
    "Consulting & Strategy",
    "Energy & Climate",
    "Travel & Hospitality",
    "Non-Profit & Social Impact",
  ];

  const PREDEFINED_HELP_TAGS = [
    // Startups, Apparel & Physical Products
    { cat: "Startups & Products", key: "clothing brand", label: "Clothing Brand Building", desc: "Launching apparel labels, positioning, sizing, and first drops" },
    { cat: "Startups & Products", key: "fabric supplier", label: "Fabric & Textile Sourcing", desc: "Cotton mills, dyeing units, embroidery, and low-MOQ suppliers" },
    { cat: "Startups & Products", key: "sampling", label: "Sampling & Pattern Making", desc: "Cut-and-sew studios, tech packs, and prototype garments" },
    { cat: "Startups & Products", key: "manufacturing", label: "Product Manufacturing", desc: "OEM/ODM factories, hardware sourcing, and quality checks" },
    { cat: "Startups & Products", key: "packaging", label: "Sustainable Packaging", desc: "Custom boxes, polybags, labels, and eco-friendly unboxing" },
    { cat: "Startups & Products", key: "wholesale", label: "Wholesale & Distribution", desc: "Multi-brand retail buyers, trade shows, and offline stockists" },
    { cat: "Startups & Products", key: "retail", label: "Retail & Merchandising", desc: "Store operations, inventory planning, and pricing strategy" },
    { cat: "Startups & Products", key: "food & beverage", label: "Food, Cafe & FMCG", desc: "Recipes, cloud kitchens, FSSAI compliance, and distributors" },
    { cat: "Startups & Products", key: "import / export", label: "Import, Export & Customs", desc: "Global sourcing, freight forwarders, and export compliance" },

    // Growth, Marketing & Creative
    { cat: "Growth & Creative", key: "d2c marketing", label: "D2C Growth & Marketing", desc: "Customer acquisition, retention loops, and launch playbooks" },
    { cat: "Growth & Creative", key: "meta ads", label: "Performance & Meta Ads", desc: "Paid social campaigns, Google Ads, ROAS, and funnel testing" },
    { cat: "Growth & Creative", key: "seo / organic", label: "SEO & Organic Traffic", desc: "Search rankings, content strategy, and blog growth" },
    { cat: "Growth & Creative", key: "influencer pr", label: "PR & Influencer Partnerships", desc: "Creator seeding, press features, and brand collaborations" },
    { cat: "Growth & Creative", key: "ugc / reels", label: "Content, Reels & UGC", desc: "Short-form video creation and product storytelling" },
    { cat: "Growth & Creative", key: "branding", label: "Brand Identity & Naming", desc: "Visual systems, logo design, typography, and brand voice" },
    { cat: "Growth & Creative", key: "ui / ux design", label: "UI/UX & Product Design", desc: "App interfaces, wireframes, Figma systems, and user research" },
    { cat: "Growth & Creative", key: "photography", label: "Fashion & Product Photography", desc: "Lookbooks, e-commerce shoots, and campaign direction" },
    { cat: "Growth & Creative", key: "events / community", label: "Events & Community Building", desc: "Pop-ups, launches, meetups, and sponsorship intros" },

    // Tech, Product & Data
    { cat: "Tech, Product & AI", key: "web / app dev", label: "Web & Mobile App Development", desc: "Full-stack engineering, React/Next.js, iOS/Android builds" },
    { cat: "Tech, Product & AI", key: "shopify", label: "Shopify & Storefront Setup", desc: "E-commerce stores, checkout UX, and conversion fixes" },
    { cat: "Tech, Product & AI", key: "ai / automation", label: "AI, Agents & Automation", desc: "LLM workflows, WhatsApp bots, and internal automation" },
    { cat: "Tech, Product & AI", key: "data analytics", label: "Data & Analytics", desc: "Dashboards, SQL, cohort analysis, and BI tooling" },
    { cat: "Tech, Product & AI", key: "no-code / mvp", label: "No-Code & Rapid MVP Builds", desc: "Shipping v1 fast with Webflow, Bubble, Airtable, or Zapier" },
    { cat: "Tech, Product & AI", key: "cloud / security", label: "Cloud, DevOps & Security", desc: "Hosting, scaling infrastructure, SOC 2, and pentesting" },
    { cat: "Tech, Product & AI", key: "product strategy", label: "Product Strategy & Ops", desc: "Roadmaps, execution systems, and scaling early teams" },

    // Finance, Legal & Operations
    { cat: "Finance, Legal & Ops", key: "seed funding", label: "Seed Funding & Angels", desc: "Warm investor intros, term sheets, and fundraising prep" },
    { cat: "Finance, Legal & Ops", key: "vc / fundraising", label: "Venture Capital & Grants", desc: "Series A+, institutional funds, and startup grants" },
    { cat: "Finance, Legal & Ops", key: "pitch deck", label: "Pitch Decks & Storytelling", desc: "Structuring investor narratives and financial slides" },
    { cat: "Finance, Legal & Ops", key: "finance / gst", label: "Finance, CFO & GST", desc: "Unit economics, accounting, compliance, and tax setup" },
    { cat: "Finance, Legal & Ops", key: "personal finance", label: "Personal Finance & Investing", desc: "Wealth planning, mutual funds, insurance, and tax advice" },
    { cat: "Finance, Legal & Ops", key: "legal / contracts", label: "Legal & Business Contracts", desc: "Incorporation, founder agreements, and vendor terms" },
    { cat: "Finance, Legal & Ops", key: "trademark / ip", label: "Trademark & IP Protection", desc: "Brand name clearance, Class 25 filings, and IP defense" },
    { cat: "Finance, Legal & Ops", key: "logistics", label: "Logistics & 3PL Shipping", desc: "Warehousing, COD/RTO reduction, and last-mile fulfillment" },

    // Career, Hiring & Education
    { cat: "Career & Education", key: "hiring", label: "Hiring & Talent Referrals", desc: "Recruiting early engineers, designers, and operators" },
    { cat: "Career & Education", key: "job referrals", label: "Job Referrals & Openings", desc: "Internal referrals at startups, big tech, and corporates" },
    { cat: "Career & Education", key: "resume / portfolio", label: "Resume & Portfolio Review", desc: "Honest feedback to stand out in applications" },
    { cat: "Career & Education", key: "interview prep", label: "Interview & Case Prep", desc: "Mock interviews for PM, SWE, consulting, and finance roles" },
    { cat: "Career & Education", key: "career switch", label: "Career Transitions", desc: "Moving industries, leaving corporate, or going solo" },
    { cat: "Career & Education", key: "higher studies", label: "MBA, Masters & Scholarships", desc: "SOP reviews, GMAT/GRE tips, and university alumni insights" },
    { cat: "Career & Education", key: "visa / relocation", label: "Visa & Moving Abroad", desc: "City guides, immigration lawyers, and settling-in tips" },
    { cat: "Career & Education", key: "mentorship", label: "1:1 Career & Founder Mentorship", desc: "Honest feedback, sounding board calls, and guidance" },
    { cat: "Career & Education", key: "public speaking", label: "Public Speaking & Coaching", desc: "Keynotes, panels, media training, and executive presence" },

    // Sales, Business & Spaces
    { cat: "Sales & Local Business", key: "sales / b2b", label: "B2B Sales & Partnerships", desc: "Enterprise outreach, closing deals, and channel intros" },
    { cat: "Sales & Local Business", key: "freelancing", label: "Freelancing & Agencies", desc: "Pricing retainers, winning clients, and managing projects" },
    { cat: "Sales & Local Business", key: "real estate", label: "Real Estate & Rentals", desc: "Trusted brokers, office/studio leases, and property advice" },
    { cat: "Sales & Local Business", key: "interiors / arch", label: "Interiors & Architecture", desc: "Store fit-outs, home renovations, and trusted contractors" },
    { cat: "Sales & Local Business", key: "travel / local", label: "Travel & City Guides", desc: "Local recommendations, stays, and trusted regional contacts" },

    // Health, Wellness & Life
    { cat: "Health & Personal Life", key: "healthcare / doctors", label: "Trusted Doctors & Hospitals", desc: "Second opinions, specialists, and verified clinic referrals" },
    { cat: "Health & Personal Life", key: "fitness / nutrition", label: "Fitness & Nutrition", desc: "Coaches, dieticians, strength plans, and sports recovery" },
    { cat: "Health & Personal Life", key: "mental wellness", label: "Therapy & Mental Wellness", desc: "Confidential recommendations for therapists and coaches" },
    { cat: "Health & Personal Life", key: "home / repairs", label: "Home Services & Repairs", desc: "Vetted electricians, mechanics, movers, and local helpers" },
    { cat: "Health & Personal Life", key: "weddings / family", label: "Weddings, Family & Parenting", desc: "Vendors, schools, childcare, and milestone planning" },
  ];

  let signupTagFilter = "";

  const selectedSignupTags = new Set();

  const ROLE_GROUPS = [
    {
      group: "Founders & Leadership",
      roles: ["Founder / Co-Founder", "CEO / Managing Director", "Angel Investor / VC", "Business Owner", "Family Business Operator", "Board Advisor / Mentor"],
    },
    {
      group: "Product, Tech & AI",
      roles: ["Product Manager", "Software Engineer", "Full-Stack / App Developer", "AI / ML Engineer", "Data Scientist / Analyst", "CTO / VP Engineering", "Shopify / E-Commerce Developer"],
    },
    {
      group: "Marketing, Growth & Sales",
      roles: ["D2C Brand Operator", "Growth / Performance Marketer", "PR & Influencer Lead", "Content / Reels Creator", "Sales / Business Development", "Partnerships Manager"],
    },
    {
      group: "Design & Creative",
      roles: ["Brand / Graphic Designer", "UI/UX Designer", "Creative Director", "Fashion / Apparel Designer", "Photographer / Videographer", "Architect / Interior Designer"],
    },
    {
      group: "Operations & Supply Chain",
      roles: ["Supply Chain / Sourcing Lead", "Manufacturer / Factory Owner", "Textile / Fabric Supplier", "Retail & Merchandising Lead", "Logistics / 3PL Manager", "Operations Manager"],
    },
    {
      group: "Finance, Legal & Consulting",
      roles: ["CFO / Finance Lead", "Chartered Accountant / GST Advisor", "Corporate / Startup Lawyer", "IP & Trademark Attorney", "Management Consultant", "Investment Banker"],
    },
    {
      group: "Career, Health & Other",
      roles: ["Doctor / Healthcare Specialist", "HR / Talent Recruiter", "Educator / Professor", "Student / Recent Graduate", "Freelancer / Agency Owner", "Non-Profit / Social Sector"],
    },
  ];

  let institutionsData = { schools: [], colleges: [] };

  async function loadInstitutions() {
    try {
      const res = await fetch("/data/institutions.json");
      if (res.ok) institutionsData = await res.json();
    } catch {
      // fallback keeps free-text input working offline
    }
    const sDl = document.getElementById("schoolSuggestions");
    if (sDl) sDl.innerHTML = (institutionsData.schools || []).map((n) => `<option value="${escapeHtml(n)}"></option>`).join("");
    const cDl = document.getElementById("collegeSuggestions");
    if (cDl) cDl.innerHTML = (institutionsData.colleges || []).map((n) => `<option value="${escapeHtml(n)}"></option>`).join("");
  }

  function populateSignupPickers() {
    loadInstitutions();
    // Batches from 2026 down to 1960
    const batchSel = document.getElementById("suBatch");
    const cBatchSel = document.getElementById("suCollegeBatch");
    const pBatchSel = document.getElementById("profCollegeBatch");
    const years = [];
    for (let y = 2026; y >= 1960; y--) {
      years.push(`<option value="Batch ${y}" ${y === 2020 ? "selected" : ""}>Batch ${y}</option>`);
    }
    const collegeYears = [];
    for (let y = 2026; y >= 1960; y--) {
      collegeYears.push(`<option value="Batch ${y}" ${y === 2024 ? "selected" : ""}>Batch ${y}</option>`);
    }
    if (batchSel) batchSel.innerHTML = years.join("");
    if (cBatchSel) cBatchSel.innerHTML = collegeYears.join("");
    if (pBatchSel) pBatchSel.innerHTML = collegeYears.join("");

    // Current Role grouped dropdown + custom option
    const roleSel = document.getElementById("suRole");
    if (roleSel) {
      roleSel.innerHTML =
        ROLE_GROUPS.map(
          (g) =>
            `<optgroup label="${escapeHtml(g.group)}">` +
            g.roles.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join("") +
            `</optgroup>`
        ).join("") + `<option value="__custom__">+ Other / Type Custom Role</option>`;
      roleSel.onchange = () => {
        document.getElementById("suCustomRoleWrap").classList.toggle("hidden", roleSel.value !== "__custom__");
      };
    }

    // Industries / Domains dropdowns (signup + profile)
    const domainOptions =
      INDUSTRIES.map((ind) => `<option value="${ind}">${ind}</option>`).join("") +
      `<option value="__custom__">+ Other / Add Custom Industry</option>`;
    const suDom = document.getElementById("suDomain");
    if (suDom) {
      suDom.innerHTML = domainOptions;
      suDom.onchange = () => {
        document.getElementById("suCustomDomainWrap").classList.toggle("hidden", suDom.value !== "__custom__");
      };
    }
    const profDom = document.getElementById("profDomain");
    if (profDom) {
      profDom.innerHTML = INDUSTRIES.map((ind) => `<option value="${ind}">${ind}</option>`).join("");
    }
  }

  function renderSkillSuggestions() {
    const input = document.getElementById("suSkills");
    const box = document.getElementById("suSkillSuggestions");
    if (!input || !box) return;
    const parts = input.value.split(",");
    const activeToken = parts[parts.length - 1].trim().toLowerCase();
    const alreadyTyped = new Set(parts.slice(0, -1).map((s) => s.trim().toLowerCase()).filter(Boolean));

    const matches = PREDEFINED_HELP_TAGS.filter((item) => {
      if (alreadyTyped.has(item.key)) return false;
      if (!activeToken) return true;
      return `${item.cat} ${item.key} ${item.label} ${item.desc}`.toLowerCase().includes(activeToken);
    }).slice(0, 7);

    if (!matches.length) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML = matches
      .map(
        (item) => `
        <button type="button" class="sug-row" data-sug-key="${escapeHtml(item.key)}">
          <div class="sug-title">
            <span>${escapeHtml(item.label)}</span>
            <span class="sug-cat">${escapeHtml(item.cat)}</span>
          </div>
          <div class="sug-desc">${escapeHtml(item.desc)}</div>
        </button>`
      )
      .join("");
  }

  let token = localStorage.getItem(TOKEN_KEY) || "";
  let currentUser = null;
  let searchQuery = "clothing brand";
  let externalOnly = false;
  let selectedNodeId = null;
  let pendingIntroTarget = null;
  const discoverCache = new Map();
  const needsCache = new Map();
  const introCache = new Map();
  let activeChatIntro = null;
  let demoMode = true;
  let lastPowerMap = [];
  let lastBatchRank = null;
  let lastShareText = "";

  async function api(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function toast(msg) {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------- Auth Flow ----------
  function pairBadge(otherInitial) {
    const ch = escapeHtml((otherInitial || "?").trim().charAt(0).toUpperCase() || "?");
    return `<div class="pair-badge" aria-hidden="true"><span class="pb-you">Y</span><span class="pb-other">${ch}</span></div>`;
  }

  async function loadConfig() {
    try {
      const cfg = await api("/api/config");
      demoMode = Boolean(cfg.demoMode);
    } catch {
      demoMode = false;
    }
    const toggleBtn = document.getElementById("toggleDemoBtn");
    if (toggleBtn) toggleBtn.classList.toggle("hidden", !demoMode);
    const headerSel = document.getElementById("headerRoleSelect");
    if (headerSel) headerSel.classList.toggle("hidden", !demoMode);
  }

  async function loadDemoAccounts() {
    if (!demoMode) return;
    try {
      const { accounts } = await api("/api/demo-accounts");
      const grid = document.getElementById("demoAccountGrid");
      grid.innerHTML = accounts
        .map(
          (a) =>
            `<button type="button" class="demo-chip" data-email="${escapeHtml(a.email)}">${escapeHtml(a.name.split(" ")[0])} (${escapeHtml(a.isAlumni ? a.batch : "External")})</button>`
        )
        .join("");
    } catch (_) {
      // ignore
    }
  }

  function showAuth() {
    document.getElementById("authView").classList.remove("hidden");
    document.getElementById("appView").classList.add("hidden");
    loadDemoAccounts();
  }

  function showApp() {
    document.getElementById("authView").classList.add("hidden");
    document.getElementById("appView").classList.remove("hidden");
  }

  async function populateHeaderSwitcher() {
    const sel = document.getElementById("headerRoleSelect");
    if (!sel) return;
    if (!demoMode) {
      sel.classList.add("hidden");
      return;
    }
    try {
      const { accounts } = await api("/api/demo-accounts");
      const alumni = accounts.filter((a) => a.isAlumni);
      const external = accounts.filter((a) => !a.isAlumni);
      sel.innerHTML =
        `<optgroup label="Alumni (${alumni.length})">` +
        alumni
          .map(
            (a) =>
              `<option value="${escapeHtml(a.email)}" ${currentUser && currentUser.id === a.id ? "selected" : ""}>${escapeHtml(a.name)} (${escapeHtml(a.batch)})</option>`
          )
          .join("") +
        `</optgroup><optgroup label="External Experts (${external.length})">` +
        external
          .map(
            (a) =>
              `<option value="${escapeHtml(a.email)}" ${currentUser && currentUser.id === a.id ? "selected" : ""}>${escapeHtml(a.name)} (External)</option>`
          )
          .join("") +
        `</optgroup>`;
    } catch (_) {
      // ignore
    }
  }

  async function bootstrap() {
    await loadConfig();
    if (!token) return showAuth();
    try {
      const { user } = await api("/api/me");
      currentUser = user;
      selectedNodeId = user.id;
      showApp();
      renderHeader();
      populateHeaderSwitcher();
      renderChips();
      document.getElementById("searchInput").value = searchQuery;
      await refreshAll();
    } catch {
      token = "";
      localStorage.removeItem(TOKEN_KEY);
      showAuth();
    }
  }

  function renderHeader() {
    if (!currentUser) return;
    const sb = document.getElementById("sidebarUserInfo");
    if (sb) {
      sb.innerHTML = `<strong>${escapeHtml(currentUser.name)}</strong><br/>${escapeHtml(currentUser.batch)} · ${currentUser.score} pts`;
    }

    const nb = document.getElementById("notifBadge");
    if (nb) {
      nb.textContent = currentUser.unreadNotifications;
      nb.classList.toggle("hidden", currentUser.unreadNotifications === 0);
    }

    const ib = document.getElementById("inboxBadge");
    if (ib) {
      ib.textContent = currentUser.pendingActions;
      ib.classList.toggle("hidden", currentUser.pendingActions === 0);
    }

    const bib = document.getElementById("bottomInboxBadge");
    if (bib) {
      bib.textContent = currentUser.pendingActions;
      bib.classList.toggle("hidden", currentUser.pendingActions === 0);
    }

    // Hydrate profile hero & form
    renderOnboardingChecklist();
    const initials = currentUser.name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const avatarEl = document.getElementById("profileAvatar");
    if (avatarEl) {
      avatarEl.textContent = initials;
      document.getElementById("profileName").textContent = currentUser.name;
      const eduParts = [`${currentUser.school} · ${currentUser.batch}`];
      if (currentUser.college) eduParts.push(`${currentUser.college}${currentUser.collegeBatch ? ` · ${currentUser.collegeBatch}` : ""}`);
      document.getElementById("profileBatchBadge").textContent = eduParts.join("  |  ");
      const orgLine = currentUser.organization ? ` at ${currentUser.organization}${currentUser.shareOrg ? "" : " (Private)"}` : "";
      document.getElementById("profileHeadline").textContent = `${currentUser.role}${orgLine} · ${currentUser.city} · ${currentUser.domain}`;
      document.getElementById("profileStats").innerHTML = `
        <div class="pstat"><div class="pstat-val">${currentUser.layer1Count}</div><div class="pstat-lbl">Layer 1</div></div>
        <div class="pstat"><div class="pstat-val">${currentUser.layer2Count}</div><div class="pstat-lbl">Layer 2</div></div>
        <div class="pstat"><div class="pstat-val">${currentUser.score}</div><div class="pstat-lbl">Score</div></div>
        <div class="pstat"><div class="pstat-val">${currentUser.invitesLeft}</div><div class="pstat-lbl">Invites</div></div>
      `;
    }

    const ps = document.getElementById("profSchool");
    if (ps) ps.value = currentUser.school || "";
    const pc = document.getElementById("profCollege");
    if (pc) pc.value = currentUser.college || "";
    const pcb = document.getElementById("profCollegeBatch");
    if (pcb) pcb.value = currentUser.collegeBatch || "";
    document.getElementById("profRole").value = currentUser.role;
    document.getElementById("profOrg").value = currentUser.organization || "";
    document.getElementById("profShareOrg").checked = Boolean(currentUser.shareOrg);
    document.getElementById("profCity").value = currentUser.city;
    document.getElementById("profDomain").value = currentUser.domain;
    document.getElementById("profSkills").value = (currentUser.skills || []).join(", ");
    document.getElementById("profSnoozed").checked = Boolean(currentUser.snoozed);
  }

  async function refreshMe() {
    const { user } = await api("/api/me");
    currentUser = user;
    renderHeader();
  }

  function renderChips() {
    const el = document.getElementById("quickChips");
    const q = searchQuery.trim().toLowerCase();
    el.innerHTML = QUICK_CHIPS.map(
      (c) => `<button type="button" class="chip ${q === c.toLowerCase() ? "active" : ""}" data-chip="${c}">${c}</button>`
    ).join("");
  }

  // ---------- Discover ----------
  async function loadDiscover() {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (externalOnly) params.set("external", "true");

    const data = await api(`/api/discover?${params.toString()}`);
    const notice = document.getElementById("discoverNotice");
    if (searchQuery.trim()) {
      notice.classList.remove("hidden");
      notice.innerHTML = `Matches for <strong>"${escapeHtml(searchQuery)}"</strong>: <strong>${data.layer1.length}</strong> direct (Layer 1) and <strong>${data.layer2.length}</strong> blind Layer 2 paths.`;
    } else {
      notice.classList.add("hidden");
    }

    const container = document.getElementById("discoverResults");
    if (!data.layer1.length && !data.layer2.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div><strong>No matches yet for ${searchQuery.trim() ? `"${escapeHtml(searchQuery)}"` : "your circle"}.</strong></div>
          <div class="muted" style="margin-top:4px;">Invite a classmate or post an Open Need so your Layer 1 &amp; Layer 2 circle can help you!</div>
          <div class="empty-state-actions">
            ${searchQuery.trim() ? `<button type="button" class="btn btn-ghost btn-sm" id="emptyClearSearchBtn">Clear Search</button>` : ""}
            <button type="button" class="btn btn-primary btn-sm" data-onboard-go="profile">Invite a Classmate</button>
            <button type="button" class="btn btn-ghost btn-sm" data-onboard-go="need">Post an Open Need</button>
          </div>
        </div>`;
      const clr = document.getElementById("emptyClearSearchBtn");
      if (clr) clr.onclick = () => document.getElementById("clearSearchBtn").click();
      return;
    }

    let html = "";
    if (data.layer1.length) {
      html += `<div><div class="group-title">Direct contacts · Layer 1 (${data.layer1.length})</div><div class="card-grid">`;
      html += data.layer1
        .map(
          (u) => `
          <div class="person-card">
            <div>
              <div class="person-name">${escapeHtml(u.name)}</div>
              <div class="person-role">${escapeHtml(u.role)}${u.organization ? ` · ${escapeHtml(u.organization)}` : ""} · ${escapeHtml(u.city)}</div>
            </div>
            <div class="path-pills">
              <span class="pp-you">You</span>
              <span class="pp-dash"></span>
              <span class="pp-mid">${u.origin === "graduated" ? "Graduated" : "Direct"}</span>
              <span class="pp-dash"></span>
              <span class="pp-hidden">${escapeHtml(u.batch)}</span>
            </div>
            <div class="tag-row">${(u.skills || []).slice(0, 3).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}</div>
          </div>`
        )
        .join("");
      html += `</div></div>`;
    }

    if (data.layer2.length) {
      discoverCache.clear();
      html += `<div><div class="group-title">Two steps away · Layer 2 (${data.layer2.length})</div><div class="card-grid">`;
      html += data.layer2
        .map((u) => {
          discoverCache.set(u.targetId, u);
          const firstCon = u.connectors[0];
          const labelMap = {
            pending_connector: "Pending connector →",
            pending_target: "Waiting on expert →",
            accepted: "You’re connected →",
            completed: "Open chat →",
            graduated: "Layer 1 connected →",
          };
          const actionHtml = u.existingIntro
            ? `<button class="btn btn-outline btn-block" data-goto-inbox="1">${labelMap[u.existingIntro.status] || "View in inbox →"}</button>`
            : `<button class="btn btn-primary btn-block" data-request-id="${escapeHtml(u.targetId)}">Ask ${escapeHtml(firstCon.name.split(" ")[0])} for an intro</button>`;

          return `
            <div class="person-card">
              <div>
                <div class="person-name">${escapeHtml(u.revealed ? u.displayName : u.blindTitle)}</div>
                <div class="person-role">${escapeHtml(u.domain)}${u.revealed ? ` · ${escapeHtml(u.city)}` : ", hidden until approved"}</div>
              </div>
              <div class="path-pills">
                <span class="pp-you">You</span>
                <span class="pp-dash"></span>
                <span class="pp-mid">${escapeHtml(firstCon.name.split(" ")[0])}</span>
                <span class="pp-dash"></span>
                <span class="pp-hidden">${u.revealed ? escapeHtml(u.displayName.split(" ")[0]) : "Hidden"}</span>
              </div>
              ${actionHtml}
            </div>`;
        })
        .join("");
      html += `</div></div>`;
    }
    container.innerHTML = html;
  }

  function renderOnboardingChecklist() {
    const el = document.getElementById("onboardingCard");
    if (!el || !currentUser) return;
    if (localStorage.getItem("connec_hide_onboard") === "1") {
      el.classList.add("hidden");
      return;
    }
    const step1Done = currentUser.layer1Count >= 2;
    const step2Done = currentUser.layer2Count >= 1;
    const step3Done = currentUser.weeklyUsed >= 1;
    if (step1Done && step2Done && step3Done) {
      el.classList.add("hidden");
      return;
    }
    const doneCount = [step1Done, step2Done, step3Done].filter(Boolean).length;
    el.classList.remove("hidden");
    el.innerHTML = `
      <div class="onboard-head">
        <div>
          <div class="onboard-title">Quick Start · ${doneCount}/3 done</div>
          <div class="muted">Follow these 3 quick steps to unlock the power of your alumni circle.</div>
        </div>
        <button type="button" class="icon-btn" id="dismissOnboardBtn" aria-label="Dismiss guide">✕</button>
      </div>
      <div class="onboard-steps">
        <div class="onboard-step ${step1Done ? "done" : ""}">
          <span>${step1Done ? "✓" : "1."} Invite classmates to Layer 1</span>
          ${step1Done ? "" : `<button type="button" class="btn btn-primary btn-sm" data-onboard-go="profile">Invite</button>`}
        </div>
        <div class="onboard-step ${step2Done ? "done" : ""}">
          <span>${step2Done ? "✓" : "2."} Sync &amp; tag phone contacts</span>
          ${step2Done ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-onboard-go="sync">Contacts</button>`}
        </div>
        <div class="onboard-step ${step3Done ? "done" : ""}">
          <span>${step3Done ? "✓" : "3."} Post what you need help with</span>
          ${step3Done ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-onboard-go="need">Post Need</button>`}
        </div>
      </div>
    `;
    const dis = document.getElementById("dismissOnboardBtn");
    if (dis) {
      dis.onclick = () => {
        localStorage.setItem("connec_hide_onboard", "1");
        el.classList.add("hidden");
      };
    }
  }

  // ---------- Open Needs (2-layer circle + voluntary help) ----------
  let pendingOfferNeed = null;

  async function loadNeeds() {
    const { needs } = await api("/api/needs");
    const el = document.getElementById("needsList");
    if (!needs.length) {
      el.innerHTML = `
        <div class="empty-state">
          <div><strong>No open needs in your circle yet.</strong></div>
          <div class="muted" style="margin-top:4px;">Ask what you're stuck on — your Layer 1 &amp; Layer 2 network can volunteer or recommend someone!</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-primary btn-sm" data-onboard-go="need">+ Post Your First Need</button>
          </div>
        </div>`;
      return;
    }
    needsCache.clear();
    el.innerHTML = needs
      .map((n) => {
        needsCache.set(n.id, n);
        const relBadge =
          n.relation === "self"
            ? `<span class="badge badge-grad">Your Need</span>`
            : n.relation === "layer1"
            ? `<span class="badge badge-l1">Layer 1 Direct</span>`
            : `<span class="badge badge-l2">Layer 2 · via ${escapeHtml(n.connectorName)}</span>`;

        let actionHtml = "";
        if (n.relation === "self" && n.status === "open") {
          actionHtml = `<button class="btn btn-ghost btn-sm" data-solve-need="${n.id}">Mark Solved</button>`;
        } else if (n.relation !== "self" && n.status === "open") {
          if (n.alreadyOffered) {
            actionHtml = `<button class="btn btn-ghost btn-sm" data-goto-inbox="1">Offered · View in Inbox →</button>`;
          } else {
            actionHtml = `
              <button class="btn btn-primary btn-sm" data-offer-need-id="${escapeHtml(n.id)}">Offer to Help</button>
              <button class="btn btn-ghost btn-sm" data-recommend-need-id="${escapeHtml(n.id)}">Recommend Someone</button>
              <button class="btn btn-ghost btn-sm" data-switch-user-id="${escapeHtml(n.userId)}">Switch to Author →</button>`;
          }
        }

        return `
        <div class="need-card">
          <div>
            ${pairBadge(n.relation === "self" ? "Y" : n.authorName)}
            <div class="person-name" style="font-size:18px;">${escapeHtml(n.title)}</div>
            <div class="person-role">${escapeHtml(n.domain)}, ${escapeHtml(n.relation === "layer2" && !n.revealed ? `via ${n.connectorName}` : n.authorName)}</div>
          </div>
          <p class="muted">${escapeHtml(n.details)}</p>
          ${actionHtml ? `<div class="intro-actions">${actionHtml}</div>` : ""}
        </div>`;
      })
      .join("");
  }

  // ---------- Intro Inbox ----------
  async function loadInbox() {
    const { intros } = await api("/api/intros");
    const el = document.getElementById("inboxContent");
    if (!intros.length) {
      el.innerHTML = `
        <div class="empty-state">
          <div><strong>Your warm-intro inbox is clear.</strong></div>
          <div class="muted" style="margin-top:4px;">When you request an intro or vouch for a classmate, every step appears right here.</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-primary btn-sm" data-onboard-go="discover">Find Someone in Discover</button>
          </div>
        </div>`;
      return;
    }
    const order = ["pending_connector", "pending_target", "accepted", "completed", "graduated"];
    introCache.clear();
    el.innerHTML = intros
      .map((intro) => {
        introCache.set(intro.id, intro);
        const curIdx = order.indexOf(intro.status);
        const stepper =
          intro.status === "declined"
            ? `<span class="step-pill declined">Quietly Declined</span>`
            : ["1. Connector", "2. L2 Opt-In", "3. Unlocked", "4. Rated", "5. Layer 1"]
                .map((lbl, idx) => {
                  const cls = idx < curIdx || intro.status === "graduated" ? "done" : idx === curIdx ? "current" : "";
                  return `<span class="step-pill ${cls}">${lbl}</span>`;
                })
                .join("");

        let actions = "";
        if (intro.status === "pending_connector") {
          if (intro.myRole === "connector") {
            actions = `
              <button class="btn btn-primary btn-sm" data-intro-act="approve_connector" data-id="${intro.id}">Approve &amp; Forward (+10 pts)</button>
              <button class="btn btn-danger btn-sm" data-intro-act="decline" data-id="${intro.id}">Quiet Decline</button>`;
          } else {
            actions = `
              <span class="muted">Waiting for <strong>${escapeHtml(intro.connector.name)}</strong> to approve.</span>
              <button class="btn btn-ghost btn-sm" data-switch-user-id="${escapeHtml(intro.connector.id)}">Switch to ${escapeHtml(intro.connector.name.split(" ")[0])} →</button>`;
          }
        } else if (intro.status === "pending_target") {
          if (intro.myRole === "target") {
            actions = `
              <button class="btn btn-amber btn-sm" data-intro-act="accept_target" data-id="${intro.id}">Accept Intro (Unlock Identity)</button>
              <button class="btn btn-danger btn-sm" data-intro-act="decline" data-id="${intro.id}">Pass</button>`;
          } else {
            actions = `
              <span class="muted">Waiting for Layer 2 target to opt in.</span>
              <button class="btn btn-ghost btn-sm" data-switch-user-id="${escapeHtml(intro.target.id)}">Switch to L2 Target →</button>`;
          }
        } else if (intro.status === "accepted") {
          const waText = `Hi ${intro.target.displayName}, ${intro.connector.name} introduced us via Connec regarding: ${intro.goal}`;
          const waHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;
          const chatBtns = `
            <button class="btn btn-ghost btn-sm" data-open-chat="${intro.id}">Icebreaker Chat</button>
            <a class="btn btn-ghost btn-sm" style="text-decoration:none;" href="${waHref}" target="_blank" rel="noopener">WhatsApp ↗</a>`;
          if (intro.myRole === "requester") {
            actions = `${chatBtns}<button class="btn btn-primary btn-sm" data-intro-act="rate_helpful" data-id="${intro.id}">Mark Helpful (+40 / +20)</button>`;
          } else {
            actions = `
              ${chatBtns}
              <button class="btn btn-ghost btn-sm" data-switch-user-id="${escapeHtml(intro.requester.id)}">Switch to ${escapeHtml(intro.requester.name.split(" ")[0])} →</button>`;
          }
        } else if (intro.status === "completed") {
          const waText = `Hi ${intro.target.displayName}, following up from our Connec intro via ${intro.connector.name}!`;
          const chatBtns = `
            <button class="btn btn-ghost btn-sm" data-open-chat="${intro.id}">Icebreaker Chat</button>
            <a class="btn btn-ghost btn-sm" style="text-decoration:none;" href="https://wa.me/?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">WhatsApp ↗</a>`;
          if (intro.myRole === "requester" || intro.myRole === "target") {
            actions = `${chatBtns}<button class="btn btn-primary btn-sm" data-intro-act="graduate" data-id="${intro.id}">Graduate to Direct Layer 1 (+50 bonus)</button>`;
          } else {
            actions = `${chatBtns}<span class="badge badge-l1">Rated Helpful! Pair can now graduate to Layer 1.</span>`;
          }
        } else if (intro.status === "graduated") {
          const waText = `Hey! Glad we connected directly on Connec via ${intro.connector.name}.`;
          actions = `
            <button class="btn btn-ghost btn-sm" data-open-chat="${intro.id}">Icebreaker Chat</button>
            <a class="btn btn-ghost btn-sm" style="text-decoration:none;" href="https://wa.me/?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">WhatsApp ↗</a>
            <span class="badge badge-grad">✓ Layer 1 Connected</span>`;
        }

        return `
          <div class="intro-card">
            <div class="intro-top">
              <div>
                <strong>${escapeHtml(intro.goal)}</strong>
                <div class="intro-chain">
                  ${escapeHtml(intro.requester.name)} (${escapeHtml(intro.requester.batch)}) → <strong>${escapeHtml(intro.connector.name)}</strong> → ${escapeHtml(intro.target.displayName)}
                  ${intro.target.email ? `· <code>${escapeHtml(intro.target.email)}</code>` : ""}
                </div>
              </div>
              <div class="stepper">${stepper}</div>
            </div>
            <div class="intro-body">
              <strong>${escapeHtml(intro.timeAsk)}:</strong> ${escapeHtml(intro.note)}
            </div>
            ${intro.connectorNote ? `<div class="path-line" style="margin-top:0;"><strong>${escapeHtml(intro.connector.name)} vouches:</strong> “${escapeHtml(intro.connectorNote)}”</div>` : ""}
            <div class="intro-actions">${actions}</div>
          </div>`;
      })
      .join("");
  }

  // ---------- Network ----------
  async function loadNetwork() {
    const { nodes, edges, powerMap } = await api("/api/network");
    const svg = document.getElementById("networkSvg");
    // Widen viewBox slightly so side tags never clip
    svg.setAttribute("viewBox", "0 0 760 460");
    const cx = 380, cy = 230, r1 = 112, r2 = 188;
    const coords = {};
    const l1 = nodes.filter((n) => n.layer === 1);
    const l2 = nodes.filter((n) => n.layer === 2);

    const meNode = nodes.find((n) => n.layer === 0);
    if (meNode) coords[meNode.id] = { x: cx, y: cy };
    l1.forEach((n, i) => {
      const ang = (i / Math.max(l1.length, 1)) * Math.PI * 2 - Math.PI / 2;
      coords[n.id] = { x: cx + r1 * Math.cos(ang), y: cy + r1 * Math.sin(ang) };
    });
    l2.forEach((n, i) => {
      const ang = (i / Math.max(l2.length, 1)) * Math.PI * 2 - Math.PI / 3;
      coords[n.id] = { x: cx + r2 * Math.cos(ang), y: cy + r2 * Math.sin(ang) };
    });

    // Subtle concentric orbit rings
    const ringsSvg = `
      <circle cx="${cx}" cy="${cy}" r="${r1}" fill="none" stroke="#e2e2e2" stroke-width="1" stroke-dasharray="3 6" />
      <circle cx="${cx}" cy="${cy}" r="${r2}" fill="none" stroke="#e2e2e2" stroke-width="1" stroke-dasharray="2 7" opacity="0.9" />
      <circle class="graph-pulse" cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#000000" stroke-width="2" />
      <circle class="graph-pulse delay" cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#000000" stroke-width="1.5" />
    `;

    // Connected node set for selected highlight
    const connectedIds = new Set([selectedNodeId]);
    edges.forEach((e) => {
      if (e.a === selectedNodeId) connectedIds.add(e.b);
      if (e.b === selectedNodeId) connectedIds.add(e.a);
    });

    const edgesSvg = edges
      .map((e) => {
        const p1 = coords[e.a], p2 = coords[e.b];
        if (!p1 || !p2) return "";
        const isMe = e.a === currentUser.id || e.b === currentUser.id;
        const isSelectedEdge = e.a === selectedNodeId || e.b === selectedNodeId;
        const color = isMe ? "#000000" : "#555555";
        const flowCls = isMe ? "flow" : "flow-slow";
        const activeCls = isSelectedEdge ? "active-path" : "";
        const dimCls = selectedNodeId && selectedNodeId !== currentUser.id && !isSelectedEdge ? "dimmed" : "";
        return `<line class="graph-edge ${flowCls} ${activeCls} ${dimCls}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="${isMe ? 2.4 : 1.5}" />`;
      })
      .join("");

    const shortTag = (n) => {
      const raw = (n.skills && n.skills[0]) || (n.domain ? n.domain.split("&")[0].trim() : "");
      return raw.length > 15 ? raw.slice(0, 14) + "…" : raw;
    };

    const nodesSvg = nodes
      .map((n, idx) => {
        const p = coords[n.id];
        const isL2Blind = n.layer === 2 && !n.revealed;
        const fill = isL2Blind ? "#ffffff" : "#000000";
        const stroke = isL2Blind ? "#000000" : "#000000";
        const textFill = isL2Blind ? "#000000" : "#ffffff";
        const dashNode = isL2Blind ? `stroke-dasharray="4 3"` : "";
        const r = n.layer === 0 ? 24 : n.layer === 1 ? 18 : 14;
        const isSelected = selectedNodeId === n.id;
        const dimCls = selectedNodeId && selectedNodeId !== currentUser.id && !connectedIds.has(n.id) ? "dimmed" : "";
        const delay = (idx * 0.35).toFixed(2);

        let tagSvg = "";
        if (n.layer !== 0) {
          const tagText = shortTag(n);
          const onRight = p.x >= cx;
          const pillW = Math.max(58, tagText.length * 5.8 + 16);
          const pillX = onRight ? p.x + r + 8 : p.x - r - 8 - pillW;
          const pillY = p.y - 9.5;
          const pillFill = isL2Blind ? "#ffffff" : "#000000";
          const pillText = isL2Blind ? "#000000" : "#ffffff";
          const pillDash = isL2Blind ? `stroke-dasharray="3 2"` : "";
          tagSvg = `
            <rect x="${pillX}" y="${pillY}" width="${pillW}" height="19" rx="9.5" fill="${pillFill}" stroke="#000000" stroke-width="1.4" ${pillDash}></rect>
            <text class="graph-tag-pill" x="${pillX + pillW / 2}" y="${pillY + 12.6}" text-anchor="middle" fill="${pillText}">${escapeHtml(tagText)}</text>
          `;
        }

        const selRing = isSelected && n.layer !== 0
          ? `<circle class="graph-pulse" cx="${p.x}" cy="${p.y}" r="${r + 3}" fill="none" stroke="#000000" stroke-width="1.8" />`
          : "";

        const dotChar = n.layer === 0 ? "You" : isL2Blind ? "?" : n.label.charAt(0).toUpperCase();

        return `
          <g class="graph-node ${dimCls}" data-node="${n.id}">
            <g class="graph-node-inner" style="animation-delay:${delay}s;">
              ${selRing}
              <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.8 : 1.6}" ${dashNode}></circle>
              <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="${n.layer === 0 ? 11 : 12}" font-weight="800" fill="${textFill}">${escapeHtml(dotChar)}</text>
              ${tagSvg}
            </g>
          </g>`;
      })
      .join("");

    svg.innerHTML = ringsSvg + edgesSvg + nodesSvg;

    const sel = nodes.find((n) => n.id === selectedNodeId) || meNode;
    if (sel) {
      const skillTags = (sel.skills || []).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join(" ");
      document.getElementById("nodeDetail").innerHTML = `<strong>${escapeHtml(sel.displayName)}</strong> (${escapeHtml(sel.batch)}) · ${escapeHtml(sel.role)} in ${escapeHtml(sel.city)} · <em>${escapeHtml(sel.domain)}</em>${skillTags ? `<div class="tag-row" style="margin-top:6px;">${skillTags}</div>` : ""}`;
    }

    lastPowerMap = powerMap || [];
    const maxVal = Math.max(...powerMap.map((p) => p.count), 1);
    document.getElementById("powerMap").innerHTML = powerMap.length
      ? powerMap
          .map(
            (p) => `
          <div>
            <div class="power-label"><span>${escapeHtml(p.domain)}</span><span>${p.count}</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((p.count / maxVal) * 100)}%"></div></div>
          </div>`
          )
          .join("")
      : `<div class="muted">Sync contacts to populate your Power Map.</div>`;
    renderNetworkPowerCard();
  }

  function renderNetworkPowerCard() {
    const el = document.getElementById("networkPowerCard");
    if (!el || !currentUser) return;
    const topDomains = lastPowerMap.slice(0, 3);
    const totalDomains = lastPowerMap.length;
    const rankLabel = lastBatchRank ? `${currentUser.batch} #${lastBatchRank}` : currentUser.batch;

    lastShareText = `My Connec alumni circle (${currentUser.school} · ${currentUser.batch}) unlocks ${currentUser.layer2Count} Layer 2 experts across ${totalDomains} industries! Top strengths: ${topDomains.map((d) => d.domain).join(", ") || "growing daily"}. Score: ${currentUser.score} pts. Join via Connec: ${window.location.origin}/?invite=DPS-FOUNDER-1`;
    const waBtn = document.getElementById("sharePowerWaBtn");
    if (waBtn) waBtn.href = `https://wa.me/?text=${encodeURIComponent(lastShareText)}`;

    el.innerHTML = `
      <div class="pc-top">
        <div class="pc-brand"><span class="pc-mark">C</span><span>Connec · Power Card</span></div>
        <span class="pc-rank-pill">${escapeHtml(rankLabel)}</span>
      </div>
      <div>
        <div class="pc-name">${escapeHtml(currentUser.name)}</div>
        <div class="pc-sub">${escapeHtml(currentUser.role)}${currentUser.organization && currentUser.shareOrg ? ` at ${escapeHtml(currentUser.organization)}` : ""} · ${escapeHtml(currentUser.school)}</div>
      </div>
      <div class="pc-stats">
        <div class="pc-stat"><div class="pc-stat-val">${currentUser.layer1Count}</div><div class="pc-stat-lbl">Layer 1</div></div>
        <div class="pc-stat"><div class="pc-stat-val">${currentUser.layer2Count}</div><div class="pc-stat-lbl">L2 Experts</div></div>
        <div class="pc-stat"><div class="pc-stat-val">${currentUser.score}</div><div class="pc-stat-lbl">Karma Pts</div></div>
      </div>
      <div class="pc-domains">
        ${topDomains.map((d) => `<span class="pc-chip">${escapeHtml(d.domain)} · ${d.count}</span>`).join("") || `<span class="pc-chip">Sync contacts to unlock domains</span>`}
      </div>
      <div class="pc-foot">
        <span>${totalDomains} industries unlocked</span>
        <span>Invite-only warm-intro graph</span>
      </div>
    `;
  }

  function downloadPowerCardPng() {
    if (!currentUser) return;
    const canvas = document.createElement("canvas");
    canvas.width = 920;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");

    // Pure Ink #000000 monochrome canvas
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.roundRect(0, 0, 920, 540, 36);
    ctx.fill();

    // Overlapping circles brand mark
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(78, 72, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(104, 72, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 26px 'Bricolage Grotesque', -apple-system, system-ui, sans-serif";
    ctx.fillText("connec", 142, 81);

    const rankTxt = lastBatchRank ? `${currentUser.batch} #${lastBatchRank}` : currentUser.batch;
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(690, 52, 176, 40, 20);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px 'Figtree', -apple-system, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(rankTxt, 778, 78);
    ctx.textAlign = "left";

    // Name & role
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 44px 'Bricolage Grotesque', -apple-system, system-ui, sans-serif";
    ctx.fillText(currentUser.name, 54, 176);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = "500 22px 'Figtree', -apple-system, system-ui, sans-serif";
    ctx.fillText(`${currentUser.role} · ${currentUser.school}`, 54, 214);

    // 3 Stat boxes
    const stats = [
      [String(currentUser.layer1Count), "LAYER 1 DIRECT"],
      [String(currentUser.layer2Count), "L2 EXPERTS"],
      [String(currentUser.score), "SCORE"],
    ];
    stats.forEach(([val, lbl], idx) => {
      const bx = 54 + idx * 278;
      ctx.strokeStyle = "rgba(255,255,255,0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, 256, 256, 118, 20);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 42px 'Bricolage Grotesque', -apple-system, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(val, bx + 128, 316);
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.font = "700 14px 'Figtree', -apple-system, system-ui, sans-serif";
      ctx.fillText(lbl, bx + 128, 348);
    });
    ctx.textAlign = "left";

    // Domains line
    const topStr = lastPowerMap.slice(0, 3).map((d) => `${d.domain} (${d.count})`).join("   •   ");
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px 'Figtree', -apple-system, system-ui, sans-serif";
    ctx.fillText(topStr || "Warm intros, through people you trust", 54, 434);

    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "500 17px 'Figtree', -apple-system, system-ui, sans-serif";
    ctx.fillText(`${lastPowerMap.length} industries unlocked  ·  Invite-only warm-intro graph`, 54, 488);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `connec-power-card-${currentUser.id}.png`;
    a.click();
    toast("Network Power Card PNG downloaded!");
  }

  // ---------- Leaderboard ----------
  async function loadLeaderboard() {
    const { batches, connectors, myLedger } = await api("/api/leaderboard");
    const rIdx = batches.findIndex((b) => b.batch === currentUser.batch);
    lastBatchRank = rIdx >= 0 ? rIdx + 1 : null;
    renderNetworkPowerCard();
    document.getElementById("batchBoard").innerHTML = batches
      .map(
        (b, i) => `
        <div class="board-row">
          <div class="board-left">
            <div class="rank-num ${i === 0 ? "rank-1" : ""}">${i + 1}</div>
            <div><div class="board-name">${escapeHtml(b.batch)}</div><div class="muted">${b.activeMembers} active</div></div>
          </div>
          <div class="board-score">${b.score} pts</div>
        </div>`
      )
      .join("");

    document.getElementById("connectorBoard").innerHTML = connectors
      .map(
        (c, i) => `
        <div class="board-row">
          <div class="board-left">
            <div class="rank-num ${i === 0 ? "rank-1" : ""}">${i + 1}</div>
            <div>
              <div class="board-name">${escapeHtml(c.name)}</div>
              <div class="muted">${escapeHtml(c.batch)} · ${c.badges.join(" · ") || "Member"}</div>
            </div>
          </div>
          <div class="board-score">${c.score} pts</div>
        </div>`
      )
      .join("");

    document.getElementById("myBadges").innerHTML = (currentUser.badges || []).length
      ? currentUser.badges.map((b) => `<span class="badge badge-l1">${escapeHtml(b)}</span>`).join("")
      : `<span class="muted">Complete your first warm intro to earn badges.</span>`;

    document.getElementById("myLedger").innerHTML = myLedger.length
      ? myLedger
          .map(
            (e) => `
          <div class="board-row">
            <span class="muted">${escapeHtml(e.event_type.replace(/_/g, " "))}</span>
            <strong class="board-score">${e.points >= 0 ? "+" : ""}${e.points}</strong>
          </div>`
          )
          .join("")
      : `<div class="muted">No score events yet.</div>`;
  }

  async function loadInvites() {
    const data = await api("/api/invites");
    const btn = document.getElementById("createInviteBtn");
    if (btn) {
      btn.disabled = data.left <= 0;
      btn.textContent = data.left > 0 ? `+ Generate Invite (${data.left} left)` : "Invite Quota Used";
    }
    const list = document.getElementById("invitesList");
    if (!list) return;
    if (!data.invites.length) {
      list.innerHTML = `<div class="muted">No invite codes yet. Click <strong>+ Generate Invite</strong> to invite a trusted classmate.</div>`;
      return;
    }
    list.innerHTML = data.invites
      .map((inv) => {
        const used = inv.usesCount >= inv.maxUses;
        const shareUrl = `${window.location.origin}/?invite=${encodeURIComponent(inv.code)}`;
        return `
          <div class="board-row">
            <div>
              <div class="board-name"><code>${escapeHtml(inv.code)}</code> <span class="badge ${used ? "badge-l1" : "badge-l2"}">${inv.usesCount}/${inv.maxUses} used</span></div>
              <div class="muted">${inv.usedByName ? `Claimed by ${escapeHtml(inv.usedByName)} (${escapeHtml(inv.usedByBatch)})` : `For ${escapeHtml(inv.batchHint || "alumni")}`}</div>
            </div>
            ${used ? `<span class="badge badge-grad">Connected L1</span>` : `<button class="btn btn-ghost btn-sm" data-copy-invite="${escapeHtml(shareUrl)}">Copy Link</button>`}
          </div>`;
      })
      .join("");
  }

  async function refreshAll() {
    await refreshMe();
    await Promise.all([loadDiscover(), loadNeeds(), loadInbox(), loadNetwork(), loadLeaderboard(), loadInvites(), loadMyContacts()]);
  }

  // ---------- Tagged Contacts Vault ----------
  async function loadMyContacts() {
    const el = document.getElementById("myContactsList");
    if (!el) return;
    const { contacts } = await api("/api/contacts");
    if (!contacts.length) {
      el.innerHTML = `<div class="muted" style="padding:14px;">No contacts uploaded yet. Add one above or import a <code>.vcf</code> file to tag and invite them!</div>`;
      return;
    }
    el.innerHTML = contacts
      .map((c) => {
        const tagHtml = (c.tags || []).length
          ? c.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")
          : `<span class="muted" style="font-size:11.5px;">No tags</span>`;
        const shareUrl = c.invitedCode ? `${window.location.origin}/?invite=${encodeURIComponent(c.invitedCode)}` : "";
        const waMsg = c.invitedCode
          ? `Hey ${c.name}, join my trusted circle on Connec! Use my personal invite link to connect directly on Layer 1: ${shareUrl}`
          : "";

        let rightHtml = "";
        if (c.matchedUser) {
          rightHtml = `<span class="badge badge-l1">✓ On Connec · L1</span>`;
        } else if (c.inviteClaimed) {
          rightHtml = `<span class="badge badge-grad">✓ Joined via Invite</span>`;
        } else if (c.invitedCode) {
          rightHtml = `
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <button class="btn btn-ghost btn-sm" data-copy-contact-invite="${escapeHtml(shareUrl)}">Copy Link</button>
              <a class="btn btn-primary btn-sm" style="text-decoration:none;" href="https://wa.me/?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener">WhatsApp</a>
            </div>`;
        } else {
          rightHtml = `
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <button class="btn btn-ghost btn-sm" data-edit-contact-tags="${c.id}" data-current-tags="${escapeHtml((c.tags || []).join(", "))}">Edit Tags</button>
              <button class="btn btn-primary btn-sm" data-invite-contact="${c.id}">Send Invite</button>
            </div>`;
        }

        return `
          <div class="board-row" style="flex-wrap:wrap;">
            <div>
              <div class="board-name">${escapeHtml(c.name)} <span class="muted" style="font-weight:500;">${escapeHtml(c.phone)}</span></div>
              <div class="tag-row" style="margin-top:5px;">${tagHtml}</div>
              ${c.invitedCode && !c.matchedUser ? `<div class="muted" style="margin-top:4px; font-size:11.5px;">Invite sent: <code>${escapeHtml(c.invitedCode)}</code></div>` : ""}
            </div>
            ${rightHtml}
          </div>`;
      })
      .join("");
  }

  const PAGE_TITLES = {
    discover: "Who can introduce you?",
    needs: "Open needs",
    inbox: "Inbox",
    network: "My network",
    sync: "Contacts",
    leaderboard: "Rankings",
    profile: "Profile and invite",
  };

  function switchTab(tabName) {
    document.querySelectorAll(".tab, .side-link, .bottom-nav-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tabName)
    );
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
    const pt = document.getElementById("pageTitle");
    if (pt) pt.textContent = PAGE_TITLES[tabName] || "connec";
    const hdrSearch = document.getElementById("discoverHeaderSearch");
    if (hdrSearch) hdrSearch.classList.toggle("hidden", tabName !== "discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- Event Handlers ----------
  const toggleDemoBtn = document.getElementById("toggleDemoBtn");
  if (toggleDemoBtn) {
    toggleDemoBtn.onclick = () => {
      document.getElementById("demoAccountsPanel").classList.toggle("hidden");
    };
  }
  // Playful 5-Step Signup Wizard
  let wizStep = 1;
  const WIZ_TOTAL = 5;

  function setWizStep(step) {
    wizStep = Math.max(1, Math.min(WIZ_TOTAL, step));
    document.querySelectorAll(".wiz-step").forEach((el) => {
      el.classList.toggle("hidden", Number(el.dataset.wizStep) !== wizStep);
    });
    const segs = document.querySelectorAll("#wizProgress .wp-seg");
    segs.forEach((seg, idx) => seg.classList.toggle("active", idx < wizStep));
    const lbl = document.getElementById("wizStepLabel");
    if (lbl) lbl.textContent = `Step ${wizStep} of ${WIZ_TOTAL}`;
    const nextBtn = document.getElementById("wizNextBtn");
    const submitBtn = document.getElementById("wizSubmitBtn");
    if (nextBtn && submitBtn) {
      nextBtn.classList.toggle("hidden", wizStep === WIZ_TOTAL);
      submitBtn.classList.toggle("hidden", wizStep !== WIZ_TOTAL);
    }
    const errEl = document.getElementById("signupError");
    if (errEl) errEl.classList.add("hidden");
  }

  function validateWizStep(step) {
    const errEl = document.getElementById("signupError");
    const fail = (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove("hidden");
      return false;
    };
    if (step === 1) {
      if (!document.getElementById("suInviteCode").value.trim()) {
        return fail("Enter your invite code to continue.");
      }
    } else if (step === 2) {
      if (!document.getElementById("suName").value.trim()) return fail("What should we call you? Enter your full name.");
      if (!document.getElementById("suCity").value.trim()) return fail("Add your city so friends can find you.");
      if (!document.getElementById("suEmail").value.trim()) return fail("Enter a valid email address.");
      if (document.getElementById("suPassword").value.length < 6) return fail("Choose a password with at least 6 characters.");
    } else if (step === 3) {
      if (!document.getElementById("suSchool").value.trim()) return fail("Add your school name.");
      if (!document.getElementById("suBatch").value) return fail("Pick your school batch.");
      if (!document.getElementById("suCollege").value.trim()) return fail("Add your college or university.");
      if (!document.getElementById("suCollegeBatch").value) return fail("Pick your college batch.");
    }
    errEl.classList.add("hidden");
    return true;
  }

  const wizNextBtn = document.getElementById("wizNextBtn");
  if (wizNextBtn) {
    wizNextBtn.onclick = () => {
      if (validateWizStep(wizStep)) setWizStep(wizStep + 1);
    };
  }
  const wizBackBtn = document.getElementById("wizBackBtn");
  if (wizBackBtn) {
    wizBackBtn.onclick = () => {
      if (wizStep > 1) return setWizStep(wizStep - 1);
      document.getElementById("signupForm").classList.add("hidden");
      document.getElementById("loginForm").classList.remove("hidden");
    };
  }
  const wizQuickTags = document.getElementById("wizQuickTags");
  if (wizQuickTags) {
    wizQuickTags.onclick = (e) => {
      const btn = e.target.closest("[data-wiz-tag]");
      if (!btn) return;
      const inp = document.getElementById("suSkills");
      const tag = btn.dataset.wizTag;
      const parts = inp.value.split(",").map((s) => s.trim()).filter(Boolean);
      if (!parts.includes(tag)) {
        parts.push(tag);
        inp.value = parts.join(", ");
      }
      btn.classList.add("active");
    };
  }

  document.getElementById("showLoginBtn").onclick = () => {
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("resetForm")?.classList.add("hidden");
  };
  document.getElementById("showSignupBtn").onclick = () => {
    document.getElementById("signupForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("resetForm")?.classList.add("hidden");
    const dp = document.getElementById("demoAccountsPanel");
    if (dp) dp.classList.add("hidden");
    setWizStep(document.getElementById("suInviteCode").value.trim() ? 2 : 1);
  };
  const showOtpBtn = document.getElementById("showOtpBtn");
  const otpForm = document.getElementById("otpForm");
  let otpSent = false;

  if (showOtpBtn && otpForm) {
    showOtpBtn.onclick = () => {
      otpSent = false;
      document.getElementById("loginForm").classList.add("hidden");
      document.getElementById("signupForm").classList.add("hidden");
      document.getElementById("resetForm")?.classList.add("hidden");
      document.getElementById("demoAccountsPanel")?.classList.add("hidden");
      otpForm.classList.remove("hidden");
      document.getElementById("otpStep2").classList.add("hidden");
      document.getElementById("otpResendBtn").classList.add("hidden");
      document.getElementById("otpDevHint").classList.add("hidden");
      document.getElementById("otpError").classList.add("hidden");
      document.getElementById("otpSubmitBtn").textContent = "Send 6-digit code";
      document.getElementById("otpEmail").value = document.getElementById("loginEmail").value || "";
    };
    document.getElementById("backFromOtpBtn").onclick = () => {
      otpForm.classList.add("hidden");
      document.getElementById("loginForm").classList.remove("hidden");
    };
    document.getElementById("otpResendBtn").onclick = () => {
      otpSent = false;
      otpForm.requestSubmit();
    };
    otpForm.onsubmit = async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("otpError");
      errEl.classList.add("hidden");
      const email = document.getElementById("otpEmail").value.trim();

      if (!otpSent) {
        try {
          const res = await api("/api/auth/otp/request", {
            method: "POST",
            body: JSON.stringify({ email }),
          });
          otpSent = true;
          document.getElementById("otpStep2").classList.remove("hidden");
          document.getElementById("otpResendBtn").classList.remove("hidden");
          document.getElementById("otpSubmitBtn").textContent = "Verify & sign in";
          if (res.devOtp) {
            const hint = document.getElementById("otpDevHint");
            hint.innerHTML = `Local demo code: <strong>${escapeHtml(res.devOtp)}</strong>`;
            hint.classList.remove("hidden");
          } else {
            document.getElementById("otpDevHint").classList.add("hidden");
            toast("6-digit code sent to your email!");
          }
          document.getElementById("otpCode").focus();
        } catch (err) {
          errEl.textContent = err.message;
          errEl.classList.remove("hidden");
        }
        return;
      }

      try {
        const data = await api("/api/auth/otp/verify", {
          method: "POST",
          body: JSON.stringify({
            email,
            code: document.getElementById("otpCode").value.trim(),
          }),
        });
        token = data.token;
        localStorage.setItem(TOKEN_KEY, token);
        otpForm.reset();
        toast("Signed in with OTP!");
        await bootstrap();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    };
  }

  const showResetBtn = document.getElementById("showResetBtn");
  if (showResetBtn) {
    showResetBtn.onclick = () => {
      document.getElementById("loginForm").classList.add("hidden");
      document.getElementById("signupForm").classList.add("hidden");
      document.getElementById("resetForm").classList.remove("hidden");
      document.getElementById("demoAccountsPanel")?.classList.add("hidden");
    };
  }
  const backFromResetBtn = document.getElementById("backFromResetBtn");
  if (backFromResetBtn) {
    backFromResetBtn.onclick = () => {
      document.getElementById("resetForm").classList.add("hidden");
      document.getElementById("loginForm").classList.remove("hidden");
    };
  }

  const resetForm = document.getElementById("resetForm");
  if (resetForm) {
    resetForm.onsubmit = async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("resetError");
      errEl.classList.add("hidden");
      const email = document.getElementById("resetEmail").value.trim();
      try {
        await api("/api/auth/reset-password", {
          method: "POST",
          body: JSON.stringify({
            email,
            phone: document.getElementById("resetPhone").value.trim(),
            newPassword: document.getElementById("resetNewPassword").value,
          }),
        });
        toast("Password updated! Please sign in with your new password.");
        resetForm.reset();
        resetForm.classList.add("hidden");
        document.getElementById("loginForm").classList.remove("hidden");
        document.getElementById("loginEmail").value = email;
        document.getElementById("loginPassword").value = "";
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    };
  }

  const changePwForm = document.getElementById("changePwForm");
  if (changePwForm) {
    changePwForm.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/api/auth/change-password", {
          method: "POST",
          body: JSON.stringify({
            currentPassword: document.getElementById("chgCurrentPw").value,
            newPassword: document.getElementById("chgNewPw").value,
          }),
        });
        changePwForm.reset();
        toast("Password updated!");
      } catch (err) {
        toast(err.message);
      }
    };
  }

  // Rankings toggle (Super-connectors vs Batches)
  const rcBtn = document.getElementById("rankConnToggle");
  const rbBtn = document.getElementById("rankBatchToggle");
  if (rcBtn && rbBtn) {
    rcBtn.onclick = () => {
      rcBtn.className = "btn btn-primary";
      rbBtn.className = "btn btn-outline";
      document.getElementById("connectorBoard").classList.remove("hidden");
      document.getElementById("batchBoard").classList.add("hidden");
      document.getElementById("rankSubLabel").textContent = "Most helpful warm intros";
    };
    rbBtn.onclick = () => {
      rbBtn.className = "btn btn-primary";
      rcBtn.className = "btn btn-outline";
      document.getElementById("batchBoard").classList.remove("hidden");
      document.getElementById("connectorBoard").classList.add("hidden");
      document.getElementById("rankSubLabel").textContent = "Top alumni batches";
    };
  }

  // Preferred format button group inside Request Intro modal
  const fmtPicker = document.getElementById("formatPicker");
  if (fmtPicker) {
    fmtPicker.onclick = (e) => {
      const btn = e.target.closest("[data-format]");
      if (!btn) return;
      document.getElementById("introTimeAsk").value = btn.dataset.format;
      fmtPicker.querySelectorAll("[data-format]").forEach((b) => {
        b.className = b === btn ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
      });
    };
  }

  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("loginError");
    errEl.classList.add("hidden");
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("loginEmail").value,
          password: document.getElementById("loginPassword").value,
        }),
      });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      await bootstrap();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    }
  };

  document.getElementById("demoAccountGrid").onclick = async (e) => {
    const btn = e.target.closest("[data-email]");
    if (!btn) return;
    document.getElementById("loginEmail").value = btn.dataset.email;
    document.getElementById("loginPassword").value = "connec123";
    document.getElementById("loginForm").requestSubmit();
  };

  const suSkillsInput = document.getElementById("suSkills");
  const suSkillSuggestions = document.getElementById("suSkillSuggestions");
  if (suSkillsInput && suSkillSuggestions) {
    suSkillsInput.onfocus = renderSkillSuggestions;
    suSkillsInput.oninput = renderSkillSuggestions;
    suSkillSuggestions.onmousedown = (e) => {
      const btn = e.target.closest("[data-sug-key]");
      if (!btn) return;
      e.preventDefault();
      const parts = suSkillsInput.value.split(",").slice(0, -1).map((s) => s.trim()).filter(Boolean);
      parts.push(btn.dataset.sugKey);
      suSkillsInput.value = parts.join(", ") + ", ";
      suSkillsInput.focus();
      renderSkillSuggestions();
    };
    suSkillsInput.onblur = () => {
      setTimeout(() => suSkillSuggestions.classList.add("hidden"), 150);
    };
  }

  document.getElementById("signupForm").onsubmit = async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("signupError");
    errEl.classList.add("hidden");
    const roleSel = document.getElementById("suRole").value;
    const role =
      roleSel === "__custom__"
        ? document.getElementById("suCustomRole").value.trim() || "Member"
        : roleSel;
    const domSel = document.getElementById("suDomain").value;
    const domain =
      domSel === "__custom__"
        ? document.getElementById("suCustomDomain").value.trim() || "Other"
        : domSel;
    try {
      const data = await api("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          inviteCode: document.getElementById("suInviteCode").value.trim(),
          school: document.getElementById("suSchool").value.trim() || "DPS Pilot",
          college: document.getElementById("suCollege").value.trim(),
          collegeBatch: document.getElementById("suCollegeBatch").value,
          name: document.getElementById("suName").value,
          batch: document.getElementById("suBatch").value,
          email: document.getElementById("suEmail").value,
          password: document.getElementById("suPassword").value,
          phone: document.getElementById("suPhone").value,
          city: document.getElementById("suCity").value,
          role,
          organization: document.getElementById("suOrg").value.trim(),
          shareOrg: document.getElementById("suShareOrg").checked,
          domain,
          skills: document.getElementById("suSkills").value,
        }),
      });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      toast("Account created! Welcome to Connec.");
      await bootstrap();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    }
  };

  document.getElementById("headerRoleSelect").onchange = async (e) => {
    const email = e.target.value;
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password: "connec123" }),
      });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      toast(`Switched to ${data.user.name} (${data.user.batch})`);
      await bootstrap();
    } catch {
      toast("That account uses a custom password. Please Sign Out to log in.");
      populateHeaderSwitcher();
    }
  };

  document.getElementById("logoutBtn").onclick = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    token = "";
    currentUser = null;
    localStorage.removeItem(TOKEN_KEY);
    showAuth();
  };

  document.querySelectorAll(".tab, .side-link, .bottom-nav-btn, .black-tile[data-tab]").forEach((b) => {
    b.onclick = () => switchTab(b.dataset.tab);
  });

  document.getElementById("searchBtn").onclick = () => {
    searchQuery = document.getElementById("searchInput").value;
    renderChips();
    loadDiscover();
  };
  document.getElementById("searchInput").onkeydown = (e) => {
    if (e.key === "Enter") document.getElementById("searchBtn").click();
  };
  document.getElementById("clearSearchBtn").onclick = () => {
    searchQuery = "";
    document.getElementById("searchInput").value = "";
    renderChips();
    loadDiscover();
  };
  document.getElementById("quickChips").onclick = (e) => {
    const chip = e.target.closest("[data-chip]");
    if (!chip) return;
    searchQuery = chip.dataset.chip;
    document.getElementById("searchInput").value = searchQuery;
    renderChips();
    loadDiscover();
  };
  document.getElementById("externalOnlyToggle").onchange = (e) => {
    externalOnly = e.target.checked;
    loadDiscover();
  };

  document.getElementById("discoverResults").onclick = (e) => {
    const gotoBtn = e.target.closest("[data-goto-inbox]");
    if (gotoBtn) return switchTab("inbox");
    const reqBtn = e.target.closest("[data-request-id]");
    if (!reqBtn) return;
    const u = discoverCache.get(reqBtn.dataset.requestId);
    if (!u) return toast("Could not load contact details. Please refresh.");
    pendingIntroTarget = u;
    const modalTitleEl = document.getElementById("modalTitle");
    if (modalTitleEl) modalTitleEl.textContent = "Request intro";
    document.getElementById("modalSubtitle").textContent = `Weekly asks left: ${currentUser.weeklyCap - currentUser.weeklyUsed}/${currentUser.weeklyCap}`;
    document.getElementById("modalPath").innerHTML = `Blind match: <strong>${escapeHtml(u.blindTitle)}</strong> (${escapeHtml(u.city)}). Identity unlocks only after double opt-in.`;
    document.getElementById("introConnector").innerHTML = u.connectors
      .map((c) => `<option value="${c.id}" ${c.snoozed ? "disabled" : ""}>${escapeHtml(c.name)} (${escapeHtml(c.batch)})${c.snoozed ? " — Snoozed" : ""}</option>`)
      .join("");
    document.getElementById("introGoal").value = searchQuery ? `Help with: ${searchQuery}` : "";
    document.getElementById("introNote").value = "";
    document.getElementById("introModal").classList.remove("hidden");
  };

  document.getElementById("closeModalBtn").onclick = () => document.getElementById("introModal").classList.add("hidden");
  document.getElementById("cancelModalBtn").onclick = () => document.getElementById("introModal").classList.add("hidden");
  document.getElementById("introForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!pendingIntroTarget) return;
    try {
      await api("/api/intros", {
        method: "POST",
        body: JSON.stringify({
          targetId: pendingIntroTarget.targetId,
          connectorId: document.getElementById("introConnector").value,
          goal: document.getElementById("introGoal").value,
          note: document.getElementById("introNote").value,
          timeAsk: document.getElementById("introTimeAsk").value,
        }),
      });
      document.getElementById("introModal").classList.add("hidden");
      toast("Warm intro request sent!");
      await refreshAll();
      switchTab("inbox");
    } catch (err) {
      toast(err.message);
    }
  };

  async function openIcebreakerChat(introId) {
    const intro = introCache.get(introId);
    if (!intro) return;
    activeChatIntro = intro;
    document.getElementById("chatModalTitle").textContent = `${intro.requester.name.split(" ")[0]} ↔ ${intro.target.displayName.split(" ")[0]}`;
    document.getElementById("chatModalSub").textContent = `Introduced via ${intro.connector.name} · ${intro.goal}`;
    const waText = `Hi ${intro.target.displayName}, ${intro.connector.name} introduced us via Connec regarding: ${intro.goal}`;
    document.getElementById("chatWaLink").href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
    document.getElementById("chatModal").classList.remove("hidden");
    await loadChatMessages(introId);
  }

  async function loadChatMessages(introId) {
    const el = document.getElementById("chatMessages");
    const { messages } = await api(`/api/intros/${introId}/messages`);
    if (!messages.length) {
      el.innerHTML = `<div class="muted" style="text-align:center; margin:auto;">No messages yet. Say hi and break the ice!</div>`;
      return;
    }
    el.innerHTML = messages
      .map(
        (m) => `
        <div class="chat-bubble ${m.isMe ? "me" : "them"}">
          <div class="chat-meta">${escapeHtml(m.isMe ? "You" : m.senderName)}</div>
          <div>${escapeHtml(m.body)}</div>
        </div>`
      )
      .join("");
    el.scrollTop = el.scrollHeight;
  }

  document.getElementById("closeChatModalBtn").onclick = () => {
    activeChatIntro = null;
    document.getElementById("chatModal").classList.add("hidden");
  };
  document.getElementById("chatForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!activeChatIntro) return;
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;
    try {
      await api(`/api/intros/${activeChatIntro.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: text }),
      });
      input.value = "";
      await loadChatMessages(activeChatIntro.id);
    } catch (err) {
      toast(err.message);
    }
  };

  let pendingVouchIntroId = null;
  let pendingRecommendNeed = null;

  document.getElementById("closeVouchModalBtn").onclick = () => document.getElementById("vouchModal").classList.add("hidden");
  document.getElementById("cancelVouchModalBtn").onclick = () => document.getElementById("vouchModal").classList.add("hidden");
  document.getElementById("vouchForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!pendingVouchIntroId) return;
    try {
      const res = await api(`/api/intros/${pendingVouchIntroId}/action`, {
        method: "POST",
        body: JSON.stringify({
          action: "approve_connector",
          connectorNote: document.getElementById("vouchNoteInput").value.trim(),
        }),
      });
      document.getElementById("vouchModal").classList.add("hidden");
      toast(`Approved & forwarded! (+${res.pointsAwarded} pts)`);
      pendingVouchIntroId = null;
      await refreshAll();
    } catch (err) {
      toast(err.message);
    }
  };

  document.getElementById("closeRecModalBtn").onclick = () => document.getElementById("recommendModal").classList.add("hidden");
  document.getElementById("cancelRecModalBtn").onclick = () => document.getElementById("recommendModal").classList.add("hidden");
  document.getElementById("recommendForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!pendingRecommendNeed) return;
    try {
      const res = await api(`/api/needs/${pendingRecommendNeed.id}/recommend`, {
        method: "POST",
        body: JSON.stringify({
          targetId: document.getElementById("recTargetSelect").value,
          vouchNote: document.getElementById("recVouchInput").value.trim(),
        }),
      });
      document.getElementById("recommendModal").classList.add("hidden");
      toast(`Recommended! Waiting for them to opt in (+${res.pointsAwarded} pts).`);
      pendingRecommendNeed = null;
      await refreshAll();
      switchTab("inbox");
    } catch (err) {
      toast(err.message);
    }
  };

  document.getElementById("inboxContent").onclick = async (e) => {
    const chatBtn = e.target.closest("[data-open-chat]");
    if (chatBtn) return openIcebreakerChat(chatBtn.dataset.openChat);
    const switchBtn = e.target.closest("[data-switch-user-id]");
    if (switchBtn) {
      const targetId = switchBtn.dataset.switchUserId;
      try {
        const { accounts } = await api("/api/demo-accounts");
        const acct = accounts.find((a) => a.id === targetId);
        if (!acct) return toast("Demo account not found.");
        const data = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: acct.email, password: "connec123" }),
        });
        token = data.token;
        localStorage.setItem(TOKEN_KEY, token);
        toast(`Switched to ${acct.name}`);
        await bootstrap();
        switchTab("inbox");
      } catch (err) {
        toast("Use Switch / Sign Out to log in as that user.");
      }
      return;
    }
    const btn = e.target.closest("[data-intro-act]");
    if (!btn) return;
    if (btn.dataset.introAct === "approve_connector") {
      const intro = introCache.get(btn.dataset.id);
      pendingVouchIntroId = btn.dataset.id;
      document.getElementById("vouchModalSub").textContent = intro
        ? `Endorsing ${intro.requester.name} to ${intro.target.displayName}`
        : "Add a short vouch note";
      document.getElementById("vouchNoteInput").value = "";
      document.getElementById("vouchModal").classList.remove("hidden");
      return;
    }
    try {
      const res = await api(`/api/intros/${btn.dataset.id}/action`, {
        method: "POST",
        body: JSON.stringify({ action: btn.dataset.introAct }),
      });
      toast(`Updated to: ${res.status}${res.pointsAwarded ? ` (+${res.pointsAwarded} pts)` : ""}`);
      await refreshAll();
    } catch (err) {
      toast(err.message);
    }
  };

  document.getElementById("networkSvg").onclick = (e) => {
    const n = e.target.closest("[data-node]");
    if (!n) return;
    selectedNodeId = n.dataset.node;
    loadNetwork();
  };

  // Needs
  document.getElementById("openNeedModalBtn").onclick = () => document.getElementById("needModal").classList.remove("hidden");
  document.getElementById("closeNeedModalBtn").onclick = () => document.getElementById("needModal").classList.add("hidden");
  document.getElementById("cancelNeedModalBtn").onclick = () => document.getElementById("needModal").classList.add("hidden");
  document.getElementById("needForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api("/api/needs", {
        method: "POST",
        body: JSON.stringify({
          title: document.getElementById("needTitle").value,
          domain: document.getElementById("needDomain").value,
          details: document.getElementById("needDetails").value,
        }),
      });
      document.getElementById("needModal").classList.add("hidden");
      document.getElementById("needForm").reset();
      toast("Need posted to your alumni circle!");
      await loadNeeds();
    } catch (err) {
      toast(err.message);
    }
  };
  document.getElementById("needsList").onclick = async (e) => {
    const switchBtn = e.target.closest("[data-switch-user-id]");
    if (switchBtn) {
      const targetId = switchBtn.dataset.switchUserId;
      try {
        const { accounts } = await api("/api/demo-accounts");
        const acct = accounts.find((a) => a.id === targetId);
        if (!acct) return toast("Demo account not found.");
        const data = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: acct.email, password: "connec123" }),
        });
        token = data.token;
        localStorage.setItem(TOKEN_KEY, token);
        toast(`Switched to ${acct.name}`);
        await bootstrap();
        switchTab("needs");
      } catch {
        toast("Could not switch to that account.");
      }
      return;
    }
    const gotoBtn = e.target.closest("[data-goto-inbox]");
    if (gotoBtn) return switchTab("inbox");
    const solveBtn = e.target.closest("[data-solve-need]");
    if (solveBtn) {
      await api(`/api/needs/${solveBtn.dataset.solveNeed}/solve`, { method: "PATCH" });
      toast("Need marked solved!");
      return loadNeeds();
    }
    const recBtn = e.target.closest("[data-recommend-need-id]");
    if (recBtn) {
      const n = needsCache.get(recBtn.dataset.recommendNeedId);
      if (!n) return toast("Could not load need details.");
      pendingRecommendNeed = n;
      document.getElementById("recModalSub").textContent = n.title;
      document.getElementById("recVouchInput").value = "";
      try {
        const net = await api("/api/network");
        const candidates = net.nodes.filter((nd) => nd.layer === 1 && nd.id !== n.userId);
        if (!candidates.length) {
          return toast("Connect with at least one Layer 1 contact to recommend someone.");
        }
        document.getElementById("recTargetSelect").innerHTML = candidates
          .map(
            (c) =>
              `<option value="${escapeHtml(c.id)}">${escapeHtml(c.displayName)} — ${escapeHtml(c.role)} (${escapeHtml(c.city)})</option>`
          )
          .join("");
        document.getElementById("recommendModal").classList.remove("hidden");
      } catch (err) {
        toast(err.message);
      }
      return;
    }
    const offerBtn = e.target.closest("[data-offer-need-id]");
    if (offerBtn) {
      const n = needsCache.get(offerBtn.dataset.offerNeedId);
      if (!n) return toast("Could not load need details. Please refresh.");
      pendingOfferNeed = n;
      document.getElementById("offerModalSub").textContent = n.title;
      document.getElementById("offerModalPath").innerHTML =
        n.relation === "layer1"
          ? `Direct Layer 1 offer to <strong>${escapeHtml(n.authorName)}</strong> (+10 Volunteer pts).`
          : `Stepping up via <strong>${escapeHtml(n.connectorName)}</strong> (${escapeHtml(n.connectorBatch)}). Unlocks your intro immediately in Inbox (+15 pts to you, +10 Bridge pts to ${escapeHtml(n.connectorName)}).`;
      document.getElementById("offerNote").value = "";
      document.getElementById("offerModal").classList.remove("hidden");
    }
  };

  document.getElementById("closeOfferModalBtn").onclick = () => document.getElementById("offerModal").classList.add("hidden");
  document.getElementById("cancelOfferModalBtn").onclick = () => document.getElementById("offerModal").classList.add("hidden");
  document.getElementById("offerForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!pendingOfferNeed) return;
    try {
      const res = await api(`/api/needs/${pendingOfferNeed.id}/offer`, {
        method: "POST",
        body: JSON.stringify({ note: document.getElementById("offerNote").value.trim() }),
      });
      document.getElementById("offerModal").classList.add("hidden");
      toast(`Offer sent! +${res.pointsAwarded} Volunteer pts.`);
      await refreshAll();
      if (res.relation === "layer2") switchTab("inbox");
    } catch (err) {
      toast(err.message);
    }
  };

  // Contact Sync (Single + Tag, Bulk CSV/lines, vCard .vcf, Native Picker)
  const singleContactForm = document.getElementById("singleContactForm");
  if (singleContactForm) {
    singleContactForm.onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById("cntName").value.trim();
      const phone = document.getElementById("cntPhone").value.trim();
      const tags = document.getElementById("cntTags").value.trim();
      try {
        const res = await api("/api/contacts/sync", {
          method: "POST",
          body: JSON.stringify({ contacts: [{ name, phone, tags }] }),
        });
        singleContactForm.reset();
        if (res.matched.length) {
          toast(`Matched ${res.matched[0].name} on Layer 1!`);
        } else {
          toast(`Saved "${name}"! Tap Send Invite below to connect.`);
        }
        await refreshAll();
      } catch (err) {
        toast(err.message);
      }
    };
  }

  const pickBtn = document.getElementById("pickContactsBtn");
  if (pickBtn) {
    pickBtn.onclick = async () => {
      if (!("contacts" in navigator && "ContactsManager" in window)) {
        toast("Native Contact Picker works on Android Chrome. Paste contacts or import a .vcf file!");
        return;
      }
      try {
        const picked = await navigator.contacts.select(["name", "tel"], { multiple: true });
        const lines = [];
        for (const c of picked) {
          const n = (c.name && c.name[0]) || "";
          for (const tel of c.tel || []) {
            lines.push(n ? `${n}, ${tel}` : tel);
          }
        }
        if (!lines.length) return toast("No phone numbers selected.");
        document.getElementById("syncPhonesInput").value = lines.join("\n");
        document.getElementById("runSyncBtn").click();
      } catch (err) {
        toast(err.message || "Contact picking cancelled.");
      }
    };
  }

  document.getElementById("vcfInput").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const cards = text.split(/BEGIN:VCARD/i).slice(1);
    const lines = [];
    for (const card of cards) {
      const fnMatch = card.match(/FN[^:]*:([^\r\n]+)/i);
      const telMatches = [...card.matchAll(/TEL[^:]*:([^\r\n]+)/gi)];
      const n = fnMatch ? fnMatch[1].trim() : "";
      for (const m of telMatches) {
        const ph = m[1].trim();
        lines.push(n ? `${n}, ${ph}` : ph);
      }
    }
    document.getElementById("syncPhonesInput").value = lines.join("\n");
    toast(`Extracted ${lines.length} contacts from vCard. Click Upload & Match!`);
  };

  document.getElementById("runSyncBtn").onclick = async () => {
    const raw = document.getElementById("syncPhonesInput").value;
    const lines = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (!lines.length) return toast("Paste at least one contact or phone number first.");

    const contacts = lines.map((line) => {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length >= 2) {
        return { name: parts[0], phone: parts[1], tags: parts.slice(2).join(", ") };
      }
      return { name: "", phone: parts[0], tags: "" };
    });

    try {
      const res = await api("/api/contacts/sync", {
        method: "POST",
        body: JSON.stringify({ contacts }),
      });
      const box = document.getElementById("syncResult");
      box.classList.remove("hidden");
      box.innerHTML =
        `<strong>Scanned ${res.scanned}</strong> · Matched: <strong>${res.matched.length}</strong> · Saved to invite: <strong>${res.unmatched.length}</strong>.` +
        (res.unmatched.length
          ? `<div class="muted" style="margin-top:4px;">Scroll down to <strong>My Tagged Contacts Vault</strong> to tag or send 1-click invites.</div>`
          : "");
      await refreshAll();
    } catch (err) {
      toast(err.message);
    }
  };

  const myContactsList = document.getElementById("myContactsList");
  if (myContactsList) {
    myContactsList.onclick = async (e) => {
      const copyBtn = e.target.closest("[data-copy-contact-invite]");
      if (copyBtn) {
        try {
          await navigator.clipboard.writeText(copyBtn.dataset.copyContactInvite);
          toast("Personal invite link copied!");
        } catch {
          toast(copyBtn.dataset.copyContactInvite);
        }
        return;
      }
      const tagBtn = e.target.closest("[data-edit-contact-tags]");
      if (tagBtn) {
        const next = prompt("Update tags (comma-separated):", tagBtn.dataset.currentTags || "");
        if (next === null) return;
        await api(`/api/contacts/${tagBtn.dataset.editContactTags}`, {
          method: "PATCH",
          body: JSON.stringify({ tags: next }),
        });
        toast("Contact tags updated!");
        return loadMyContacts();
      }
      const invBtn = e.target.closest("[data-invite-contact]");
      if (invBtn) {
        try {
          const res = await api(`/api/contacts/${invBtn.dataset.inviteContact}/invite`, { method: "POST" });
          toast(`Invite ${res.code} ready for ${res.contactName}!`);
          await loadMyContacts();
          await loadInvites();
          await refreshMe();
        } catch (err) {
          toast(err.message);
        }
      }
    };
  }

  // Profile update
  document.getElementById("profileForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const { user } = await api("/api/me", {
        method: "PATCH",
        body: JSON.stringify({
          school: document.getElementById("profSchool").value.trim(),
          college: document.getElementById("profCollege").value.trim(),
          collegeBatch: document.getElementById("profCollegeBatch").value,
          role: document.getElementById("profRole").value,
          organization: document.getElementById("profOrg").value.trim(),
          shareOrg: document.getElementById("profShareOrg").checked,
          city: document.getElementById("profCity").value,
          domain: document.getElementById("profDomain").value,
          skills: document.getElementById("profSkills").value,
          snoozed: document.getElementById("profSnoozed").checked,
        }),
      });
      currentUser = user;
      renderHeader();
      toast("Profile & preferences saved.");
    } catch (err) {
      toast(err.message);
    }
  };

  // Notifications
  document.getElementById("notifBtn").onclick = async () => {
    const { notifications } = await api("/api/notifications");
    document.getElementById("notifList").innerHTML = notifications.length
      ? notifications
          .map(
            (n) => `<div class="board-row" style="opacity:${n.isRead ? 0.65 : 1};"><span>${escapeHtml(n.message)}</span></div>`
          )
          .join("")
      : `<div class="muted">No alerts yet.</div>`;
    document.getElementById("notifDrawer").classList.remove("hidden");
  };
  document.getElementById("closeNotifBtn").onclick = () => document.getElementById("notifDrawer").classList.add("hidden");
  document.getElementById("markAllReadBtn").onclick = async () => {
    await api("/api/notifications/read-all", { method: "POST" });
    document.getElementById("notifDrawer").classList.add("hidden");
    await refreshMe();
    toast("All alerts marked read.");
  };

  // 1-Click Invite directly from Phonebook (native Contact Picker API)
  const inviteFromPhonebookBtn = document.getElementById("inviteFromPhonebookBtn");
  if (inviteFromPhonebookBtn) {
    inviteFromPhonebookBtn.onclick = async () => {
      if (!("contacts" in navigator && "ContactsManager" in window)) {
        toast("Phonebook picker works on Android Chrome. Opening Contact Sync so you can paste or import a .vcf file!");
        switchTab("sync");
        return;
      }
      try {
        const picked = await navigator.contacts.select(["name", "tel"], { multiple: false });
        if (!picked || !picked.length) return;
        const c = picked[0];
        const name = (c.name && c.name[0]) || "Friend";
        const phone = c.tel && c.tel[0];
        if (!phone) return toast("Selected contact has no phone number.");

        // 1. Save privately & check if already on Connec
        const syncRes = await api("/api/contacts/sync", {
          method: "POST",
          body: JSON.stringify({ contacts: [{ name, phone, tags: [] }] }),
        });

        if (syncRes.matched && syncRes.matched.length) {
          toast(`${syncRes.matched[0].name} is already on Connec — connected on Layer 1!`);
          await refreshAll();
          return;
        }

        // 2. Find saved contact record and auto-generate single-use invite
        const { contacts } = await api("/api/contacts");
        const normDigits = phone.replace(/\D/g, "").slice(-10);
        const saved = contacts.find((row) => (row.phone || "").replace(/\D/g, "").slice(-10) === normDigits);
        if (!saved) return toast("Saved contact — open Contact Sync to send invite.");

        const inv = await api(`/api/contacts/${saved.id}/invite`, { method: "POST" });
        const shareUrl = `${window.location.origin}/?invite=${encodeURIComponent(inv.code)}`;
        const msg = `Hey ${name}, join my trusted alumni circle on Connec! Use my personal invite link to connect directly on Layer 1: ${shareUrl}`;

        // 3. Open native Share sheet (or show WhatsApp link box)
        const box = document.getElementById("latestInviteBox");
        if (box) {
          const waUrl = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
          box.classList.remove("hidden");
          box.innerHTML = `
            <div><strong>Invite ready for ${escapeHtml(name)}!</strong> Code: <code>${escapeHtml(inv.code)}</code></div>
            <div class="muted" style="word-break:break-all;">${escapeHtml(shareUrl)}</div>
            <div class="invite-share-actions">
              <button type="button" class="btn btn-primary btn-sm" id="copyPhonebookInvBtn">Copy Link</button>
              <a class="btn btn-ghost btn-sm" style="text-decoration:none;" href="${waUrl}" target="_blank" rel="noopener">Send on WhatsApp</a>
            </div>
          `;
          box.querySelector("#copyPhonebookInvBtn").onclick = async () => {
            try { await navigator.clipboard.writeText(shareUrl); toast("Invite link copied!"); } catch { toast(shareUrl); }
          };
        }

        if (navigator.share) {
          await navigator.share({ title: "Join me on Connec", text: msg, url: shareUrl }).catch(() => {});
        } else {
          try { await navigator.clipboard.writeText(shareUrl); } catch {}
          toast(`Invite ready for ${name}! Link copied.`);
        }

        await refreshAll();
      } catch (err) {
        toast(err.message || "Contact selection cancelled.");
      }
    };
  }

  // Invites (dedicated Profile & Invite section)
  const invitePersonForm = document.getElementById("invitePersonForm");
  if (invitePersonForm) {
    invitePersonForm.onsubmit = async (e) => {
      e.preventDefault();
      const invName = document.getElementById("invNameInput").value.trim();
      const invHint = document.getElementById("invHintInput").value.trim();
      const batchHint = [invName, invHint].filter(Boolean).join(" · ") || currentUser.batch;
      try {
        const inv = await api("/api/invites", {
          method: "POST",
          body: JSON.stringify({ batchHint }),
        });
        const shareUrl = `${window.location.origin}/?invite=${encodeURIComponent(inv.code)}`;
        const msg = invName
          ? `Hey ${invName}, join my trusted alumni circle on Connec! Use my invite link to connect directly on Layer 1: ${shareUrl}`
          : `Join my trusted alumni circle on Connec! Use my invite link to connect directly on Layer 1: ${shareUrl}`;
        const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;

        const box = document.getElementById("latestInviteBox");
        box.classList.remove("hidden");
        box.innerHTML = `
          <div><strong>Invite ready${invName ? ` for ${escapeHtml(invName)}` : ""}!</strong> Code: <code>${escapeHtml(inv.code)}</code></div>
          <div class="muted" style="word-break:break-all;">${escapeHtml(shareUrl)}</div>
          <div class="invite-share-actions">
            <button type="button" class="btn btn-primary btn-sm" data-copy-invite="${escapeHtml(shareUrl)}">Copy Link</button>
            <a class="btn btn-ghost btn-sm" style="text-decoration:none;" href="${waUrl}" target="_blank" rel="noopener">Share on WhatsApp</a>
          </div>
        `;
        box.querySelector("[data-copy-invite]").onclick = async () => {
          try {
            await navigator.clipboard.writeText(shareUrl);
            toast("Personal invite link copied!");
          } catch {
            toast(shareUrl);
          }
        };

        invitePersonForm.reset();
        toast(`Invite created: ${inv.code}`);
        await refreshMe();
        await loadInvites();
      } catch (err) {
        toast(err.message);
      }
    };
  }
  const invitesListEl = document.getElementById("invitesList");
  if (invitesListEl) {
    invitesListEl.onclick = async (e) => {
      const btn = e.target.closest("[data-copy-invite]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.dataset.copyInvite);
        toast("Invite link copied to clipboard!");
      } catch {
        toast(btn.dataset.copyInvite);
      }
    };
  }

  // Auto-open signup tab if URL has ?invite=CODE
  const urlInvite = new URLSearchParams(window.location.search).get("invite");
  if (urlInvite && !token) {
    document.getElementById("suInviteCode").value = urlInvite.toUpperCase();
    document.getElementById("showSignupBtn").click();
    setWizStep(2);
  }

  // PWA Service Worker & Install Prompt
  let deferredInstallPrompt = null;
  const installBtn = document.getElementById("installAppBtn");
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove("hidden");
  });
  if (installBtn) {
    installBtn.onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === "accepted") toast("Connec installed on your device!");
      deferredInstallPrompt = null;
      installBtn.classList.add("hidden");
    };
  }
  window.addEventListener("appinstalled", () => {
    if (installBtn) installBtn.classList.add("hidden");
  });

  const openPcBtn = document.getElementById("openPowerCardBtn");
  if (openPcBtn) openPcBtn.onclick = () => switchTab("profile");
  const dlPcBtn = document.getElementById("downloadPowerCardBtn");
  if (dlPcBtn) dlPcBtn.onclick = downloadPowerCardPng;
  const copyPcBtn = document.getElementById("copyPowerTextBtn");
  if (copyPcBtn) {
    copyPcBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(lastShareText);
        toast("Power Card text copied!");
      } catch {
        toast(lastShareText);
      }
    };
  }

  // Show/hide password toggle + Quick Start action delegation
  document.addEventListener("click", (e) => {
    const pwBtn = e.target.closest("[data-toggle-pw]");
    if (pwBtn) {
      const inp = document.getElementById(pwBtn.dataset.togglePw);
      if (!inp) return;
      const isHidden = inp.type === "password";
      inp.type = isHidden ? "text" : "password";
      pwBtn.textContent = isHidden ? "Hide" : "Show";
      return;
    }
    const goBtn = e.target.closest("[data-onboard-go]");
    if (goBtn) {
      const dest = goBtn.dataset.onboardGo;
      if (dest === "need") {
        document.getElementById("needModal").classList.remove("hidden");
      } else {
        switchTab(dest);
      }
    }
  });

  populateSignupPickers();
  bootstrap();
})();
