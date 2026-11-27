require('dotenv').config();
const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const path = require('path');

class NeonDB {
  constructor() {
    this.url = process.env.DATABASE_URL
      || process.env.STORAGE_DATABASE_URL
      || process.env.STORAGE_URL
      || process.env.STORAGE_POSTGRES_URL
      || process.env.POSTGRES_URL
      || '';
    this.sql = this.url ? neon(this.url) : null;
    this.initialized = false;
  }

  isConnected() {
    return !!this.sql;
  }

  async ensureSchema() {
    if (!this.sql || this.initialized) return;
    try {
      const schemaPath = path.join(__dirname, 'neon-schema.sql');
      if (fs.existsSync(schemaPath)) {
        const raw = fs.readFileSync(schemaPath, 'utf8');
        const statements = raw
          .split(/;\s*\r?\n/)
          .map(s => s.trim())
          .filter(s => s && !s.startsWith('--'));
        for (const stmt of statements) {
          await this.sql.query(stmt);
        }
      }
      this.initialized = true;
      console.log('⚡ Neon PostgreSQL schema verified.');
    } catch (err) {
      console.error('Neon schema init warning:', err.message);
    }
  }

  async query(text, params = []) {
    if (!this.sql) throw new Error('Neon DATABASE_URL is not configured');
    await this.ensureSchema();
    return await this.sql.query(text, params);
  }
}

module.exports = new NeonDB();
