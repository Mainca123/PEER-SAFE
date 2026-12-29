'use strict';

const os = require('os');
const env = require('../config/env');
const { getStore } = require('../db');
const { verifyToken } = require('../utils/crypto');
const { addClient } = require('../utils/realtime');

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
      service: 'Kết nối an toàn số API',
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

function events(req, res) {
  const auth = req.headers.authorization || '';
  const bearerToken = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
  const token = bearerToken || queryToken;
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Yêu cầu đăng nhập Cổng Quản Trị Giáo Viên.' });
  }
  return addClient(res);
}

module.exports = { health, lanInfo, events };
