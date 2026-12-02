'use strict';

const env = require('../config/env');
const { safeCompare, signToken } = require('../utils/crypto');
const logService = require('./logService');

async function login(userRaw, passRaw) {
  const user = String(userRaw || '').trim().toLowerCase();
  const pass = String(passRaw || '');

  const matched = env.adminAccounts.find(
    (acc) => safeCompare(acc.user, user) && safeCompare(acc.pass, pass)
  );
  if (!matched) return null;

  const token = signToken({ user: matched.user, role: matched.role });
  await logService.record(matched.user.toUpperCase(), 'ADMIN_LOGIN', `Đăng nhập Cổng Quản Trị (${matched.role})`);
  return {
    token,
    user: matched.user,
    role: matched.role,
    encryption: 'AES-256-GCM'
  };
}

module.exports = { login };
