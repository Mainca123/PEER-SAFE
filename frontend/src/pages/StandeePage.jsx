import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, Maximize2, Printer, Download } from 'lucide-react';
import { apiUrl } from '../utils/storage';
import { buildInstallQrUrl } from '../utils/pwa';

export default function StandeePage({ onNavigate }) {
  const canvasRef = useRef(null);
  const [targetUrl, setTargetUrl] = useState(() => buildInstallQrUrl(window.location.origin));

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const r = await fetch(apiUrl('/api/lan-info'));
        if (r.ok) {
          const info = await r.json();
          if (!active) return;
          if (info?.publicUrl) {
            setTargetUrl(buildInstallQrUrl(info.publicUrl));
            return;
          }
          if (
            (window.location.hostname === 'localhost' ||
              window.location.hostname === '127.0.0.1') &&
            info?.ip
          ) {
            setTargetUrl(
              buildInstallQrUrl(`http://${info.ip}:${info.port || window.location.port || 8080}`)
            );
          }
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      targetUrl,
      {
        width: 272,
        margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'H'
      },
      () => {}
    );
  }, [targetUrl]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="no-print w-full max-w-2xl flex flex-wrap items-center justify-between gap-2 mb-5 text-xs">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 text-slate-950 font-bold border border-sky-300 shadow-sm flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Về trang Học sinh</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => document.documentElement.requestFullscreen?.()}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-sm flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Toàn màn hình (F11)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-sm flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In Standee A4</span>
          </button>
        </div>
      </div>

      <main className="w-full max-w-2xl rounded-3xl bg-white border-2 border-sky-400 shadow-xl p-6 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-sky-100 border border-sky-300 text-slate-950 text-xs font-extrabold uppercase tracking-wider">
          <img src="/logo_peersafe.png?v=4" alt="Logo Kết nối an toàn số" className="w-6 h-6 object-contain" />
          <span>KẾT NỐI AN TOÀN SỐ • AN TOÀN SỐ HỌC ĐƯỜNG</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
            QUÉT MÃ QR CÀI WEB APP
          </h1>
          <p className="text-sm sm:text-base text-sky-800 font-semibold">
            Cài nhanh Kết nối an toàn số về màn hình chính • Không cần tải APK • Không tốn bộ nhớ
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-extrabold">
            <Download className="w-3.5 h-3.5" />
            <span>Khuyên dùng Camera điện thoại → Mở thẳng Chrome (Android) / Safari (iPhone)</span>
          </div>
        </div>

        <div className="inline-flex flex-col items-center p-5 bg-white rounded-3xl border-4 border-sky-500 shadow-xl relative">
          <canvas ref={canvasRef} className="block rounded-xl" />
          <div className="absolute inset-0 m-auto w-14 h-14 bg-white rounded-2xl border-2 border-sky-500 shadow flex items-center justify-center p-1.5 pointer-events-none">
            <img src="/logo_peersafe.png?v=4" alt="Kết nối an toàn số" className="w-full h-full object-contain" />
          </div>
        </div>

        <div className="bg-sky-50 border border-sky-300 rounded-2xl px-4 py-3 text-center">
          <div className="text-[11px] uppercase font-bold text-slate-700 mb-1">
            Đường dẫn tải &amp; cài đặt Web App trực tiếp
          </div>
          <div className="font-mono text-sm sm:text-base font-bold text-sky-900 break-all select-all">
            {targetUrl}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs text-left">
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="font-extrabold text-teal-800 mb-1">1. Học &amp; Luyện tập</div>
            <div className="text-slate-800">
              6 chuyên đề nhập vai, Mê cung 7 cửa và 15 kịch bản thực tế.
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="font-extrabold text-rose-800 mb-1">2. SOS Ẩn Danh 2 Chiều</div>
            <div className="text-slate-800">
              Gửi báo cáo không cần tên thật, mã hóa AES-256-GCM, tra cứu bằng mã SOS riêng.
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="font-extrabold text-sky-800 mb-1">3. Công thức 3-4-1</div>
            <div className="text-slate-800">
              3 Không – 4 Biết – 1 Kết nối. Khẩn cấp gọi ngay 111 hoặc 113.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
