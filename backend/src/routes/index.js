'use strict';

const express = require('express');
const systemRoutes = require('./systemRoutes');
const authRoutes = require('./authRoutes');
const reportRoutes = require('./reportRoutes');
const progressRoutes = require('./progressRoutes');
const logRoutes = require('./logRoutes');
const ambassadorRoutes = require('./ambassadorRoutes');

const router = express.Router();

router.use(systemRoutes);
router.use(authRoutes);
router.use(reportRoutes);
router.use(progressRoutes);
router.use(logRoutes);
router.use(ambassadorRoutes);

module.exports = router;
