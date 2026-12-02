import React from 'react';
import {
  BookOpen,
  Gamepad2,
  Bot,
  Library,
  ShieldAlert,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Handshake,
  Lock
} from 'lucide-react';

export default function HomeView({ learnDone, gameScores, onSelectTab }) {
  const learnPercent = Math.round((learnDone.length / 6) * 100);
  const escapePercent = Math.min(100, gameScores.escape || 0);

  const hubItems = [
    {
      tab: 'learn',
      num: '01',
      title: 'Học an toàn (Safe Learn)',
      desc: '6 chuyên đề nhập vai 3–4 phút kèm giọng đọc và câu hỏi mở khóa bí kíp chống thao túng.',
      badge: `${learnDone.length}/6 chuyên đề`,
      icon: BookOpen,
      tone: 'bg-teal-50 text-teal-800 border-teal-200'
    },
    {
      tab: 'game',
      num: '02',
      title: 'Thử thách số (Safe Game)',
      desc: 'Mê cung 7 cửa (Escape Room), Săn tìm 5 Cờ đỏ và Mô phỏng Quyết định an toàn đa nhánh.',
      badge: '03 trò chơi',
      icon: Gamepad2,
      tone: 'bg-indigo-50 text-indigo-800 border-indigo-200'
    },
    {
      tab: 'ai',
      num: '03',
      title: 'Trợ lý AI (Safe AI)',
      desc: 'Cố vấn an toàn số đã kiểm duyệt: giải mã chiêu trò bẫy mạng và luyện phản xạ tình huống.',
      badge: 'Hỏi đáp 24/7',
      icon: Bot,
      tone: 'bg-purple-50 text-purple-800 border-purple-200'
    },
    {
      tab: 'scenarios',
      num: '04',
      title: 'Thư viện Tình huống',
      desc: 'Ngân hàng 15 kịch bản thực tế từ UNICEF, Bộ Công an & Cục ATTT kèm phân tích hành vi.',
      badge: '15 kịch bản',
      icon: Library,
      tone: 'bg-amber-50 text-amber-800 border-amber-200'
    },
    {
      tab: 'sos',
      num: '05',
      title: 'Kết nối hỗ trợ & SOS',
      desc: 'Quy tắc đồng hành bạn bè, quy trình SRP-4 và Nút SOS ẩn danh 2 chiều mã hóa AES-256.',
      badge: 'Bảo mật 100%',
      icon: ShieldAlert,
      tone: 'bg-rose-50 text-rose-800 border-rose-200'
    },
    {
      tab: 'track',
      num: '06',
      title: 'Tiến trình (Safe Track)',
      desc: 'Quản lý mã học sinh ẩn danh HS-XXXX, điểm kỹ năng, huy hiệu và tra cứu mã Ticket SOS.',
      badge: 'Tra cứu ẩn danh',
      icon: BarChart3,
      tone: 'bg-emerald-50 text-emerald-800 border-emerald-200'
    }
  ];

  return (
    <div className="space-y-8 animate-view-in">
      {/* HERO CARD */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-100 via-blue-50 to-white border border-sky-300 shadow-soft p-5 sm:p-8 lg:p-10">
        <div className="grid lg:grid-cols-12 gap-7 items-center">
          {/* Left copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-white text-sky-900 text-[11px] sm:text-xs font-bold px-3.5 py-1.5 rounded-full border border-sky-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-sky-600 animate-ping" />
              <span>PEER-SAFE • Nền Tảng An Toàn Số &amp; Can Thiệp Đồng Đẳng</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl xl:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.08]">
              Kết nối an toàn
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-800 via-sky-700 to-teal-700">
                Lan tỏa sự đồng hành
              </span>
            </h1>

            <div className="border-l-4 border-sky-600 pl-4 py-0.5 space-y-1.5">
              <p className="text-slate-950 text-sm sm:text-lg font-bold leading-snug">
                Cùng nhau xây dựng môi trường học đường an toàn, tích cực và không bắt nạt!
              </p>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                Học an toàn – Chơi thông minh – Sống bản lĩnh. Nền tảng số can thiệp đồng đẳng đa
                tầng tích hợp công nghệ nhằm trang bị năng lực tự vệ, nhận diện bẫy thao túng tâm
                lý và ngăn chặn nguy cơ bắt cóc trực tuyến ở học sinh THPT.
              </p>
            </div>

            {/* Disclaimer */}
            <div className="p-3.5 rounded-2xl bg-white/95 border border-sky-300 text-xs text-slate-800 flex items-start gap-3 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="text-slate-950">Tôn chỉ bảo vệ học sinh:</strong> Website là
                công cụ hỗ trợ giáo dục, rèn luyện phản xạ an toàn số;{' '}
                <strong className="text-sky-800">không phải hệ thống giám sát hay điều tra</strong>.
                Toàn bộ tiến trình học tập và gửi tin hỗ trợ đều lưu theo mã ẩn danh.
              </div>
            </div>

            {/* Fast Actions */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectTab('learn')}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-sky-600/20 flex items-center gap-2 transition active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4" />
                <span>01. Học an toàn</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('game')}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-600/20 flex items-center gap-2 transition active:scale-[0.98]"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>02. Thử thách mê cung</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('ai')}
                className="px-4 py-3 rounded-xl bg-white hover:bg-sky-50 text-slate-950 border border-sky-300 font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition active:scale-[0.98]"
              >
                <Bot className="w-4 h-4 text-purple-700" />
                <span>03. Trợ lý AI</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('sos')}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-600/25 flex items-center gap-2 transition active:scale-[0.98]"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>04. Gửi SOS ẩn danh</span>
              </button>
            </div>

            {/* 3 Metric Badges (NO 325 HS card) */}
            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-sky-800">100%</div>
                <div className="text-[11px] text-slate-700 font-medium">Không cần tên thật</div>
              </div>
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-purple-800">03 Game</div>
                <div className="text-[11px] text-slate-700 font-medium">Luyện phản xạ</div>
              </div>
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-emerald-800">SRP-4</div>
                <div className="text-[11px] text-slate-700 font-medium">Quy trình can thiệp</div>
              </div>
            </div>
          </div>

          {/* Right Showcase Card with 4-student photo */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-2 border-sky-400 shadow-xl shadow-sky-900/10 bg-white group">
              <div className="relative overflow-hidden aspect-[4/3] w-full">
                <img
                  src="/hero_students.jpg?v=2"
                  alt="Nhóm 4 học sinh PEER-SAFE kết nối an toàn"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition duration-700"
                />
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md border border-sky-300 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                  <Handshake className="w-3.5 h-3.5 text-sky-700" />
                  <span>Nhận hỗ trợ kịp thời</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md border border-teal-400 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-teal-700" />
                  <span>Bảo vệ quyền riêng tư</span>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-3 bg-gradient-to-b from-sky-50 to-blue-100/80 border-t border-sky-200">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-sky-200">
                  <span className="font-extrabold text-slate-950 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-600 animate-pulse" />
                    <span>TIẾN TRÌNH TRẢI NGHIỆM</span>
                  </span>
                  <span className="font-mono text-sky-800 font-bold">PEER-SAFE</span>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectTab('learn')}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 transition"
                  >
                    <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
                      <span className="text-slate-900">📖 Học an toàn: 6 Chuyên đề</span>
                      <span className="text-teal-800 font-mono">{learnDone.length}/6 ({learnPercent}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-sky-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(learnPercent, 8)}%` }}
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectTab('game')}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 transition"
                  >
                    <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
                      <span className="text-slate-900">🧩 Mê cung Digital Escape Room</span>
                      <span className="text-sky-800 font-mono">
                        {escapePercent > 0 ? `${escapePercent}/100 điểm` : '7 Cửa'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-sky-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(escapePercent, 14)}%` }}
                      />
                    </div>
                  </button>
                </div>

                <div className="pt-2 text-[11px] text-slate-700 flex items-center justify-between border-t border-sky-200">
                  <span>Công thức phản xạ:</span>
                  <span className="font-extrabold text-sky-900">3 Không – 4 Biết – 1 Kết nối</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PEER-SAFE DIGITAL HUB (6 Modules) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800">
              Hệ sinh thái đồng đẳng số toàn diện
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              PEER-SAFE DIGITAL HUB
            </h2>
          </div>
          <p className="text-xs text-slate-700 max-w-md">
            Chạm vào từng phân hệ để bắt đầu học, chơi mê cung phản xạ, hỏi đáp SAFE AI hoặc gửi
            SOS ẩn danh.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {hubItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onSelectTab(item.tab)}
                className="group text-left p-5 rounded-2xl bg-white/95 hover:bg-white border border-sky-200 hover:border-sky-400 shadow-card hover:shadow-soft transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${item.tone}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 border border-sky-200">
                      {item.badge}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Phân hệ {item.num}
                    </div>
                    <h3 className="font-heading font-extrabold text-slate-950 text-base mt-0.5 group-hover:text-sky-800 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-sky-700 group-hover:translate-x-1 transition">
                  <span>Mở phân hệ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
