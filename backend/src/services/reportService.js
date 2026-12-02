'use strict';

const { getStore } = require('../db');
const { encryptText, decryptText } = require('../utils/crypto');
const {
  SRP4_STATUS_MAP,
  generateTicketCode,
  isValidEvidenceDataUri,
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
    studentCode: report.studentCode || 'AN-DANH',
    date: report.date,
    createdAt: report.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    step: report.step || 1,
    status: report.status || SRP4_STATUS_MAP[1],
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
    studentCode: stored.studentCode || 'AN-DANH',
    date: stored.date,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
    step: stored.step || 1,
    status: stored.status || SRP4_STATUS_MAP[stored.step || 1],
    note: decryptText(stored.note),
    encrypted: true,
    cipher: stored.cipher || 'AES-256-GCM'
  };
}

async function createReport(payload) {
  const category = String(payload.category || 'Nguy cơ mạng').trim().slice(0, 120);
  const content = String(payload.content || '').trim().slice(0, 4000);
  const evidenceImage = String(payload.evidenceImage || '');
  const evidenceName = String(payload.evidenceName || '').trim().slice(0, 120);

  if (!content || content.length < 5) {
    const err = new Error('Vui lòng mô tả ngắn gọn sự việc (tối thiểu 5 ký tự).');
    err.status = 400;
    throw err;
  }
  if (!isValidEvidenceDataUri(evidenceImage)) {
    const err = new Error('Ảnh đính kèm không hợp lệ hoặc vượt quá dung lượng cho phép.');
    err.status = 400;
    throw err;
  }

  const store = getStore();
  let code = generateTicketCode();
  for (let i = 0; i < 5; i++) {
    if (!(await store.getReportByCode(code))) break;
    code = generateTicketCode();
  }

  const report = {
    code,
    category,
    content,
    evidenceImage,
    evidenceName,
    studentCode: 'AN-DANH',
    date: formatDateVn(),
    step: 1,
    status: SRP4_STATUS_MAP[1],
    note: 'Hồ sơ nguy cơ đã được mã hóa AES-256-GCM và chuyển tới Tổ tư vấn tâm lý học đường. Thầy cô đang triển khai quy trình SRP-4 kín đáo để bảo vệ em.'
  };

  await store.saveReport(encryptForStorage(report));
  await logService.record('AN-DANH', 'SOS_TICKET', `Tiếp nhận vé SOS ${code} (${category}) [AES-256-GCM]`);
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
    evidenceImage: rep.evidenceImage,
    evidenceName: rep.evidenceName,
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

async function updateReportStatus({ code: rawCode, step, note }, adminUser) {
  const code = String(rawCode || '').trim().toUpperCase();
  const store = getStore();
  const stored = await store.getReportByCode(code);
  if (!stored) {
    const err = new Error('Không tìm thấy mã Ticket.');
    err.status = 404;
    throw err;
  }

  const current = decryptForView(stored);
  const stepNum = parseInt(step, 10);
  if (stepNum >= 1 && stepNum <= 4) {
    current.step = stepNum;
    current.status = SRP4_STATUS_MAP[stepNum];
  }
  if (typeof note === 'string') {
    current.note = note.trim().slice(0, 2000);
  }

  await store.saveReport(encryptForStorage(current));
  await logService.record(
    String(adminUser || 'ADMIN').toUpperCase(),
    'SRP4_UPDATED',
    `Cập nhật vé ${code} → ${current.status}`
  );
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
    `Đã xóa hồ sơ ${code}`
  );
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
