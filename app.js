/* ============================================================
   Taap Platform — app.js (Shared Interactivity & Backwards-Compat)
   ============================================================ */

const MOCK_PROFESSIONALS = (window.bytaapStore ? window.bytaapStore.getUsers() : []);
  {
    id: 1, slug: "sofia-chen",
    name: "Sofia Chen", title: "Brand Identity Designer",
    location: "New York, USA", available: true,
    rate: "$95/hr", rating: 4.9, reviews: 127,
    skills: ["Brand Identity", "Logo Design", "Typography"],
    categories: ["Design"],
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    verified: true, featured: true
  },
  {
    id: 2, slug: "marcus-osei",
    name: "Marcus Osei", title: "Full-Stack Developer",
    location: "London, UK", available: true,
    rate: "$120/hr", rating: 5.0, reviews: 89,
    skills: ["React", "Node.js", "AWS"],
    categories: ["Development"],
    cover: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#0ea5e9,#6366f1)",
    verified: true, featured: true
  },
  {
    id: 3, slug: "aisha-patel",
    name: "Aisha Patel", title: "Creative Director & Photographer",
    location: "Dubai, UAE", available: false,
    rate: "$85/hr", rating: 4.8, reviews: 204,
    skills: ["Photography", "Art Direction", "Retouching"],
    categories: ["Photography", "Design"],
    cover: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    verified: true, featured: false
  },
  {
    id: 4, slug: "leo-nakamura",
    name: "Leo Nakamura", title: "Motion Designer & Animator",
    location: "Tokyo, Japan", available: true,
    rate: "$110/hr", rating: 4.9, reviews: 63,
    skills: ["After Effects", "Cinema 4D", "Blender"],
    categories: ["Design", "Video"],
    cover: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#10b981,#3b82f6)",
    verified: false, featured: false
  },
  {
    id: 5, slug: "camille-dupont",
    name: "Camille Dupont", title: "Marketing Strategist",
    location: "Paris, France", available: true,
    rate: "$75/hr", rating: 4.7, reviews: 158,
    skills: ["Growth Marketing", "SEO", "Content Strategy"],
    categories: ["Marketing"],
    cover: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#f43f5e,#f59e0b)",
    verified: true, featured: false
  },
  {
    id: 6, slug: "daniel-rivers",
    name: "Daniel Rivers", title: "UX/Product Designer",
    location: "San Francisco, USA", available: true,
    rate: "$130/hr", rating: 5.0, reviews: 42,
    skills: ["Figma", "UX Research", "Prototyping"],
    categories: ["Design"],
    cover: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#8b5cf6,#f43f5e)",
    verified: true, featured: true
  },
  {
    id: 7, slug: "nadia-kim",
    name: "Nadia Kim", title: "Video Producer & Editor",
    location: "Seoul, South Korea", available: false,
    rate: "$90/hr", rating: 4.8, reviews: 97,
    skills: ["Premiere Pro", "Color Grading", "Storytelling"],
    categories: ["Video"],
    cover: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#ec4899,#8b5cf6)",
    verified: false, featured: false
  },
  {
    id: 8, slug: "james-okafor",
    name: "James Okafor", title: "Business Consultant",
    location: "Lagos, Nigeria", available: true,
    rate: "$60/hr", rating: 4.6, reviews: 211,
    skills: ["Strategy", "Finance", "Operations"],
    categories: ["Consulting"],
    cover: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80",
    coverGradient: "linear-gradient(135deg,#0ea5e9,#10b981)",
    verified: true, featured: false
  }
];

const MOCK_PROFILE = {
  name: "Sofia Chen",
  title: "Brand Identity Designer",
  intro: "I craft memorable brand identities that tell authentic stories. With 8+ years of experience working with startups, agencies, and Fortune 500 companies, I bring strategy and creativity together to create brands that resonate and last.",
  location: "New York, USA",
  available: true,
  cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
  verified: true,
  skills: [
    { name: "Brand Identity", icon: "✦", level: 98, years: "8 yrs", category: "Design", color: "#6366f1" },
    { name: "Logo Design", icon: "◈", level: 95, years: "8 yrs", category: "Design", color: "#8b5cf6" },
    { name: "Typography", icon: "T", level: 90, years: "6 yrs", category: "Design", color: "#a78bfa" },
    { name: "Packaging Design", icon: "◻", level: 82, years: "5 yrs", category: "Design", color: "#6366f1" },
    { name: "Art Direction", icon: "◎", level: 88, years: "6 yrs", category: "Creative", color: "#8b5cf6" },
    { name: "Brand Strategy", icon: "◆", level: 78, years: "4 yrs", category: "Strategy", color: "#f59e0b" },
    { name: "Adobe Illustrator", icon: "Ai", level: 97, years: "8 yrs", category: "Tools", color: "#f97316" },
    { name: "Figma", icon: "F", level: 85, years: "4 yrs", category: "Tools", color: "#10b981" }
  ],
  services: [
    {
      name: "Brand Identity Design", category: "Design",
      desc: "Complete brand identity system including logo, color palette, typography, brand guidelines, and usage documentation.",
      starting: "$1,200", hourly: "$95/hr", project: "from $1,200",
      delivery: "3–4 weeks", icon: "✦"
    },
    {
      name: "Logo Design", category: "Design",
      desc: "Distinctive, versatile logo design with concept exploration, revisions, and delivery in all necessary formats.",
      starting: "$450", hourly: "$95/hr", project: "from $450",
      delivery: "1–2 weeks", icon: "◈"
    },
    {
      name: "Brand Audit & Strategy", category: "Strategy",
      desc: "In-depth analysis of your current brand positioning with strategic recommendations for growth and differentiation.",
      starting: "$600", hourly: "$95/hr", project: "from $600",
      delivery: "1 week", icon: "◆"
    },
    {
      name: "Packaging Design", category: "Design",
      desc: "Premium packaging design that stands out on shelves and tells your brand story at every touchpoint.",
      starting: "$800", hourly: "$95/hr", project: "from $800",
      delivery: "2–3 weeks", icon: "◻"
    }
  ],
  portfolio: [
    { title: "Luminary Coffee Rebrand", category: "Brand Identity", desc: "Complete visual identity for a specialty coffee chain across 12 locations.", type: "image", thumb: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80" },
    { title: "Nova Tech Brand System", category: "Brand Identity", desc: "Scalable design system for a Series B fintech startup.", type: "figma", thumb: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80" },
    { title: "Soleil Cosmetics Packaging", category: "Packaging", desc: "Luxury packaging design for a clean-beauty cosmetics line.", type: "image", thumb: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80" },
    { title: "Atlas Brand Guidelines", category: "Brand System", desc: "82-page brand guidelines document for a global consultancy.", type: "pdf", thumb: "https://images.unsplash.com/photo-1586717799252-bd134ad00e26?w=600&q=80" },
    { title: "Bloom App Identity", category: "App Branding", desc: "Playful, accessible brand identity for a wellness application.", type: "behance", thumb: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&q=80" },
    { title: "Brand Design Process", category: "Video", desc: "Behind-the-scenes look at the Luminary Coffee project process.", type: "youtube", thumb: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&q=80" }
  ],
  experience: [
    {
      company: "Pentagram", role: "Senior Designer", period: "2021 – Present",
      icon: "⬟", desc: "Leading brand identity projects for global clients including tech companies, cultural institutions, and consumer brands.",
      tags: ["Brand Identity", "Strategy", "Leadership"]
    },
    {
      company: "Wolff Olins", role: "Brand Designer", period: "2018 – 2021",
      icon: "◎", desc: "Developed comprehensive brand systems for startups and established companies entering new markets.",
      tags: ["Rebranding", "Brand Systems", "Naming"]
    },
    {
      company: "Freelance", role: "Independent Designer", period: "2016 – 2018",
      icon: "✦", desc: "Worked with 40+ clients across fashion, food & beverage, and technology sectors.",
      tags: ["Freelance", "Client Management", "Diverse Industries"]
    }
  ],
  reviews: [
    { text: "Sofia completely transformed our brand. The new identity feels premium, authentic, and exactly right. Our customers noticed immediately.", author: "James Whitfield", title: "CEO, Luminary Coffee", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80", rating: 5 },
    { text: "Working with Sofia is an absolute pleasure. She asks the right questions, listens deeply, and delivers work that exceeds expectations every time.", author: "Rachel Moon", title: "Founder, Bloom App", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80", rating: 5 },
    { text: "The brand system Sofia created for us has scaled perfectly as we've grown from 5 to 200 employees. It's timeless, versatile, and beautiful.", author: "Tariq Hassan", title: "CTO, Nova Tech", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&q=80", rating: 5 }
  ],
  social: [
    { name: "Instagram", icon: "📸", url: "#", color: "#e1306c" },
    { name: "Behance", icon: "🎨", url: "#", color: "#1769ff" },
    { name: "Dribbble", icon: "🏀", url: "#", color: "#ea4c89" },
    { name: "LinkedIn", icon: "💼", url: "#", color: "#0077b5" },
    { name: "Twitter/X", icon: "✖", url: "#", color: "#000000" },
    { name: "Website", icon: "🌐", url: "#", color: "#6366f1" }
  ]
};

const MOCK_ANALYTICS = {
  views: [120,145,132,178,210,195,234,267,245,289,312,298],
  labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  totals: { views: 2825, clicks: 648, scans: 143, inquiries: 37 }
};

/* ── Theme ─────────────────────────────────────────────────── */
function initTheme() {
  const stored = localStorage.getItem("ag-theme") || "dark";
  setTheme(stored);
}
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("ag-theme", theme);
  document.querySelectorAll(".theme-toggle").forEach(btn => {
    btn.textContent = theme === "dark" ? "☀️" : "🌙";
    btn.title = theme === "dark" ? "Switch to Light" : "Switch to Dark";
  });
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme");
  setTheme(cur === "dark" ? "light" : "dark");
}

/* ── Navbar Scroll ─────────────────────────────────────────── */
function initNavbar() {
  const nb = document.querySelector(".navbar");
  if (!nb) return;
  const onScroll = () => nb.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ── Scroll Animations ─────────────────────────────────────── */
function initScrollAnimations() {
  const els = document.querySelectorAll(".animate-on-scroll");
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ── Skill Bars ────────────────────────────────────────────── */
function initSkillBars() {
  const bars = document.querySelectorAll(".skill-bar-fill");
  if (!bars.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        el.style.width = el.dataset.level + "%";
        io.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => io.observe(b));
}

/* ── Counter Animation ─────────────────────────────────────── */
function animateCount(el, target, suffix = "", duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = Math.floor(start).toLocaleString() + suffix;
  }, 16);
}
function initCounters() {
  const els = document.querySelectorAll("[data-count]");
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        animateCount(el, +el.dataset.count, el.dataset.suffix || "");
        io.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
}

/* ── Particles ─────────────────────────────────────────────── */
function initParticles() {
  const container = document.querySelector(".hero-particles");
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      animation-duration: ${Math.random() * 10 + 8}s;
      animation-delay: ${Math.random() * 8}s;
      opacity: ${Math.random() * 0.5};
    `;
    container.appendChild(p);
  }
}

/* ── Profile Tabs ──────────────────────────────────────────── */
function initProfileTabs() {
  const tabs = document.querySelectorAll(".profile-tab");
  const contents = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      contents.forEach(c => c.classList.remove("active"));
      tab.classList.add("active");
      const target = document.getElementById("tab-" + tab.dataset.tab);
      if (target) { target.classList.add("active"); initSkillBars(); }
    });
  });
}

/* ── Dashboard Sidebar ─────────────────────────────────────── */
function initDashboard() {
  const items = document.querySelectorAll(".sidebar-item");
  const pages = document.querySelectorAll(".dash-page");
  items.forEach(item => {
    item.addEventListener("click", () => {
      items.forEach(i => i.classList.remove("active"));
      pages.forEach(p => p.classList.remove("active"));
      item.classList.add("active");
      const target = document.getElementById("page-" + item.dataset.page);
      if (target) target.classList.add("active");
      // Close mobile sidebar
      document.querySelector(".sidebar")?.classList.remove("mobile-open");
      document.querySelector(".mobile-nav-overlay")?.classList.remove("open");
    });
  });
}

/* ── Mobile Sidebar ────────────────────────────────────────── */
function initMobileSidebar() {
  const hamburger = document.querySelector(".hamburger");
  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".mobile-nav-overlay");
  if (!hamburger) return;
  hamburger.addEventListener("click", () => {
    sidebar?.classList.toggle("mobile-open");
    overlay?.classList.toggle("open");
  });
  overlay?.addEventListener("click", () => {
    sidebar?.classList.remove("mobile-open");
    overlay?.classList.remove("open");
  });
}

/* ── Search & Filter (Discovery) ──────────────────────────── */
function initDiscovery() {
  const grid = document.getElementById("pro-grid");
  if (!grid) return;

  filterPros();

  // Category tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filterPros();
    });
  });

  // Filter pills
  document.querySelectorAll(".filter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      pill.classList.toggle("active");
      filterPros();
    });
  });

  // Search
  const searchInput = document.getElementById("search-input");
  searchInput?.addEventListener("input", () => filterPros());
}

async function filterPros() {
  const activeTab = document.querySelector(".tab-btn.active")?.dataset.cat || "All";
  const activePills = [...document.querySelectorAll(".filter-pill.active")].map(p => p.dataset.filter);
  const searchVal = document.getElementById("search-input")?.value.toLowerCase() || "";

  let allPros = window.agStore ? window.agStore.getUsers().filter(u => u.role !== "admin") : MOCK_PROFESSIONALS;

  let filtered = allPros.filter(p => {
    const catMatch = activeTab === "All" || p.categories.includes(activeTab);
    const availMatch = !activePills.includes("available") || p.available;
    const verifiedMatch = !activePills.includes("verified") || p.verified;
    const searchMatch = !searchVal ||
      p.name.toLowerCase().includes(searchVal) ||
      p.title.toLowerCase().includes(searchVal) ||
      p.skills.some(s => s.toLowerCase().includes(searchVal));
    return catMatch && availMatch && verifiedMatch && searchMatch;
  });

  renderProCards(filtered);
}

function renderProCards(pros) {
  const grid = document.getElementById("pro-grid");
  if (!grid) return;
  if (!pros.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">🔍</div><div class="empty-state-title">No professionals found</div><div class="empty-state-sub">Try adjusting your filters</div></div>`;
    return;
  }
  grid.innerHTML = pros.map((p, i) => `
    <div class="pro-card animate-on-scroll animate-delay-${(i%4)+1}" onclick="window.location='profile.html'">
      <div class="pro-card-cover">
        <div class="pro-card-cover-gradient" style="background:${p.coverGradient}"></div>
      </div>
      <div class="pro-card-body">
        <div style="position:relative;display:inline-block">
          <div class="pro-card-avatar">
            <img src="${p.avatar}" alt="${p.name}" loading="lazy" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6366f1&color=fff'">
          </div>
          ${p.verified ? '<div class="verified-badge">✓</div>' : ''}
        </div>
        <div class="pro-card-name">${p.name} ${p.available ? '<span class="badge badge-emerald" style="font-size:0.65rem;padding:2px 7px;margin-left:6px">● Available</span>' : ''}</div>
        <div class="pro-card-title">${p.title}</div>
        <div class="pro-card-skills">
          ${p.skills.map(s => `<span class="skill-chip">${s}</span>`).join("")}
        </div>
        <div class="pro-card-footer">
          <div class="pro-card-rate">${p.rate} <span>/ hour</span></div>
          <div class="star-rating">
            <span class="star">★</span>
            <strong>${p.rating}</strong>
            <span style="color:var(--text-muted)">(${p.reviews})</span>
          </div>
        </div>
      </div>
    </div>
  `).join("");
  setTimeout(initScrollAnimations, 50);
}

/* ── QR Widget ─────────────────────────────────────────────── */
function initQrWidget() {
  const trigger = document.querySelector(".qr-trigger");
  const panel = document.querySelector(".qr-panel");
  if (!trigger || !panel) return;
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) renderQrCode();
  });
  document.addEventListener("click", (e) => {
    if (!panel.contains(e.target) && e.target !== trigger) panel.classList.remove("open");
  });
}

function renderQrCode() {
  const box = document.getElementById("qr-canvas-box");
  if (!box || box.querySelector("canvas")) return;
  const canvas = document.createElement("canvas");
  box.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  canvas.width = 144; canvas.height = 144;
  // Minimal QR-like pattern placeholder (real QR would need a library)
  const size = 9;
  const cellSize = Math.floor(144 / size);
  const pattern = [
    [1,1,1,1,1,1,1,0,1],[1,0,0,0,0,0,1,0,0],[1,0,1,1,1,0,1,0,1],
    [1,0,1,1,1,0,1,0,0],[1,0,1,1,1,0,1,0,1],[1,0,0,0,0,0,1,0,0],
    [1,1,1,1,1,1,1,0,1],[0,0,0,0,0,0,0,0,0],[1,0,1,0,1,0,1,0,0]
  ];
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 144, 144);
  ctx.fillStyle = "#0a0a0f";
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    if (pattern[r] && pattern[r][c]) ctx.fillRect(c * cellSize + 4, r * cellSize + 4, cellSize - 1, cellSize - 1);
    else if (Math.random() > 0.5) ctx.fillRect(c * cellSize + 4, r * cellSize + 4, cellSize - 1, cellSize - 1);
  }
  // Accent center
  ctx.fillStyle = "#6366f1";
  ctx.fillRect(60, 60, 24, 24);
}

/* ── Modals ────────────────────────────────────────────────── */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add("open"); document.body.style.overflow = "hidden"; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove("open"); document.body.style.overflow = ""; }
}
function initModals() {
  document.querySelectorAll("[data-modal]").forEach(btn => {
    btn.addEventListener("click", () => openModal(btn.dataset.modal));
  });
  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  document.querySelectorAll(".modal-close").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.closest(".modal-overlay").id));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") document.querySelectorAll(".modal-overlay.open").forEach(m => m.classList.remove("open"));
  });
}

/* ── Toast ─────────────────────────────────────────────────── */
function showToast(msg, type = "success") {
  const container = document.querySelector(".toast-container") || (() => {
    const c = document.createElement("div"); c.className = "toast-container"; document.body.appendChild(c); return c;
  })();
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<div class="toast-dot"></div>${msg}`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "0"; toast.style.transform = "translateY(10px)"; setTimeout(() => toast.remove(), 300); }, 3000);
}

/* ── Analytics Chart ───────────────────────────────────────── */
function drawChart(canvasId, data, labels, color = "#6366f1") {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.offsetWidth; const H = canvas.offsetHeight;
  canvas.width = W; canvas.height = H;
  const max = Math.max(...data) * 1.2;
  const pad = { t: 20, r: 20, b: 30, l: 40 };
  const cW = W - pad.l - pad.r;
  const cH = H - pad.t - pad.b;
  const stepX = cW / (data.length - 1);

  // Grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (cH / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
  }

  // Points
  const pts = data.map((v, i) => ({ x: pad.l + i * stepX, y: pad.t + cH - (v / max) * cH }));

  // Area fill
  const grad = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
  grad.addColorStop(0, color + "44");
  grad.addColorStop(1, color + "00");
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.forEach((p, i) => { if (i > 0) { const cp = pts[i-1]; ctx.bezierCurveTo((cp.x+p.x)/2, cp.y, (cp.x+p.x)/2, p.y, p.x, p.y); } });
  ctx.lineTo(pts[pts.length-1].x, H - pad.b);
  ctx.lineTo(pts[0].x, H - pad.b);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();

  // Line
  ctx.beginPath();
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.forEach((p, i) => { if (i > 0) { const cp = pts[i-1]; ctx.bezierCurveTo((cp.x+p.x)/2, cp.y, (cp.x+p.x)/2, p.y, p.x, p.y); } });
  ctx.stroke();

  // Dots
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
  });

  // Labels
  ctx.fillStyle = "rgba(148,163,184,0.7)"; ctx.font = "11px Inter";
  ctx.textAlign = "center";
  labels.forEach((l, i) => { if (i % 2 === 0) ctx.fillText(l, pts[i].x, H - 8); });
}

/* ── Endorsements ──────────────────────────────────────────── */
function initEndorsements() {
  document.querySelectorAll(".endorsement-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const count = chip.querySelector(".count");
      if (chip.classList.contains("endorsed")) {
        chip.classList.remove("endorsed");
        if (count) count.textContent = +count.textContent - 1;
      } else {
        chip.classList.add("endorsed");
        if (count) count.textContent = +count.textContent + 1;
        showToast("Skill endorsed! ✓");
      }
    });
  });
}

/* ── Dashboard toggles ─────────────────────────────────────── */
function initToggles() {
  document.querySelectorAll(".toggle").forEach(t => {
    t.addEventListener("click", () => { t.classList.toggle("on"); });
  });
}

/* ── Save Contact ──────────────────────────────────────────── */
function saveContact() {
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:Sofia Chen\nTITLE:Brand Identity Designer\nEMAIL:sofia@example.com\nURL:https://antigravity.app/sofia-chen\nEND:VCARD`;
  const blob = new Blob([vcard], { type: "text/vcard" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sofia-chen.vcf";
  a.click();
  showToast("Contact saved! 📇");
}

/* ── Share Profile ─────────────────────────────────────────── */
function shareProfile() {
  if (navigator.share) {
    navigator.share({ title: "Sofia Chen — Brand Identity Designer", url: window.location.href });
  } else {
    navigator.clipboard.writeText(window.location.href).then(() => showToast("Link copied! 🔗"));
  }
}

/* ── Dashboard form saves ──────────────────────────────────── */
function initFormSaves() {
  document.querySelectorAll(".save-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const orig = btn.textContent;
      btn.textContent = "Saving…";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = "✓ Saved";
        showToast("Changes saved successfully!");
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2000);
      }, 800);
    });
  });
}

/* ── Profile photo upload preview ─────────────────────────── */
function initPhotoUpload() {
  const inputs = document.querySelectorAll(".photo-upload-input");
  inputs.forEach(input => {
    input.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const preview = document.getElementById(input.dataset.preview);
        if (preview) preview.src = ev.target.result;
        showToast("Photo updated!");
      };
      reader.readAsDataURL(file);
    });
  });
}

/* ── Typed hero text ───────────────────────────────────────── */
function initTyped() {
  const el = document.getElementById("typed-text");
  if (!el) return;
  const words = ["Designers", "Developers", "Creators", "Agencies", "Consultants"];
  let wi = 0, ci = 0, deleting = false;
  function type() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; }
    }
    setTimeout(type, deleting ? 60 : 100);
  }
  type();
}

/* ── Init All ──────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavbar();
  initScrollAnimations();
  initCounters();
  initParticles();
  initProfileTabs();
  initDashboard();
  initMobileSidebar();
  initDiscovery();
  initQrWidget();
  initModals();
  initEndorsements();
  initToggles();
  initFormSaves();
  initPhotoUpload();
  initTyped();
  initSkillBars();

  // Draw chart if exists
  setTimeout(() => {
    drawChart("views-chart", MOCK_ANALYTICS.views, MOCK_ANALYTICS.labels);
    drawChart("clicks-chart", [28,35,31,48,55,44,62,71,65,78,84,79], MOCK_ANALYTICS.labels, "#8b5cf6");
  }, 100);

  // Theme toggle listeners
  document.querySelectorAll(".theme-toggle").forEach(btn => {
    btn.addEventListener("click", toggleTheme);
  });
});
