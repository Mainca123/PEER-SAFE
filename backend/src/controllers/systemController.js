'use strict';

const os = require('os');
const env = require('../config/env');
const { getStore } = require('../db');

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

async function health(req, res, next) {
  try {
    const store = getStore();
    const reportsCount = await store.countReports();
    return res.json({
      status: 'ok',
      service: 'PEER-SAFE 2.0 API',
      database: store.type,
      encryption: 'AES-256-GCM',
      reportsCount,
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return next(err);
  }
}

function lanInfo(req, res) {
  return res.json({
    ip: getLanIp(),
    port: env.port,
    publicUrl: env.publicUrl || null,
    encryption: 'AES-256-GCM'
  });
}

module.exports = { health, lanInfo };
