'use strict';

const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Thử đăng nhập quá nhiều lần. Vui lòng đợi 15 phút.' }
});

const sosCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Thiết bị gửi quá nhiều cảnh báo trong thời gian ngắn. Nếu đang nguy hiểm khẩn cấp, hãy gọi 111 hoặc 113 ngay.'
  }
});

const ambassadorLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Thử quá nhiều lần, vui lòng đợi ít phút.' }
});

const generalApiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  loginLimiter,
  sosCreateLimiter,
  ambassadorLimiter,
  generalApiLimiter
};
