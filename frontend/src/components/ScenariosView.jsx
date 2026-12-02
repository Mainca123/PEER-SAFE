import React, { useMemo, useState } from 'react';
import { Library, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SCENARIO_BANK, SCENARIO_FILTERS } from '../data/scenarios';
import { triggerHaptic } from '../utils/storage';

export default function ScenariosView() {
  const [activeGroup, setActiveGroup] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCENARIO_BANK.filter((s) => {
      const matchGroup = activeGroup === 'ALL' || s.group === activeGroup;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.story.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [activeGroup, query]);

  const visibleList =
    activeGroup === 'ALL' && !query.trim() && !showAll ? filtered.slice(0, 6) : filtered;

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
            <Library className="w-3.5 h-3.5" />
            <span>Phân hệ 04 • Thư viện &amp; Tài liệu minh chứng</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            THƯ VIỆN TÌNH HUỐNG{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-orange-700 to-amber-800">
              (SAFE SCENARIO)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
            Kho lưu trữ kịch bản thực tế biên soạn từ tài liệu của UNICEF, Bộ Công an và Cục An
            toàn thông tin, phân tích cặn kẽ các chiêu trò tống tiền và thao túng số.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-slate-800 shrink-0">
          Ngân hàng tình huống:{' '}
          <strong className="font-mono text-base font-black text-amber-800">
            15 kịch bản chuẩn
          </strong>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {SCENARIO_FILTERS.map((f) => {
            const active = activeGroup === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setActiveGroup(f.id);
                }}
                className={`px-3.5 py-2 rounded-xl font-bold transition border ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                    : 'bg-white text-slate-800 border-sky-200 hover:border-amber-400 hover:bg-amber-50'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kịch bản (VD: OTP, game...)"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-sky-300 text-xs text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {visibleList.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-sky-200 text-center text-xs text-slate-700">
          Không tìm thấy kịch bản phù hợp với từ khóa "{query}".
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleList.map((s) => (
            <article
              key={s.id}
              className="p-5 rounded-3xl bg-white/95 border border-sky-200 hover:border-sky-400 shadow-card flex flex-col justify-between gap-4 transition"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Kịch bản {s.id}
                  </span>
                  <span className="text-[10px] font-bold bg-sky-100 text-sky-900 border border-sky-200 px-2 py-0.5 rounded-lg">
                    {s.tag}
                  </span>
                </div>
                <h3 className="font-heading font-extrabold text-slate-950 text-sm leading-snug">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{s.story}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-[11px] text-teal-950 leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Phân tích hành vi:</strong> {s.analysis}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeGroup === 'ALL' && !query.trim() && (
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              setShowAll((v) => !v);
            }}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-400 text-amber-900 text-xs font-extrabold shadow-sm transition"
          >
            {showAll ? 'Thu gọn danh sách kịch bản ↑' : 'Xem đầy đủ cả 15 kịch bản thực tế ↓'}
          </button>
        </div>
      )}
    </div>
  );
}
