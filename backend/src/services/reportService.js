'use strict';

const { getStore } = require('../db');
const { encryptText, decryptText } = require('../utils/crypto');
const {
  QT44_STATUS_MAP,
  generateTicketCode,
  formatDateVn
} = require('../utils/validators');
const logService = require('./logService');
const { broadcastChange } = require('../utils/realtime');

function encryptForStorage(report) {
  return {
    code: report.code,
    category: report.category,
    content: encryptText(report.content),
    evidenceImage: encryptText(report.evidenceImage || ''),
    evidenceName: encryptText(report.evidenceName || ''),
    studentCode: 'AN-DANH',
    riskLevel: report.riskLevel ?? null,
    date: report.date,
    createdAt: report.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    step: report.step || 1,
    status: report.status || QT44_STATUS_MAP[1],
    note: encryptText(report.note || ''),
    encrypted: true,
    cipher: 'AES-256-GCM'
  };
}

function decryptForView(stored) {
  if (!stored) return null;
  return {
    code: stored.code,
    category: stored.category,
    content: decryptText(stored.content),
    evidenceImage: decryptText(stored.evidenceImage),
    evidenceName: decryptText(stored.evidenceName),
    riskLevel: stored.riskLevel ?? null,
    date: stored.date,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
    step: stored.step || 1,
    status: QT44_STATUS_MAP[stored.step || 1],
    note: decryptText(stored.note).replace(/SRP-4/gi, 'QT 4-4'),
    encrypted: true,
    cipher: stored.cipher || 'AES-256-GCM'
  };
}

async function createReport(payload) {
  const category = String(payload.category || 'Nguy cơ mạng').trim().slice(0, 120);
  const content = String(payload.content || '').trim();
  if (!content || content.length < 5) {
    const err = new Error('Vui lòng mô tả ngắn gọn sự việc (tối thiểu 5 ký tự).');
    err.status = 400;
    throw err;
  }
  if (content.length > 4000 || payload.evidenceImage) {
    const err = new Error('Chỉ gửi bằng chứng dạng văn bản, tối đa 4.000 ký tự.');
    err.status = 400;
    throw err;
  }

  const store = getStore();
  let code = generateTicketCode();
  while (await store.getReportByCode(code)) code = generateTicketCode();

  const report = {
    code,
    category,
    content,
    studentCode: 'AN-DANH',
    date: formatDateVn(),
    step: 1,
    status: QT44_STATUS_MAP[1],
    note: 'Hệ thống đã nhận phiếu SOS. Em hãy giữ kín mã tra cứu. Nếu nguy hiểm, hãy báo ngay cho thầy cô và gọi 111 hoặc 113.'
  };

  await store.saveReport(encryptForStorage(report));
  broadcastChange('reports');

  return {
    code: report.code,
    category: report.category,
    date: report.date,
    step: report.step,
    status: report.status,
    note: report.note,
    cipher: 'AES-256-GCM'
  };
}

async function trackReportByCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{5,32}$/.test(code)) return null;
  const stored = await getStore().getReportByCode(code);
  if (!stored) return null;
  const rep = decryptForView(stored);
  return {
    code: rep.code,
    category: rep.category,
    date: rep.date,
    step: rep.step,
    status: rep.status,
    note: rep.note,
    riskLevel: rep.riskLevel,
    cipher: rep.cipher
  };
}

async function listAllReportsForAdmin() {
  const all = await getStore().getAllReports();
  const decrypted = {};
  for (const code of Object.keys(all)) {
    decrypted[code] = decryptForView(all[code]);
  }
  return decrypted;
}

async function updateReportStatus({ code: rawCode, step, riskLevel, note }, adminUser) {
  const code = String(rawCode || '').trim().toUpperCase();
  const store = getStore();
  const stored = await store.getReportByCode(code);
  if (!stored) {
    const err = new Error('Không tìm thấy mã Ticket.');
    err.status = 404;
    throw err;
  }

  const current = decryptForView(stored);
  for (const value of [step, riskLevel]) {
    if (value !== undefined && (!Number.isInteger(value) || value < 1 || value > 4)) {
      throw Object.assign(new Error('Bước và cấp rủi ro phải từ 1 đến 4.'), { status: 400 });
    }
  }
  if (riskLevel !== undefined) current.riskLevel = riskLevel;
  if (step !== undefined) {
    current.step = step;
    current.status = QT44_STATUS_MAP[step];
  }
  if (typeof note === 'string') {
    current.note = note.trim().slice(0, 2000);
  }

  await store.saveReport(encryptForStorage(current));
  await logService.record(
    String(adminUser || 'ADMIN').toUpperCase(),
    'QT44_UPDATED',
    'Đã cập nhật hồ sơ hỗ trợ.'
  ).catch(() => console.warn('Không ghi được nhật ký quản trị.'));
  broadcastChange('reports');
  return current;
}

async function deleteReport(rawCode, adminUser) {
  const code = String(rawCode || '').trim().toUpperCase();
  const deleted = await getStore().deleteReport(code);
  if (!deleted) {
    const err = new Error('Không tìm thấy mã Ticket.');
    err.status = 404;
    throw err;
  }
  await logService.record(
    String(adminUser || 'ADMIN').toUpperCase(),
    'SOS_DELETED',
    'Đã xóa hồ sơ SOS.'
  ).catch(() => console.warn('Không ghi được nhật ký quản trị.'));
  broadcastChange('reports');
  return code;
}

module.exports = {
  createReport,
  trackReportByCode,
  listAllReportsForAdmin,
  updateReportStatus,
  deleteReport
};
