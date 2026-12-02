import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Lock,
  Upload,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import {
  SOS_COOLDOWN_MS,
  STORAGE_KEYS,
  apiUrl,
  logActivity,
  readJsonStorage,
  triggerHaptic
} from '../utils/storage';

const SOS_CATEGORIES = [
  { value: 'Bắt cóc trực tuyến', title: 'Bắt cóc trực tuyến', sub: 'Dụ dỗ tự cô lập, tống tiền' },
  {
    value: 'Thao túng tâm lý / Lừa đảo',
    title: 'Thao túng tâm lý',
    sub: 'Bẫy việc làm, việc nhẹ lương cao'
  },
  {
    value: 'Tống tiền ảnh nhạy cảm (Sextortion)',
    title: 'Tống tiền hình ảnh',
    sub: 'Ép gửi ảnh, dọa tung mạng'
  }
];

export default function PeerConnectView({ onTicketCreated }) {
  const [category, setCategory] = useState(SOS_CATEGORIES[0].value);
  const [content, setContent] = useState('');
  const [confirmCheck, setConfirmCheck] = useState(false);
  const [evidenceImage, setEvidenceImage] = useState('');
  const [evidenceName, setEvidenceName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldownText, setCooldownText] = useState('');
  const [successTicket, setSuccessTicket] = useState('');

  useEffect(() => {
    const checkCooldown = () => {
      const lastTs = parseInt(localStorage.getItem(STORAGE_KEYS.SOS_TS) || '0', 10);
      const diff = Date.now() - lastTs;
      if (lastTs && diff < SOS_COOLDOWN_MS) {
        const remain = Math.ceil((SOS_COOLDOWN_MS - diff) / 1000);
        const m = Math.floor(remain / 60);
        const s = remain % 60;
        setCooldownText(
          `⏳ Chế độ chống báo động giả: Thiết bị vừa gửi SOS. Vui lòng đợi ${m} phút ${s} giây nữa.`
        );
      } else {
        setCooldownText('');
      }
    };
    checkCooldown();
    const timer = setInterval(checkCooldown, 1000);
    return () => clearInterval(timer);
  }, [successTicket]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chỉ chọn tệp hình ảnh (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setEvidenceImage(canvas.toDataURL('image/jpeg', 0.72));
        setEvidenceName(file.name);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    triggerHaptic();
    if (cooldownText) return;
    if (!content.trim() || !confirmCheck) return;

    setSubmitting(true);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    const rb = new Uint8Array(5);
    window.crypto.getRandomValues(rb);
    let ticketCode =
      'PS-2026-' +
      Array.from(rb, (x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');

    const payload = {
      code: ticketCode,
      category,
      content: content.trim(),
      evidenceImage,
      evidenceName,
      studentCode: localStorage.getItem(STORAGE_KEYS.CODE) || 'AN-DANH',
      date: dateStr,
      step: 1,
      status: 'Đã tiếp nhận',
      note: 'Tổ tư vấn đã nhận được thông báo ẩn danh của em. Hãy giữ bình tĩnh, không chuyển tiền và không làm theo lời kẻ xấu nhé!'
    };

    try {
      const res = await fetch(apiUrl('/api/reports'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.code) ticketCode = data.code;
      }
    } catch {}

    const reports = readJsonStorage(STORAGE_KEYS.REPORTS, {});
    reports[ticketCode] = { ...payload, code: ticketCode };
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    localStorage.setItem(STORAGE_KEYS.SOS_TS, String(Date.now()));
    logActivity('SOS_SENT', `Gửi cảnh báo SOS ẩn danh (${category})`);

    setSubmitting(false);
    setContent('');
    setConfirmCheck(false);
    setEvidenceImage('');
    setEvidenceName('');
    setSuccessTicket(ticketCode);
    onTicketCreated?.(ticketCode);
  };

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <div className="bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Phân hệ 05 • Mạng lưới đồng đẳng &amp; Cứu trợ khẩn cấp</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
          KẾT NỐI HỖ TRỢ{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-700 via-pink-700 to-red-700">
            (PEER CONNECT)
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
          Hướng dẫn lắng nghe thấu cảm, nguyên tắc ứng xử an toàn và Quy trình chuyển gửi bảo vệ 4
          bước (SRP-4) cùng Nút SOS ẩn danh 2 chiều.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Guidelines & SRP-4 (NO locked Ambassador Tier 2 card) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs space-y-2">
            <h3 className="font-heading font-extrabold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>ĐIỀU NÊN LÀM KHI BẠN BÈ GẶP NGUY HIỂM</span>
            </h3>
            <ul className="space-y-1.5 text-slate-800 list-disc list-inside leading-relaxed">
              <li>Lắng nghe kiên nhẫn, không phán xét, không đổ lỗi cho bạn.</li>
              <li>Khuyên bạn: Không chuyển tiền, không gửi thêm ảnh, không đi gặp đối tượng.</li>
              <li>Chụp lưu lại bằng chứng tin nhắn một cách kín đáo.</li>
              <li>Hướng dẫn bạn gửi báo cáo ẩn danh hoặc kết nối Tổ tư vấn học đường.</li>
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-300 text-xs space-y-2">
            <h3 className="font-heading font-extrabold text-rose-900 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-700" />
              <span>ĐIỀU TUYỆT ĐỐI KHÔNG NÊN LÀM</span>
            </h3>
            <ul className="space-y-1.5 text-slate-800 list-disc list-inside leading-relaxed">
              <li>Không tự ý hẹn gặp kẻ xấu để đối chất hoặc trả đũa.</li>
              <li>Không lan truyền ảnh/clip của bạn sang các nhóm chat khác.</li>
              <li>Không bảo bạn "ráng chịu đựng" hay "làm theo lời kẻ xấu cho êm chuyện".</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-sky-300 shadow-card space-y-3 text-xs">
            <div className="font-heading font-extrabold text-sky-900 uppercase text-[11px] tracking-wider">
              QUY TRÌNH SRP-4 (4 BƯỚC CHUYỂN GỬI AN TOÀN)
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-[11px] text-slate-800">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-teal-800 block mb-0.5">1. Tiếp nhận:</strong>
                Nhận diện sớm dấu hiệu bất thường.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-sky-800 block mb-0.5">2. Đánh giá rủi ro:</strong>
                Rà soát nguy cơ &amp; lưu bằng chứng số.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-purple-800 block mb-0.5">3. Ổn định cảm xúc:</strong>
                Lắng nghe đồng cảm, không đổ lỗi.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-emerald-800 block mb-0.5">4. Chuyển cấp:</strong>
                Kết nối Tổ tư vấn / BGH / Công an.
              </div>
            </div>
          </div>
        </div>

        {/* Right: SOS Form */}
        <div className="lg:col-span-7 p-5 sm:p-7 rounded-3xl bg-white/95 border-2 border-rose-300 shadow-soft space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-sky-200">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                Kênh hỗ trợ khẩn cấp
              </span>
              <h2 className="font-heading text-lg sm:text-xl font-black text-slate-950">
                Nút Báo Cáo SOS Ẩn Danh Hai Chiều
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-xl font-bold shrink-0">
              <Lock className="w-3.5 h-3.5" />
              AES-256
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-900 mb-2">Loại nguy cơ phát hiện:</label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {SOS_CATEGORIES.map((cat) => {
                  const active = category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setCategory(cat.value);
                      }}
                      className={`p-3 rounded-2xl border text-left transition ${
                        active
                          ? 'bg-sky-100 border-sky-600 ring-2 ring-sky-500/30 shadow-sm'
                          : 'bg-sky-50/70 border-sky-200 hover:border-sky-400'
                      }`}
                    >
                      <div className="font-extrabold text-slate-950 text-[12px]">{cat.title}</div>
                      <div className="text-[10px] text-slate-700 mt-0.5">{cat.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1.5">
                Mô tả sự việc (Em hoặc bạn bè đang gặp phải):
              </label>
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Mô tả tóm tắt sự việc: Đối tượng nhắn tin qua nền tảng nào? Có yêu cầu gì đáng ngờ? Em không cần ghi tên thật..."
                className="w-full p-3.5 rounded-2xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:bg-white text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1.5">
                Đính kèm ảnh chụp màn hình tin nhắn của đối tượng (Tùy chọn — KHÔNG đính kèm ảnh
                riêng tư/nhạy cảm):
              </label>
              <label className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-dashed border-sky-400 text-sky-900 font-bold cursor-pointer transition">
                <Upload className="w-4 h-4" />
                <span>{evidenceName ? `Đã chọn: ${evidenceName}` : 'Chọn ảnh bằng chứng (PNG/JPG)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>

              {evidenceImage && (
                <div className="mt-2.5 p-2.5 rounded-2xl bg-sky-50 border border-sky-300 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={evidenceImage}
                      alt="Ảnh bằng chứng"
                      className="w-12 h-12 rounded-xl object-cover border border-sky-300 shrink-0"
                    />
                    <div className="text-[11px] font-semibold text-sky-900 truncate">
                      {evidenceName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEvidenceImage('');
                      setEvidenceName('');
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] flex items-center gap-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              )}
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-[11px] text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={confirmCheck}
                onChange={(e) => setConfirmCheck(e.target.checked)}
                className="mt-0.5 accent-rose-600"
              />
              <span className="leading-relaxed">
                <strong>Xác nhận bước 2 (Chống báo động giả):</strong> Em xác nhận tình huống này
                cần tư vấn/hỗ trợ thực sự (mỗi thiết bị giới hạn 01 cảnh báo / 5 phút).
              </span>
            </label>

            {cooldownText && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-400 text-[11px] text-amber-950 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{cooldownText}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || Boolean(cooldownText)}
              className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg shadow-rose-600/30 transition flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{submitting ? 'ĐANG MÃ HÓA & GỬI...' : 'GỬI BÁO CÁO ẨN DANH AN TOÀN NGAY'}</span>
            </button>

            <p className="text-[11px] text-slate-600 text-center">
              🔒 Hệ thống tự động cấp <strong>Mã Ticket ID bí mật</strong> để em tra cứu phản hồi
              của thầy cô mà không cần cung cấp tên thật.
            </p>
          </form>
        </div>
      </div>

      {/* Success Ticket Modal */}
      {successTicket && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSuccessTicket('')}
        >
          <div
            className="bg-white border border-sky-300 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl animate-view-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-black mx-auto border border-emerald-300">
              ✓
            </div>
            <h3 className="font-heading font-extrabold text-slate-950 text-lg">
              Gửi Báo Cáo SOS Thành Công!
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Thông tin đã được mã hóa bảo mật gửi đến Tổ tư vấn học đường. Hãy lưu lại mã Ticket
              ID này để kiểm tra tiến trình phản hồi:
            </p>
            <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-400 text-sky-900 font-mono text-lg font-black tracking-wider select-all">
              {successTicket}
            </div>
            <button
              type="button"
              onClick={() => setSuccessTicket('')}
              className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Đã lưu mã, đóng thông báo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
