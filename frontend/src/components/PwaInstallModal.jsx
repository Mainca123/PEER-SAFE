import React, { useCallback, useEffect, useState } from 'react';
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
  Loader2,
  Copy,
  Check,
  ArrowDown,
  ArrowUpRight,
  Globe
} from 'lucide-react';
import {
  DEFAULT_PUBLIC_ORIGIN,
  buildInstallQrUrl,
  clearInstallParamFromUrl,
  detectPwaEnv,
  getDeferredInstallPrompt,
  promptNativePwaInstall
} from '../utils/pwa';
import { apiUrl } from '../utils/storage';

export default function PwaInstallModal({ open, onClose, onInstalled }) {
  const [env] = useState(() => detectPwaEnv());
  const [hasPrompt, setHasPrompt] = useState(() => Boolean(getDeferredInstallPrompt()));
  const [waitingPrompt, setWaitingPrompt] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [dismissedNative, setDismissedNative] = useState(false);
  const [installed, setInstalled] = useState(() => env.isStandalone);
  const [copied, setCopied] = useState(false);
  const [onlineHttpsUrl, setOnlineHttpsUrl] = useState(() =>
    buildInstallQrUrl(DEFAULT_PUBLIC_ORIGIN)
  );

  // Fetch configured public HTTPS URL when running on HTTP LAN
  useEffect(() => {
    if (!open || env.isSecureContext) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(apiUrl('/api/lan-info'));
        if (!res.ok) return;
        const info = await res.json();
        if (active && info?.publicUrl && info.publicUrl.startsWith('https://')) {
          setOnlineHttpsUrl(buildInstallQrUrl(info.publicUrl));
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [open, env.isSecureContext]);

  const triggerNativeInstall = useCallback(async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const result = await promptNativePwaInstall();
      setHasPrompt(Boolean(getDeferredInstallPrompt()));
      if (result.outcome === 'accepted') {
        setInstalled(true);
        setDismissedNative(false);
        onInstalled?.();
      } else if (result.outcome === 'dismissed') {
        setDismissedNative(true);
      }
    } finally {
      setInstalling(false);
    }
  }, [installing, onInstalled]);

  // Continuously listen for beforeinstallprompt & appinstalled even after wait timeout
  useEffect(() => {
    const onReady = () => {
      const available = Boolean(getDeferredInstallPrompt());
      setHasPrompt(available);
      if (available) {
        setWaitingPrompt(false);
        setDismissedNative(false);
      }
    };
    const onAppInstalled = () => {
      setHasPrompt(false);
      setInstalled(true);
      setDismissedNative(false);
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

  // Brief wait window for Service Worker activation + beforeinstallprompt on Chromium browsers
  useEffect(() => {
    if (!open) return;
    if (getDeferredInstallPrompt()) {
      setHasPrompt(true);
      setWaitingPrompt(false);
      return;
    }
    if (
      env.isIos ||
      env.isInAppBrowser ||
      env.isStandalone ||
      env.isFirefox ||
      !env.isSecureContext
    ) {
      setWaitingPrompt(false);
      return;
    }
    setWaitingPrompt(true);
    const timer = setTimeout(() => {
      setWaitingPrompt(false);
    }, 4200);
    return () => clearTimeout(timer);
  }, [
    open,
    env.isIos,
    env.isInAppBrowser,
    env.isStandalone,
    env.isFirefox,
    env.isSecureContext
  ]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(env.installUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleClose = () => {
    clearInstallParamFromUrl();
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white border-2 border-sky-300 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-view-in relative max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1 rounded-full bg-slate-200 mx-auto -mt-1.5 mb-1" />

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
          <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-sky-50 border-2 border-sky-300 p-2 shadow-md shrink-0 flex items-center justify-center">
            <img
              src="/icon_peersafe_192.png"
              alt="Kết nối an toàn số App"
              className="w-11 h-11 sm:w-12 sm:h-12 object-contain rounded-xl"
            />
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Web App chính thức • Không cần tải APK</span>
            </div>
            <h3 className="font-heading font-black text-lg text-slate-950 leading-tight">
              Cài App Kết nối an toàn số
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              Mở toàn màn hình từ màn hình chính • Nhẹ &amp; bảo mật
            </p>
          </div>
        </div>

        {/* STATE 1: ALREADY INSTALLED / JUST INSTALLED */}
        {installed ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 text-center space-y-2.5">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <div className="font-heading font-extrabold text-sm text-emerald-950">
              Kết nối an toàn số đã được cài lên thiết bị!
            </div>
            <p className="text-xs text-emerald-900 leading-relaxed">
              Biểu tượng <strong>Kết nối an toàn số</strong> đã có trên màn hình chính. Bạn có thể mở nhanh như ứng dụng điện thoại bình thường.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow transition"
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
                {env.inAppName} chặn tính năng thêm App ra màn hình chính. Chỉ cần chuyển sang{' '}
                <strong>{env.isIos ? 'Safari' : 'Chrome'}</strong> là cài được ngay:
              </p>
            </div>

            {env.isAndroid && env.chromeIntentUrl && (
              <a
                href={env.chromeIntentUrl}
                className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Mở bằng Chrome để cài 1 chạm</span>
              </a>
            )}

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-slate-800 space-y-2.5">
              <div className="font-extrabold text-slate-950 flex items-center justify-between">
                <span>Cách mở nhanh trên {env.inAppName}:</span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-700 bg-white border border-sky-200 px-2 py-0.5 rounded-full">
                  Góc trên phải <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Chạm biểu tượng <strong>⋯</strong> hoặc <strong>⋮</strong> ở góc trên bên phải màn hình {env.inAppName}.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Chọn <strong>Mở bằng {env.isIos ? 'Safari' : 'trình duyệt (Chrome)'}</strong> → màn hình cài App sẽ mở sẵn cho bạn!
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Đã sao chép link — Dán vào {env.isIos ? 'Safari' : 'Chrome'}!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép link để dán vào {env.isIos ? 'Safari' : 'Chrome'}</span>
                </>
              )}
            </button>
          </div>
        ) : hasPrompt ? (
          /* STATE 3: NATIVE ONE-TAP PWA INSTALL READY (ANDROID CHROME / EDGE / DESKTOP) */
          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Mở 1 chạm từ MH chính
              </div>
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Toàn màn hình như App
              </div>
              <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-slate-800">
                Siêu nhẹ, không cần APK
              </div>
            </div>

            <button
              type="button"
              onClick={triggerNativeInstall}
              disabled={installing}
              className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-600 via-blue-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-base shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-70"
            >
              {installing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang mở hộp thoại cài đặt...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Cài đặt Kết nối an toàn số ngay (1 chạm)</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-600 leading-relaxed">
              Chạm nút trên → chọn <strong>Cài đặt (Install)</strong> ở hộp thoại trình duyệt là hoàn tất trong 3 giây.
            </p>
          </div>
        ) : env.isIos ? (
          /* STATE 4: iOS SAFARI / iOS CHROME VISUAL STEP GUIDE */
          <div className="space-y-3">
            {env.isIosOther && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 space-y-2">
                <p className="leading-relaxed">
                  Trên iPhone/iPad, cài Web App nhanh nhất bằng <strong>Safari</strong>. Bạn có thể sao chép link bên dưới để mở trong Safari:
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã sao chép link!' : 'Sao chép link để mở bằng Safari'}</span>
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-3 text-xs text-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div className="font-extrabold text-slate-950 text-sm">
                  Cài nhanh trên iPhone / iPad (3 chạm):
                </div>
                {env.isIosChrome && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-800 bg-white border border-sky-300 px-2 py-0.5 rounded-full shrink-0">
                    Góc trên phải <ArrowUpRight className="w-3 h-3" />
                  </span>
                )}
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
                  {env.isIosChrome
                    ? 'ở góc trên bên phải thanh địa chỉ Chrome.'
                    : 'ở chính giữa thanh dưới cùng màn hình Safari.'}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-relaxed">
                  Vuốt xuống chọn{' '}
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
                  Bấm <strong>Thêm (Add)</strong> ở góc trên phải → biểu tượng <strong>Kết nối an toàn số</strong> xuất hiện ngay trên màn hình chính!
                </p>
              </div>
            </div>

            {env.isIosSafari && (
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-sky-800 bg-sky-100/80 border border-sky-200 rounded-xl py-2 px-3">
                <ArrowDown className="w-4 h-4 text-sky-600 animate-bounce shrink-0" />
                <span>Chạm nút Chia sẻ (mũi tên lên) ở thanh Safari ngay bên dưới</span>
              </div>
            )}
          </div>
        ) : waitingPrompt ? (
          /* STATE 5: PREPARING SERVICE WORKER / INSTALL PROMPT */
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 text-center space-y-2.5">
            <Loader2 className="w-7 h-7 text-sky-600 animate-spin mx-auto" />
            <div className="font-bold text-sm text-slate-950">
              Đang kết nối nút cài đặt 1 chạm...
            </div>
            <p className="text-xs text-slate-600">
              Vui lòng chờ 1–3 giây để trình duyệt sẵn sàng gói Web App Kết nối an toàn số.
            </p>
          </div>
        ) : (
          /* STATE 6: FALLBACK MANUAL INSTALL GUIDE (HTTP LAN / ALREADY INSTALLED / DISMISSED / FIREFOX) */
          <div className="space-y-3">
            {!env.isSecureContext && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-2.5">
                <p className="leading-relaxed">
                  <strong>Bạn đang mở qua mạng nội bộ (HTTP):</strong> Trình duyệt yêu cầu <strong>HTTPS</strong> để bật nút cài 1 chạm.
                </p>
                <a
                  href={onlineHttpsUrl}
                  className="w-full py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Mở bản Online (HTTPS) để cài 1 chạm</span>
                </a>
              </div>
            )}

            {dismissedNative && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-slate-700">
                Bạn vừa đóng hộp thoại cài nhanh. Bạn vẫn có thể cài ngay theo 2 bước dưới đây:
              </div>
            )}

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5 text-xs text-slate-800">
              <div className="font-extrabold text-slate-950 text-sm">
                Cài nhanh Kết nối an toàn số (2 chạm):
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-relaxed">
                  {env.isSamsungBrowser ? (
                    <>
                      Chạm biểu tượng <strong>tải xuống (↓)</strong> trên thanh địa chỉ hoặc menu <strong>☰</strong> góc dưới phải.
                    </>
                  ) : (
                    <>
                      Chạm menu trình duyệt{' '}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-sky-300 font-bold align-middle">
                        <MoreVertical className="w-3 h-3" />
                      </span>{' '}
                      ở góc trên bên phải (hoặc biểu tượng <strong>Cài đặt</strong> trên thanh địa chỉ máy tính).
                    </>
                  )}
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
