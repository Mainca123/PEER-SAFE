export const SCENARIO_FILTERS = [
  { id: 'ALL', label: 'Tất cả (15)' },
  { id: 'KIDNAP', label: 'Bắt cóc ảo & Tự cô lập' },
  { id: 'JOB', label: 'Việc nhẹ lương cao' },
  { id: 'SEXTORTION', label: 'Tống tiền hình ảnh' },
  { id: 'OTP', label: 'Thao túng & OTP/Game' }
];

export const SCENARIO_BANK = [
  {
    id: '01',
    group: 'KIDNAP',
    tag: 'Bắt cóc ảo & Tự cô lập',
    title: 'Bẫy "Việc làm nhẹ lương cao" và Yêu cầu di chuyển bí mật',
    story:
      'Học sinh được tuyển làm CTV trực page, sau đó kẻ xấu lấy lý do "lỗi hệ thống làm mất 50 triệu" và dọa báo công an nếu không tự đến khách sạn quay clip bị trói để "bảo hiểm bồi thường".',
    analysis:
      'Kẻ xấu kích hoạt nỗi sợ tột độ để làm tê liệt tư duy phản biện. Cần giữ bình tĩnh, ngắt liên lạc và gọi ngay cha mẹ/thầy cô.'
  },
  {
    id: '02',
    group: 'SEXTORTION',
    tag: 'Tống tiền hình ảnh',
    title: 'Làm quen qua game, gạ gửi ảnh nhạy cảm rồi tống tiền',
    story:
      'Kẻ xấu dùng nick ảo tặng skin game, tâm sự tạo lòng tin. Khi nạn nhân gửi ảnh riêng tư, đối tượng đe dọa tung lên Fanpage trường nếu không chuyển 5 triệu đồng.',
    analysis:
      'Kẻ tống tiền không bao giờ dừng lại sau lần chuyển tiền đầu tiên. Không chuyển tiền, chụp lưu chứng cứ và gửi Nút SOS ẩn danh.'
  },
  {
    id: '03',
    group: 'KIDNAP',
    tag: 'Giả danh Công an',
    title: 'Cuộc gọi video giả danh công an báo "dính đường dây rửa tiền"',
    story:
      'Đối tượng mặc sắc phục giả qua video call, đọc đúng số CCCD học sinh và ép em tắt định vị, mua SIM rác ra nhà nghỉ để "điều tra mật" không cho gia đình biết.',
    analysis:
      'Cơ quan công an không bao giờ làm việc hoặc yêu cầu chuyển tiền, tự cô lập qua mạng xã hội. Cúp máy ngay và báo gia đình.'
  },
  {
    id: '04',
    group: 'JOB',
    tag: 'Việc nhẹ lương cao',
    title: 'Tuyển mẫu ảnh tuổi teen thu nhập 5 triệu/buổi',
    story:
      'Nick doanh nhân nhắn tin mời chụp ảnh quảng cáo, yêu cầu giữ bí mật dự án và gửi ảnh toàn thân trong phòng riêng để "duyệt số đo".',
    analysis:
      'Cờ đỏ lớn nhất là lợi ích bất thường kèm yêu cầu giữ bí mật. Tuyệt đối không gửi ảnh riêng tư hay địa chỉ.'
  },
  {
    id: '05',
    group: 'SEXTORTION',
    tag: 'Deepfake / Ghép ảnh AI',
    title: 'Dọa ghép mặt từ ảnh đại diện công khai thành ảnh nhạy cảm',
    story:
      'Kẻ xấu lấy ảnh chân dung từ Facebook công khai, dùng AI ghép phản cảm rồi gửi lại cho học sinh đe dọa phát tán nếu không nộp tiền chuộc.',
    analysis:
      'Em hoàn toàn vô tội. Chụp màn hình tin nhắn, báo Tổ tư vấn qua Nút SOS để nhà trường hỗ trợ xử lý và trấn an tâm lý.'
  },
  {
    id: '06',
    group: 'OTP',
    tag: 'Lừa đảo OTP / Chiếm nick',
    title: 'Bạn thân bị hack nick nhắn tin vay tiền & xin mã OTP',
    story:
      'Nick Facebook của bạn cùng lớp nhắn tin hỏi mượn 500 nghìn gấp hoặc nhờ nhận giùm mã 6 số gửi về điện thoại để "nhận thưởng sự kiện".',
    analysis:
      'Mã OTP là chìa khóa tài khoản. Gọi điện thoại trực tiếp kiểm tra giọng nói của bạn trước khi thao tác bất kỳ điều gì.'
  },
  {
    id: '07',
    group: 'JOB',
    tag: 'Bẫy CTV Like/Share',
    title: 'Nạp tiền làm nhiệm vụ hoàn hoa hồng 20%',
    story:
      'Ban đầu làm nhiệm vụ like bài nhận 30k–50k thật, sau đó bị dẫn sang Telegram nạp 2 triệu nâng cấp gói rồi bị khóa tài khoản đòi nạp thêm.',
    analysis:
      'Thủ đoạn "thả con săn sắt bắt con cá rô". Ngừng nạp tiền ngay lập tức và chặn nhóm Telegram lừa đảo.'
  },
  {
    id: '08',
    group: 'KIDNAP',
    tag: 'Thao túng cảm xúc',
    title: 'Người yêu ảo dọa tự tử hoặc phát tán bí mật nếu chia tay',
    story:
      'Đối tượng quen qua mạng gây áp lực cảm xúc: "Nếu không ra gặp anh tối nay anh sẽ làm liều hoặc gửi tin nhắn của hai đứa cho bố mẹ em".',
    analysis:
      'Đây là hành vi thao túng tâm lý (Emotional Blackmail). Tuyệt đối không ra gặp một mình; chia sẻ với Cộng tác viên An toàn số hoặc Tổ tư vấn.'
  },
  {
    id: '09',
    group: 'OTP',
    tag: 'Link độc hại / Game',
    title: 'Bấm link "Nhận quân huy / Robux miễn phí" bị khóa máy',
    story:
      'Kẻ xấu gửi link giả giao diện đăng nhập game, học sinh nhập tài khoản xong bị chiếm quyền Apple ID/Google rồi bị đòi tiền mở khóa máy.',
    analysis:
      'Không đăng nhập tài khoản vào đường link lạ. Khóa bảo mật 2 lớp (2FA) và nhờ thầy cô Tin học hỗ trợ.'
  },
  {
    id: '10',
    group: 'SEXTORTION',
    tag: 'Video call gài bẫy',
    title: 'Gọi video nhạy cảm ngắn rồi quay màn hình đe dọa',
    story:
      'Tài khoản lạ gọi video gợi ý cảnh nhạy cảm trong vài giây để ghi hình khuôn mặt nạn nhân, sau đó cắt ghép và gửi danh sách bạn bè để tống tiền.',
    analysis:
      'Ngắt kết nối, chặn tài khoản, không thương lượng. Lưu URL tài khoản kẻ xấu để chuyển gửi theo quy trình QT 4-4.'
  },
  {
    id: '11',
    group: 'KIDNAP',
    tag: 'Rủ đi làm xa',
    title: 'Lời mời "làm việc nhẹ ở cửa khẩu lương 30 triệu/tháng"',
    story:
      'Người quen trên TikTok rủ bỏ học đi xe khách lên khu vực biên giới làm văn phòng máy tính, bao ăn ở, không cần giấy tờ.',
    analysis:
      'Nguy cơ cao rơi vào bẫy mua bán người/lừa đảo xuyên biên giới. Báo ngay GVCN, gia đình và Tổng đài 111.'
  },
  {
    id: '12',
    group: 'JOB',
    tag: 'Cho thuê tài khoản',
    title: 'Trả 500k/tuần để mượn tài khoản ngân hàng / SIM chính chủ',
    story:
      'Đối tượng mời học sinh mở ví điện tử hoặc cho thuê SIM để nhận tiền hoa hồng "làm thanh toán thương mại điện tử".',
    analysis:
      'Tiếp tay nhận tiền lừa đảo sẽ khiến học sinh liên đới trách nhiệm pháp luật. Tuyệt đối từ chối.'
  },
  {
    id: '13',
    group: 'OTP',
    tag: 'Giả danh thầy cô / BGH',
    title: 'Tin nhắn giả danh trường yêu cầu đóng phí thi gấp',
    story:
      'Zalo lạ lấy ảnh đại diện giống thầy cô nhắn phụ huynh/học sinh chuyển khoản gấp 1,5 triệu "lệ phí hồ sơ thi" qua số tài khoản cá nhân.',
    analysis:
      'Xác minh lại trực tiếp qua số điện thoại chính thức của GVCN hoặc kênh thông báo của nhà trường.'
  },
  {
    id: '14',
    group: 'SEXTORTION',
    tag: 'Bắt nạt & Bôi nhọ',
    title: 'Lập hội nhóm nói xấu, tung tin đồn thất thiệt kèm ảnh chế',
    story:
      'Một nhóm tài khoản ẩn danh đăng ảnh cắt ghép bôi nhọ bạn học cùng lớp nhằm ép nạn nhân nghỉ học hoặc rút lui khỏi tập thể.',
    analysis:
      'Người chứng kiến tuyệt đối không like, không share; chụp lưu bài đăng và cùng bạn gửi báo cáo SOS qua QT 4-4.'
  },
  {
    id: '15',
    group: 'KIDNAP',
    tag: 'Đặt hàng / Shipper giả',
    title: 'Giả shipper báo đơn hàng có chất cấm để hù dọa',
    story:
      'Số lạ gọi báo học sinh có bưu kiện chứa hàng cấm đang bị công an giữ, yêu cầu kết bạn Zalo nói chuyện riêng để "giải quyết êm đẹp".',
    analysis:
      'Cúp máy ngay lập tức, chặn số và báo người lớn. Đây là kịch bản mở màn cho bẫy bắt cóc trực tuyến.'
  }
];
