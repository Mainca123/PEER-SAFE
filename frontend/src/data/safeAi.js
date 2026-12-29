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
    keys: ['111', '113', 'khẩn cấp', 'nguy hiểm'],
    reply:
      'Khi gặp tình huống khẩn cấp đe dọa tính mạng, bị ép di chuyển hoặc tống tiền ngay lúc này: hãy báo ngay cho cha mẹ/thầy cô ở gần nhất và gọi Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7) hoặc Cảnh sát 113.'
  },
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
      'Nếu bị tống tiền, báo ngay giáo viên trực, Ban Giám hiệu và gọi 111 hoặc 113. (1) Tuyệt đối KHÔNG chuyển tiền; (2) Không gửi thêm bất kỳ ảnh nào; (3) Chụp lại màn hình toàn bộ tin nhắn và ID đối tượng; (4) Ngắt kết nối và báo GVCN hoặc Tổ Tư vấn. Em hoàn toàn không có lỗi khi bị đe dọa!'
  },
  {
    keys: ['ctv an toàn số', 'cộng tác viên an toàn số', 'bạn thân', 'bạn bè', '21h30', 'ký túc xá'],
    reply:
      '06 Cộng tác viên An toàn số cùng bạn thực hành 3 KHÔNG: không phán xét hay trách móc, không lan truyền, không để bạn đơn độc. Sau 21h30 tại ký túc xá, hãy liên hệ giáo viên trực nội trú và GVCN.'
  },
  {
    keys: ['mẫu ảnh', 'việc nhẹ', 'lương cao', 'ctv', 'cộng tác viên', 'kiếm tiền', 'giữ bí mật'],
    reply:
      'Cảnh báo cờ đỏ: Không có công việc online nào cho học sinh chỉ ngồi like bài hay làm mẫu ảnh phòng riêng mà trả lương cao và đòi "giữ bí mật". Đây là bẫy dụ dỗ, lấy ảnh nhạy cảm hoặc bắt cóc trực tuyến ép tự cô lập.'
  },
  {
    keys: ['sos', 'báo cáo', 'ẩn danh', 'ticket', 'tổ tư vấn'],
    reply:
      'Vào Kết nối hỗ trợ, chọn loại nguy cơ, mô tả sự việc bằng văn bản và bấm gửi. Không ghi tên, mã học tập hoặc thông tin riêng tư. Khi hệ thống xác nhận, giữ kín mã SOS để đọc phản hồi trong mục Tiến trình.'
  },
  {
    keys: ['bắt cóc', 'tự cô lập', 'nhà nghỉ', 'khách sạn', 'tắt định vị', 'sim mới'],
    reply:
      'Dấu hiệu bắt cóc trực tuyến: Đối tượng dọa dẫm liên quan công an/tội phạm, ép em tắt định vị, mua SIM mới, bắt xe đến nhà nghỉ/khách sạn một mình và cấm báo gia đình. Hãy bình tĩnh: Cúp máy ngay, giữ nguyên vị trí an toàn và gọi bố mẹ hoặc 113!'
  },
  {
    keys: ['sợ trả thù', 'lộ danh tính', 'sợ mắng', 'sợ bố mẹ', 'tịch thu'],
    reply:
      'Em không cần đăng nhập hay khai tên thật khi gửi SOS. GVCN và Tổ Tư vấn sẽ trao đổi kín đáo với em qua mã tra cứu riêng.'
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
    keys: ['qt 4-4', 'quy trình', '4 bước', '4 tầng'],
    reply:
      'QT 4-4 gồm tiếp nhận và trấn an, phân loại rủi ro, lưu chứng cứ và khóa tương tác, chuyển gửi hỗ trợ và theo dõi. Bốn tầng gồm bạn cùng phòng, CTV An toàn số, thầy cô và Tổ Tư vấn, Ban Giám hiệu cùng gia đình và cơ quan chức năng.'
  },

];

export const AI_DEFAULT_REPLY =
  'SAFE AI đã ghi nhận câu hỏi. Trong mọi tình huống đáng ngờ, em hãy áp dụng công thức: 3 Không (Không gặp riêng – Không chuyển tiền – Không gửi ảnh/OTP) – 4 Biết – 1 Kết nối. Em có thể bấm Nút SOS ẩn danh để kết nối Tổ tư vấn hỗ trợ ngay nhé!';
