'use strict';

const mysql = require('mysql2/promise');
const env = require('../config/env');

function buildSslConfig(sslMode) {
  const m = String(sslMode || '').toLowerCase();
  if (!m || m === 'false' || m === 'none' || m === 'disable' || m === '0') {
    return undefined;
  }
  if (m === 'verifyfull' || m === 'verify_full' || m === 'verify-full' || m === 'true' || m === '1') {
    return { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  }
  return { minVersion: 'TLSv1.2', rejectUnauthorized: false };
}

class MysqlStore {
  constructor() {
    this.type = env.db.host.includes('tidbcloud') ? 'tidb-mysql' : 'mysql';
    this.pool = null;
  }

  async init() {
    const dbName = env.db.name || 'peer_safe';
    const ssl = buildSslConfig(env.db.sslMode);

    // Step 1: Ensure database exists (supports TiDB Cloud Serverless & MySQL 8)
    const bootstrapConn = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.pass,
      ssl,
      connectTimeout: 15000
    });
    try {
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await bootstrapConn.end();
    }

    // Step 2: Create connection pool bound to target database
    this.pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.pass,
      database: dbName,
      ssl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000
    });

    // Step 3: Auto-create tables if they do not exist
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS sos_reports (
        code VARCHAR(32) NOT NULL PRIMARY KEY,
        category VARCHAR(160) NOT NULL,
        content_enc LONGTEXT NOT NULL,
        evidence_image_enc LONGTEXT,
        evidence_name_enc VARCHAR(512),
        student_code VARCHAR(32) DEFAULT 'AN-DANH',
        date_str VARCHAR(32) NOT NULL,
        risk_level TINYINT NULL,
        step TINYINT NOT NULL DEFAULT 1,
        status VARCHAR(160) NOT NULL,
        note_enc TEXT,
        cipher VARCHAR(32) NOT NULL DEFAULT 'AES-256-GCM',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Existing installations keep their history; a missing assessment is not "level 1".
    const [columns] = await this.pool.query("SHOW COLUMNS FROM sos_reports LIKE 'risk_level'");
    if (!columns.length) {
      try {
        await this.pool.query('ALTER TABLE sos_reports ADD COLUMN risk_level TINYINT NULL');
      } catch (err) {
        if (err.code !== 'ER_DUP_FIELDNAME') throw err;
      }
    }

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS student_progress (
        student_code VARCHAR(32) NOT NULL PRIMARY KEY,
        modules_done JSON NOT NULL,
        game_score INT NOT NULL DEFAULT 0,
        badges INT NOT NULL DEFAULT 0,
        updated_at_str VARCHAR(64) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS system_logs (
        id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        time_str VARCHAR(64) NOT NULL,
        actor VARCHAR(48) NOT NULL,
        action VARCHAR(64) NOT NULL,
        detail VARCHAR(300) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_system_logs_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
      riskLevel: row.risk_level == null ? null : Number(row.risk_level),
      step: Number(row.step) || 1,
      status: row.status,
      note: row.note_enc || '',
      cipher: row.cipher || 'AES-256-GCM',
      encrypted: true,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async getAllReports() {
    const [rows] = await this.pool.query('SELECT * FROM sos_reports ORDER BY created_at ASC');
    const map = {};
    for (const r of rows) {
      map[r.code] = this._rowToReport(r);
    }
    return map;
  }

  async getReportByCode(code) {
    const [rows] = await this.pool.query('SELECT * FROM sos_reports WHERE code = ? LIMIT 1', [code]);
    return this._rowToReport(rows[0]);
  }

  async saveReport(report) {
    await this.pool.query(
      `INSERT INTO sos_reports
        (code, category, content_enc, evidence_image_enc, evidence_name_enc, student_code, date_str, risk_level, step, status, note_enc, cipher)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        category = VALUES(category),
        content_enc = VALUES(content_enc),
        evidence_image_enc = VALUES(evidence_image_enc),
        evidence_name_enc = VALUES(evidence_name_enc),
        risk_level = VALUES(risk_level),
        step = VALUES(step),
        status = VALUES(status),
        note_enc = VALUES(note_enc)`,
      [
        report.code,
        report.category,
        report.content,
        report.evidenceImage || '',
        report.evidenceName || '',
        report.studentCode || 'AN-DANH',
        report.date,
        report.riskLevel ?? null,
        report.step || 1,
        report.status,
        report.note || '',
        report.cipher || 'AES-256-GCM'
      ]
    );
  }

  async deleteReport(code) {
    const [result] = await this.pool.query('DELETE FROM sos_reports WHERE code = ?', [code]);
    return result.affectedRows > 0;
  }

  async countReports() {
    const [rows] = await this.pool.query('SELECT COUNT(*) AS cnt FROM sos_reports');
    return Number(rows[0]?.cnt || 0);
  }

  async getAllProgress() {
    const [rows] = await this.pool.query('SELECT * FROM student_progress ORDER BY student_code ASC');
    const map = {};
    for (const r of rows) {
      let mods = [];
      if (Array.isArray(r.modules_done)) {
        mods = r.modules_done;
      } else if (typeof r.modules_done === 'string') {
        try {
          mods = JSON.parse(r.modules_done);
        } catch (e) {
          mods = [];
        }
      }
      map[r.student_code] = {
        studentCode: r.student_code,
        modulesDone: mods,
        gameScore: Number(r.game_score) || 0,
        badges: Number(r.badges) || 0,
        updatedAt: r.updated_at_str
      };
    }
    return map;
  }

  async saveProgress(record) {
    await this.pool.query(
      `INSERT INTO student_progress (student_code, modules_done, game_score, badges, updated_at_str)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        modules_done = VALUES(modules_done),
        game_score = VALUES(game_score),
        badges = VALUES(badges),
        updated_at_str = VALUES(updated_at_str)`,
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
    const safeLimit = Math.max(1, Math.min(500, Number(limit) || 100));
    const [rows] = await this.pool.query(
      'SELECT time_str AS time, actor, action, detail FROM system_logs ORDER BY id DESC LIMIT ?',
      [safeLimit]
    );
    return rows;
  }

  async addLog(entry) {
    await this.pool.query(
      'INSERT INTO system_logs (time_str, actor, action, detail) VALUES (?, ?, ?, ?)',
      [entry.time, entry.actor, entry.action, entry.detail]
    );
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}

module.exports = MysqlStore;
