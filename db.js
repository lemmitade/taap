require('dotenv').config();
const { Pool } = require('@neondatabase/serverless');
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
    this.pool = this.url ? new Pool({ connectionString: this.url }) : null;
    this.initialized = false;
  }

  isConnected() {
    return !!this.pool;
  }

  async ensureSchema() {
    if (!this.pool || this.initialized) return;
    try {
      const schemaPath = path.join(__dirname, 'neon-schema.sql');
      if (fs.existsSync(schemaPath)) {
        const raw = fs.readFileSync(schemaPath, 'utf8');
        const statements = raw
          .split(/;\s*\r?\n/)
          .map(s => s.replace(/^--.*$/gm, '').trim())
          .filter(Boolean);
        for (const stmt of statements) {
          await this.pool.query(stmt);
        }
      }
      this.initialized = true;
      console.log('⚡ Neon PostgreSQL schema verified.');
    } catch (err) {
      console.error('Neon schema init warning:', err.message);
    }
  }

  async query(text, params = []) {
    if (!this.pool) throw new Error('Neon DATABASE_URL is not configured');
    await this.ensureSchema();
    const res = await this.pool.query(text, params);
    return res.rows;
  }
}

module.exports = new NeonDB();
