'use strict';

const express = require('express');
const systemController = require('../controllers/systemController');

const router = express.Router();
router.get('/health', systemController.health);
router.get('/lan-info', systemController.lanInfo);

module.exports = router;
