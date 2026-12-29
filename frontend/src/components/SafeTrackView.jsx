import { lookupSos } from '../utils/sos';
import React, { useState } from 'react';
import { UserCheck, Dices, Search } from 'lucide-react';
import {
  apiUrl,
  computeBadges,
  computeTotalScore,
  triggerHaptic
} from '../utils/storage';

export default function SafeTrackView({
  studentCode,
  onSaveStudentCode,
  learnDone,
  gameScores,
  initialTicketCode = ''
}) {
  const [codeInput, setCodeInput] = useState(studentCode || '');
  const [saveMsg, setSaveMsg] = useState('');

  const [ticketInput, setTicketInput] = useState(initialTicketCode);
  const [ticketResult, setTicketResult] = useState(null);
  const [ticketError, setTicketError] = useState('');
  const [searching, setSearching] = useState(false);

  const totalScore = computeTotalScore(gameScores);
  const badges = computeBadges(learnDone, gameScores);

  const handleSaveCode = async () => {
    triggerHaptic();
    const cleaned = codeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
    if (/^(SOS-|PS-20[0-9]{2}-)/.test(cleaned)) {
      setSaveMsg('Hãy nhập mã SOS ở ô tra cứu riêng bên dưới.');
      return;
    }
    if (!cleaned) {
      setSaveMsg('Vui lòng nhập mã học sinh ẩn danh (VD: HS-0001) hoặc bấm Ngẫu nhiên.');
      return;
    }
    setCodeInput(cleaned);
    const synced = await onSaveStudentCode(cleaned);
    setSaveMsg(synced ? 'Đã lưu và đồng bộ mã học tập.' : 'Đã lưu trên máy. Chưa đồng bộ được với máy chủ.');
    setTimeout(() => setSaveMsg(''), 3000);
  };

  const handleRandomCode = async () => {
    triggerHaptic();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const code = `HS-${randNum}`;
    setCodeInput(code);
    const synced = await onSaveStudentCode(code);
    setSaveMsg(synced ? 'Đã lưu và đồng bộ mã học tập.' : 'Đã lưu trên máy. Chưa đồng bộ được với máy chủ.');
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

    try {
      const report = await lookupSos(apiUrl('/api/reports/lookup'), code);
      if (report) setTicketResult(report);
      else setTicketError('Không tìm thấy phiếu SOS. Em kiểm tra lại mã hoặc báo trực tiếp cho thầy cô.');
    } catch {
      setTicketError('Chưa kết nối được với máy chủ để tra cứu. Em hãy thử lại.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-5 animate-view-in">
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Box 1: Research ID */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-200">
            <h2 className="font-heading font-extrabold text-slate-950 text-sm flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>Mã học tập ẩn danh</span>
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
              <span>Tra cứu phản hồi SOS</span>
            </h2>
            <span className="text-[10px] text-slate-600 font-semibold">Không cần đăng nhập</span>
          </div>

          <form onSubmit={handleTrackSos} className="flex gap-2">
            <input
              type="text"
              value={ticketInput} disabled={searching}
              onChange={(e) => { setTicketInput(e.target.value); setTicketResult(null); setTicketError(''); }}
              placeholder="Nhập mã tra cứu SOS…"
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
                  {ticketResult.status || 'Đã tiếp nhận'}
                </span>
              </div>
              <div className="text-slate-900 leading-relaxed">
                <strong>Phản hồi Tổ tư vấn:</strong>{' '}
                {ticketResult.note || 'Hồ sơ đang được tiếp nhận xử lý an toàn.'}
              </div>
              {ticketResult.riskLevel && <p>Mức rủi ro được đánh giá: cấp {ticketResult.riskLevel}/4</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
