'use strict';

const progressService = require('../services/progressService');

async function getProgress(req, res, next) {
  try {
    const data = await progressService.listProgress();
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function saveProgress(req, res, next) {
  try {
    const progress = await progressService.saveProgress(req.body || {});
    return res.json({ ok: true, progress });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getProgress, saveProgress };
