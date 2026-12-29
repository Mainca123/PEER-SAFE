'use strict';

const fs = require('fs');
const path = require('path');
const env = require('../config/env');

class FileStore {
  constructor() {
    this.type = 'json-file';
    this.dbFile = path.join(env.dataDir, 'db.json');
    this.state = { reports: {}, progress: {}, logs: [] };
  }

  async init() {
    fs.mkdirSync(env.dataDir, { recursive: true });
    try {
      if (fs.existsSync(this.dbFile)) {
        const parsed = JSON.parse(fs.readFileSync(this.dbFile, 'utf8'));
        this.state = {
          reports: parsed.reports && typeof parsed.reports === 'object' ? parsed.reports : {},
          progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
          logs: Array.isArray(parsed.logs) ? parsed.logs : []
        };
      }
    } catch (e) {
      console.warn('[FileStore] Could not read db.json, starting fresh:', e.message);
    }
  }

  _persist() {
    const tmp = `${this.dbFile}.tmp`;
    try {
      fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
      fs.renameSync(tmp, this.dbFile);
    } catch (e) {
      fs.writeFileSync(this.dbFile, JSON.stringify(this.state, null, 2), 'utf8');
    }
  }

  async getAllReports() {
    return { ...this.state.reports };
  }

  async getReportByCode(code) {
    return this.state.reports[code] || null;
  }

  async saveReport(report) {
    const previous = this.state.reports[report.code];
    this.state.reports[report.code] = report;
    try {
      this._persist();
    } catch (error) {
      if (previous) this.state.reports[report.code] = previous;
      else delete this.state.reports[report.code];
      throw error;
    }
  }

  async deleteReport(code) {
    if (!this.state.reports[code]) return false;
    delete this.state.reports[code];
    this._persist();
    return true;
  }

  async countReports() {
    return Object.keys(this.state.reports).length;
  }

  async getAllProgress() {
    return { ...this.state.progress };
  }

  async saveProgress(record) {
    this.state.progress[record.studentCode] = record;
    this._persist();
  }

  async getLogs(limit = 100) {
    return this.state.logs.slice(0, limit);
  }

  async addLog(entry) {
    this.state.logs.unshift(entry);
    if (this.state.logs.length > 500) {
      this.state.logs = this.state.logs.slice(0, 500);
    }
    this._persist();
  }

  async close() {}
}

module.exports = FileStore;
