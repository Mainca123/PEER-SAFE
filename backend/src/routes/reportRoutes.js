'use strict';

const express = require('express');
const reportController = require('../controllers/reportController');
const { requireAdminAuth } = require('../middleware/auth');
const { sosCreateLimiter } = require('../middleware/rateLimit');

const router = express.Router();
router.get('/reports', reportController.getReports);
router.post('/reports/lookup', reportController.lookupReport);
router.post('/reports', sosCreateLimiter, reportController.createReport);
router.post('/reports/status', requireAdminAuth, reportController.updateStatus);
router.delete('/reports', requireAdminAuth, reportController.deleteReport);
router.delete('/reports/:code', requireAdminAuth, reportController.deleteReport);

module.exports = router;
