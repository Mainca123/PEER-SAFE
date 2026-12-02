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
    title: '2. Checklist Giờ vàng 15 phút (SRP-4 đa tầng):',
    text: '• Bước 1–2 (0–5 phút): Tiếp nhận, sàng lọc dấu hiệu, giữ nguyên hiện trường & lưu bằng chứng số.\n• Bước 3 (5–10 phút): Ổn định cảm xúc, đồng hành không để bạn tự cô lập.\n• Bước 4 (10–15 phút): Báo cáo chuyển cấp lên Tổ tư vấn / BGH; tình huống khẩn cấp gọi ngay 111 hoặc 113.'
  }
];

async function verifyCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  const ok = env.ambassadorCodes.some((valid) => safeCompare(valid, code));
  if (!ok) return null;
  await logService.record('DAI-SU', 'AMBASSADOR_UNLOCKED', 'Mở khóa sổ tay Đại sứ SafePeer Tầng 2');
  return TIER2_HANDBOOK;
}

module.exports = { verifyCode };
