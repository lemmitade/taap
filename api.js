/* ============================================================
   Taap Platform — api.js (Service Layer & Gateway Architecture)
   Prepared for future automatic payment gateway integrations (Chapa, Telebirr SuperApp, Stripe)
   ============================================================ */

class TaapAPI {
  constructor() {
    this.store = window.bytaapStore;
    this.supabase = window.bytaapSupabase;
    this.latencyMs = 80;
  }

  async _respond(data, status = 200, error = null) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ok: status >= 200 && status < 300,
          status,
          data,
          error
        });
      }, this.latencyMs);
    });
  }

  // ── Authentication (Neon PostgreSQL + Email OTP) ──
  _syncUserSession(user, token) {
    if (!user) return null;
    const existing = this.store.getUserById(user.id);
    if (!existing) {
      const users = this.store.getUsers();
      users.unshift(user);
      this.store.setItem('bytaap_profiles_v2', users);
    } else {
      this.store.saveProfile(user);
    }
    const sess = this.store.setSession(user);
    if (token) {
      sess.token = token;
      localStorage.setItem('bytaap_session_v2', JSON.stringify(sess));
    }
    return sess;
  }

  async _safeJson(r) {
    const txt = await r.text();
    if (!txt) return { ok: false, error: `Empty server response (HTTP ${r.status})` };
    try {
      return JSON.parse(txt);
    } catch (e) {
      return { ok: false, error: `Invalid server response (HTTP ${r.status})` };
    }
  }

  async signup({ fullName, email, password, confirmPassword }) {
    try {
      const r = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, confirmPassword })
      });
      const j = await this._safeJson(r);
      return this._respond(j.ok ? j : null, r.status, j.error || null);
    } catch (err) {
      return this._respond(null, 500, err.message);
    }
  }

  async sendOtp(email, purpose = 'login') {
    try {
      const r = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose })
      });
      const j = await this._safeJson(r);
      return this._respond(j.ok ? j : null, r.status, j.error || null);
    } catch (err) {
      return this._respond(null, 500, err.message);
    }
  }

  async resendOtp(email) {
    try {
      const r = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const j = await this._safeJson(r);
      return this._respond(j.ok ? j : null, r.status, j.error || null);
    } catch (err) {
      return this._respond(null, 500, err.message);
    }
  }

  async verifyOtp(email, otp) {
    try {
      const r = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const j = await this._safeJson(r);
      if (r.ok && j.ok) {
        if (j.purpose === 'reset') {
          return this._respond(j, 200);
        }
        const session = this._syncUserSession(j.user, j.token);
        return this._respond({ ok: true, isNewUser: j.isNewUser, session }, 200);
      }
      return this._respond(null, r.status, j.error || 'Verification failed', j.code);
    } catch (err) {
      return this._respond(null, 500, err.message);
    }
  }

  async login(email, password) {
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const j = await this._safeJson(r);
      if (r.ok && j.ok) {
        const session = this._syncUserSession(j.user, j.token);
        return this._respond(session, 200);
      }
      return this._respond(null, r.status, j.error || 'Invalid credentials');
    } catch (err) {
      try {
        const session = this.store.login(email, password);
        return this._respond(session, 200);
      } catch (e2) {
        return this._respond(null, 401, e2.message);
      }
    }
  }

  async register({ email, name, password, slug }) {
    return this.signup({ fullName: name, email, password, confirmPassword: password });
  }

  async getCurrentSession() {
    return this._respond(this.store.getCurrentSession(), 200);
  }

  async logout() {
    this.store.logout();
    return this._respond({ message: "Logged out successfully" }, 200);
  }

  async resetPassword(email, otp, newPassword) {
    try {
      const r = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const j = await this._safeJson(r);
      return this._respond(j.ok ? j : null, r.status, j.error || null);
    } catch (err) {
      return this._respond(null, 500, err.message);
    }
  }

  // ── Profiles ──
  async getProfile(slugOrId) {
    const profile = await this.supabase.getProfileBySlug(slugOrId);
    if (!profile) return this._respond(null, 404, "Profile not found");
    return this._respond(profile, 200);
  }

  async updateProfile(profileData) {
    const updated = await this.supabase.saveProfile(profileData);
    return this._respond(updated, 200);
  }

  async getProfessionals(filters = {}) {
    const profiles = await this.supabase.getProfiles();
    let users = profiles.filter(u => u.role !== "admin" && u.status !== "suspended");

    if (filters.search) {
      const q = filters.search.toLowerCase();
      users = users.filter(u =>
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.title && u.title.toLowerCase().includes(q)) ||
        (u.skills && u.skills.some(s => s.toLowerCase().includes(q)))
      );
    }
    if (filters.lifetimeOnly) {
      users = users.filter(u => u.lifetime_membership);
    }
    return this._respond(users, 200);
  }

  // ── Payment Methods & Settings ──
  async getPaymentSettings() {
    const settings = await this.supabase.getPaymentSettings();
    return this._respond(settings, 200);
  }

  async getActivePaymentMethods() {
    const settings = await this.supabase.getPaymentSettings();
    const active = settings.filter(s => s.is_enabled);
    return this._respond(active, 200);
  }

  // ── NFC Orders & Checkout ──
  async createOrder(orderPayload) {
    try {
      const order = await this.supabase.createNfcOrder(orderPayload);
      return this._respond(order, 201);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  // Manual payment submission with verification proof
  async submitManualPayment(paymentPayload) {
    try {
      const payment = await this.supabase.submitPayment(paymentPayload);
      return this._respond(payment, 201);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  // Bulk Inquiries (> 5 Cards)
  async submitBulkInquiry(inquiryPayload) {
    try {
      const inquiry = await this.supabase.createBulkInquiry(inquiryPayload);
      return this._respond(inquiry, 201);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  // Architecture Hook for Future Automatic Payment Gateway Integrations
  // (e.g., Chapa, Telebirr WebCheckout, Stripe)
  async initiateAutomaticGateway(gateway = "chapa", orderDetails = {}) {
    this.store.addLog("GATEWAY_PREPARE", "POST", `/api/v1/gateway/${gateway}/checkout`, 200);
    return this._respond({
      provider: gateway,
      status: "ready_for_integration",
      checkout_url: null,
      message: `Automatic gateway handler for ${gateway} is configured and ready for production API key activation.`
    });
  }

  // ── Super Admin Endpoints ──
  async getAdminStats() {
    const stats = this.store.getDashboardStats();
    return this._respond(stats, 200);
  }

  async searchUsers(query) {
    const users = this.store.searchUsers(query);
    return this._respond(users, 200);
  }

  async activateLifetime(userId) {
    const updated = this.store.activateLifetimeAccess(userId);
    return this._respond(updated, 200);
  }

  async deactivateLifetime(userId) {
    const updated = this.store.deactivateLifetimeAccess(userId);
    return this._respond(updated, 200);
  }

  async toggleSuspendUser(userId) {
    const updated = this.store.toggleUserSuspension(userId);
    return this._respond(updated, 200);
  }

  async getPayments() {
    const payments = await this.supabase.getPayments();
    return this._respond(payments, 200);
  }

  async approvePayment(paymentId, notes = "") {
    try {
      const session = this.store.getCurrentSession();
      const adminName = session && session.user ? session.user.name : "Super Admin";
      const result = await this.supabase.approvePayment(paymentId, notes, adminName);
      return this._respond(result, 200);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async rejectPayment(paymentId, notes = "") {
    try {
      const session = this.store.getCurrentSession();
      const adminName = session && session.user ? session.user.name : "Super Admin";
      const result = await this.supabase.rejectPayment(paymentId, notes, adminName);
      return this._respond(result, 200);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async updatePaymentNotes(paymentId, notes) {
    const result = this.store.updatePaymentNotes(paymentId, notes);
    return this._respond(result, 200);
  }

  async getNfcCards() {
    const cards = await this.supabase.getNfcCards();
    return this._respond(cards, 200);
  }

  async generateCardCodes(quantity = 5, model = "Matte Black Metal", prefix = "BYTAAP") {
    const generated = this.store.generateCardCodes(quantity, model, prefix);
    return this._respond(generated, 201);
  }

  async assignCard(cardId, userId) {
    try {
      const result = this.store.assignCardToUser(cardId, userId);
      return this._respond(result, 200);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async exportCardsCSV() {
    const csv = this.store.exportCardsCSV();
    return this._respond({ csv }, 200);
  }

  async getBulkInquiries() {
    const list = this.store.getBulkInquiries();
    return this._respond(list, 200);
  }

  async updateBulkInquiryStatus(id, status) {
    const updated = this.store.updateBulkInquiryStatus(id, status);
    return this._respond(updated, 200);
  }

  async savePaymentMethod(methodData) {
    const updated = this.store.savePaymentMethod(methodData);
    return this._respond(updated, 200);
  }

  async togglePaymentMethod(methodId) {
    const updated = this.store.togglePaymentMethodEnabled(methodId);
    return this._respond(updated, 200);
  }

  async getLogs() {
    return this._respond(this.store.getLogs(), 200);
  }
}

window.bytaapAPI = new TaapAPI();
// Backwards-compatible alias
window.agAPI = window.bytaapAPI;
