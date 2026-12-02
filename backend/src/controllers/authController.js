'use strict';

const authService = require('../services/authService');

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body?.user, req.body?.pass);
    if (!result) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu quản trị!' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { login };
