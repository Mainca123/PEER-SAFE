'use strict';

const express = require('express');
const progressController = require('../controllers/progressController');
const { requireAdminAuth } = require('../middleware/auth');

const router = express.Router();
router.get('/progress', requireAdminAuth, progressController.getProgress);
router.post('/progress', progressController.saveProgress);

module.exports = router;
