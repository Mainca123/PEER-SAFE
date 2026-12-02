'use strict';

const reportService = require('../services/reportService');
const { requireAdminAuth } = require('../middleware/auth');

async function getReports(req, res, next) {
  try {
    const queryCode = (req.query.code || '').trim();
    if (queryCode) {
      const report = await reportService.trackReportByCode(queryCode);
      if (!report) {
        return res.json({ found: false });
      }
      return res.json({ found: true, report });
    }

    return requireAdminAuth(req, res, async () => {
      try {
        const all = await reportService.listAllReportsForAdmin();
        return res.json(all);
      } catch (err) {
        return next(err);
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function createReport(req, res, next) {
  try {
    const report = await reportService.createReport(req.body || {});
    return res.status(201).json({ ok: true, report });
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const report = await reportService.updateReportStatus(req.body || {}, req.admin?.user);
    return res.json({ ok: true, report });
  } catch (err) {
    return next(err);
  }
}

async function deleteReport(req, res, next) {
  try {
    const code = await reportService.deleteReport(req.query.code || req.params.code, req.admin?.user);
    return res.json({ ok: true, code });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getReports,
  createReport,
  updateStatus,
  deleteReport
};
