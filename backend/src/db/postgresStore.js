'use strict';

const { Pool } = require('pg');
const env = require('../config/env');

class PostgresStore {
  constructor() {
    this.type = 'postgresql';
    const isLocal = /localhost|127\.0\.0\.1/.test(env.databaseUrl);
    this.pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: !isLocal && env.databaseSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000
    });
  }

  async init() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS sos_reports (
        code VARCHAR(32) PRIMARY KEY,
        category VARCHAR(160) NOT NULL,
        content_enc TEXT NOT NULL,
        evidence_image_enc TEXT DEFAULT '',
        evidence_name_enc TEXT DEFAULT '',
        student_code VARCHAR(32) DEFAULT 'AN-DANH',
        date_str VARCHAR(32) NOT NULL,
        step SMALLINT NOT NULL DEFAULT 1,
        status VARCHAR(160) NOT NULL,
        note_enc TEXT DEFAULT '',
        cipher VARCHAR(32) NOT NULL DEFAULT 'AES-256-GCM',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS student_progress (
        student_code VARCHAR(32) PRIMARY KEY,
        modules_done JSONB NOT NULL DEFAULT '[]'::jsonb,
        game_score INTEGER NOT NULL DEFAULT 0,
        badges INTEGER NOT NULL DEFAULT 0,
        updated_at_str VARCHAR(64) NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS system_logs (
        id BIGSERIAL PRIMARY KEY,
        time_str VARCHAR(64) NOT NULL,
        actor VARCHAR(48) NOT NULL,
        action VARCHAR(64) NOT NULL,
        detail VARCHAR(300) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  }

  _rowToReport(row) {
    if (!row) return null;
    return {
      code: row.code,
      category: row.category,
      content: row.content_enc,
      evidenceImage: row.evidence_image_enc || '',
      evidenceName: row.evidence_name_enc || '',
      studentCode: row.student_code || 'AN-DANH',
      date: row.date_str,
      step: row.step,
      status: row.status,
      note: row.note_enc || '',
      cipher: row.cipher || 'AES-256-GCM',
      encrypted: true,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async getAllReports() {
    const { rows } = await this.pool.query('SELECT * FROM sos_reports ORDER BY created_at ASC');
    const map = {};
    for (const r of rows) {
      map[r.code] = this._rowToReport(r);
    }
    return map;
  }

  async getReportByCode(code) {
    const { rows } = await this.pool.query('SELECT * FROM sos_reports WHERE code = $1', [code]);
    return this._rowToReport(rows[0]);
  }

  async saveReport(report) {
    await this.pool.query(
      `INSERT INTO sos_reports
        (code, category, content_enc, evidence_image_enc, evidence_name_enc, student_code, date_str, step, status, note_enc, cipher, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
       ON CONFLICT (code) DO UPDATE SET
        category = EXCLUDED.category,
        content_enc = EXCLUDED.content_enc,
        evidence_image_enc = EXCLUDED.evidence_image_enc,
        evidence_name_enc = EXCLUDED.evidence_name_enc,
        step = EXCLUDED.step,
        status = EXCLUDED.status,
        note_enc = EXCLUDED.note_enc,
        updated_at = NOW()`,
      [
        report.code,
        report.category,
        report.content,
        report.evidenceImage || '',
        report.evidenceName || '',
        report.studentCode || 'AN-DANH',
        report.date,
        report.step || 1,
        report.status,
        report.note || '',
        report.cipher || 'AES-256-GCM'
      ]
    );
  }

  async deleteReport(code) {
    const { rowCount } = await this.pool.query('DELETE FROM sos_reports WHERE code = $1', [code]);
    return rowCount > 0;
  }

  async countReports() {
    const { rows } = await this.pool.query('SELECT COUNT(*)::int AS cnt FROM sos_reports');
    return rows[0]?.cnt || 0;
  }

  async getAllProgress() {
    const { rows } = await this.pool.query('SELECT * FROM student_progress ORDER BY student_code ASC');
    const map = {};
    for (const r of rows) {
      map[r.student_code] = {
        studentCode: r.student_code,
        modulesDone: Array.isArray(r.modules_done) ? r.modules_done : [],
        gameScore: r.game_score,
        badges: r.badges,
        updatedAt: r.updated_at_str
      };
    }
    return map;
  }

  async saveProgress(record) {
    await this.pool.query(
      `INSERT INTO student_progress (student_code, modules_done, game_score, badges, updated_at_str, updated_at)
       VALUES ($1,$2::jsonb,$3,$4,$5,NOW())
       ON CONFLICT (student_code) DO UPDATE SET
        modules_done = EXCLUDED.modules_done,
        game_score = EXCLUDED.game_score,
        badges = EXCLUDED.badges,
        updated_at_str = EXCLUDED.updated_at_str,
        updated_at = NOW()`,
      [
        record.studentCode,
        JSON.stringify(record.modulesDone || []),
        record.gameScore || 0,
        record.badges || 0,
        record.updatedAt
      ]
    );
  }

  async getLogs(limit = 100) {
    const { rows } = await this.pool.query(
      'SELECT time_str AS time, actor, action, detail FROM system_logs ORDER BY id DESC LIMIT $1',
      [limit]
    );
    return rows;
  }

  async addLog(entry) {
    await this.pool.query(
      'INSERT INTO system_logs (time_str, actor, action, detail) VALUES ($1,$2,$3,$4)',
      [entry.time, entry.actor, entry.action, entry.detail]
    );
  }

  async close() {
    await this.pool.end();
  }
}

module.exports = PostgresStore;
