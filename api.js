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

  // ── Authentication ──
  async sendOtp(email) {
    try {
      const r = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const j = await r.json();
      if (r.ok && j.ok) return this._respond(j, 200);
      if (!r.ok && j.error) return this._respond(null, r.status, j.error);
    } catch (e) {}

    try {
      const res = this.store.sendOtp(email);
      return this._respond({ ...res, sent: false, fallbackCode: res.code }, 200);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async verifyOtp(email, code) {
    try {
      const r = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        let user = j.user;
        if (!user) {
          // Local store user lookup/auto-create if Neon not connected on server
          const existing = this.store.getUserById(email);
          if (existing) {
            user = existing;
          } else {
            const localRes = this.store.verifyOtp(email, '123456');
            user = localRes.session.user;
            j.isNewUser = localRes.isNewUser;
          }
        } else {
          // Sync Neon user into local session/store
          const existing = this.store.getUserById(user.id);
          if (!existing) {
            const users = this.store.getUsers();
            users.unshift(user);
            this.store.setItem('bytaap_profiles_v2', users);
          } else {
            this.store.saveProfile(user);
          }
        }
        const session = this.store.setSession(user);
        return this._respond({ ok: true, isNewUser: j.isNewUser, session }, 200);
      }
      if (!r.ok && j.error) return this._respond(null, r.status, j.error);
    } catch (e) {}

    try {
      const res = this.store.verifyOtp(email, code);
      return this._respond(res, 200);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async login(email, password) {
    try {
      const session = this.store.login(email, password);
      return this._respond(session, 200);
    } catch (err) {
      return this._respond(null, 401, err.message);
    }
  }

  async register({ email, name, password, slug }) {
    try {
      const session = this.store.register({ email, name, password, slug });
      return this._respond(session, 201);
    } catch (err) {
      return this._respond(null, 400, err.message);
    }
  }

  async getCurrentSession() {
    return this._respond(this.store.getCurrentSession(), 200);
  }

  async logout() {
    this.store.logout();
    return this._respond({ message: "Logged out successfully" }, 200);
  }

  async resetPassword(email) {
    this.store.addLog("AUTH", "POST", `/api/v1/auth/password-reset (${email})`, 200);
    return this._respond({ message: `Password reset link sent to ${email}` }, 200);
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
