'use strict';

const os = require('os');
const env = require('./config/env');
const { initDatabase, getStore } = require('./db');
const createApp = require('./app');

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

async function start() {
  const store = await initDatabase();
  const app = createApp();

  const server = app.listen(env.port, env.host, () => {
    const lanIp = getLanIp();
    console.log('==============================================================');
    console.log('🛡️  Kết nối an toàn số BACKEND API (Express + Modular Architecture)');
    console.log(`🌐  Local:       http://localhost:${env.port}/`);
    console.log(`🏫  WiFi LAN:    http://${lanIp}:${env.port}/`);
    console.log(`🔑  Quản trị:    http://localhost:${env.port}/admin`);
    console.log(`📺  Standee QR:  http://localhost:${env.port}/qr`);
    console.log(`🗄️  Database:    ${store.type}`);
    console.log('🔐  Encryption:  AES-256-GCM');
    console.log('==============================================================');
  });

  const shutdown = async () => {
    console.log('\n[SERVER] Shutting down gracefully...');
    server.close(async () => {
      try {
        await getStore().close();
      } catch (e) {}
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[BOOT ERROR]', err);
  process.exit(1);
});
