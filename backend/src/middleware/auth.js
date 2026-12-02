'use strict';

const { verifyToken } = require('../utils/crypto');

function requireAdminAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Yêu cầu đăng nhập Cổng Quản Trị Giáo Viên.' });
  }
  const payload = verifyToken(auth.slice(7).trim());
  if (!payload) {
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.' });
  }
  req.admin = payload;
  return next();
}

module.exports = { requireAdminAuth };
