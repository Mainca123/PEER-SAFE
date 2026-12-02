import React, { useState } from 'react';
import { BarChart3, UserCheck, Dices, Search, KeyRound, ArrowRight } from 'lucide-react';
import {
  STORAGE_KEYS,
  apiUrl,
  computeBadges,
  computeTotalScore,
  readJsonStorage,
  safeDataImage,
  triggerHaptic
} from '../utils/storage';

export default function SafeTrackView({
  studentCode,
  onSaveStudentCode,
  learnDone,
  gameScores,
  initialTicketCode = '',
  onOpenAdmin
}) {
  const [codeInput, setCodeInput] = useState(studentCode || '');
  const [saveMsg, setSaveMsg] = useState('');

  const [ticketInput, setTicketInput] = useState(initialTicketCode);
  const [ticketResult, setTicketResult] = useState(null);
  const [ticketError, setTicketError] = useState('');
  const [searching, setSearching] = useState(false);

  const totalScore = computeTotalScore(gameScores);
  const badges = computeBadges(learnDone, gameScores);

  const handleSaveCode = () => {
    triggerHaptic();
    const cleaned = codeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleaned) {
      setSaveMsg('Vui lòng nhập mã học sinh ẩn danh (VD: HS-0001) hoặc bấm Ngẫu nhiên.');
      return;
    }
    setCodeInput(cleaned);
    onSaveStudentCode(cleaned);
    setSaveMsg(`✓ Đã lưu & đồng bộ mã ẩn danh ${cleaned}!`);
    setTimeout(() => setSaveMsg(''), 3000);
  };

  const handleRandomCode = () => {
    triggerHaptic();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const code = `HS-${randNum}`;
    setCodeInput(code);
    onSaveStudentCode(code);
    setSaveMsg(`✓ Đã tạo & đồng bộ mã ẩn danh ${code}!`);
    setTimeout(() => setSaveMsg(''), 3000);
  };

  const handleTrackSos = async (e) => {
    e?.preventDefault();
    triggerHaptic();
    const code = ticketInput.trim().toUpperCase();
    if (!code) return;
    setSearching(true);
    setTicketError('');
    setTicketResult(null);

    const localReports = readJsonStorage(STORAGE_KEYS.REPORTS, {});
    let rep = localReports[code] || null;
    try {
      const res = await fetch(apiUrl('/api/reports?code=' + encodeURIComponent(code)));
      if (res.ok) {
        const data = await res.json();
        if (data?.code) rep = data;
      }
    } catch {}

    setSearching(false);
    if (!rep) {
      setTicketError('Không tìm thấy mã Ticket này trên hệ thống. Em kiểm tra lại mã nhé!');
    } else {
      setTicketResult(rep);
    }
  };

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <div className="bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Phân hệ 06 • Quản lý tiến trình &amp; Tra cứu ẩn danh</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
          TIẾN TRÌNH{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-teal-700 to-sky-700">
            (SAFE TRACK)
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
          Quản lý tiến độ học tập qua Mã số cá nhân ẩn danh (HS-XXXX) và tra cứu tiến trình can
          thiệp, phản hồi bảo vệ của hồ sơ SOS.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Box 1: Research ID */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-200">
            <h2 className="font-heading font-extrabold text-slate-950 text-sm flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>Mã Nghiên Cứu Học Sinh (Research ID)</span>
            </h2>
            <span className="text-[10px] bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
              Ẩn danh tính
            </span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Nhập mã HS ẩn danh (VD: HS-0001)..."
              className="flex-1 min-w-[160px] px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950 uppercase placeholder-slate-500 focus:outline-none focus:border-emerald-600 focus:bg-white"
            />
            <button
              type="button"
              onClick={handleSaveCode}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shrink-0"
            >
              Lưu mã
            </button>
            <button
              type="button"
              onClick={handleRandomCode}
              className="px-3 py-2.5 bg-sky-100 hover:bg-sky-200 text-slate-950 font-bold text-xs rounded-xl border border-sky-300 flex items-center gap-1 transition shrink-0"
            >
              <Dices className="w-3.5 h-3.5" />
              <span>Ngẫu nhiên</span>
            </button>
          </div>

          {saveMsg && (
            <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2">
              {saveMsg}
            </div>
          )}

          <p className="text-[11px] text-slate-700 leading-relaxed">
            💡 <strong>Mã học sinh ẩn danh thống nhất:</strong> Nhập mã định danh theo chuẩn{' '}
            <code className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">HS-XXXX</code>{' '}
            (VD: <code className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">HS-0001</code>)
            hoặc bấm <strong>Ngẫu nhiên</strong> để tự tạo mã lưu tiến độ học tập.
          </p>

          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-700 font-medium">Mã hiện tại:</span>
              <strong className="text-sky-900 font-mono text-sm">
                {studentCode || 'CHƯA ĐĂNG KÝ'}
              </strong>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-center pt-2 border-t border-sky-200">
              <div className="p-2.5 rounded-xl bg-white border border-sky-200">
                <div className="font-black text-base text-teal-800">{learnDone.length}/6</div>
                <div className="text-[10px] text-slate-600 font-semibold">Chuyên đề</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-sky-200">
                <div className="font-black text-base text-sky-800">{totalScore}</div>
                <div className="text-[10px] text-slate-600 font-semibold">Điểm Game</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-sky-200">
                <div className="font-black text-base text-purple-800">{badges}</div>
                <div className="text-[10px] text-slate-600 font-semibold">Huy hiệu</div>
              </div>
            </div>
          </div>
        </div>

        {/* Box 2: Track SOS Ticket */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-200">
            <h2 className="font-heading font-extrabold text-slate-950 text-sm flex items-center gap-2">
              <Search className="w-4 h-4 text-sky-700" />
              <span>Tra Cứu Vé SOS Bằng Ticket ID</span>
            </h2>
            <span className="text-[10px] text-slate-600 font-semibold">Không cần đăng nhập</span>
          </div>

          <form onSubmit={handleTrackSos} className="flex gap-2">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Nhập mã Ticket (VD: PS-2026-XXXXX)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950 uppercase placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl transition shrink-0"
            >
              {searching ? 'Đang tìm...' : 'Tra cứu'}
            </button>
          </form>

          {ticketError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
              {ticketError}
            </div>
          )}

          {ticketResult && (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-300 space-y-3 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-sky-200">
                <span className="font-mono font-black text-sky-900">{ticketResult.code}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[10px]">
                  Bước {ticketResult.step || 1}: {ticketResult.status || 'Đã tiếp nhận'}
                </span>
              </div>
              <div className="text-slate-900 leading-relaxed">
                <strong>Phản hồi Tổ tư vấn:</strong>{' '}
                {ticketResult.note || 'Hồ sơ đang được tiếp nhận xử lý an toàn.'}
              </div>
              {safeDataImage(ticketResult.evidenceImage) && (
                <div className="pt-2 border-t border-sky-200 space-y-1.5">
                  <div className="text-[10px] font-bold text-slate-700">
                    Ảnh chụp màn hình đã đính kèm:
                  </div>
                  <img
                    src={safeDataImage(ticketResult.evidenceImage)}
                    alt="Bằng chứng đính kèm"
                    className="max-h-40 rounded-xl border border-sky-300"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Teacher Portal Access Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-sky-100 via-white to-sky-100 border border-sky-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white border border-sky-300 flex items-center justify-center p-1.5 shadow-sm shrink-0">
            <img src="/logo_peersafe.png?v=4" alt="PEER-SAFE" className="w-full h-full object-contain" />
          </div>
          <div>
            <h3 className="font-heading font-extrabold text-slate-950 text-sm flex flex-wrap items-center gap-2">
              <span>Cổng Quản Trị Giáo Viên &amp; Tổ Tư Vấn Tâm Lý Học Đường</span>
              <span className="text-[10px] bg-sky-200 text-slate-950 px-2 py-0.5 rounded-lg font-bold">
                Dành cho thầy cô
              </span>
            </h3>
            <p className="text-xs text-slate-700 mt-0.5">
              Tiếp nhận &amp; xử lý hồ sơ cảnh báo SOS theo quy trình SRP-4, theo dõi tiến độ 30
              học sinh thực nghiệm và xuất báo cáo Excel (.CSV).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl transition shrink-0 flex items-center gap-1.5 shadow"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Vào Bảng Quản Trị</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
