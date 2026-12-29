import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Monitor, Wifi, Globe, Download } from 'lucide-react';
import { apiUrl } from '../utils/storage';
import { buildInstallQrUrl } from '../utils/pwa';

export default function QrModal({ open, onClose, onNavigateStandee }) {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('online');
  const [onlineUrl, setOnlineUrl] = useState(() =>
    buildInstallQrUrl(
      window.location.protocol.startsWith('http') ? window.location.origin : 'https://ketnoiantoanso.onrender.com'
    )
  );
  const [lanUrl, setLanUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(apiUrl('/api/lan-info'));
        if (res.ok) {
          const info = await res.json();
          if (!active) return;
          if (info?.ip) {
            const p = info.port || window.location.port || '8080';
            setLanUrl(buildInstallQrUrl(`http://${info.ip}:${p}`));
          }
          if (info?.publicUrl) {
            setOnlineUrl(buildInstallQrUrl(info.publicUrl));
          }
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [open]);

  const activeUrl = mode === 'lan' && lanUrl ? lanUrl : onlineUrl;

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      activeUrl,
      {
        width: 210,
        margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' },
        errorCorrectionLevel: 'H'
      },
      () => {}
    );
  }, [open, activeUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-sky-300 rounded-3xl max-w-sm w-full p-5 text-center space-y-4 shadow-2xl animate-view-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-200 pb-3">
          <div className="flex items-center gap-2">
            <img src="/logo_peersafe.png?v=4" alt="Kết nối an toàn số" className="w-7 h-7 object-contain" />
            <h3 className="font-heading font-extrabold text-slate-950 text-sm">
              Quét Mã QR Tải App Kết nối an toàn số
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-sky-100 hover:text-slate-950 transition"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold">
            <Download className="w-3.5 h-3.5" />
            <span>Cài Web App 1 chạm (Android) • 3 chạm (iPhone)</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Mở <strong className="text-sky-800">Camera điện thoại</strong> (khuyên dùng để mở thẳng Chrome / Safari) quét mã để cài App Kết nối an toàn số:
          </p>
        </div>

        <div className="inline-block p-3 bg-white rounded-2xl border-2 border-sky-400 shadow-md relative">
          <canvas ref={canvasRef} className="rounded-lg block" />
          <div className="absolute inset-0 m-auto w-11 h-11 bg-white rounded-xl border-2 border-sky-500 shadow flex items-center justify-center p-1 pointer-events-none">
            <img src="/logo_peersafe.png?v=4" alt="Kết nối an toàn số" className="w-full h-full object-contain" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('online')}
            className={`py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition border ${
              mode === 'online'
                ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                : 'bg-sky-50 text-slate-800 border-sky-200 hover:bg-sky-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Online (4G/WiFi)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('lan')}
            className={`py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition border ${
              mode === 'lan'
                ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                : 'bg-sky-50 text-slate-800 border-sky-200 hover:bg-sky-100'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>WiFi Lớp Học</span>
          </button>
        </div>

        <input
          type="text"
          readOnly
          value={activeUrl}
          className="w-full text-center text-xs p-2.5 rounded-xl bg-sky-50 border border-sky-300 text-sky-900 font-mono font-bold select-all"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="py-2.5 px-3 bg-sky-100 hover:bg-sky-200 text-slate-950 text-xs font-bold rounded-xl border border-sky-300 flex items-center justify-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Đã sao chép!' : 'Sao chép link'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateStandee();
            }}
            className="py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Máy Chiếu (A4)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
