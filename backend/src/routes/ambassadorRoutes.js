'use strict';

const express = require('express');
const ambassadorController = require('../controllers/ambassadorController');
const { ambassadorLimiter } = require('../middleware/rateLimit');

const router = express.Router();
router.post('/ambassador/verify', ambassadorLimiter, ambassadorController.verify);

module.exports = router;
