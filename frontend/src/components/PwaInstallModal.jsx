import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  ExternalLink,
  Share,
  PlusSquare,
  MoreVertical,
  Smartphone,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import {
  clearDeferredInstallPrompt,
  clearInstallParamFromUrl,
  detectPwaEnv,
  getDeferredInstallPrompt
} from '../utils/pwa';

export default function PwaInstallModal({ open, autoTriggered, onClose, onInstalled }) {
  const [env] = useState(() => detectPwaEnv());
  const [hasPrompt, setHasPrompt] = useState(() => Boolean(getDeferredInstallPrompt()));
  const [waitingPrompt, setWaitingPrompt] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(() => env.isStandalone);
  const autoAttemptedRef = useRef(false);

  const triggerNativeInstall = useCallback(async () => {
    const promptEvt = getDeferredInstallPrompt();
    if (!promptEvt || installing) return false;
    setInstalling(true);
    try {
      await promptEvt.prompt();
      const choice = await promptEvt.userChoice;
      clearDeferredInstallPrompt();
      setHasPrompt(false);
      if (choice?.outcome === 'accepted') {
        setInstalled(true);
        onInstalled?.();
        clearInstallParamFromUrl();
        return true;
      }
    } catch {
      // Browser blocked non-gesture auto-prompt; keep deferredPrompt ready for 1-tap button
    } finally {
      setInstalling(false);
    }
    return false;
  }, [installing, onInstalled]);

  // Listen for beforeinstallprompt & appinstalled events
  useEffect(() => {
    const onReady = () => {
      setHasPrompt(Boolean(getDeferredInstallPrompt()));
      setWaitingPrompt(false);
    };
    const onAppInstalled = () => {
      setHasPrompt(false);
      setInstalled(true);
      onInstalled?.();
      clearInstallParamFromUrl();
    };
    window.addEventListener('peersafe-pwa-ready', onReady);
    window.addEventListener('peersafe-pwa-installed', onAppInstalled);
    return () => {
      window.removeEventListener('peersafe-pwa-ready', onReady);
      window.removeEventListener('peersafe-pwa-installed', onAppInstalled);
    };
  }, [onInstalled]);

  // Wait briefly for Service Worker + beforeinstallprompt on first QR scan
  useEffect(() => {
    if (!open) return;
    if (getDeferredInstallPrompt()) {
      setHasPrompt(true);
      setWaitingPrompt(false);
      return;
    }
    if (env.isIos || env.isInAppBrowser || env.isStandalone || !env.isSecureContext) {
      setWaitingPrompt(false);
      return;
    }
    setWaitingPrompt(true);
    const timer = setTimeout(() => {
      setWaitingPrompt(false);
    }, 2600);
    return () => clearTimeout(timer);
  }, [open, env.isIos, env.isInAppBrowser, env.isStandalone, env.isSecureContext]);

  // If arrived via QR scan (?install=1) and native prompt is ready, attempt auto-trigger once
  useEffect(() => {
    if (!open || !autoTriggered || !hasPrompt || installed || autoAttemptedRef.current) return;
    autoAttemptedRef.current = true;
    const t = setTimeout(() => {
      triggerNativeInstall();
    }, 250);
    return () => clearTimeout(t);
  }, [open, autoTriggered, hasPrompt, installed, triggerNativeInstall]);

  const handleClose = () => {
    clearInstallParamFromUrl();
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white border-2 border-sky-300 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-view-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-500 hover:bg-sky-100 hover:text-slate-950 transition"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* App Identity Header */}
        <div className="flex items-center gap-3.5 pr-7">
          <div className="w-16 h-16 rounded-2xl bg-sky-50 border-2 border-sky-300 p-2 shadow-md shrink-0 flex items-center justify-center">
            <img
              src="/icon_peersafe_192.png"
              alt="PEER-SAFE App"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Web App chính thức</span>
            </div>
            <h3 className="font-heading font-black text-lg text-slate-950 leading-tight">
              Tải App PEER-SAFE
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              An toàn số học đường • Miễn phí • Nhẹ &amp; bảo mật
            </p>
          </div>
        </div>

        {/* STATE 1: ALREADY INSTALLED / JUST INSTALLED */}
        {installed ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 text-center space-y-2.5">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <div className="font-heading font-extrabold text-sm text-emerald-950">
              PEER-SAFE đã sẵn sàng trên thiết bị!
            </div>
            <p className="text-xs text-emerald-900 leading-relaxed">
              Biểu tượng <strong>PEER-SAFE</strong> đã được thêm vào màn hình chính. Bạn có thể mở dùng ngay như ứng dụng điện thoại bình thường.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow transition"
            >
              Bắt đầu sử dụng ngay
            </button>
          </div>
        ) : env.isInAppBrowser ? (
          /* STATE 2: ZALO / FACEBOOK / MESSENGER IN-APP BROWSER */
          <div className="space-y-3">
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-1.5">
              <div className="font-extrabold flex items-center gap-1.5 text-amber-900">
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>Bạn đang mở từ {env.inAppName}</span>
              </div>
              <p className="leading-relaxed">
                Trình duyệt trong {env.inAppName} chưa hỗ trợ tải trực tiếp App về màn hình chính. Hãy mở sang{' '}
                <strong>{env.isIos ? 'Safari' : 'Chrome'}</strong> để cài đặt ngay trong 1 chạm:
              </p>
            </div>

            {env.isAndroid && env.chromeIntentUrl ? (
              <a
                href={env.chromeIntentUrl}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Mở bằng Chrome để tải App ngay</span>
              </a>
            ) : null}

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-slate-800 space-y-2">
              <div className="font-extrabold text-slate-950">Cách mở nhanh:</div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Chạm biểu tượng <strong>⋯</strong> hoặc <strong>⋮</strong> ở góc trên bên phải màn hình {env.inAppName}.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Chọn <strong>Mở bằng {env.isIos ? 'Safari' : 'trình duyệt (Chrome)'}</strong> → trình cài App sẽ tự động hiện lên!
                </span>
              </div>
            </div>
          </div>
        ) : hasPrompt ? (
          /* STATE 3: NATIVE ONE-TAP PWA INSTALL READY (ANDROID CHROME / EDGE / DESKTOP) */
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Mở 1 chạm từ màn hình chính
              </div>
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Toàn màn hình như App thật
              </div>
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Không tốn dung lượng bộ nhớ
              </div>
            </div>

            <button
              type="button"
              onClick={triggerNativeInstall}
              disabled={installing}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-600 via-blue-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-70"
            >
              {installing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang mở hộp thoại cài đặt...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Tải &amp; Cài đặt App PEER-SAFE ngay</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-500">
              Nhấn nút trên và chọn <strong>Cài đặt (Install)</strong> để lưu app trực tiếp về máy.
            </p>
          </div>
        ) : env.isIos ? (
          /* STATE 4: iOS SAFARI VISUAL STEP GUIDE */
          <div className="space-y-3">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-3 text-xs text-slate-800">
              <div className="font-extrabold text-slate-950 text-sm">
                Cài App PEER-SAFE trên iPhone / iPad (3 chạm):
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-relaxed">
                  Chạm biểu tượng{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white border border-sky-300 font-bold text-sky-800 align-middle">
                    <Share className="w-3.5 h-3.5" /> Chia sẻ
                  </span>{' '}
                  ở thanh dưới cùng của Safari.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-relaxed">
                  Cuộn xuống chọn{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white border border-sky-300 font-bold text-slate-950 align-middle">
                    <PlusSquare className="w-3.5 h-3.5 text-sky-700" /> Thêm vào MH chính
                  </span>{' '}
                  (<em>Add to Home Screen</em>).
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="leading-relaxed">
                  Chạm <strong>Thêm (Add)</strong> ở góc trên bên phải — biểu tượng <strong>PEER-SAFE</strong> sẽ xuất hiện ngay trên màn hình chính!
                </p>
              </div>
            </div>
          </div>
        ) : waitingPrompt ? (
          /* STATE 5: PREPARING SERVICE WORKER / INSTALL PROMPT */
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 text-center space-y-2.5">
            <Loader2 className="w-7 h-7 text-sky-600 animate-spin mx-auto" />
            <div className="font-bold text-sm text-slate-950">
              Đang chuẩn bị trình tải App tự động...
            </div>
            <p className="text-xs text-slate-600">
              Vui lòng chờ 1–2 giây để trình duyệt kích hoạt gói cài đặt PEER-SAFE.
            </p>
          </div>
        ) : (
          /* STATE 6: FALLBACK MANUAL INSTALL GUIDE (ALREADY INSTALLED / FIREFOX / HTTP LAN) */
          <div className="space-y-3">
            {!env.isSecureContext && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 leading-relaxed">
                <strong>Lưu ý mạng WiFi nội bộ (HTTP):</strong> Để trình duyệt tự bật nút cài đặt 1 chạm, hãy dùng link <strong>Online (HTTPS)</strong>. Bạn vẫn có thể thêm lối tắt thủ công ngay bên dưới.
              </div>
            )}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5 text-xs text-slate-800">
              <div className="font-extrabold text-slate-950 text-sm">
                Cài đặt PEER-SAFE về màn hình chính:
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-relaxed">
                  Chạm menu trình duyệt{' '}
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-sky-300 font-bold align-middle">
                    <MoreVertical className="w-3 h-3" />
                  </span>{' '}
                  (góc trên bên phải Chrome / Edge).
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-relaxed">
                  Chọn <strong>Cài đặt ứng dụng</strong> (<em>Install app</em>) hoặc{' '}
                  <strong>Thêm vào màn hình chính</strong> → bấm <strong>Cài đặt</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {!installed && (
          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
          >
            Để sau, tiếp tục dùng bản Web
          </button>
        )}
      </div>
    </div>
  );
}
