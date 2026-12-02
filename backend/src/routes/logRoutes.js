'use strict';

const express = require('express');
const logController = require('../controllers/logController');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();
router.get('/logs', requireAdminAuth, logController.getLogs);
router.post('/logs', logController.createLog);

module.exports = router;
