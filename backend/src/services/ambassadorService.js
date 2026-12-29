'use strict';

const env = require('../config/env');
const { safeCompare } = require('../utils/crypto');
const logService = require('./logService');

const TIER2_HANDBOOK = [
  {
    title: '1. Quy trình Sơ cứu cảm xúc 5 bước (PFA) tại lớp:',
    text: '① Tiếp cận kín đáo → ② Lắng nghe không phán xét ("Bạn không có lỗi") → ③ Chặn thiệt hại tức thời (không chuyển tiền/xóa chat) → ④ Chụp lưu ID kẻ xấu & tin nhắn → ⑤ Cùng bạn bấm SOS ẩn danh hoặc báo Tổ tư vấn.'
  },
  {
    title: '2. Quy trình 4 Bước – 4 Tầng Hỗ trợ An toàn (QT 4-4):',
    text: '1. Tiếp nhận và trấn an. 2. Phân loại rủi ro theo 4 cấp. 3. Lưu chứng cứ và khóa tương tác. 4. Chuyển gửi và theo dõi. Sau 21h30, cấp 1–2 báo giáo viên trực và GVCN. Khi bị đe dọa, tống tiền hoặc ép rời trường, gọi 111 hoặc 113 ngay và báo giáo viên trực, Ban Giám hiệu.'
  }
];

async function verifyCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  const ok = env.ambassadorCodes.some((valid) => safeCompare(valid, code));
  if (!ok) return null;
  await logService.record('CTV', 'AMBASSADOR_UNLOCKED', 'Mở khóa sổ tay Cộng tác viên An toàn số');
  return TIER2_HANDBOOK;
}

module.exports = { verifyCode };
