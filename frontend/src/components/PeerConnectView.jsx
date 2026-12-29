import { sendSos } from '../utils/sos';
import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Lock,
  AlertTriangle
} from 'lucide-react';
import {
  SOS_COOLDOWN_MS,
  STORAGE_KEYS,
  apiUrl,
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
  },
  { value: 'Cần hỗ trợ khác', title: 'Tình huống khác', sub: 'Báo cho mình hoặc giúp bạn' }
];

export default function PeerConnectView({ onTicketCreated }) {
  const [category, setCategory] = useState(SOS_CATEGORIES[0].value);
  const [content, setContent] = useState('');
  const [confirmCheck, setConfirmCheck] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldownText, setCooldownText] = useState('');
  const [successTicket, setSuccessTicket] = useState('');

  useEffect(() => {
    const checkCooldown = () => {
      let lastTs = 0;
      try { lastTs = Number(localStorage.getItem(STORAGE_KEYS.SOS_TS)); } catch { /* Private browsing */ }
      const diff = Date.now() - lastTs;
      if (lastTs && diff >= 0 && diff < SOS_COOLDOWN_MS) {
        const remain = Math.ceil((SOS_COOLDOWN_MS - diff) / 1000);
        const m = Math.floor(remain / 60);
        const s = remain % 60;
        setCooldownText(
          `⏳ Thiết bị vừa gửi SOS. Vui lòng đợi ${m} phút ${s} giây nữa.`
        );
      } else {
        setCooldownText('');
      }
    };
    checkCooldown();
    const timer = setInterval(checkCooldown, 1000);
    return () => clearInterval(timer);
  }, [successTicket]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cooldownText || !confirmCheck) return;
    if (content.trim().length < 5) {
      setSubmitError('Em hãy mô tả tình huống bằng ít nhất 5 ký tự.');
      return;
    }
    triggerHaptic();
    setSubmitting(true);
    setSubmitError('');
    let code;
    try {
      code = await sendSos(apiUrl('/api/reports'), { category, content });
    } catch (err) {
      setSubmitError(err.message === 'LIMIT'
        ? 'Tạm thời chưa thể gửi thêm. Hãy báo trực tiếp cho thầy cô nếu cần hỗ trợ ngay.'
        : 'Chưa nhận được xác nhận từ máy chủ. Nội dung vẫn còn trong ô nhập. Em hãy kiểm tra mạng và thử lại hoặc báo trực tiếp cho thầy cô.');
      return;
    } finally {
      setSubmitting(false);
    }
    try { localStorage.setItem(STORAGE_KEYS.SOS_TS, String(Date.now())); } catch { /* Server rate limit still applies. */ }
    setContent('');
    setConfirmCheck(false);
    setSuccessTicket(code);
    onTicketCreated?.(code);
  };

  return (
    <div className="space-y-5 animate-view-in">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Hướng dẫn QT 4-4 */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs space-y-2">
            <h3 className="font-heading font-extrabold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>ĐỒNG HÀNH CÙNG BẠN • 3 KHÔNG</span>
            </h3>
            <ul className="space-y-1.5 text-slate-800 list-disc list-inside leading-relaxed">
              <li>Lắng nghe kiên nhẫn, không phán xét, không đổ lỗi cho bạn.</li>
              <li>Khuyên bạn: Không chuyển tiền, không gửi thêm ảnh, không đi gặp đối tượng.</li>
              <li>Chụp lưu lại bằng chứng tin nhắn một cách kín đáo.</li>
              <li>Không để bạn đơn độc. Cùng bạn gặp Cộng tác viên An toàn số hoặc thầy cô.</li>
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
              QT 4-4 • 4 BƯỚC – 4 TẦNG HỖ TRỢ AN TOÀN
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-[11px] text-slate-800">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-teal-800 block mb-0.5">1. Tiếp nhận và trấn an</strong>
                Lắng nghe, giúp bạn bình tĩnh.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-sky-800 block mb-0.5">2. Phân loại rủi ro</strong>
                Nhẹ, vừa, nặng hoặc khẩn cấp.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-purple-800 block mb-0.5">3. Lưu chứng cứ</strong>
                Lưu tin nhắn, khóa tương tác.
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <strong className="text-emerald-800 block mb-0.5">4. Chuyển gửi</strong>
                Kết nối hỗ trợ và theo dõi sau can thiệp.
              </div>
            </div>
            <p className="leading-relaxed">Bốn tầng hỗ trợ gồm bạn cùng phòng, Cộng tác viên An toàn số, thầy cô và Tổ Tư vấn, sau cùng là Ban Giám hiệu, gia đình và cơ quan chức năng.</p>
            <p>Không có mạng, em có thể dùng hòm thư tại ký túc xá hoặc Phòng Tư vấn nếu việc không khẩn cấp.</p>
          </div>
        </div>

        {/* Right: SOS Form */}
        <div className="order-first lg:order-none lg:col-span-7 p-5 sm:p-7 rounded-3xl bg-white/95 border-2 border-rose-300 shadow-soft space-y-5">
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
            <div className="text-xs leading-relaxed space-y-1">
              <p className="font-bold text-rose-800">Nếu đang gặp nguy hiểm, bị tống tiền hoặc bị ép rời trường, hãy gọi <a href="tel:111">111</a> hoặc <a href="tel:113">113</a> ngay và báo giáo viên trực nội trú, Ban Giám hiệu. Đừng chờ phản hồi trên web.</p>
              <p>Trong giờ hành chính, GVCN và Tổ Tư vấn dự kiến phản hồi trong 5–15 phút. Sau 21h30, với cấp 1–2, nhờ Cộng tác viên An toàn số hoặc trưởng phòng ký túc xá liên hệ giáo viên trực và GVCN.</p>
            </div>
            <div>
              <label className="block font-bold text-slate-900 mb-2">Loại nguy cơ phát hiện:</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {SOS_CATEGORIES.map((cat) => {
                  const active = category === cat.value;
                  return (
                    <button
                      key={cat.value} disabled={submitting}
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
              <textarea maxLength={4000} disabled={submitting}
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Mô tả tóm tắt sự việc: Đối tượng nhắn tin qua nền tảng nào? Có yêu cầu gì đáng ngờ? Em không cần ghi tên thật..."
                className="w-full p-3.5 rounded-2xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:bg-white text-xs leading-relaxed"
              />
            </div>

            <p className="text-[11px] leading-relaxed text-slate-700">
              Em có thể chép lại lời đe dọa làm bằng chứng. Không ghi tên thật, mã học tập,
              số điện thoại hoặc thông tin riêng tư. Không gửi ảnh nhạy cảm.
            </p>

            <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-[11px] text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={confirmCheck}
                onChange={(e) => setConfirmCheck(e.target.checked)}
                className="mt-0.5 accent-rose-600"
              />
              <span className="leading-relaxed">
                <strong>Xác nhận gửi SOS:</strong> Em xác nhận tình huống này
                cần tư vấn/hỗ trợ thực sự (mỗi thiết bị giới hạn 01 cảnh báo / 5 phút).
              </span>
            </label>

            {submitError && <p role="alert" className="text-xs font-bold text-rose-800">{submitError}</p>}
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
              🔒 Hệ thống tự động cấp <strong>mã tra cứu bí mật</strong> để em tra cứu phản hồi
              của thầy cô mà không cần cung cấp tên thật.
            </p>
          </form>
        </div>
      </div>

      {/* Success Ticket Modal */}
      {successTicket && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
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
              Hệ thống đã nhận phiếu. Em hãy giữ kín mã này để tra cứu phản hồi của thầy cô trong mục Tiến trình.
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
