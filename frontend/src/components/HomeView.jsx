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
      title: 'Trợ lý nhận diện (Safe AI)',
      desc: 'Cố vấn an toàn số đã kiểm duyệt: giải mã chiêu trò bẫy mạng và luyện phản xạ tình huống.',
      badge: 'Hỏi đáp 24/7',
      icon: Bot,
      tone: 'bg-purple-50 text-purple-800 border-purple-200'
    },
    {
      tab: 'scenarios',
      num: '04',
      title: 'Thư viện Tình huống',
      desc: '15 tình huống thực tế giúp em nhận biết thủ đoạn và chọn cách xử lý an toàn.',
      badge: '15 kịch bản',
      icon: Library,
      tone: 'bg-amber-50 text-amber-800 border-amber-200'
    },
    {
      tab: 'sos',
      num: '05',
      title: 'Kết nối hỗ trợ & SOS',
      desc: 'Đồng hành cùng bạn theo QT 4-4, gửi SOS và tra cứu phản hồi riêng từ thầy cô.',
      badge: 'Không cần tên thật',
      icon: ShieldAlert,
      tone: 'bg-rose-50 text-rose-800 border-rose-200'
    },
    {
      tab: 'track',
      num: '06',
      title: 'Tiến trình (Safe Track)',
      desc: 'Quản lý mã học sinh ẩn danh HS-XXXX, điểm kỹ năng, huy hiệu và tra cứu phản hồi SOS.',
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
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              <span>Kết nối an toàn số • Xóa rào cản im lặng và phòng tránh cạm bẫy mạng</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-[4.8vw] lg:text-[3.62vw] xl:text-[clamp(44px,3.5vw,54px)] font-extrabold text-slate-950 tracking-tight leading-[1.08]">
              Kết nối an toàn số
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
                Học sinh khối 10 Trường PTDT Nội trú THCS và THPT Bắc Hà cùng nhận diện cạm bẫy mạng,
                luyện cách tự bảo vệ và kết nối với thầy cô khi cần giúp đỡ.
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

            {/* 3 Metric Badges (NO 325 HS card) */}
            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-sky-800">100%</div>
                <div className="text-[11px] text-slate-700 font-medium">Không cần tên thật</div>
              </div>
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-purple-800">03 trò chơi</div>
                <div className="text-[11px] text-slate-700 font-medium">Luyện phản xạ</div>
              </div>
              <div className="bg-white/95 p-3 rounded-2xl border border-sky-200 shadow-sm">
                <div className="text-base sm:text-xl font-black text-emerald-800">QT 4-4</div>
                <div className="text-[11px] text-slate-700 font-medium">Quy trình hỗ trợ</div>
              </div>
            </div>
          </div>

          {/* Right Showcase Card with 4-student photo */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-2 border-sky-400 shadow-xl shadow-sky-900/10 bg-white group">
              <div className="relative overflow-hidden aspect-[4/3] w-full">
                <img
                  src="/hero_students.jpg?v=2"
                  alt="Nhóm 4 học sinh Kết nối an toàn số"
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
                  <span className="text-sky-800 font-bold">Kết nối an toàn số</span>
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

      {/* KẾT NỐI AN TOÀN SỐ HUB (6 Modules) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800">
              Lớp học An toàn số – 4 Không gian bảo vệ (LH-ATS)
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              KẾT NỐI AN TOÀN SỐ
            </h2>
          </div>
          <p className="text-xs text-slate-700 max-w-md">
            Lớp học, ký túc xá, không gian mạng và gia đình cùng bảo vệ em. Xem{' '}
            <a className="underline font-bold" target="_blank" rel="noreferrer" href="https://shining-haddock-jer2t.ship.place/">cẩm nang</a> và{' '}
            <a className="underline font-bold" target="_blank" rel="noreferrer" href="https://mire-cuckoo-hlavz.ship.place/">15 thẻ phản xạ</a>.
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
