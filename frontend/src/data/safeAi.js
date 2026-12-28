export const AI_QUIZ_OPTIONS = [
  { key: 'A', text: 'A. Gửi ảnh vì đã tin tưởng người đó.' },
  {
    key: 'B',
    text: 'B. Từ chối, không gửi ảnh, lưu lại thông tin cần thiết và tìm người lớn đáng tin cậy hỗ trợ.'
  },
  { key: 'C', text: 'C. Tiếp tục trò chuyện để tìm hiểu thêm.' },
  { key: 'D', text: 'D. Đồng ý nhưng yêu cầu người đó gửi ảnh trước.' }
];

export const AI_QUICK_PROMPTS = [
  { label: 'Bị tống tiền ảnh?', text: 'Bị đe dọa tung ảnh riêng tư phải làm sao?' },
  {
    label: 'Bẫy mẫu ảnh lương cao?',
    text: 'Có người rủ làm mẫu ảnh lương cao và đòi giữ bí mật?'
  },
  { label: 'Gửi SOS ẩn danh?', text: 'Làm sao để gửi SOS ẩn danh cho Tổ tư vấn?' }
];

export const AI_KNOWLEDGE_RULES = [
  {
    keys: [
      'tống tiền',
      'tung ảnh',
      'ảnh riêng tư',
      'ảnh nhạy cảm',
      'sextortion',
      'deepfake',
      'ghép ảnh',
      'đe dọa'
    ],
    reply:
      'Nếu bị đe dọa tung/tống tiền ảnh hoặc clip: (1) Tuyệt đối KHÔNG chuyển tiền; (2) Không gửi thêm bất kỳ ảnh nào; (3) Chụp lại màn hình toàn bộ tin nhắn và ID đối tượng; (4) Ngắt kết nối và gửi ngay báo cáo SOS ẩn danh tại mục Kết nối hỗ trợ hoặc báo GVCN/Tổ tư vấn. Em hoàn toàn không có lỗi khi bị đe dọa!'
  },
  {
    keys: ['mẫu ảnh', 'việc nhẹ', 'lương cao', 'ctv', 'cộng tác viên', 'kiếm tiền', 'giữ bí mật'],
    reply:
      'Cảnh báo cờ đỏ: Không có công việc online nào cho học sinh chỉ ngồi like bài hay làm mẫu ảnh phòng riêng mà trả lương cao và đòi "giữ bí mật". Đây là bẫy dụ dỗ, lấy ảnh nhạy cảm hoặc bắt cóc trực tuyến ép tự cô lập.'
  },
  {
    keys: ['sos', 'báo cáo', 'ẩn danh', 'ticket', 'tổ tư vấn'],
    reply:
      'Để gửi SOS ẩn danh 2 chiều: Em mở mục KẾT NỐI SOS, chọn loại nguy cơ, mô tả ngắn gọn (có thể đính kèm ảnh chụp màn hình tin nhắn kẻ xấu), tích xác nhận bước 2 và bấm Gửi. Hệ thống mã hóa AES-256-GCM và cấp mã Ticket ID (PS-2026-XXXXX) để em theo dõi phản hồi mà không cần ghi tên thật.'
  },
  {
    keys: ['bắt cóc', 'tự cô lập', 'nhà nghỉ', 'khách sạn', 'tắt định vị', 'sim mới'],
    reply:
      'Dấu hiệu bắt cóc trực tuyến: Đối tượng dọa dẫm liên quan công an/tội phạm, ép em tắt định vị, mua SIM mới, bắt xe đến nhà nghỉ/khách sạn một mình và cấm báo gia đình. Hãy bình tĩnh: Cúp máy ngay, giữ nguyên vị trí an toàn và gọi bố mẹ hoặc 113!'
  },
  {
    keys: ['sợ trả thù', 'lộ danh tính', 'sợ mắng', 'sợ bố mẹ', 'tịch thu'],
    reply:
      'SAFE AI hiểu nỗi lo này. Kênh SOS của Kết nối an toàn số hoạt động ẩn danh hoàn toàn qua mã Ticket ID, không lưu tên thật. Thầy cô Tổ tư vấn sẽ can thiệp kín đáo theo quy trình SRP-4 để bảo vệ em chứ không trách mắng.'
  },
  {
    keys: ['công an', 'lệnh bắt', 'rửa tiền', 'chuyên án', 'viện kiểm sát'],
    reply:
      'Lưu ý quan trọng: Cơ quan Công an KHÔNG BAO GIỜ gọi video yêu cầu học sinh ra nhà nghỉ, giữ bí mật với cha mẹ hay chuyển tiền chứng minh trong sạch. Đó 100% là kịch bản lừa đảo giả danh!'
  },
  {
    keys: ['otp', 'mật khẩu', 'cccd', 'hack nick', 'link lạ', 'robux', 'quân huy', 'skin'],
    reply:
      'Tuyệt đối KHÔNG cung cấp mã OTP, mật khẩu hay ảnh CCCD và KHÔNG đăng nhập vào đường link lạ hứa tặng quà/skin game. Nếu nick bạn thân nhắn mượn tiền hoặc xin OTP, hãy gọi điện xác minh trực tiếp giọng nói của bạn trước!'
  },
  {
    keys: ['cờ đỏ', 'dấu hiệu', 'thao túng'],
    reply:
      '10 Cờ đỏ thao túng cần nhớ: đòi giữ bí mật, hứa việc nhẹ lương cao/quà game, rủ sang Telegram/kênh kín, xin OTP/CCCD/ảnh nhạy cảm, giả danh công an đe dọa, hối thúc gấp, đổ lỗi nạn nhân, cô lập khỏi gia đình và rủ gặp riêng.'
  },
  {
    keys: ['srp', 'quy trình', '4 bước'],
    reply:
      'Quy trình chuyển gửi an toàn đa tầng SRP-4 gồm 4 bước: (1) Tiếp nhận (Sàng lọc nguy cơ) → (2) Đánh giá rủi ro & lưu bằng chứng số → (3) Ổn định cảm xúc, lắng nghe không đổ lỗi → (4) Báo cáo chuyển cấp (Tổ tư vấn – BGH – Công an) & đồng hành bảo vệ.'
  },
  {
    keys: ['đại sứ', 'safepeer', 'bạn thân', 'bạn bè'],
    reply:
      'Mạng lưới Đại sứ SafePeer tại trường đóng vai trò lắng nghe không phán xét, sơ cứu cảm xúc 5 bước (PFA) và cùng bạn kích hoạt SOS ẩn danh về Tổ tư vấn.'
  },
  {
    keys: ['111', '113', 'khẩn cấp', 'nguy hiểm'],
    reply:
      'Khi gặp tình huống khẩn cấp đe dọa tính mạng, bị ép di chuyển hoặc tống tiền ngay lúc này: hãy báo ngay cho cha mẹ/thầy cô ở gần nhất và gọi Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7) hoặc Cảnh sát 113.'
  }
];

export const AI_DEFAULT_REPLY =
  'SAFE AI đã ghi nhận câu hỏi. Trong mọi tình huống đáng ngờ, em hãy áp dụng công thức: 3 Không (Không gặp riêng – Không chuyển tiền – Không gửi ảnh/OTP) – 4 Biết – 1 Kết nối. Em có thể bấm Nút SOS ẩn danh để kết nối Tổ tư vấn hỗ trợ ngay nhé!';
