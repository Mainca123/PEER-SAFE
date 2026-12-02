export const LEARN_TOPICS = [
  {
    id: 1,
    accent: 'teal',
    tag: 'Chuyên đề 1',
    duration: 'Nhập vai 3 phút',
    badge: 'Chuyên đề 1 • Nhập vai 3 phút',
    title: '15 Phút Sinh Tử: Cuộc Gọi Từ "Công An"',
    summary:
      '06:45 sáng, một "cán bộ điều tra" gọi video, đọc đúng tên lớp của bạn và dọa còng tay ngay tại trường.',
    tipIcon: '💡',
    tipText: 'Ai bắt bạn giấu bố mẹ, đó là lúc bạn cần nói với bố mẹ nhất.',
    sceneTime: '⏰ 06:45 sáng • Còn 15 phút nữa vào lớp',
    sceneIntro:
      'Bạn đang xỏ giày thì có cuộc gọi video. Người mặc sắc phục đọc đúng họ tên, trường, lớp của bạn, rồi giơ "lệnh bắt" có ảnh bạn.',
    sceneMessages: [
      'Đây là chuyên án tuyệt mật. Em nói với ai, người đó bị liên lụy. Tắt định vị, một mình đến nhà nghỉ X. Quá 15 phút, công an đến tận lớp còng tay em!'
    ],
    sceneOutro: 'Tim bạn đập thình thịch. Mẹ gọi từ dưới bếp: "Sao chưa đi học hả con?"',
    question: 'Đồng hồ đang đếm ngược. Bạn sẽ làm gì?',
    options: [
      {
        key: 'A',
        text: '"Con đi ngay đây mẹ!" Mình không có tội, cứ đến giải thích rõ là xong.',
        correct: false,
        feedback:
          '🚨 Bạn vừa tự cắt mọi sự bảo vệ. Ở một mình, bạn dễ bị khống chế, ép quay clip rồi tống tiền gia đình.'
      },
      {
        key: 'B',
        text: 'Giữ máy, yêu cầu đọc số hiệu và đưa thẻ ngành để kiểm tra.',
        correct: false,
        feedback: '⚠️ Thẻ và số hiệu đều có thể làm giả. Càng nghe lâu, bạn càng dễ bị dắt mũi.'
      },
      {
        key: 'C',
        text: 'Cúp máy, chạy xuống kể ngay cho mẹ, lưu số và hình ảnh cuộc gọi rồi cùng mẹ báo công an.',
        correct: true,
        feedback: '✓ Phá bẫy thành công! Bạn đã thoát sự thúc ép và có người lớn bên cạnh.'
      },
      {
        key: 'D',
        text: 'Cúp máy, xóa lịch sử cuộc gọi, không kể để mẹ khỏi lo.',
        correct: false,
        feedback:
          '⚠️ Cúp máy là đúng, nhưng xóa và im lặng làm mất bằng chứng. Chúng có thể gọi lại hoặc nhắm vào bạn khác.'
      }
    ],
    revealTitle: '🔓 Tam giác thao túng: SỢ HÃI → CÔ LẬP → HỐI THÚC',
    revealLines: [
      'Công an không điều tra qua cuộc gọi video, không yêu cầu chuyển tiền hay đến nhà nghỉ.',
      'S-T-O-P: Dừng liên lạc • Lưu số, ID, ảnh màn hình • Khóa riêng tư, chặn • Báo người lớn, công an.'
    ]
  },
  {
    id: 2,
    accent: 'sky',
    tag: 'Chuyên đề 2',
    duration: 'Nhập vai 3 phút',
    badge: 'Chuyên đề 2 • Nhập vai 3 phút',
    title: 'Món Quà 0 Đồng Lúc Nửa Đêm',
    summary:
      'Đồng đội game tặng skin hiếm, rồi rủ sang phòng chat kín. Bạn nhận ra cái bẫy ở tin nhắn thứ mấy?',
    tipIcon: '🚩',
    tipText: 'Quà càng "hời", lời dặn giữ bí mật càng đáng ngờ.',
    sceneTime: '🎮 23:48 • Vừa thua trận thứ 5 liên tiếp',
    sceneIntro:
      '"Shadow", đồng đội quen 2 tuần, luôn khen bạn chơi hay và nghe bạn than chuyện bị bố mẹ mắng.',
    sceneMessages: [
      'Buồn gì, anh tặng bộ skin 2 triệu nè 🎁',
      'Bố mẹ có bao giờ hiểu em đâu. Chỉ anh hiểu thôi.',
      'Qua Telegram nhé, bật tự xóa tin. Đừng kể ai, tụi nó ghen đấy.',
      'Nhanh lên, 10 phút nữa hết quà. Gửi anh mã 6 số vừa về máy em.'
    ],
    sceneOutro: '',
    question: 'Câu nào "giải mã" đúng nhất những gì đang diễn ra?',
    options: [
      {
        key: 'A',
        text: 'Shadow tốt thật, chỉ cần đừng gửi mã còn sang Telegram thì không sao.',
        correct: false,
        feedback: '⚠️ Sang phòng kín, tin tự xóa, bạn càng khó giữ bằng chứng.'
      },
      {
        key: 'B',
        text: 'Chỉ tin cuối đáng ngờ vì có xin mã 6 số.',
        correct: false,
        feedback: '❌ Bẫy bắt đầu sớm hơn: từ quà lớn và lời chia rẽ bạn với bố mẹ.'
      },
      {
        key: 'C',
        text: 'Quen 2 tuần, nói chuyện hợp thì có thể tin.',
        correct: false,
        feedback: '❌ Thời gian trò chuyện không chứng minh được người kia là ai.'
      },
      {
        key: 'D',
        text: 'Đây là chuỗi cờ đỏ: quà lớn, chia rẽ gia đình, đòi bí mật, đổi sang chat kín, hối thúc, xin mã. Dừng, không gửi mã, chụp màn hình và báo người tin cậy.',
        correct: true,
        feedback: '✓ Mắt thần! Bạn nhìn thấy cả kịch bản chứ không chỉ một tin nhắn.'
      }
    ],
    revealTitle: '🚩 10 cờ đỏ cần nhớ',
    revealLines: [
      '① Đòi giữ bí mật • ② Quà đắt, việc nhẹ lương cao • ③ Ép đổi sang app kín • ④ Xin OTP, giấy tờ • ⑤ Xin ảnh/video riêng tư',
      '⑥ Đe dọa công an, tiền phạt • ⑦ Hối thúc • ⑧ Đổ lỗi cho bạn • ⑨ Chia rẽ bạn với người thân • ⑩ Rủ gặp riêng nơi vắng'
    ]
  },
  {
    id: 3,
    accent: 'purple',
    tag: 'Chuyên đề 3',
    duration: 'Nhập vai 3 phút',
    badge: 'Chuyên đề 3 • Nhập vai 3 phút',
    title: '21:00: "Chuyển Tiền Hoặc Cả Trường Sẽ Thấy"',
    summary:
      'Một tấm ảnh ghép mang khuôn mặt bạn, danh sách bạn bè và đồng hồ đếm ngược 60 phút.',
    tipIcon: '🛡️',
    tipText: 'Không trả tiền, không gửi thêm ảnh, không chịu đựng một mình.',
    sceneTime: '📩 21:00 • Tin nhắn từ tài khoản lạ',
    sceneIntro:
      'Điện thoại rung. Một ảnh nhạy cảm bị ghép khuôn mặt bạn. Ngay sau đó là ảnh chụp danh sách bạn bè và nhóm lớp của bạn.',
    sceneMessages: [
      '5 triệu trước 22:00. Chậm 1 phút, tất cả sẽ thấy. Dám nói với ai tao đăng ngay.'
    ],
    sceneOutro: 'Tài khoản tiết kiệm của bạn có 1,2 triệu. Tay bạn run đến mức không cầm nổi máy.',
    question: 'Còn 60 phút. Nước đi nào bảo vệ bạn tốt nhất?',
    options: [
      {
        key: 'A',
        text: 'Gửi trước 1,2 triệu và xin khất phần còn lại.',
        correct: false,
        feedback: '❌ Trả tiền không bảo đảm ảnh bị xóa. Kẻ tống tiền thường đòi thêm.'
      },
      {
        key: 'B',
        text: 'Không trả tiền, không gửi thêm; chụp tin nhắn, link tài khoản, số nhận tiền; chặn, báo cáo tài khoản và nói ngay với bố mẹ hoặc thầy cô để trình báo công an.',
        correct: true,
        feedback: '✓ Bạn đã giành lại thế chủ động. Bạn không phải đối mặt một mình.'
      },
      {
        key: 'C',
        text: 'Chặn ngay, xóa sạch đoạn chat cho đỡ sợ.',
        correct: false,
        feedback: '⚠️ Xóa quá vội làm mất bằng chứng.'
      },
      {
        key: 'D',
        text: 'Nhắn lại: "Mày cứ đăng đi, tao biết mày là ai rồi!"',
        correct: false,
        feedback: '❌ Khiêu khích có thể khiến chúng ra tay ngay.'
      }
    ],
    revealTitle: '🛡️ Nhớ kỹ: lỗi thuộc về kẻ tống tiền',
    revealLines: [
      'Dù ảnh là ghép hay thật, bạn vẫn xứng đáng được bảo vệ.',
      'Đừng chuyển tiếp ảnh nhạy cảm cho bạn bè, kể cả để làm chứng. Hãy để người lớn và công an hướng dẫn cách giao nộp bằng chứng.'
    ]
  },
  {
    id: 4,
    accent: 'amber',
    tag: 'Chuyên đề 4',
    duration: 'Nhập vai 3 phút',
    badge: 'Chuyên đề 4 • Nhập vai 3 phút',
    title: 'Bí Mật Lúc 2 Giờ Sáng',
    summary:
      'Bạn đã lỡ chuyển tiền học thêm cho kẻ lừa đảo. Ngày mai là hạn đóng. Nói thật hay lún sâu hơn?',
    tipIcon: '🔓',
    tipText: 'Lỡ sai một bước không có nghĩa bạn phải đi tiếp một mình.',
    sceneTime: '🌙 02:00 sáng • Bạn vẫn chưa ngủ',
    sceneIntro:
      'Tin lời "làm nhiệm vụ nhận hoa hồng", bạn đã chuyển toàn bộ tiền học thêm. Mai là hạn đóng.',
    sceneMessages: [
      'Nạp thêm 2 triệu là rút được cả gốc lẫn lãi. Bố mẹ biết thì em chết chắc. Vay bạn đi, chỉ lần này thôi.'
    ],
    sceneOutro: 'Bạn nghĩ đến ánh mắt thất vọng của bố, và chiếc điện thoại có thể bị tịch thu.',
    question: 'Bạn sẽ chọn lối thoát nào?',
    options: [
      {
        key: 'A',
        text: 'Vay bạn thân 2 triệu để gỡ lại rồi bí mật trả sau.',
        correct: false,
        feedback: '❌ "Nạp thêm để rút" là cái bẫy khiến bạn mất nhiều hơn và kéo cả bạn mình vào.'
      },
      {
        key: 'B',
        text: 'Chặn nick, tự đi làm thêm bù tiền, không để ai biết.',
        correct: false,
        feedback:
          '⚠️ Ngừng liên lạc là tốt, nhưng bạn vẫn gánh một mình và có thể rơi vào bẫy "việc nhẹ" khác.'
      },
      {
        key: 'C',
        text: 'Ngừng chuyển tiền, lưu bằng chứng, nói thật với bố mẹ. Nếu khó mở lời, nhờ thầy cô hoặc người thân tin cậy nói cùng.',
        correct: true,
        feedback:
          '✓ Đây là lựa chọn dũng cảm. Báo sớm giúp người lớn kịp liên hệ ngân hàng và công an.'
      },
      {
        key: 'D',
        text: 'Lên mạng tìm dịch vụ "lấy lại tiền bị lừa".',
        correct: false,
        feedback: '🚨 Coi chừng bẫy chồng bẫy: nhiều lời hứa lấy lại tiền là lừa đảo lần hai.'
      }
    ],
    revealTitle: '🔓 Câu mở lời khi bạn quá sợ',
    revealLines: [
      '"Con đang gặp chuyện và rất sợ. Bố mẹ nghe con nói hết rồi mình cùng giải quyết nhé."',
      '3 Không: Không hoảng loạn • Không chuyển tiền, gửi ảnh • Không âm thầm chịu đựng.',
      '4 Biết: Nhận cờ đỏ • Lưu chứng cứ • Chặn tương tác • Tìm người tin cậy. 1 Kết nối: người có thể giúp bạn.'
    ]
  },
  {
    id: 5,
    accent: 'rose',
    tag: 'Chuyên đề 5',
    duration: 'Nhập vai 3 phút',
    badge: 'Chuyên đề 5 • Nhập vai 3 phút',
    title: 'Chiếc Ghế Trống Bên Cạnh Bạn',
    summary:
      'Bạn thân xin bạn "giữ bí mật" và điểm danh hộ. Xe sẽ đón cậu ấy sau 10 phút.',
    tipIcon: '🤝',
    tipText: 'Giữ an toàn cho bạn quan trọng hơn giữ một bí mật nguy hiểm.',
    sceneTime: '🔔 15:20 • Giờ ra chơi',
    sceneIntro:
      'Cả tuần nay Minh mất ngủ, vay tiền khắp nơi. Lúc này cậu ấy đeo balo, mặt tái mét, dúi vào tay bạn mảnh giấy:',
    sceneMessages: [
      'Điểm danh hộ tao. 10 phút nữa có xe đón ở cổng sau. Mày mà nói với ai thì tao xong đời. Thề đi!'
    ],
    sceneOutro: 'Điện thoại của Minh rung liên tục. Cậu ấy bắt đầu bước đi.',
    question: 'Bạn có 10 phút. Bạn làm gì?',
    options: [
      {
        key: 'A',
        text: 'Hứa giữ bí mật, vì phản bội lời hứa thì mất bạn.',
        correct: false,
        feedback: '🚨 Im lặng lúc này có thể khiến Minh rời trường và mất liên lạc.'
      },
      {
        key: 'B',
        text: 'Lén đi theo Minh để xem ai đón rồi tính.',
        correct: false,
        feedback: '⚠️ Rất nguy hiểm: có thể cả hai cùng gặp nạn mà không ai biết.'
      },
      {
        key: 'C',
        text: 'Đăng lên nhóm lớp để mọi người cùng ngăn cậu ấy.',
        correct: false,
        feedback: '❌ Minh dễ xấu hổ, hoảng loạn và chuyện bị lan truyền.'
      },
      {
        key: 'D',
        text: 'Nói "Tao lo cho mày, mày không phải chịu một mình", báo ngay thầy cô hoặc bảo vệ gần nhất (nhờ một bạn đi báo nếu bạn đang ở cạnh Minh).',
        correct: true,
        feedback:
          '✓ Bạn là lá chắn thật sự! Người lớn vào cuộc ngay, còn chuyện của Minh không bị phơi bày.'
      }
    ],
    revealTitle: '🤝 Bạn đồng hành: NGHE – GIỮ – GỌI',
    revealLines: [
      'Nghe không phán xét • Giữ bạn tránh xa nguy hiểm trong khả năng an toàn của mình • Gọi người lớn ngay.',
      'Bạn không cần tự làm "người hùng". Khi bạn mình có nguy cơ bị hại, không hứa giữ bí mật.'
    ]
  },
  {
    id: 6,
    accent: 'emerald',
    tag: 'Chuyên đề 6',
    duration: 'Nhập vai 4 phút',
    badge: 'Chuyên đề 6 • Nhập vai 4 phút',
    title: 'Phòng Chỉ Huy: 15 Phút Giải Cứu',
    summary:
      'Bạn cùng lớp đang bị dọa và được lệnh rời nhà tối nay. Bạn sắp xếp hành động thế nào?',
    tipIcon: '⚡',
    tipText: 'Nguy hiểm đang cận kề: gọi người lớn và 113 ngay, không chờ phản hồi trực tuyến.',
    sceneTime: '🚨 19:30 • Nhiệm vụ cuối cùng',
    sceneIntro:
      'Lan nhắn cho bạn: một "điều tra viên" bắt Lan 20:00 phải rời nhà, đổi SIM và không được nói với ai. Bố mẹ Lan chưa biết.',
    sceneMessages: ['Tớ sợ lắm. Xóa hết tin nhắn rồi tớ đi đây. Đừng gọi lại.'],
    sceneOutro: 'Còn 30 phút. Bạn là người duy nhất biết chuyện.',
    question: 'Chuỗi hành động nào đúng?',
    options: [
      {
        key: 'A',
        text: 'Gọi ngay cho bố mẹ Lan, hoặc thầy cô, người lớn có thể đến với Lan; gọi 113. Trong lúc đó giữ liên lạc nếu được và lưu tin nhắn.',
        correct: true,
        feedback:
          '✓ Chỉ huy xuất sắc! Khi nguy hiểm cận kề, đưa người có thể bảo vệ Lan vào cuộc là ưu tiên số một.'
      },
      {
        key: 'B',
        text: 'Chụp đủ mọi bằng chứng, phân tích cờ đỏ xong rồi mới báo.',
        correct: false,
        feedback: '⚠️ Bằng chứng quan trọng nhưng không được làm chậm việc cứu người.'
      },
      {
        key: 'C',
        text: 'Gửi báo cáo ẩn danh trên web rồi chờ thầy cô phản hồi.',
        correct: false,
        feedback:
          '🚨 Không đủ khi chỉ còn 30 phút. Bạn không biết khi nào báo cáo được đọc. Phải gọi trực tiếp.'
      },
      {
        key: 'D',
        text: 'Hẹn Lan ra ngoài gặp riêng để khuyên nhủ.',
        correct: false,
        feedback: '❌ Việc này đưa Lan ra khỏi nhà và có thể khiến cả bạn gặp nguy hiểm.'
      }
    ],
    revealTitle: '⚡ Quy trình SRP-4',
    revealLines: [
      '1. Sàng lọc: có ai sắp bị hại không? Nếu có, gọi người lớn và 113 ngay.',
      '2. Rà soát: lưu tin nhắn, ID, số điện thoại • 3. Phối hợp: gia đình, nhà trường, công an • 4. Đồng hành: tiếp tục hỗ trợ bạn.',
      'Trẻ em dưới 16 tuổi có thể được hỗ trợ qua Tổng đài 111. SOS ẩn danh dùng cho việc chưa khẩn cấp hoặc báo bổ sung.'
    ]
  }
];
