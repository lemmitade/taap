/* ============================================================
   Taap Platform — supabase.js (Supabase Client & Sync Adapter)
   ============================================================ */

const SUPABASE_CONFIG_KEY = 'bytaap_supabase_config_v2';

class SupabaseService {
  constructor() {
    this.client = null;
    this.config = this.loadConfig();
    this.initClient();
  }

  loadConfig() {
    try {
      const saved = localStorage.getItem(SUPABASE_CONFIG_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Failed to parse Supabase config:", e);
    }
    return {
      url: window.BYTAAP_SUPABASE_URL || "",
      anonKey: window.BYTAAP_SUPABASE_KEY || "",
      enabled: false
    };
  }

  saveConfig(url, anonKey, enabled = true) {
    this.config = { url: url.trim(), anonKey: anonKey.trim(), enabled };
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(this.config));
    this.initClient();
  }

  initClient() {
    if (this.config.url && this.config.anonKey && window.supabase) {
      try {
        this.client = window.supabase.createClient(this.config.url, this.config.anonKey);
        console.log("⚡ Supabase Client initialized successfully.");
      } catch (err) {
        console.error("Supabase client init error:", err);
        this.client = null;
      }
    } else {
      this.client = null;
    }
  }

  isConnected() {
    return !!this.client && this.config.enabled;
  }

  // ── Database Table Accessors with automatic fallback ──

  async getProfiles() {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('profiles').select('*');
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase fetch failed, falling back to local store:", e);
      }
    }
    return window.bytaapStore.getUsers();
  }

  async getProfileBySlug(slug) {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('profiles').select('*').eq('slug', slug).single();
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase fetch failed, falling back to local store:", e);
      }
    }
    return window.bytaapStore.getUserById(slug);
  }

  async saveProfile(profile) {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('profiles').upsert(profile).select().single();
        if (!error && data) {
          window.bytaapStore.saveProfile(data);
          return data;
        }
      } catch (e) {
        console.warn("Supabase upsert failed, saving to local store:", e);
      }
    }
    return window.bytaapStore.saveProfile(profile);
  }

  async getPaymentSettings() {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('payment_settings').select('*').order('sort_order', { ascending: true });
        if (!error && data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase payment settings fetch failed:", e);
      }
    }
    return window.bytaapStore.getPaymentSettings();
  }

  async getPayments() {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('payments').select('*').order('created_at', { ascending: false });
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase payments fetch failed:", e);
      }
    }
    return window.bytaapStore.getPayments();
  }

  async submitPayment(paymentData) {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('payments').insert([paymentData]).select().single();
        if (!error && data) {
          window.bytaapStore.submitPaymentProof(data);
          return data;
        }
      } catch (e) {
        console.warn("Supabase payment insert failed, fallback to local:", e);
      }
    }
    return window.bytaapStore.submitPaymentProof(paymentData);
  }

  async approvePayment(paymentId, adminNotes, adminName) {
    if (this.isConnected()) {
      try {
        await this.client.from('payments').update({
          status: 'approved',
          internal_notes: adminNotes,
          reviewed_by: adminName,
          reviewed_at: new Date().toISOString()
        }).eq('id', paymentId);
      } catch (e) {
        console.warn("Supabase payment approval failed, using local store:", e);
      }
    }
    return window.bytaapStore.approvePayment(paymentId, adminNotes, adminName);
  }

  async rejectPayment(paymentId, rejectionNotes, adminName) {
    if (this.isConnected()) {
      try {
        await this.client.from('payments').update({
          status: 'rejected',
          internal_notes: rejectionNotes,
          reviewed_by: adminName,
          reviewed_at: new Date().toISOString()
        }).eq('id', paymentId);
      } catch (e) {
        console.warn("Supabase payment rejection failed, using local store:", e);
      }
    }
    return window.bytaapStore.rejectPayment(paymentId, rejectionNotes, adminName);
  }

  async createNfcOrder(orderData) {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('nfc_orders').insert([orderData]).select().single();
        if (!error && data) {
          window.bytaapStore.createNfcOrder(data);
          return data;
        }
      } catch (e) {
        console.warn("Supabase order insert failed, using local store:", e);
      }
    }
    return window.bytaapStore.createNfcOrder(orderData);
  }

  async createBulkInquiry(inquiryData) {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('bulk_inquiries').insert([inquiryData]).select().single();
        if (!error && data) {
          window.bytaapStore.createBulkInquiry(data);
          return data;
        }
      } catch (e) {
        console.warn("Supabase bulk inquiry insert failed:", e);
      }
    }
    return window.bytaapStore.createBulkInquiry(inquiryData);
  }

  async getNfcCards() {
    if (this.isConnected()) {
      try {
        const { data, error } = await this.client.from('nfc_cards').select('*');
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase nfc_cards fetch failed:", e);
      }
    }
    return window.bytaapStore.getNfcCards();
  }
}

window.bytaapSupabase = new SupabaseService();

