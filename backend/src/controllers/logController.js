'use strict';

const logService = require('../services/logService');

async function getLogs(req, res, next) {
  try {
    const logs = await logService.list(100);
    return res.json(logs);
  } catch (err) {
    return next(err);
  }
}

async function createLog(req, res, next) {
  try {
    const { actor, action, detail } = req.body || {};
    await logService.record(actor || 'AN-DANH', action || 'ACTIVITY', detail || '');
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getLogs, createLog };
