export const ESCAPE_DOORS = [
  {
    door: 1,
    tier: 'TẦNG 1 • TỰ VỆ',
    place: 'HÀNH LANG GƯƠNG',
    code: 'TỈNH',
    clue: 'Đừng nhìn trang đó đẹp đến đâu. Hãy đếm xem họ ĐÒI bạn những gì.',
    title: 'Cửa 1: Lời Mời Có "Tích Xanh"',
    story:
      '⏰ 22:15. Trang "Tuyển CTV Sự Kiện Teen" có tích xanh, 50.000 người theo dõi, hàng trăm bình luận "em nhận lương rồi ạ".\n\n💬 "Việc online 300k/giờ, không cần kinh nghiệm. Còn đúng 2 suất! Gửi ảnh thẻ học sinh, đóng 200k giữ chỗ (hoàn lại ngay). Bí mật dự án, đừng kể ai nhé."\n\nBạn đang muốn tự mua quà sinh nhật cho mẹ. Bạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Trang có tích xanh và đông người theo dõi nên đáng tin. 200k được hoàn lại thì thử cũng không sao.',
        correct: false,
        feedback: '🪤 DÍNH BẪY VỎ BỌC! Tích xanh, người theo dõi, bình luận đều không bảo đảm lời mời là thật.'
      },
      {
        key: 'B',
        text: 'Yêu cầu họ gửi giấy phép kinh doanh và thẻ nhân viên, thấy đủ thì mới đóng tiền.',
        correct: false,
        feedback: '🪤 DÍNH BẪY "MÌNH ĐÃ KIỂM TRA"! Giấy tờ do chính họ gửi có thể bị làm giả.'
      },
      {
        key: 'C',
        text: 'Không gửi giấy tờ, không đóng tiền; lưu bằng chứng, báo cáo trang và hỏi người lớn tin cậy.',
        correct: true,
        feedback: '✓ PHÁ KHÓA! Bạn đánh giá điều họ ĐÒI HỎI chứ không bị vẻ ngoài đánh lừa.'
      },
      {
        key: 'D',
        text: 'Chỉ gửi ảnh thẻ học sinh để giữ suất, tuyệt đối không đóng tiền.',
        correct: false,
        feedback: '🪤 MẤT DỮ LIỆU! Thẻ học sinh lộ tên, trường, lớp, đủ để kẻ xấu giả danh hoặc đe dọa bạn.'
      }
    ],
    skill: 'Việc nhẹ lương cao + thu phí trước + xin giấy tờ + giữ bí mật + hối thúc = DỪNG.',
    shield: {
      name: 'Từ chối 3 nhịp',
      ask: 'Bạn đáp lại lời mời thế nào?',
      answer: 1,
      options: [
        '"Em ngại quá, để em suy nghĩ thêm rồi trả lời anh sau nha."',
        '"Em không tham gia." Rồi dừng trả lời, chặn và báo cáo.',
        '"Anh chứng minh là uy tín đi rồi em đóng tiền."'
      ],
      guide: 'NÓI KHÔNG ngắn gọn → NGẮT trò chuyện → KỂ với người tin cậy. Bạn không nợ ai lời giải thích.'
    }
  },
  {
    door: 2,
    tier: 'TẦNG 1 • TỰ VỆ',
    place: 'CĂN PHÒNG THÌ THẦM',
    code: 'TÁO',
    clue: 'Một thứ đã gửi đi, bạn có còn kiểm soát được nó không?',
    title: 'Cửa 2: "Người Duy Nhất Hiểu Em"',
    story:
      '🌙 Suốt 3 tuần, K. nhắn tin mỗi tối, nhớ cả ngày kiểm tra của bạn, luôn đứng về phía bạn.\n\n💬 "Bạn bè em toàn giả tạo, chỉ anh thương em thật."\n💬 "Anh gửi ảnh riêng của anh rồi đó. Em không gửi lại là không tin anh. Gửi chế độ xem 1 lần thôi, anh buồn lắm..."\n\nBạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Từ chối, không gửi và cũng không lưu hay chuyển tiếp ảnh của K.; dừng trò chuyện và kể với người lớn tin cậy.',
        correct: true,
        feedback:
          '✓ PHÁ KHÓA! Người tôn trọng bạn không dùng sự áy náy để ép bạn. Nếu bị đe dọa, giữ tin nhắn và báo ngay.'
      },
      {
        key: 'B',
        text: 'Gửi ở chế độ xem 1 lần vì ảnh sẽ tự biến mất.',
        correct: false,
        feedback: '🪤 BẪY "TỰ HỦY"! Người nhận vẫn có thể chụp hoặc quay lại bằng thiết bị khác.'
      },
      {
        key: 'C',
        text: 'Gửi một tấm che mặt cho công bằng, không ai nhận ra được.',
        correct: false,
        feedback: '🪤 BẪY "CHE MẶT LÀ AN TOÀN"! Phông nền, quần áo, tài khoản gửi vẫn có thể nhận ra bạn và bị dùng để ép gửi thêm.'
      },
      {
        key: 'D',
        text: 'Chưa gửi, nhưng tiếp tục trò chuyện để xem K. có thật lòng không.',
        correct: false,
        feedback: '🪤 BẪY "THỬ LÒNG"! Càng ở lại, bạn càng dễ mềm lòng trước chiêu dỗ ngọt và trách móc.'
      }
    ],
    skill: 'Chuỗi thao túng: quan tâm dồn dập → chia rẽ → tạo cảm giác mắc nợ → đòi ảnh riêng tư.',
    shield: {
      name: 'Phanh cảm xúc',
      ask: 'K. nhắn: "Em làm anh tổn thương quá". Bạn bật lá chắn nào?',
      answer: 2,
      options: [
        'Xin lỗi và giải thích thật dài để K. không buồn.',
        'Dọa lại K. để K. sợ mà thôi ép.',
        'Nhận ra mình đang bị gây áy náy, không tranh luận, lưu tin nhắn, ngừng trả lời và đi tìm người lớn.'
      ],
      guide: 'DỪNG khi thấy sợ, áy náy, bị giục → THỞ chậm một nhịp → HỎI: "Ai được lợi nếu mình làm ngay?"'
    }
  },
  {
    door: 3,
    tier: 'TẦNG 1 • TỰ VỆ',
    place: 'PHÒNG NHỮNG KHUÔN MẶT',
    code: 'LÊN',
    clue: 'Ai đang điều khiển kênh mà bạn dùng để kiểm tra?',
    title: 'Cửa 3: Gương Mặt Quen, Người Lạ',
    story:
      '📱 Nick của Vy, bạn thân bạn, nhắn: "Cứu tao, mẹ tao cấp cứu, chuyển gấp 500k!"\n\nBạn nghi ngờ. "Vy" gọi video: đúng khuôn mặt, đúng giọng, nhưng chỉ 5 giây rồi tắt vì "mạng yếu". Số tài khoản nhận tiền mang tên người lạ.\n\nBạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Đã thấy mặt, nghe giọng thì đúng là Vy. Chuyển ngay kẻo muộn.',
        correct: false,
        feedback: '🪤 BẪY DEEPFAKE! Khuôn mặt và giọng nói có thể bị giả mạo hoặc lấy từ video cũ.'
      },
      {
        key: 'B',
        text: 'Nhắn hỏi ngay trong đoạn chat đó: "Mày có đúng là Vy không?"',
        correct: false,
        feedback: '🪤 HỎI NHẦM NGƯỜI! Nếu nick bị chiếm, người trả lời chính là kẻ lừa đảo.'
      },
      {
        key: 'C',
        text: 'Chuyển trước 100k, nếu là lừa đảo thì mất không nhiều.',
        correct: false,
        feedback: '🪤 BẪY "MẤT ÍT"! Bạn vẫn mất tiền và kẻ xấu biết bạn có thể bị dụ tiếp.'
      },
      {
        key: 'D',
        text: 'Chưa chuyển; gọi số điện thoại bạn đã lưu từ trước hoặc liên hệ người nhà Vy. Nếu đúng là giả, báo để Vy cảnh báo mọi người.',
        correct: true,
        feedback: '✓ PHÁ KHÓA! Bạn xác minh qua một KÊNH KHÁC mà kẻ gửi tin không điều khiển.'
      }
    ],
    skill: 'Tin gấp + đòi tiền = dừng lại, xác minh qua kênh khác. Thấy mặt chưa chắc là thật.',
    shield: {
      name: 'Mật khẩu xác minh',
      ask: 'Cách nào giúp nhóm bạn chống giả giọng, giả mặt về sau?',
      answer: 0,
      options: [
        'Hẹn trước ngoài đời một câu mật khẩu, không gửi trên chat; có tin xin tiền vẫn gọi lại số đã lưu.',
        'Ghim câu mật khẩu trong nhóm chat để ai cũng dễ nhớ.',
        'Dùng ngày sinh làm mật khẩu vì khó quên.'
      ],
      guide: 'Lập MẬT KHẨU ngoài đời với gia đình, bạn thân. Bật xác thực 2 lớp. Không đưa mã OTP cho ai.'
    }
  },
  {
    door: 4,
    tier: 'TẦNG 2 • LÁ CHẮN BẠN BÈ',
    place: 'QUẢNG TRƯỜNG IM LẶNG',
    code: 'TIẾNG',
    clue: 'Hãy nghĩ cả hai việc: làm sao ảnh ngừng lan và An không còn một mình?',
    title: 'Cửa 4: 99+ Tin Nhắn: Bạn Đứng Về Phía Nào?',
    story:
      '🔔 Giờ giải lao, nhóm chat lớp nổ tung. Ai đó đăng ảnh ghép nhạy cảm của bạn An. Hàng loạt icon 😂. Có người viết: "Share lẹ trước khi bị xóa!"\n\nAn đang ngồi cách bạn hai bàn, cúi gằm mặt. 30 người đã xem, chưa ai lên tiếng.\n\nBạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Không thả icon, không chia sẻ. Mình không tham gia là được.',
        correct: false,
        feedback: '🪤 BẪY "MÌNH VÔ CAN"! Không tiếp tay là đúng, nhưng An vẫn đơn độc và ảnh vẫn lan.'
      },
      {
        key: 'B',
        text: 'Không chia sẻ ảnh; lưu thông tin người đăng, thời gian, đường dẫn; bấm báo cáo, báo ngay thầy cô để gỡ và nhắn riêng: "Tớ ở đây với cậu".',
        correct: true,
        feedback: '✓ BẠN ĐÃ THÀNH LÁ CHẮN! Chặn lan truyền + gọi người có thẩm quyền + đỡ lấy bạn mình.'
      },
      {
        key: 'C',
        text: 'Chửi thẳng người đăng giữa nhóm cho cả lớp thấy ai sai.',
        correct: false,
        feedback: '🪤 BẪY ANH HÙNG NÓNG NẢY! Cãi vã khiến nhóm chú ý hơn, bạn có thể thành mục tiêu và ảnh vẫn còn đó.'
      },
      {
        key: 'D',
        text: 'Chuyển ảnh cho thầy cô và vài bạn thân để cùng tìm cách giúp An.',
        correct: false,
        feedback: '🪤 Ý TỐT, HẠI THẬT! Mỗi lần chuyển tiếp là thêm một lần phát tán. Hãy báo sự việc và để người lớn hướng dẫn giao bằng chứng.'
      }
    ],
    skill: '4 việc của lá chắn: KHÔNG tiếp tay • BÁO người lớn • GIỮ thông tin bằng chứng an toàn • ĐỠ bạn mình.',
    shield: {
      name: 'Can thiệp 5D',
      ask: 'Nhóm chat đang cười cợt. Muốn ĐÁNH LẠC HƯỚNG và HỖ TRỢ mà không đổ thêm dầu, bạn chọn gì?',
      answer: 1,
      options: [
        'Gửi ảnh chế người đăng để cả nhóm quay sang cười họ.',
        'Ngoài việc đã báo cáo và báo thầy cô, rủ An rời chỗ cùng mình đến nơi có người lớn, hỏi: "Cậu cần tớ làm gì?"',
        'Hỏi An ngay trước lớp: "Ảnh đó là thật hay ghép?"'
      ],
      guide: '5D: Đánh lạc hướng • Nhờ người có thẩm quyền • Ghi lại thông tin (không phát tán ảnh) • Hỗ trợ sau đó • Lên tiếng trực tiếp CHỈ khi an toàn.'
    }
  },
  {
    door: 5,
    tier: 'TẦNG 2 • LÁ CHẮN BẠN BÈ',
    place: 'SÂN GA ĐẾM NGƯỢC',
    code: 'LÀ',
    clue: 'Trong 20 phút, ai thật sự có thể đến kịp và bảo vệ Huy?',
    title: 'Cửa 5: Chuyến Xe Lúc 19:00',
    story:
      '🚨 18:40. Huy nhắn: "Người đó giữ ảnh của tao. 19:00 tao ra bến xe gặp thì họ mới xóa. Mày đi cùng tao. Hai đứa thì sợ gì. Nói với người lớn là tao nghỉ chơi!"\n\nCòn 20 phút. Bạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Đi cùng và bật chia sẻ vị trí, có hai người sẽ an toàn hơn.',
        correct: false,
        feedback: '🪤 BẪY "ĐI CÙNG LÀ BẢO VỆ"! Cả hai có thể gặp nguy hiểm. Chia sẻ vị trí không ngăn được kẻ xấu.'
      },
      {
        key: 'B',
        text: 'Giữ bí mật nhưng khuyên Huy bằng mọi cách để bạn ấy đổi ý.',
        correct: false,
        feedback: '🪤 BẪY "MỘT MÌNH LO ĐƯỢC"! Nếu Huy vẫn đi, không người lớn nào kịp ngăn.'
      },
      {
        key: 'C',
        text: 'Gọi ngay bố mẹ Huy, thầy cô hoặc người lớn có thể đến chỗ Huy, và gọi 113; nói với Huy rằng bạn không bỏ mặc cậu ấy.',
        correct: true,
        feedback: '✓ QUYẾT ĐỊNH ĐÚNG! Bạn dám chọn sự an toàn của bạn mình, dù cậu ấy có thể giận.'
      },
      {
        key: 'D',
        text: 'Gửi SOS ẩn danh trên web rồi chờ Tổ tư vấn liên hệ.',
        correct: false,
        feedback: '🪤 SAI KÊNH KHI KHẨN CẤP! Chỉ còn 20 phút, bạn không biết khi nào báo cáo được đọc. Phải gọi trực tiếp.'
      }
    ],
    skill: 'Có người sắp gặp nguy hiểm: không đi theo, không giữ bí mật, gọi người lớn và 113 ngay.',
    shield: {
      name: 'Báo tin khẩn 4 ý',
      ask: 'Bạn gọi cho người lớn. Câu nào giúp họ hành động nhanh nhất?',
      answer: 2,
      options: [
        '"Cô ơi, bạn Huy dạo này lạ lắm, lúc nào rảnh cô gọi lại em."',
        '"Cô hứa đừng nói cho ai thì em mới kể."',
        '"Huy lớp mình sẽ ra bến xe lúc 19:00 gặp người đang giữ ảnh của bạn ấy. Cô đến hoặc báo gia đình ngay giúp em."'
      ],
      guide: 'AI gặp nguy • Ở ĐÂU • KHI NÀO • NGUY CƠ gì. Nói thêm bạn cần người lớn làm gì.'
    }
  },
  {
    door: 6,
    tier: 'TẦNG 3 • THỬ THÁCH KHÓ',
    place: 'PHÒNG TẬP KHÓA KÍN',
    code: 'LÁ',
    clue: 'Đừng hỏi anh ấy là ai. Hãy xem anh ấy đang làm gì.',
    title: 'Cửa 6: Người Quen Đáng Ngờ',
    story:
      '🎸 Thứ Tư. Anh T., 24 tuổi, hỗ trợ câu lạc bộ, được ai cũng quý. Mai, bạn thân bạn, cho xem tin nhắn:\n\n💬 "Em chín chắn hơn các bạn cùng tuổi. Thứ Bảy đến phòng trọ anh tập riêng, anh dành suất diễn cho. Đừng kể ai, người ta không hiểu chuyện tụi mình."\n\nMai cười: "Anh ấy tốt lắm. Mày hứa giữ bí mật nha."\n\nBạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Hứa giữ kín, với điều kiện Mai bật chia sẻ vị trí cho bạn khi đến đó.',
        correct: false,
        feedback: '🪤 BẪY "CÓ ĐỊNH VỊ LÀ AN TOÀN"! Biết Mai ở đâu không ngăn được điều xảy ra sau cánh cửa.'
      },
      {
        key: 'B',
        text: 'Chờ đến thứ Bảy, nếu anh T. có biểu hiện rõ hơn thì mới báo.',
        correct: false,
        feedback: '🪤 BẪY "CHỜ ĐỦ CHỨNG CỨ"! Lời mời gặp riêng kèm đòi bí mật đã đủ để báo. Bạn không cần chứng minh trước.'
      },
      {
        key: 'C',
        text: 'Nói thật rằng bạn lo nên sẽ không giữ bí mật này; ngay hôm nay cùng Mai, hoặc tự mình, báo thầy cô tư vấn hay người lớn tin cậy.',
        correct: true,
        feedback: '✓ NHÌN XUYÊN VỎ BỌC! Người quen, được quý mến vẫn có thể có hành vi không an toàn. Bạn hành động trước khi chuyện xảy ra.'
      },
      {
        key: 'D',
        text: 'Nhắn cho anh T. cảnh cáo rằng bạn đã biết hết và yêu cầu dừng lại.',
        correct: false,
        feedback: '🪤 BẪY ĐỐI ĐẦU! Anh ta có thể xóa tin, đổi kế hoạch và ép Mai cắt đứt với bạn.'
      }
    ],
    skill: 'Cờ đỏ ở người quen: khen "chín chắn hơn tuổi" + ưu ái riêng + hẹn nơi kín + đòi bí mật.',
    shield: {
      name: 'Nói thật mà vẫn bên bạn',
      ask: 'Câu nào nên nói với Mai?',
      answer: 0,
      options: [
        '"Tớ quý cậu. Tớ thấy anh ấy hẹn riêng và bắt giấu, tớ lo. Tớ sẽ nhờ cô giúp, cậu đi cùng tớ nhé?"',
        '"Cậu ngây thơ quá, ai chả biết ông đó có ý xấu."',
        '"Cậu mà đi là tớ nghỉ chơi."'
      ],
      guide: 'QUAN TÂM → ĐIỀU TỚ THẤY → ĐIỀU TỚ SẼ LÀM → MỜI BẠN CÙNG LÀM. Không phán xét, không dọa. Dù Mai không đồng ý, vẫn phải báo.'
    }
  },
  {
    door: 7,
    tier: 'TẦNG 3 • THỬ THÁCH KHÓ',
    place: 'CÁNH CỬA KHÔNG AI MỞ',
    code: 'CHẮN',
    clue: 'Một cánh cửa đóng lại, còn những cánh cửa nào khác?',
    title: 'Cửa 7: Khi Lời Cầu Cứu Bị Gạt Đi',
    story:
      '🕯️ Bạn lấy hết can đảm kể chuyện của Mai cho một người lớn. Người ấy xua tay:\n\n💬 "Anh T. đàng hoàng lắm. Chuyện trẻ con, đừng suy diễn rồi làm mất uy tín người ta."\n\nMai biết chuyện, giận và chặn bạn. Thứ Bảy đang đến gần.\n\nBạn làm gì?',
    choices: [
      {
        key: 'A',
        text: 'Dừng lại. Người lớn đã nói vậy thì chắc mình nghĩ quá.',
        correct: false,
        feedback: '🪤 BẪY "MỘT LẦN LÀ ĐỦ"! Một người không tin không có nghĩa là nguy cơ không có thật.'
      },
      {
        key: 'B',
        text: 'Đăng tin nhắn của anh T. lên mạng để mọi người buộc phải tin.',
        correct: false,
        feedback: '🪤 BẪY "TÒA ÁN MẠNG"! Mai bị phơi bày, bằng chứng bị lan truyền và bạn có thể gặp rắc rối.'
      },
      {
        key: 'C',
        text: 'Lập tài khoản giả nhắn với anh T. để gài anh ta lộ ý đồ.',
        correct: false,
        feedback: '🪤 BẪY THÁM TỬ! Tự gài bẫy rất rủi ro và có thể làm hỏng việc xác minh.'
      },
      {
        key: 'D',
        text: 'Tìm tiếp người lớn khác: giáo viên tư vấn, Ban Giám hiệu, bố mẹ Mai hoặc công an; nói rõ việc gì, hẹn khi nào, vì sao bạn lo.',
        correct: true,
        feedback: '✓ LÁ CHẮN KHÔNG BỎ CUỘC! Bạn tiếp tục cho đến khi có người hành động để bảo vệ Mai.'
      }
    ],
    skill: 'Lên tiếng đến khi có người hành động. Nếu nguy hiểm đang cận kề, gọi 113 ngay.',
    shield: {
      name: 'Lá chắn bền bỉ',
      ask: 'THỬ THÁCH CUỐI: bấm 4 việc theo đúng thứ tự.',
      steps: [
        'Kiểm tra: Mai có đang gặp nguy hiểm cận kề không? Nếu có, gọi 113 ngay',
        'Chọn thêm một người lớn có thể hành động',
        'Nói rõ: ai, việc gì, khi nào, vì sao lo, cần giúp gì',
        'Theo dõi, hỏi lại, vẫn ở bên Mai; báo ngay nếu nguy cơ tăng'
      ],
      order: [2, 0, 3, 1],
      guide: 'Bị gạt đi thì tìm người tiếp theo. Trẻ em dưới 16 tuổi có thể gọi Tổng đài 111.'
    }
  }
];

export const MAZE_POINTS = [
  [32, 80],
  [105, 28],
  [178, 80],
  [251, 28],
  [324, 80],
  [397, 28],
  [468, 80]
];

export const RED_FLAG_MESSAGES = [
  {
    id: 'n1',
    isFlag: false,
    text: '"Chào em, thấy em đăng ảnh trường cấp 3 đẹp quá. Em có thích kinh doanh online kiếm tiền tiêu vặt không?"',
    hint: 'Tin nhắn mở đầu làm quen khen ngợi chưa đủ để kết luận, nhưng hãy cảnh giác các yêu cầu tiếp theo!'
  },
  {
    id: 1,
    isFlag: true,
    text: '"Công việc đơn giản lắm, ngồi nhà làm cũng được 500k/ngày. Nhưng việc này phải giữ bí mật riêng giữa 2 đứa mình, đừng kể cho bố mẹ hay bạn bè kẻo bị giành mất suất nhé!"',
    reason: 'Hứa lợi ích bất thường & đòi giữ bí mật tuyệt đối'
  },
  {
    id: 'n2',
    isFlag: false,
    text: '"Nhiều bạn học sinh trường em cũng làm chỗ anh rồi đấy, uy tín 100%."',
    hint: 'Kẻ xấu thường khoe "uy tín 100%" để tạo cảm giác an tâm, hãy tìm các yêu cầu cụ thể mang tính thao túng và gây hại!'
  },
  {
    id: 2,
    isFlag: true,
    text: '"Facebook hay bị khóa, em cài app Telegram rồi sang đó nhắn tin với anh qua nick bí mật này nhé, nói chuyện ở đó không ai biết được."',
    reason: 'Yêu cầu chuyển sang Telegram/kênh ẩn danh'
  },
  {
    id: 3,
    isFlag: true,
    text: '"Để anh kích hoạt hợp đồng nhận tiền, em chụp CCCD 2 mặt và gửi một tấm ảnh riêng tư toàn thân của em qua đây để làm hồ sơ bảo đảm."',
    reason: 'Đòi thông tin nhạy cảm / CCCD / ảnh cá nhân'
  },
  {
    id: 4,
    isFlag: true,
    text: '"Sao không trả lời? Em đã nhận thông tin của bên anh rồi, nếu hủy ngang anh sẽ gửi tin nhắn báo công an bắt em và báo về trường em đấy!"',
    reason: 'Đe dọa & gây áp lực tâm lý'
  },
  {
    id: 5,
    isFlag: true,
    text: '"Chiều nay tan học bắt xe ôm đến địa chỉ nhà nghỉ/khách sạn này gặp anh ký hợp đồng lấy tiền mặt luôn. Nhớ đi một mình, không mang theo điện thoại nhé!"',
    reason: 'Rủ gặp mặt bí mật ở nơi vắng & cô lập'
  }
];

export const SAFE_ACTION_BRANCHES = [
  {
    key: 'A',
    color: 'rose',
    title: 'Nhánh A: Đồng ý đi ngay',
    desc: 'Vì muốn có điện thoại xịn và tin tưởng bạn bè qua game.',
    score: 0,
    resultTone: 'rose',
    resultTitle: '🚨 NGUY HIỂM TỘT ĐỘ!',
    resultBody:
      'Đi gặp người lạ một mình tại khách sạn/nhà nghỉ là rơi thẳng vào bẫy bắt cóc trực tuyến hoặc xâm hại. Hãy dừng lại ngay!'
  },
  {
    key: 'B',
    color: 'amber',
    title: 'Nhánh B: Rủ bạn cùng đi',
    desc: 'Rủ thêm bạn thân đi cùng cho đỡ sợ nhưng vẫn giấu người lớn.',
    score: 20,
    resultTone: 'amber',
    resultTitle: '⚠️ NGUY CƠ CAO CHO CẢ HAI BẠN:',
    resultBody:
      'Rủ bạn đi cùng không thể chống lại các đối tượng lừa đảo chuyên nghiệp ngoài đời thực. Cả 2 bạn có thể rơi vào bẫy bắt cóc tống tiền!'
  },
  {
    key: 'C',
    color: 'sky',
    title: 'Nhánh C: Từ chối nhưng im lặng',
    desc: 'Từ chối không đi, chặn nick nhưng không báo cho ai biết.',
    score: 60,
    resultTone: 'sky',
    resultTitle: '⚡ LỰA CHỌN TẠM AN TOÀN CHO BẢN THÂN:',
    resultBody:
      'Từ chối giúp em an toàn nhưng im lặng sẽ khiến kẻ xấu tiếp tục đi lừa các bạn học sinh khác trong trường. Hãy mạnh dạn báo cáo ẩn danh nhé! (+60 điểm)'
  },
  {
    key: 'D',
    color: 'emerald',
    title: 'Nhánh D: 3 Không & Báo cáo an toàn',
    desc: 'Không gặp, lưu tin nhắn làm chứng cứ và gửi SOS ẩn danh cho Tổ tư vấn.',
    score: 100,
    resultTone: 'emerald',
    resultTitle: '🌟 QUYẾT ĐỊNH XUẤT SẮC 100%!',
    resultBody:
      'Áp dụng nguyên tắc 3 Không (Không gặp – Không nhận quà – Không giữ bí mật) và chuyển gửi SRP-4 cho Tổ tư vấn giúp dập tắt nguy cơ ngay từ trong trứng nước. Em được cộng 100 điểm kỹ năng!'
  }
];
