'use strict';

const crypto = require('crypto');

const QT44_STATUS_MAP = {
  1: 'Bước 1: Tiếp nhận và trấn an',
  2: 'Bước 2: Phân loại rủi ro',
  3: 'Bước 3: Lưu chứng cứ và khóa tương tác',
  4: 'Bước 4: Chuyển gửi và theo dõi sau can thiệp'
};

function generateTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rb = crypto.randomBytes(12);
  let suffix = '';
  for (let i = 0; i < rb.length; i++) {
    suffix += chars[rb[i] % chars.length];
  }
  return `SOS-${suffix}`;
}

function formatDateVn() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function formatTimeVn() {
  return new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function sanitizeStudentCode(code) {
  if (/^(SOS-|PS-20[0-9]{2}-)/i.test(String(code || '').trim())) return '';
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

module.exports = {
  QT44_STATUS_MAP,
  generateTicketCode,
  formatDateVn,
  formatTimeVn,
  sanitizeStudentCode
};
