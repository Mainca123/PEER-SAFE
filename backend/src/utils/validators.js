'use strict';

const crypto = require('crypto');

const SRP4_STATUS_MAP = {
  1: 'Bước 1: Đã tiếp nhận (Sàng lọc)',
  2: 'Bước 2: Đang đánh giá rủi ro & lưu chứng cứ',
  3: 'Bước 3: Đang ổn định cảm xúc, hỗ trợ em',
  4: 'Bước 4: Đã báo cáo chuyển cấp & đồng hành bảo vệ'
};

function generateTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rb = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < rb.length; i++) {
    suffix += chars[rb[i] % chars.length];
  }
  return `PS-2026-${suffix}`;
}

function isValidEvidenceDataUri(val) {
  if (!val) return true;
  if (typeof val !== 'string' || val.length > 3.5 * 1024 * 1024) return false;
  return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(val);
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
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

module.exports = {
  SRP4_STATUS_MAP,
  generateTicketCode,
  isValidEvidenceDataUri,
  formatDateVn,
  formatTimeVn,
  sanitizeStudentCode
};
