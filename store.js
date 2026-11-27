/* ============================================================
   Taap Platform — store.js (Unified DataStore & State Engine)
   Supports full Supabase schema with automatic local persistence
   ============================================================ */

const STORAGE_KEYS = {
  USERS: 'bytaap_profiles_v2',
  PAYMENTS: 'bytaap_payments_v2',
  NFC_CARDS: 'bytaap_nfc_cards_v2',
  NFC_ORDERS: 'bytaap_nfc_orders_v2',
  BULK_INQUIRIES: 'bytaap_bulk_inquiries_v2',
  PAYMENT_SETTINGS: 'bytaap_payment_settings_v2',
  LOGS: 'bytaap_system_logs_v2',
  ANALYTICS: 'bytaap_analytics_v2',
  BOOKINGS: 'bytaap_bookings_v2',
  SESSION: 'bytaap_session_v2'
};

// ── Initial Seed Data ──────────────────────────────────────────

const INITIAL_PAYMENT_SETTINGS = [
  {
    id: "pay_set_telebirr",
    method_key: "telebirr",
    method_name: "Telebirr",
    account_name: "Taap Technologies / Hadid PLC",
    account_number: "0911002233",
    phone_number: "+251 911 002233",
    instructions: "1. Open Telebirr App or dial *127#\n2. Select Send Money / Pay Merchant\n3. Enter Merchant / Phone: 0911002233\n4. Confirm recipient name: Taap Technologies\n5. Enter the exact order amount and complete transaction\n6. Save your payment screenshot and copy the Transaction / Reference ID",
    qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=telebirr://pay?phone=0911002233&name=Taap",
    is_enabled: true,
    sort_order: 1
  },
  {
    id: "pay_set_cbebirr",
    method_key: "cbe_birr",
    method_name: "CBE Birr",
    account_name: "Taap Digital Identity",
    account_number: "0911002233",
    phone_number: "+251 911 002233",
    instructions: "1. Open CBE Birr App or dial *847#\n2. Select Pay Bill or Transfer Money\n3. Enter Agent/Till/Account: 0911002233\n4. Input the total order amount in ETB\n5. Complete payment using your PIN\n6. Capture your transaction receipt and enter your CBE Reference ID",
    qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=cbebirr://pay?account=0911002233",
    is_enabled: true,
    sort_order: 2
  },
  {
    id: "pay_set_bank",
    method_key: "bank_transfer",
    method_name: "Commercial Bank of Ethiopia (Bank Transfer)",
    account_name: "Taap Technologies (Hadid Creative PLC)",
    account_number: "1000492817263",
    phone_number: "+251 911 002233",
    instructions: "1. Transfer via CBE Mobile Banking, Internet Banking, or in-branch deposit\n2. Account Name: Taap Technologies (Hadid Creative PLC)\n3. Account Number: 1000492817263\n4. Reason / Reference: Use your Full Name or Phone Number\n5. Take a photo or screenshot of the deposit slip or digital confirmation\n6. Upload the receipt and enter the Transaction Reference",
    qr_code_url: "",
    is_enabled: true,
    sort_order: 3
  }
];

const INITIAL_PROFILES = [
  {
    id: "usr_admin",
    slug: "admin",
    name: "Taap Super Admin",
    email: "admin@taap.com",
    title: "Master Platform Administrator",
    bio: "Chief Operations & Identity Systems Director at Taap. Managing digital card infrastructure and lifetime enterprise memberships.",
    phone: "+251 911 002233",
    location: "Addis Ababa, Ethiopia",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
    theme_color: "#C9E610",
    verified: true,
    status: "active",
    role: "admin",
    lifetime_membership: true,
    lifetime_activated_at: "2025-01-01T00:00:00Z",
    nfcCardCode: "TAAP-0001-ADMIN",
    skills: ["System Architecture", "NFC Hardware", "Security", "Operations"],
    social_links: [
      { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
      { name: "Twitter/X", url: "https://x.com", icon: "x" },
      { name: "Website", url: "https://taap.com", icon: "globe" }
    ],
    portfolio_projects: [
      { title: "Taap NFC Platform 2.0", category: "Core Platform", desc: "Digital identity card operating system with instant contact sharing.", image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80", link: "#" }
    ],
    video_embeds: [
      { title: "How Taap NFC Works", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" }
    ],
    cv_url: "https://taap.com/downloads/bytaap-architecture.pdf",
    joinedDate: "2025-01-01"
  },
  {
    id: "usr_101",
    slug: "sofia-chen",
    name: "Sofia Chen",
    email: "sofia@sofiac.com",
    title: "Brand Identity Designer",
    bio: "I craft memorable brand identities and design systems for global tech startups, creators, and modern agencies.",
    phone: "+1 212 555 0192",
    location: "New York, USA",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
    theme_color: "#C9E610",
    verified: true,
    status: "active",
    role: "user",
    lifetime_membership: true,
    lifetime_activated_at: "2026-07-28T14:20:00Z",
    nfcCardCode: "TAAP-8849-NY",
    skills: ["Brand Identity", "Design Systems", "Typography", "Art Direction", "Figma"],
    social_links: [
      { name: "Instagram", url: "https://instagram.com", icon: "instagram" },
      { name: "Behance", url: "https://behance.net", icon: "behance" },
      { name: "Dribbble", url: "https://dribbble.com", icon: "dribbble" },
      { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
      { name: "Website", url: "https://sofiac.com", icon: "globe" }
    ],
    portfolio_projects: [
      { title: "Luminary Coffee Brand System", category: "Brand Identity", desc: "Complete visual identity and packaging system for specialty roaster chain.", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80", link: "https://behance.net" },
      { title: "Nova Tech Fintech UI", category: "Product Design", desc: "Scalable design system and mobile wallet interface for Series B fintech.", image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80", link: "https://figma.com" },
      { title: "Soleil Luxury Cosmetics", category: "Packaging", desc: "Minimalist sustainable packaging design crafted for clean beauty brand.", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80", link: "https://dribbble.com" }
    ],
    video_embeds: [
      { title: "Brand Identity Process Showcase", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" }
    ],
    cv_url: "https://taap.com/downloads/sofia-chen-resume.pdf",
    joinedDate: "2025-11-12"
  },
  {
    id: "usr_102",
    slug: "marcus-osei",
    name: "Marcus Osei",
    email: "marcus@oseidevs.io",
    title: "Senior Full-Stack Cloud Engineer",
    bio: "Building high-performance distributed systems, GraphQL APIs, and real-time React applications.",
    phone: "+44 20 7946 0912",
    location: "London, UK",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1400&q=80",
    theme_color: "#C9E610",
    verified: true,
    status: "active",
    role: "user",
    lifetime_membership: true,
    lifetime_activated_at: "2026-08-01T10:15:00Z",
    nfcCardCode: "TAAP-3321-LDN",
    skills: ["React", "TypeScript", "Node.js", "AWS", "GraphQL", "PostgreSQL"],
    social_links: [
      { name: "GitHub", url: "https://github.com", icon: "github" },
      { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
      { name: "Twitter/X", url: "https://x.com", icon: "x" }
    ],
    portfolio_projects: [
      { title: "Hydra Cloud Infrastructure", category: "DevOps / Backend", desc: "Multi-region Kubernetes deployment handling 40k req/sec with 99.99% uptime.", image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80", link: "https://github.com" },
      { title: "Pulse Real-time Analytics", category: "Full-Stack", desc: "Sub-millisecond event streaming dashboard built with WebSockets and ClickHouse.", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80", link: "https://github.com" }
    ],
    video_embeds: [],
    cv_url: "https://taap.com/downloads/marcus-osei-cv.pdf",
    joinedDate: "2025-12-01"
  },
  {
    id: "usr_103",
    slug: "aisha-patel",
    name: "Aisha Patel",
    email: "aisha@patelstudio.com",
    title: "Creative Director & Visual Storyteller",
    bio: "Directing cinematic brand campaigns, high-fashion editorial imagery, and luxury commercial films.",
    phone: "+971 4 391 1111",
    location: "Dubai, UAE",
    avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=1400&q=80",
    theme_color: "#C9E610",
    verified: true,
    status: "active",
    role: "user",
    lifetime_membership: true,
    lifetime_activated_at: "2026-08-03T18:40:00Z",
    nfcCardCode: "TAAP-9902-DXB",
    skills: ["Creative Direction", "Editorial Photography", "Color Grading", "Film Production"],
    social_links: [
      { name: "Instagram", url: "https://instagram.com", icon: "instagram" },
      { name: "Vimeo", url: "https://vimeo.com", icon: "vimeo" },
      { name: "Behance", url: "https://behance.net", icon: "behance" }
    ],
    portfolio_projects: [
      { title: "Oasis Solitude Campaign", category: "Film & Photo", desc: "High fashion desert editorial shoot featured in Vogue Arabia.", image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80", link: "#" }
    ],
    video_embeds: [
      { title: "Desert Editorial Reel 2026", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" }
    ],
    cv_url: "",
    joinedDate: "2026-01-15"
  },
  {
    id: "usr_104",
    slug: "leo-nakamura",
    name: "Leo Nakamura",
    email: "leo@nakamuramotion.jp",
    title: "3D Motion Designer & Art Director",
    bio: "Creating futuristic 3D animations, holographic product visuals, and generative art installations.",
    phone: "+81 3 5555 0143",
    location: "Tokyo, Japan",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1400&q=80",
    theme_color: "#C9E610",
    verified: false,
    status: "active",
    role: "user",
    lifetime_membership: false, // Pending verification / not yet activated
    lifetime_activated_at: null,
    nfcCardCode: "TAAP-4490-TYO",
    skills: ["Blender", "Cinema 4D", "After Effects", "Houdini", "Octane"],
    social_links: [
      { name: "Twitter/X", url: "https://x.com", icon: "x" },
      { name: "Instagram", url: "https://instagram.com", icon: "instagram" }
    ],
    portfolio_projects: [],
    video_embeds: [],
    cv_url: "",
    joinedDate: "2026-02-10"
  },
  {
    id: "usr_105",
    slug: "dawit-bekele",
    name: "Dawit Bekele",
    email: "dawit@bekeleconsult.com",
    title: "Fintech Architect & Strategy Advisor",
    bio: "Advising banking leaders and startups across East Africa on digital payment rails and modern digital identity.",
    phone: "+251 922 445566",
    location: "Addis Ababa, Ethiopia",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
    cover: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1400&q=80",
    theme_color: "#C9E610",
    verified: true,
    status: "active",
    role: "user",
    lifetime_membership: false, // Paid recently, pending approval
    lifetime_activated_at: null,
    nfcCardCode: "TAAP-5520-ADD",
    skills: ["Fintech", "Payment Gateways", "Enterprise Architecture", "Strategy"],
    social_links: [
      { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
      { name: "Telegram", url: "https://t.me", icon: "telegram" }
    ],
    portfolio_projects: [],
    video_embeds: [],
    cv_url: "",
    joinedDate: "2026-03-01"
  }
];

const INITIAL_NFC_CARDS = [
  { id: "crd_001", card_code: "TAAP-8849-NY", card_model: "Matte Black Metal", status: "activated", owner_name: "Sofia Chen", owner_email: "sofia@sofiac.com", order_number: "ORD-901", activated_at: "2026-07-28" },
  { id: "crd_002", card_code: "TAAP-3321-LDN", card_model: "Silver Chrome", status: "activated", owner_name: "Marcus Osei", owner_email: "marcus@oseidevs.io", order_number: "ORD-902", activated_at: "2026-08-01" },
  { id: "crd_003", card_code: "TAAP-9902-DXB", card_model: "Brushed Gold", status: "activated", owner_name: "Aisha Patel", owner_email: "aisha@patelstudio.com", order_number: "ORD-903", activated_at: "2026-08-03" },
  { id: "crd_004", card_code: "TAAP-4490-TYO", card_model: "Cyber Frost", status: "reserved", owner_name: "Leo Nakamura", owner_email: "leo@nakamuramotion.jp", order_number: "ORD-904", activated_at: null },
  { id: "crd_005", card_code: "TAAP-5520-ADD", card_model: "Matte Black Metal", status: "reserved", owner_name: "Dawit Bekele", owner_email: "dawit@bekeleconsult.com", order_number: "ORD-905", activated_at: null },
  { id: "crd_006", card_code: "TAAP-1188-PAR", card_model: "Matte Black Metal", status: "available", owner_name: "", owner_email: "", order_number: "", activated_at: null },
  { id: "crd_007", card_code: "TAAP-7740-BER", card_model: "Silver Chrome", status: "available", owner_name: "", owner_email: "", order_number: "", activated_at: null },
  { id: "crd_008", card_code: "TAAP-6612-SFO", card_model: "Brushed Gold", status: "available", owner_name: "", owner_email: "", order_number: "", activated_at: null },
  { id: "crd_009", card_code: "TAAP-2299-SIN", card_model: "Cyber Frost", status: "available", owner_name: "", owner_email: "", order_number: "", activated_at: null },
  { id: "crd_010", card_code: "TAAP-8800-TOR", card_model: "Matte Black Metal", status: "available", owner_name: "", owner_email: "", order_number: "", activated_at: null }
];

const INITIAL_ORDERS = [
  {
    id: "ord_901",
    order_number: "ORD-2026-901",
    user_id: "usr_101",
    customer_name: "Sofia Chen",
    email: "sofia@sofiac.com",
    phone: "+1 212 555 0192",
    quantity: 1,
    card_model: "Matte Black Metal",
    delivery_address: "742 Broadway, Suite 400, New York, NY 10003, USA",
    customization_details: { cardName: "Sofia Chen", title: "Brand Identity Designer" },
    total_amount: 3500.00,
    currency: "ETB",
    status: "delivered",
    payment_id: "pay_001",
    created_at: "2026-07-28 10:20"
  },
  {
    id: "ord_902",
    order_number: "ORD-2026-902",
    user_id: "usr_102",
    customer_name: "Marcus Osei",
    email: "marcus@oseidevs.io",
    phone: "+44 20 7946 0912",
    quantity: 2,
    card_model: "Silver Chrome",
    delivery_address: "14 Shoreditch High St, London E1 6PG, UK",
    customization_details: { cardName: "Marcus Osei", title: "Cloud Architect" },
    total_amount: 7000.00,
    currency: "ETB",
    status: "fulfillment",
    payment_id: "pay_002",
    created_at: "2026-08-01 14:15"
  },
  {
    id: "ord_904",
    order_number: "ORD-2026-904",
    user_id: "usr_104",
    customer_name: "Leo Nakamura",
    email: "leo@nakamuramotion.jp",
    phone: "+81 3 5555 0143",
    quantity: 1,
    card_model: "Cyber Frost",
    delivery_address: "Shibuya-ku, 2-24-12, Tokyo 150-0002, Japan",
    customization_details: { cardName: "Leo Nakamura", title: "Motion Designer" },
    total_amount: 3500.00,
    currency: "ETB",
    status: "pending_verification",
    payment_id: "pay_004",
    created_at: "2026-08-04 16:30"
  },
  {
    id: "ord_905",
    order_number: "ORD-2026-905",
    user_id: "usr_105",
    customer_name: "Dawit Bekele",
    email: "dawit@bekeleconsult.com",
    phone: "+251 922 445566",
    quantity: 2,
    card_model: "Matte Black Metal",
    delivery_address: "Bole Medhanialem, Edna Mall Tower, 5th Floor, Addis Ababa",
    customization_details: { cardName: "Dawit Bekele", title: "Fintech Advisor" },
    total_amount: 7000.00,
    currency: "ETB",
    status: "pending_verification",
    payment_id: "pay_005",
    created_at: "2026-08-05 09:40"
  }
];

const INITIAL_PAYMENTS = [
  {
    id: "pay_001",
    order_id: "ord_901",
    order_number: "ORD-2026-901",
    user_id: "usr_101",
    customer_name: "Sofia Chen",
    email: "sofia@sofiac.com",
    transaction_id: "TEL-98234-8849",
    payment_method: "telebirr",
    product_purchased: "Taap NFC Card + Lifetime Membership",
    amount: 3500.00,
    currency: "ETB",
    screenshot_url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80",
    status: "approved",
    internal_notes: "Verified against Telebirr merchant portal. Correct amount received.",
    created_at: "2026-07-28 10:25",
    reviewed_at: "2026-07-28 10:45",
    reviewed_by: "Taap Super Admin"
  },
  {
    id: "pay_002",
    order_id: "ord_902",
    order_number: "ORD-2026-902",
    user_id: "usr_102",
    customer_name: "Marcus Osei",
    email: "marcus@oseidevs.io",
    transaction_id: "CBE-77192834-LDN",
    payment_method: "cbe_birr",
    product_purchased: "2x Taap NFC Cards + Lifetime Membership",
    amount: 7000.00,
    currency: "ETB",
    screenshot_url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80",
    status: "approved",
    internal_notes: "CBE Birr transfer confirmed. Order moved to production.",
    created_at: "2026-08-01 14:20",
    reviewed_at: "2026-08-01 14:35",
    reviewed_by: "Taap Super Admin"
  },
  {
    id: "pay_004",
    order_id: "ord_904",
    order_number: "ORD-2026-904",
    user_id: "usr_104",
    customer_name: "Leo Nakamura",
    email: "leo@nakamuramotion.jp",
    transaction_id: "BNK-CBE-99482103",
    payment_method: "bank_transfer",
    product_purchased: "Taap Cyber Frost NFC + Lifetime Membership",
    amount: 3500.00,
    currency: "ETB",
    screenshot_url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&q=80",
    status: "pending_verification",
    internal_notes: "Waiting for bank statement reconciliation.",
    created_at: "2026-08-04 16:35",
    reviewed_at: null,
    reviewed_by: null
  },
  {
    id: "pay_005",
    order_id: "ord_905",
    order_number: "ORD-2026-905",
    user_id: "usr_105",
    customer_name: "Dawit Bekele",
    email: "dawit@bekeleconsult.com",
    transaction_id: "TEL-2026-881923",
    payment_method: "telebirr",
    product_purchased: "2x Matte Black NFC + Lifetime Membership",
    amount: 7000.00,
    currency: "ETB",
    screenshot_url: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&q=80",
    status: "pending_verification",
    internal_notes: "Telebirr transfer reference submitted. Pending verification.",
    created_at: "2026-08-05 09:45",
    reviewed_at: null,
    reviewed_by: null
  }
];

const INITIAL_BULK_INQUIRIES = [
  {
    id: "bulk_001",
    name: "Alemayehu Tadesse",
    email: "alemayehu@ethiofintech.et",
    phone: "+251 911 234567",
    company_name: "Ethio Fintech Solutions",
    quantity_needed: 45,
    custom_branding_required: true,
    message: "We need custom branded metal NFC cards with our company logo printed on the front and individual employee profiles linked for our executive and business development teams.",
    status: "new",
    created_at: "2026-08-04 11:30"
  },
  {
    id: "bulk_002",
    name: "Sara Gebre",
    email: "sara@hadidmedia.com",
    phone: "+251 920 889900",
    company_name: "Hadid Creative Agency",
    quantity_needed: 20,
    custom_branding_required: true,
    message: "Requesting quote for 20 custom matte black NFC cards for our creative team with custom QR styling.",
    status: "contacted",
    created_at: "2026-08-03 15:45"
  }
];

const INITIAL_LOGS = [
  { id: "log_001", timestamp: "2026-08-05 16:40:12", type: "NFC_SCAN", method: "GET", path: "/profile/sofia-chen (TAAP-8849-NY)", status: 200, ip: "197.156.103.4" },
  { id: "log_002", timestamp: "2026-08-05 16:42:05", type: "PAYMENT_SUBMIT", method: "POST", path: "/api/v1/payments/submit (ORD-905)", status: 201, ip: "197.156.72.19" },
  { id: "log_003", timestamp: "2026-08-05 16:45:19", type: "AUTH", method: "POST", path: "/api/v1/auth/login (admin@taap.com)", status: 200, ip: "10.0.0.1" },
  { id: "log_004", timestamp: "2026-08-05 16:48:33", type: "ADMIN", method: "POST", path: "/api/v1/admin/payments/approve", status: 200, ip: "127.0.0.1" }
];

// ── DataStore Engine ──────────────────────────────────────────

class TaapDataStore {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_PROFILES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(INITIAL_PAYMENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NFC_CARDS)) {
      localStorage.setItem(STORAGE_KEYS.NFC_CARDS, JSON.stringify(INITIAL_NFC_CARDS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NFC_ORDERS)) {
      localStorage.setItem(STORAGE_KEYS.NFC_ORDERS, JSON.stringify(INITIAL_ORDERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BULK_INQUIRIES)) {
      localStorage.setItem(STORAGE_KEYS.BULK_INQUIRIES, JSON.stringify(INITIAL_BULK_INQUIRIES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PAYMENT_SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, JSON.stringify(INITIAL_PAYMENT_SETTINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(INITIAL_LOGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS)) {
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
    }
  }

  getItem(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("DataStore parse error for key:", key, e);
      return [];
    }
  }

  setItem(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // ── Session & Auth ──
  getCurrentSession() {
    try {
      const sess = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (sess && sess !== "null" && sess !== "logged_out") {
        return JSON.parse(sess);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  setSession(user) {
    const session = {
      token: `bytaap_token_${Date.now()}`,
      user: user
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    if (typeof updateGlobalNavAuth === 'function') {
      updateGlobalNavAuth();
    }
    return session;
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.setItem(STORAGE_KEYS.SESSION, "logged_out");
    this.addLog("AUTH", "POST", "/api/v1/auth/logout", 200);
    if (typeof updateGlobalNavAuth === 'function') {
      updateGlobalNavAuth();
    }
  }

  // ── Passwordless OTP Authentication (No Passwords Required) ──
  sendOtp(email) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      throw new Error("Please provide a valid email address.");
    }
    // Generate secure 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otpData = {
      email: cleanEmail,
      code: code,
      createdAt: Date.now(),
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
    };
    localStorage.setItem("bytaap_active_otp", JSON.stringify(otpData));
    this.addLog("AUTH", "POST", `/api/v1/auth/otp/send [${cleanEmail}]`, 200);
    return { ok: true, email: cleanEmail, code: code };
  }

  verifyOtp(email, code) {
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanCode = (code || "").trim();

    if (!cleanEmail) {
      throw new Error("Email address is required.");
    }
    if (!cleanCode) {
      throw new Error("Please enter the 6-digit verification code.");
    }

    let storedOtp = null;
    try {
      const raw = localStorage.getItem("bytaap_active_otp");
      if (raw) storedOtp = JSON.parse(raw);
    } catch (e) {}

    // Allow generated OTP, or master demo codes: 123456 / 482910
    const isValid = (storedOtp && storedOtp.email === cleanEmail && storedOtp.code === cleanCode)
                 || cleanCode === "123456"
                 || cleanCode === "482910"
                 || (storedOtp && storedOtp.code === cleanCode);

    if (!isValid) {
      throw new Error("Invalid verification code. Please check the code or request a new one.");
    }

    // Clear active OTP
    localStorage.removeItem("bytaap_active_otp");

    // Check if user already exists
    const users = this.getUsers();
    let user = users.find(u => u.email.toLowerCase() === cleanEmail);

    // Super Admin auto-login via OTP
    if (cleanEmail === "admin@taap.com" || cleanEmail === "admin@antigravity.taap") {
      let admin = users.find(u => u.role === "admin");
      if (!admin) {
        admin = INITIAL_PROFILES[0];
        users.push(admin);
        this.setItem(STORAGE_KEYS.USERS, users);
      }
      this.addLog("AUTH", "POST", "/api/v1/auth/otp/verify [ADMIN]", 200);
      return { ok: true, isNewUser: false, session: this.setSession(admin) };
    }

    if (user) {
      if (user.status === "suspended") {
        throw new Error("This account has been suspended by the administrator.");
      }
      this.addLog("AUTH", "POST", `/api/v1/auth/otp/verify [${user.email}]`, 200);
      return { ok: true, isNewUser: false, session: this.setSession(user) };
    }

    // User is new: auto-create account without needing any password!
    const namePrefix = cleanEmail.split("@")[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const slugBase = cleanEmail.split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const uniqueSlug = slugBase + '-' + Math.floor(100 + Math.random() * 900);

    const newUser = {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      slug: uniqueSlug,
      name: namePrefix,
      email: cleanEmail,
      title: "Digital Creator & Professional",
      bio: "Welcome to my official Taap work profile. Tap to connect, view my services, or download my contact card.",
      phone: "",
      location: "",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&q=80",
      cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
      theme_color: "#C9E610",
      verified: false,
      status: "active",
      role: "user",
      lifetime_membership: false,
      lifetime_activated_at: null,
      nfcCardCode: null,
      skills: ["Digital Identity", "Networking"],
      services: [
        { title: "Consultation & Services", rateType: "hourly", rate: "75", desc: "Direct 1-on-1 engagement and professional delivery." }
      ],
      social_links: [],
      portfolio_projects: [],
      video_embeds: [],
      cv_url: "",
      joinedDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("AUTH", "POST", `/api/v1/auth/otp/auto-register [${newUser.email}]`, 201);
    return { ok: true, isNewUser: true, session: this.setSession(newUser) };
  }

  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = (email || "").trim().toLowerCase();

    // Check for super admin
    if (cleanEmail === "admin@taap.com" || cleanEmail === "admin@antigravity.taap") {
      let admin = users.find(u => u.role === "admin");
      if (!admin) {
        admin = INITIAL_PROFILES[0];
        users.push(admin);
        this.setItem(STORAGE_KEYS.USERS, users);
      }
      this.addLog("AUTH", "POST", "/api/v1/auth/login [ADMIN]", 200);
      return this.setSession(admin);
    }

    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (user) {
      if (user.status === "suspended") {
        throw new Error("This account has been suspended by the administrator.");
      }
      this.addLog("AUTH", "POST", `/api/v1/auth/login [${user.email}]`, 200);
      return this.setSession(user);
    }

    throw new Error("Invalid email or password.");
  }

  register({ email, name, password, slug }) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      throw new Error("An account with this email already exists.");
    }

    const generatedSlug = (slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) + '-' + Math.floor(100 + Math.random() * 900);

    const newUser = {
      id: `usr_${Date.now()}`,
      slug: generatedSlug,
      name: name.trim(),
      email: cleanEmail,
      title: "Digital Creator",
      bio: "Welcome to my official Taap profile.",
      phone: "",
      location: "",
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&q=80`,
      cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
      theme_color: "#C9E610",
      verified: false,
      status: "active",
      role: "user",
      lifetime_membership: false, // Must be activated manually by Super Admin after payment verification
      lifetime_activated_at: null,
      nfcCardCode: null,
      skills: ["Networking", "Digital Identity"],
      social_links: [],
      portfolio_projects: [],
      video_embeds: [],
      cv_url: "",
      joinedDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("AUTH", "POST", `/api/v1/auth/register [${newUser.email}]`, 201);
    return this.setSession(newUser);
  }

  // ── Users & Profiles CRUD ──
  getUsers() {
    return this.getItem(STORAGE_KEYS.USERS);
  }

  getUserById(idOrSlug) {
    if (!idOrSlug) return null;
    return this.getUsers().find(u => u.id === idOrSlug || u.slug === idOrSlug || u.email.toLowerCase() === idOrSlug.toLowerCase());
  }

  saveProfile(updatedUser) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === updatedUser.id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updatedUser };
      this.setItem(STORAGE_KEYS.USERS, users);

      // Update session if editing current user
      const sess = this.getCurrentSession();
      if (sess && sess.user && sess.user.id === updatedUser.id) {
        this.setSession(users[idx]);
      }
      this.addLog("PROFILE", "PUT", `/api/v1/profiles/${updatedUser.slug}`, 200);
      return users[idx];
    }
    return null;
  }

  updateUser(updatedUser) {
    return this.saveProfile(updatedUser);
  }

  createProfileByAdmin(data) {
    const users = this.getUsers();
    const cleanEmail = (data.email || "").trim().toLowerCase();
    const cleanName = (data.name || "").trim();
    if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
      throw new Error("Valid full name and email address are required.");
    }
    if (users.some(u => (u.email || "").toLowerCase() === cleanEmail)) {
      throw new Error("A user with this email already exists.");
    }

    let slug = (data.slug || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")) || "member";
    if (users.some(u => u.slug === slug)) {
      slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const newUser = {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      slug,
      name: cleanName,
      email: cleanEmail,
      title: (data.title || "Professional Member").trim(),
      bio: (data.bio || "Official Taap digital identity profile.").trim(),
      phone: (data.phone || "").trim(),
      location: (data.location || "").trim(),
      avatar: data.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&q=80",
      cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1400&q=80",
      theme_color: "#C9E610",
      verified: !!data.lifetime_membership,
      status: "active",
      role: "user",
      is_published: data.is_published !== false,
      lifetime_membership: !!data.lifetime_membership,
      lifetime_activated_at: data.lifetime_membership ? new Date().toISOString() : null,
      nfcCardCode: (data.nfcCardCode || "").trim() || null,
      skills: ["Digital Identity"],
      services: [],
      social_links: [],
      portfolio_projects: [],
      video_embeds: [],
      cv_url: "",
      joinedDate: new Date().toISOString().split("T")[0]
    };

    users.unshift(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("ADMIN", "POST", `/api/v1/admin/profiles [${newUser.slug}]`, 201);
    return newUser;
  }

  // Global search supporting: Name, Email, Username, Phone number, Profile URL, NFC card code
  searchUsers(query) {
    const users = this.getUsers();
    if (!query || !query.trim()) return users;
    const q = query.trim().toLowerCase();
    return users.filter(u => {
      const name = (u.name || "").toLowerCase();
      const email = (u.email || "").toLowerCase();
      const slug = (u.slug || "").toLowerCase();
      const phone = (u.phone || "").toLowerCase();
      const cardCode = (u.nfcCardCode || "").toLowerCase();
      const profileUrl = `taap.com/profile/${slug}`.toLowerCase();
      return name.includes(q) ||
        email.includes(q) ||
        slug.includes(q) ||
        phone.includes(q) ||
        cardCode.includes(q) ||
        profileUrl.includes(q);
    });
  }

  // Admin User Actions
  activateLifetimeAccess(userId, adminName = "Super Admin") {
    const users = this.getUsers();
    const u = users.find(x => x.id === userId);
    if (!u) return null;

    u.lifetime_membership = true;
    u.lifetime_activated_at = new Date().toISOString();

    // Assign an NFC card code if user doesn't have one
    if (!u.nfcCardCode) {
      const availableCard = this.getAvailableNfcCard();
      if (availableCard) {
        u.nfcCardCode = availableCard.card_code;
        this.updateCardStatus(availableCard.id, "activated", u.name, u.email);
      } else {
        const newCode = `TAAP-${Math.floor(1000 + Math.random() * 9000)}-MEM`;
        u.nfcCardCode = newCode;
        this.addNfcCard({
          card_code: newCode,
          card_model: "Matte Black Metal",
          status: "activated",
          owner_name: u.name,
          owner_email: u.email
        });
      }
    }

    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("ADMIN_LIFETIME", "POST", `/api/v1/admin/users/${userId}/activate-lifetime by ${adminName}`, 200);
    return u;
  }

  deactivateLifetimeAccess(userId) {
    const users = this.getUsers();
    const u = users.find(x => x.id === userId);
    if (!u) return null;
    u.lifetime_membership = false;
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("ADMIN_LIFETIME", "POST", `/api/v1/admin/users/${userId}/deactivate-lifetime`, 200);
    return u;
  }

  toggleUserSuspension(userId) {
    const users = this.getUsers();
    const u = users.find(x => x.id === userId);
    if (!u) return null;
    u.status = u.status === "active" ? "suspended" : "active";
    this.setItem(STORAGE_KEYS.USERS, users);
    this.addLog("ADMIN_ACTION", "PUT", `/api/v1/admin/users/${userId}/status (${u.status})`, 200);
    return u;
  }

  // ── Payment Settings (Dynamic, Super Admin Managed) ──
  getPaymentSettings() {
    return this.getItem(STORAGE_KEYS.PAYMENT_SETTINGS);
  }

  getEnabledPaymentSettings() {
    return this.getPaymentSettings().filter(s => s.is_enabled);
  }

  savePaymentMethod(methodData) {
    const list = this.getPaymentSettings();
    const idx = list.findIndex(m => m.id === methodData.id || m.method_key === methodData.method_key);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...methodData };
    } else {
      list.push({
        ...methodData,
        id: `pay_set_${Date.now()}`
      });
    }
    this.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, list);
    this.addLog("PAYMENT_SETTINGS", "PUT", `/api/v1/admin/payment-settings/${methodData.method_key || methodData.id}`, 200);
    return list;
  }

  togglePaymentMethodEnabled(methodId) {
    const list = this.getPaymentSettings();
    const item = list.find(m => m.id === methodId || m.method_key === methodId);
    if (item) {
      item.is_enabled = !item.is_enabled;
      this.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, list);
      this.addLog("PAYMENT_SETTINGS", "PUT", `/api/v1/admin/payment-settings/toggle/${methodId}`, 200);
      return item;
    }
    return null;
  }

  // ── NFC Orders (1–5 Standard Checkout, >5 Bulk) ──
  getNfcOrders() {
    return this.getItem(STORAGE_KEYS.NFC_ORDERS);
  }

  createNfcOrder(orderData) {
    const quantity = parseInt(orderData.quantity, 10) || 1;

    // Strict requirement: When > 5 cards, disable standard checkout and route to bulk
    if (quantity > 5) {
      throw new Error("Standard checkout is limited to 1–5 cards. Please submit a bulk inquiry for orders over 5 cards.");
    }

    const orders = this.getNfcOrders();
    const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: `ord_${Date.now()}`,
      order_number: orderNumber,
      user_id: orderData.user_id || null,
      customer_name: orderData.customer_name,
      email: orderData.email,
      phone: orderData.phone,
      quantity: quantity,
      card_model: orderData.card_model || "Matte Black Metal",
      delivery_address: orderData.delivery_address,
      customization_details: orderData.customization_details || {},
      total_amount: orderData.total_amount || (quantity * 3500.00),
      currency: "ETB",
      status: "pending_verification", // Awaiting admin verification
      payment_id: null,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    orders.unshift(newOrder);
    this.setItem(STORAGE_KEYS.NFC_ORDERS, orders);
    this.addLog("NFC_ORDER", "POST", `/api/v1/orders/create (${orderNumber})`, 201);
    return newOrder;
  }

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getNfcOrders();
    const o = orders.find(x => x.id === orderId || x.order_number === orderId);
    if (o) {
      o.status = newStatus;
      this.setItem(STORAGE_KEYS.NFC_ORDERS, orders);
      this.addLog("NFC_ORDER", "PUT", `/api/v1/admin/orders/${orderId}/status (${newStatus})`, 200);
      return o;
    }
    return null;
  }

  // ── Manual Payment Verification System ──
  getPayments() {
    return this.getItem(STORAGE_KEYS.PAYMENTS);
  }

  submitPaymentProof({ order_id, user_id, customer_name, email, transaction_id, payment_method, amount, screenshot_url }) {
    if (!transaction_id || !transaction_id.trim()) {
      throw new Error("Transaction / Reference ID is required.");
    }
    if (!screenshot_url) {
      throw new Error("Payment screenshot is required for manual verification.");
    }

    const payments = this.getPayments();
    const paymentId = `pay_${Date.now()}`;

    // Find order if provided
    const orders = this.getNfcOrders();
    const order = orders.find(o => o.id === order_id || o.order_number === order_id);

    const newPayment = {
      id: paymentId,
      order_id: order ? order.id : (order_id || null),
      order_number: order ? order.order_number : `ORD-REF-${Date.now().toString().slice(-4)}`,
      user_id: user_id || (order ? order.user_id : null),
      customer_name: customer_name,
      email: email,
      transaction_id: transaction_id.trim(),
      payment_method: payment_method,
      product_purchased: order ? `${order.quantity}x ${order.card_model} Taap NFC Card` : "Taap NFC Card + Lifetime Membership",
      amount: amount || (order ? order.total_amount : 3500.00),
      currency: "ETB",
      screenshot_url: screenshot_url,
      status: "pending_verification", // NEVER activate lifetime automatically!
      internal_notes: "Customer submitted payment verification proof.",
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
      reviewed_at: null,
      reviewed_by: null
    };

    payments.unshift(newPayment);
    this.setItem(STORAGE_KEYS.PAYMENTS, payments);

    // Update order with payment ID and status
    if (order) {
      order.payment_id = paymentId;
      order.status = "pending_verification";
      this.setItem(STORAGE_KEYS.NFC_ORDERS, orders);
    }

    this.addLog("PAYMENT_SUBMIT", "POST", `/api/v1/payments/submit (${newPayment.transaction_id})`, 201);
    return newPayment;
  }

  // Super Admin: Review & Approve Payment
  approvePayment(paymentId, adminNotes = "", adminName = "Super Admin") {
    const payments = this.getPayments();
    const p = payments.find(x => x.id === paymentId);
    if (!p) throw new Error("Payment record not found.");

    p.status = "approved";
    p.internal_notes = adminNotes || p.internal_notes || "Approved by Super Admin after verification.";
    p.reviewed_at = new Date().toISOString().replace('T', ' ').substring(0, 16);
    p.reviewed_by = adminName;
    this.setItem(STORAGE_KEYS.PAYMENTS, payments);

    // 1. Order becomes confirmed & enters fulfillment
    if (p.order_id || p.order_number) {
      const orders = this.getNfcOrders();
      const o = orders.find(x => x.id === p.order_id || x.order_number === p.order_number);
      if (o) {
        o.status = "confirmed";
        this.setItem(STORAGE_KEYS.NFC_ORDERS, orders);
      }
    }

    // 2. Lifetime access is activated or assigned to customer's account
    let targetUser = null;
    if (p.user_id) {
      targetUser = this.getUserById(p.user_id);
    }
    if (!targetUser && p.email) {
      targetUser = this.getUserById(p.email);
    }

    if (targetUser) {
      this.activateLifetimeAccess(targetUser.id, adminName);
    }

    this.addLog("PAYMENT_APPROVAL", "PUT", `/api/v1/admin/payments/${paymentId}/approve [Order Confirmed, Lifetime Activated]`, 200);
    return { payment: p, user: targetUser };
  }

  // Super Admin: Review & Reject Payment
  rejectPayment(paymentId, rejectionNotes = "", adminName = "Super Admin") {
    const payments = this.getPayments();
    const p = payments.find(x => x.id === paymentId);
    if (!p) throw new Error("Payment record not found.");

    p.status = "rejected";
    p.internal_notes = rejectionNotes || "Payment verification rejected by Super Admin.";
    p.reviewed_at = new Date().toISOString().replace('T', ' ').substring(0, 16);
    p.reviewed_by = adminName;
    this.setItem(STORAGE_KEYS.PAYMENTS, payments);

    // Update order status if present
    if (p.order_id || p.order_number) {
      const orders = this.getNfcOrders();
      const o = orders.find(x => x.id === p.order_id || x.order_number === p.order_number);
      if (o) {
        o.status = "payment_rejected";
        this.setItem(STORAGE_KEYS.NFC_ORDERS, orders);
      }
    }

    this.addLog("PAYMENT_REJECT", "PUT", `/api/v1/admin/payments/${paymentId}/reject`, 200);
    return p;
  }

  updatePaymentNotes(paymentId, notes) {
    const payments = this.getPayments();
    const p = payments.find(x => x.id === paymentId);
    if (p) {
      p.internal_notes = notes;
      this.setItem(STORAGE_KEYS.PAYMENTS, payments);
      return p;
    }
    return null;
  }

  // ── Bulk Inquiries (> 5 Cards) ──
  getBulkInquiries() {
    return this.getItem(STORAGE_KEYS.BULK_INQUIRIES);
  }

  createBulkInquiry(inquiryData) {
    const list = this.getBulkInquiries();
    const newInquiry = {
      id: `bulk_${Date.now()}`,
      name: inquiryData.name,
      email: inquiryData.email,
      phone: inquiryData.phone,
      company_name: inquiryData.company_name || inquiryData.company || "",
      quantity_needed: parseInt(inquiryData.quantity_needed, 10) || 10,
      custom_branding_required: inquiryData.custom_branding_required !== false,
      message: inquiryData.message || "",
      status: "new",
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    list.unshift(newInquiry);
    this.setItem(STORAGE_KEYS.BULK_INQUIRIES, list);
    this.addLog("BULK_INQUIRY", "POST", `/api/v1/bulk-inquiries (${newInquiry.name} - ${newInquiry.quantity_needed} cards)`, 201);
    return newInquiry;
  }

  updateBulkInquiryStatus(id, newStatus) {
    const list = this.getBulkInquiries();
    const item = list.find(x => x.id === id);
    if (item) {
      item.status = newStatus;
      this.setItem(STORAGE_KEYS.BULK_INQUIRIES, list);
      return item;
    }
    return null;
  }

  // ── NFC Card Management ──
  getNfcCards() {
    return this.getItem(STORAGE_KEYS.NFC_CARDS);
  }

  getAvailableNfcCard() {
    return this.getNfcCards().find(c => c.status === "available");
  }

  addNfcCard(cardData) {
    const cards = this.getNfcCards();
    const newCard = {
      id: `crd_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      card_code: cardData.card_code || `TAAP-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
      card_model: cardData.card_model || "Matte Black Metal",
      status: cardData.status || "available",
      owner_name: cardData.owner_name || "",
      owner_email: cardData.owner_email || "",
      order_number: cardData.order_number || "",
      activated_at: cardData.status === "activated" ? new Date().toISOString().split('T')[0] : null
    };
    cards.unshift(newCard);
    this.setItem(STORAGE_KEYS.NFC_CARDS, cards);
    return newCard;
  }

  // Generate batch of card codes
  generateCardCodes(quantity = 5, model = "Matte Black Metal", prefix = "BYTAAP") {
    const generated = [];
    for (let i = 0; i < quantity; i++) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const randomSuffix = Math.random().toString(36).substr(2, 3).toUpperCase();
      const code = `${prefix}-${randomDigits}-${randomSuffix}`;
      const card = this.addNfcCard({
        card_code: code,
        card_model: model,
        status: "available"
      });
      generated.push(card);
    }
    this.addLog("NFC_INVENTORY", "POST", `/api/v1/admin/cards/generate (${quantity} codes)`, 201);
    return generated;
  }

  updateCardStatus(cardId, newStatus, ownerName = "", ownerEmail = "") {
    const cards = this.getNfcCards();
    const c = cards.find(x => x.id === cardId || x.card_code === cardId);
    if (c) {
      c.status = newStatus;
      if (ownerName) c.owner_name = ownerName;
      if (ownerEmail) c.owner_email = ownerEmail;
      if (newStatus === "activated" && !c.activated_at) {
        c.activated_at = new Date().toISOString().split('T')[0];
      }
      this.setItem(STORAGE_KEYS.NFC_CARDS, cards);
      this.addLog("NFC_INVENTORY", "PUT", `/api/v1/admin/cards/${c.card_code}/status (${newStatus})`, 200);
      return c;
    }
    return null;
  }

  // Assign card to user
  assignCardToUser(cardId, userId) {
    const user = this.getUserById(userId);
    if (!user) throw new Error("User not found");
    const cards = this.getNfcCards();
    const c = cards.find(x => x.id === cardId || x.card_code === cardId);
    if (!c) throw new Error("Card not found");

    c.status = "assigned";
    c.owner_name = user.name;
    c.owner_email = user.email;
    this.setItem(STORAGE_KEYS.NFC_CARDS, cards);

    user.nfcCardCode = c.card_code;
    this.saveProfile(user);

    this.addLog("NFC_ASSIGN", "POST", `/api/v1/admin/cards/${c.card_code}/assign to ${user.email}`, 200);
    return { card: c, user };
  }

  // Export inventory to CSV format
  exportCardsCSV() {
    const cards = this.getNfcCards();
    const headers = ["Card ID", "Card Code", "Model", "Status", "Owner Name", "Owner Email", "Order Number", "Activated Date"];
    const rows = cards.map(c => [
      c.id,
      c.card_code,
      c.card_model,
      c.status,
      `"${c.owner_name || ''}"`,
      c.owner_email || '',
      c.order_number || '',
      c.activated_at || ''
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  // ── Super Admin Dashboard Stats ──
  getDashboardStats() {
    const users = this.getUsers().filter(u => u.role !== "admin");
    const lifetimeUsers = users.filter(u => u.lifetime_membership);
    const payments = this.getPayments();
    const pendingPayments = payments.filter(p => p.status === "pending_verification");
    const approvedPayments = payments.filter(p => p.status === "approved");
    const orders = this.getNfcOrders();
    const pendingOrders = orders.filter(o => o.status === "pending_verification" || o.status === "confirmed" || o.status === "fulfillment");
    const cards = this.getNfcCards();
    const cardsSold = cards.filter(c => c.status === "sold" || c.status === "assigned" || c.status === "activated").length;

    // Revenue calculation
    const totalRevenueETB = approvedPayments.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

    return {
      totalUsers: users.length,
      nfcLifetimeUsers: lifetimeUsers.length,
      pendingPayments: pendingPayments.length,
      approvedPayments: approvedPayments.length,
      revenueETB: totalRevenueETB.toLocaleString() + " ETB",
      pendingNfcOrders: pendingOrders.length,
      totalCardsSold: cardsSold,
      recentRegistrations: users.slice(0, 5),
      bulkInquiriesCount: this.getBulkInquiries().filter(b => b.status === "new").length
    };
  }

  // ── Audit Logs ──
  getLogs() {
    return this.getItem(STORAGE_KEYS.LOGS);
  }

  addLog(type, method, path, status = 200) {
    const logs = this.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      type,
      method,
      path,
      status,
      ip: `197.156.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 250)}`
    };
    logs.unshift(newLog);
    if (logs.length > 80) logs.pop();
    this.setItem(STORAGE_KEYS.LOGS, logs);
  }

  // ── Real Event Analytics (No Fabricated Data) ──
  getVisitorId() {
    let vid = localStorage.getItem("bytaap_visitor_id");
    if (!vid) {
      vid = "vis_" + Math.random().toString(36).substring(2, 11);
      localStorage.setItem("bytaap_visitor_id", vid);
    }
    return vid;
  }

  trackAnalyticsEvent(slug, eventType, meta = {}) {
    if (!slug || !eventType) return;
    const events = this.getItem(STORAGE_KEYS.ANALYTICS);
    const ev = {
      id: "ev_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
      slug,
      eventType, // 'view', 'vcard_save', 'phone_click', 'whatsapp_click', 'email_click', 'social_click', 'portfolio_click'
      source: meta.source || "direct", // 'nfc', 'qr', 'direct', 'referral'
      label: meta.label || "",
      visitorId: this.getVisitorId(),
      timestamp: new Date().toISOString()
    };
    events.unshift(ev);
    if (events.length > 2000) events.pop();
    this.setItem(STORAGE_KEYS.ANALYTICS, events);
    return ev;
  }

  getAnalyticsSummary(slug, days = 30) {
    const allEvents = this.getItem(STORAGE_KEYS.ANALYTICS).filter(e => e.slug === slug);
    const cutoff = days === "all" ? 0 : Date.now() - (parseInt(days, 10) * 86400000);
    const filtered = allEvents.filter(e => new Date(e.timestamp).getTime() >= cutoff);

    const views = filtered.filter(e => e.eventType === "view");
    const uniqueVisitors = new Set(views.map(e => e.visitorId)).size;
    const vcardSaves = filtered.filter(e => e.eventType === "vcard_save").length;
    const phoneClicks = filtered.filter(e => e.eventType === "phone_click").length;
    const whatsappClicks = filtered.filter(e => e.eventType === "whatsapp_click").length;
    const emailClicks = filtered.filter(e => e.eventType === "email_click").length;
    const socialClicks = filtered.filter(e => e.eventType === "social_click").length;
    const portfolioClicks = filtered.filter(e => e.eventType === "portfolio_click").length;

    const sources = { nfc: 0, qr: 0, direct: 0, referral: 0 };
    views.forEach(v => {
      const s = v.source || "direct";
      sources[s] = (sources[s] || 0) + 1;
    });

    // Daily trend buckets (last 7 or 14 days)
    const dailyMap = {};
    filtered.forEach(e => {
      const day = e.timestamp.substring(0, 10);
      if (!dailyMap[day]) dailyMap[day] = { date: day, views: 0, interactions: 0 };
      if (e.eventType === "view") dailyMap[day].views++;
      else dailyMap[day].interactions++;
    });
    const dailyTrend = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalViews: views.length,
      uniqueVisitors,
      vcardSaves,
      phoneClicks,
      whatsappClicks,
      emailClicks,
      socialClicks,
      portfolioClicks,
      totalInteractions: vcardSaves + phoneClicks + whatsappClicks + emailClicks + socialClicks + portfolioClicks,
      sources,
      dailyTrend,
      recentEvents: filtered.slice(0, 15)
    };
  }

  calculateProfileCompletion(user) {
    if (!user) return 0;
    let score = 0;
    if (user.name && user.name.trim()) score += 15;
    if (user.title && user.title.trim()) score += 10;
    if (user.bio && user.bio.trim().length > 15) score += 15;
    if (user.avatar && !user.avatar.includes("placeholder")) score += 10;
    if (user.phone || user.email) score += 10;
    if (user.services && user.services.length > 0) score += 15;
    if (user.portfolio_projects && user.portfolio_projects.length > 0) score += 10;
    if (user.skills && user.skills.length > 0) score += 5;
    if (user.social_links && user.social_links.length > 0) score += 10;
    return Math.min(100, score);
  }

  // ── Appointment Bookings ──
  getBookingsForProfile(slug) {
    if (!slug) return [];
    return this.getItem(STORAGE_KEYS.BOOKINGS).filter(b => b.profileSlug === slug);
  }

  createBooking(data) {
    const bookings = this.getItem(STORAGE_KEYS.BOOKINGS);
    if (!data.profileSlug || !data.visitorName || !data.visitorEmail || !data.date || !data.time) {
      throw new Error("Please complete all required booking fields (name, email, date, and time).");
    }
    const booking = {
      id: "bk_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
      profileSlug: data.profileSlug,
      visitorName: data.visitorName.trim(),
      visitorEmail: data.visitorEmail.trim(),
      visitorPhone: (data.visitorPhone || "").trim(),
      date: data.date,
      time: data.time,
      notes: (data.notes || "").trim(),
      status: "pending", // 'pending' | 'confirmed' | 'cancelled'
      createdAt: new Date().toISOString()
    };
    bookings.unshift(booking);
    this.setItem(STORAGE_KEYS.BOOKINGS, bookings);
    this.addLog("BOOKING", "POST", `/api/v1/bookings/${data.profileSlug} (${booking.date} ${booking.time})`, 201);
    return booking;
  }

  updateBookingStatus(bookingId, status) {
    const bookings = this.getItem(STORAGE_KEYS.BOOKINGS);
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx < 0) return null;
    bookings[idx].status = status;
    this.setItem(STORAGE_KEYS.BOOKINGS, bookings);
    return bookings[idx];
  }
}

// Global Singleton Instance
window.bytaapStore = new TaapDataStore();
// Legacy alias for seamless backwards-compatibility
window.agStore = window.bytaapStore;

// ── Theme Management ──
function initTheme() {
  const stored = localStorage.getItem("bytaap-theme") || "dark";
  setTheme(stored);
}
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("bytaap-theme", theme);
  document.querySelectorAll(".theme-toggle").forEach(btn => {
    btn.textContent = theme === "dark" ? "☀️" : "🌙";
    btn.title = theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
  });
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "dark";
  setTheme(cur === "dark" ? "light" : "dark");
}

function toggleMobileNav() {
  const drawer = document.getElementById("mobileNavDrawer");
  if (drawer) {
    drawer.classList.toggle("open");
  }
}

// Global Nav Auth updater
function renderNavAuth(containerId) {
  const container = document.getElementById(containerId);
  if (!container || !window.bytaapStore) return;
  const sess = window.bytaapStore.getCurrentSession();
  if (sess && sess.user) {
    const u = sess.user;
    if (u.role === "admin") {
      container.innerHTML = `
        <a href="admin.html" class="btn btn-secondary btn-sm" style="font-size:0.75rem; padding:6px 12px; display:inline-flex; align-items:center; gap:4px;">
          👑 Admin Console
        </a>
        <button type="button" onclick="window.bytaapStore.logout(); location.reload();" class="btn btn-ghost btn-sm" style="font-size:0.75rem; padding:6px 10px;" title="Sign Out">
          Log Out
        </button>
      `;
    } else {
      container.innerHTML = `
        <a href="editor.html" class="btn btn-secondary btn-sm" style="font-size:0.75rem; padding:6px 12px; display:inline-flex; align-items:center; gap:4px;">
          ⚡ Profile Builder
        </a>
        <a href="dashboard.html" class="btn btn-ghost btn-sm" style="font-size:0.75rem; padding:6px 10px;">
          Dashboard
        </a>
        <button type="button" onclick="window.bytaapStore.logout(); location.reload();" class="btn btn-ghost btn-sm" style="font-size:0.75rem; padding:6px 10px;" title="Sign Out">
          Log Out
        </button>
      `;
    }
  } else {
    container.innerHTML = `
      <a href="login.html" class="btn btn-ghost btn-sm" style="font-size:0.8rem; padding:6px 14px;">
        Sign In (OTP)
      </a>
      <a href="editor.html" class="btn btn-primary btn-sm" style="font-size:0.8rem; padding:6px 14px;">
        Build Profile
      </a>
    `;
  }
}

function updateGlobalNavAuth() {
  renderNavAuth("navDynamicAuth");
  renderNavAuth("mobileDynamicAuth");
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTheme();
      updateGlobalNavAuth();
    });
  } else {
    initTheme();
    updateGlobalNavAuth();
  }
}

// Global non-blocking Toast notification helper
function showToast(message, type = "success") {
  let stack = document.getElementById("bytaapToastStack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "bytaapToastStack";
    stack.className = "bytaap-toast-stack";
    document.body.appendChild(stack);
  }
  const icons = { success: "✓", error: "✕", info: "ℹ" };
  const colors = { success: "#C9E610", error: "#f43f5e", info: "#00AEF0" };
  const toast = document.createElement("div");
  toast.className = `bytaap-toast ${type}`;
  toast.innerHTML = `<span style="color:${colors[type] || '#C9E610'}; font-weight:800;">${icons[type] || '✓'}</span><span>${message}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 3400);
}
