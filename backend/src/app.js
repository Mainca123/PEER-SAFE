'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const env = require('./config/env');
const apiRoutes = require('./routes');
const { generalApiLimiter } = require('./middleware/rateLimit');
const errorHandler = require('./middleware/errorHandler');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers (CSP disabled for CDN Tailwind/Fonts inline scripts on HTML pages)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false
    })
  );

  // CORS for separated Frontend <-> Backend deployment
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
          return cb(null, true);
        }
        return cb(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  app.use(express.json({ limit: '5mb' }));

  // Versioned & standard REST API routes
  app.use('/api', generalApiLimiter, (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  }, apiRoutes);

  // Optional static Frontend serving (supports Vite React build in frontend/dist or legacy static frontend/)
  const distDir = path.join(env.frontendDir, 'dist');
  const staticFrontendDir = fs.existsSync(path.join(distDir, 'index.html'))
    ? distDir
    : env.frontendDir;

  if (env.serveFrontend && fs.existsSync(staticFrontendDir)) {
    const sendSpa = (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(staticFrontendDir, 'index.html'));
    };

    app.get(
      [
        '/',
        '/index.html',
        '/install',
        '/admin',
        '/gv',
        '/admin.html',
        '/qr',
        '/standee',
        '/standee.html',
        '/Trang_Web_PEER_SAFE_Hoc_Sinh.html',
        '/Trang_Web_PEER_SAFE_Quan_Tri_GV.html',
        '/Standee_QR_Trang_Web_PEER_SAFE_A4.html'
      ],
      sendSpa
    );

    app.get('/sw.js', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Service-Worker-Allowed', '/');
      res.sendFile(path.join(staticFrontendDir, 'sw.js'));
    });

    app.get('/manifest.json', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.type('application/manifest+json; charset=utf-8');
      res.sendFile(path.join(staticFrontendDir, 'manifest.json'));
    });

    app.use(
      express.static(staticFrontendDir, {
        index: 'index.html',
        dotfiles: 'deny',
        maxAge: '1d'
      })
    );
  } else {
    app.get('/', (req, res) => {
      res.json({
        service: 'Kết nối an toàn số Backend API',
        status: 'running',
        health: '/api/health'
      });
    });
  }

  // 404 fallback
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    return res.status(404).send('404 Not Found');
  });

  app.use(errorHandler);
  return app;
}

module.exports = createApp;
