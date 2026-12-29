'use strict';

const logService = require('../services/logService');

async function getLogs(req, res, next) {
  try {
    const logs = await logService.list(100);
    // Keep legacy data intact on disk; do not expose identifying SOS events in the activity view.
    return res.json(logs.filter(row => !/^(SOS_|SRP4_)/i.test(row.action))
      .map(row => row.action === 'AMBASSADOR_UNLOCKED'
        ? { ...row, actor: 'CTV', detail: 'Mở sổ tay Cộng tác viên An toàn số' } : row));
  } catch (err) {
    return next(err);
  }
}

async function createLog(req, res, next) {
  try {
    const { actor, action, detail } = req.body || {};
    if (/^SOS_/i.test(action)) return res.json({ ok: true });
    await logService.record(actor || 'AN-DANH', action || 'ACTIVITY', detail || '');
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getLogs, createLog };
