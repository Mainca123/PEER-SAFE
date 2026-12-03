import React, { useEffect, useState } from 'react';
import {
  Home,
  BookOpen,
  Gamepad2,
  Bot,
  Library,
  ShieldAlert,
  BarChart3,
  QrCode,
  KeyRound,
  UserCheck,
  Download,
  X
} from 'lucide-react';
import HomeView from '../components/HomeView';
import LearnView from '../components/LearnView';
import GamesView from '../components/GamesView';
import SafeAiView from '../components/SafeAiView';
import ScenariosView from '../components/ScenariosView';
import PeerConnectView from '../components/PeerConnectView';
import SafeTrackView from '../components/SafeTrackView';
import QrModal from '../components/QrModal';
import PwaInstallModal from '../components/PwaInstallModal';
import { useDeviceMode } from '../context/DeviceContext';
import {
  clearInstallParamFromUrl,
  detectPwaEnv,
  getDeferredInstallPrompt,
  isInstallRequestFromUrl,
  promptNativePwaInstall
} from '../utils/pwa';
import {
  STORAGE_KEYS,
  logActivity,
  readJsonStorage,
  scrollToTopInstant,
  syncProgressToServer,
  triggerHaptic
} from '../utils/storage';

const TAB_META = {
  home: {
    title: 'Trang chủ',
    subtitle: 'Nền tảng an toàn số & can thiệp đồng đẳng',
    icon: Home,
    tone: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  learn: {
    title: 'Học an toàn',
    subtitle: '6 chuyên đề nhập vai rèn luyện hệ miễn dịch số',
    icon: BookOpen,
    tone: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  game: {
    title: 'Thử thách số',
    subtitle: 'Mê cung 7 cửa, Săn tìm Cờ đỏ & Quyết định an toàn',
    icon: Gamepad2,
    tone: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  ai: {
    title: 'Trợ lý SAFE AI',
    subtitle: 'Cố vấn an toàn số đã kiểm duyệt, không lưu danh tính',
    icon: Bot,
    tone: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  scenarios: {
    title: 'Thư viện tình huống',
    subtitle: '15 kịch bản thực tế từ UNICEF, Bộ Công an & Cục ATTT',
    icon: Library,
    tone: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  sos: {
    title: 'Kết nối hỗ trợ & SOS',
    subtitle: 'Nguyên tắc đồng hành, quy trình SRP-4 & SOS ẩn danh',
    icon: ShieldAlert,
    tone: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  track: {
    title: 'Tiến trình cá nhân',
    subtitle: 'Quản lý mã ẩn danh HS-XXXX & tra cứu hồ sơ SOS',
    icon: BarChart3,
    tone: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
};

export default function StudentApp({ onNavigate }) {
  const { isMobile, isDesktop } = useDeviceMode();
  const [activeTab, setActiveTab] = useState('home');
  const [qrOpen, setQrOpen] = useState(false);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => detectPwaEnv().isStandalone);
  const [canOneTapInstall, setCanOneTapInstall] = useState(() =>
    Boolean(getDeferredInstallPrompt())
  );
  const [pwaBannerDismissed, setPwaBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('peersafe_pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [installModalOpen, setInstallModalOpen] = useState(() => {
    const fromQr = isInstallRequestFromUrl();
    const standalone = detectPwaEnv().isStandalone;
    return fromQr && !standalone;
  });

  const [studentCode, setStudentCode] = useState(
    () => localStorage.getItem(STORAGE_KEYS.CODE) || ''
  );
  const [learnDone, setLearnDone] = useState(() =>
    readJsonStorage(STORAGE_KEYS.LEARN, [])
  );
  const [gameScores, setGameScores] = useState(() =>
    readJsonStorage(STORAGE_KEYS.SCORE, { escape: 0, flags: 0, action: 0 })
  );
  const [lastTicket, setLastTicket] = useState('');

  // Sync URL hash if user opens /#safe-scenario etc.
  useEffect(() => {
    const hashMap = {
      '#home': 'home',
      '#safe-learn': 'learn',
      '#safe-game': 'game',
      '#safe-ai': 'ai',
      '#safe-scenario': 'scenarios',
      '#peer-connect': 'sos',
      '#safe-track': 'track'
    };
    const applyHash = () => {
      const mapped = hashMap[window.location.hash];
      if (mapped) setActiveTab(mapped);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  useEffect(() => {
    if (isInstallRequestFromUrl() && detectPwaEnv().isStandalone) {
      clearInstallParamFromUrl();
    }
    const onReady = () => setCanOneTapInstall(Boolean(getDeferredInstallPrompt()));
    const onInstalled = () => {
      setCanOneTapInstall(false);
      setIsPwaInstalled(true);
    };
    window.addEventListener('peersafe-pwa-ready', onReady);
    window.addEventListener('peersafe-pwa-installed', onInstalled);
    return () => {
      window.removeEventListener('peersafe-pwa-ready', onReady);
      window.removeEventListener('peersafe-pwa-installed', onInstalled);
    };
  }, []);

  const handleInstallAction = async () => {
    triggerHaptic();
    if (getDeferredInstallPrompt()) {
      const res = await promptNativePwaInstall();
      setCanOneTapInstall(Boolean(getDeferredInstallPrompt()));
      if (res.outcome === 'accepted') {
        setIsPwaInstalled(true);
        return;
      }
      if (res.outcome === 'dismissed') {
        return;
      }
    }
    setInstallModalOpen(true);
  };

  const dismissPwaBanner = () => {
    setPwaBannerDismissed(true);
    try {
      sessionStorage.setItem('peersafe_pwa_banner_dismissed', '1');
    } catch {}
  };

  useEffect(() => {
    scrollToTopInstant();
    const raf = requestAnimationFrame(scrollToTopInstant);
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  const selectTab = (tabId) => {
    triggerHaptic();
    setActiveTab(tabId);
    scrollToTopInstant();
  };

  const handleSaveStudentCode = (code) => {
    localStorage.setItem(STORAGE_KEYS.CODE, code);
    setStudentCode(code);
    syncProgressToServer(code, learnDone, gameScores);
  };

  const handleCompleteTopic = (topicId) => {
    setLearnDone((prev) => {
      const next = prev.includes(topicId) ? prev : [...prev, topicId];
      localStorage.setItem(STORAGE_KEYS.LEARN, JSON.stringify(next));
      syncProgressToServer(studentCode, next, gameScores);
      logActivity('SAFE_LEARN_DONE', `Hoàn thành Chuyên đề ${topicId}`);
      return next;
    });
  };

  const handleUpdateGameScore = (key, val) => {
    setGameScores((prev) => {
      const next = { ...prev, [key]: Math.max(prev[key] || 0, val) };
      localStorage.setItem(STORAGE_KEYS.SCORE, JSON.stringify(next));
      syncProgressToServer(studentCode, learnDone, next);
      return next;
    });
  };

  const desktopTabs = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'learn', label: 'Học an toàn', icon: BookOpen },
    { id: 'game', label: 'Thử thách', icon: Gamepad2 },
    { id: 'ai', label: 'Trợ lý AI', icon: Bot },
    { id: 'scenarios', label: 'Thư viện tình huống', icon: Library },
    { id: 'sos', label: 'Kết nối hỗ trợ', icon: ShieldAlert, urgent: true },
    { id: 'track', label: 'Tiến trình', icon: BarChart3 }
  ];

  const mobileTabs = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'learn', label: 'Học', icon: BookOpen },
    { id: 'game', label: 'Thử thách', icon: Gamepad2 },
    { id: 'ai', label: 'Trợ lý AI', icon: Bot },
    { id: 'sos', label: 'SOS', icon: ShieldAlert, urgent: true },
    { id: 'track', label: 'Tiến trình', icon: BarChart3 }
  ];

  const currentMeta = TAB_META[activeTab] || TAB_META.home;

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===================================================================== */}
      {/* DESKTOP / LAPTOP SLIM LEFT SIDEBAR (rendered only in Desktop mode)    */}
      {/* ===================================================================== */}
      {isDesktop && (
        <aside
          aria-label="Thanh điều hướng chính"
          className="flex fixed top-0 left-0 bottom-0 w-[236px] z-40 bg-white/90 backdrop-blur-xl border-r border-sky-200/90 shadow-[0_0_28px_rgba(2,132,199,0.08)] flex-col justify-between p-3.5"
        >
        {/* Top Brand Identity + Clean Vertical Tabs (no number badges) */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => selectTab('home')}
            className="w-full flex items-center gap-2.5 p-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 transition text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-sky-300 p-1 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src="/logo_peersafe.png?v=4"
                alt="Logo PEER-SAFE"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-heading font-black text-base text-slate-950 leading-tight">
                PEER-SAFE
              </div>
              <div className="text-[10px] font-semibold text-sky-900 truncate">
                An toàn số học đường
              </div>
            </div>
          </button>

          <nav className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Danh mục
            </div>
            {desktopTabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTab(t.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-600/20'
                      : 'text-slate-800 hover:bg-sky-100/80 hover:text-slate-950'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-sky-700'
                    }`}
                  />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Quick Actions */}
        <div className="space-y-2 pt-3 border-t border-sky-200">
          <button
            type="button"
            onClick={() => selectTab('sos')}
            className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:to-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-600/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>SOS ẩn danh</span>
          </button>

          {!isPwaInstalled && (
            <button
              type="button"
              onClick={handleInstallAction}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-bold text-[11px] shadow-sm flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{canOneTapInstall ? 'Cài App ngay (1 chạm)' : 'Cài App về máy'}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1 transition"
            >
              <QrCode className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="truncate">Quét QR</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1 transition"
            >
              <KeyRound className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="truncate">Quản trị</span>
            </button>
          </div>
        </div>
        </aside>
      )}

      {/* ===================================================================== */}
      {/* MAIN CONTENT SHELL (Auto-adapts to detected Desktop vs Mobile mode)   */}
      {/* ===================================================================== */}
      <main
        className={`flex-1 flex flex-col min-w-0 ${
          isDesktop ? 'pl-[236px] pb-8' : 'pb-24'
        }`}
      >
        {/* UNIFIED STICKY TOP BAR */}
        <header className="sticky top-0 z-30 h-14 sm:h-[60px] bg-white/85 backdrop-blur-xl border-b border-sky-200/90 shadow-[0_2px_12px_rgba(2,132,199,0.05)]">
          <div className="w-full h-full px-4 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-3">
            {/* Left: Clean Page Title (Mobile Home keeps brand logo; all other views pure crisp text) */}
            <div className="flex items-center gap-2.5 min-w-0">
              {isMobile && activeTab === 'home' ? (
                <>
                  <div className="w-8 h-8 rounded-xl bg-white border border-sky-300 p-1 shadow-sm shrink-0 flex items-center justify-center">
                    <img
                      src="/logo_peersafe.png?v=4"
                      alt="Logo PEER-SAFE"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-heading font-black text-base text-slate-950 leading-tight truncate">
                      PEER-SAFE
                    </div>
                    <p className="text-[10.5px] text-slate-600 font-medium truncate">
                      {currentMeta.subtitle}
                    </p>
                  </div>
                </>
              ) : (
                <div className="min-w-0">
                  <h1 className="font-heading font-extrabold text-sm sm:text-base text-slate-950 leading-tight truncate">
                    {currentMeta.title}
                  </h1>
                  <p className="hidden sm:block text-[11px] text-slate-600 font-medium truncate">
                    {currentMeta.subtitle}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Mode-specific Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {isDesktop ? (
                <div className="flex items-center gap-2">
                  {activeTab === 'learn' && (
                    <button
                      type="button"
                      onClick={() => selectTab('scenarios')}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Library className="w-3.5 h-3.5 text-amber-700" />
                      <span>Kho 15 tình huống</span>
                    </button>
                  )}
                  {studentCode && (
                    <button
                      type="button"
                      onClick={() => selectTab('track')}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-mono font-bold flex items-center gap-1.5 transition"
                      title="Mã học sinh ẩn danh"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{studentCode}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => selectTab('learn')}
                    className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs text-slate-800 font-semibold transition"
                  >
                    Tiến độ:{' '}
                    <strong className="font-mono text-sky-900 font-extrabold">
                      {learnDone.length}/6
                    </strong>
                  </button>
                </div>
              ) : (activeTab === 'home' || activeTab === 'track') ? (
                <div className="flex items-center gap-1.5">
                  {!isPwaInstalled && (
                    <button
                      type="button"
                      onClick={handleInstallAction}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold shadow-sm transition"
                      title="Cài Web App PEER-SAFE về màn hình chính"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Cài App</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-[11px] font-bold transition"
                    title="Quét mã QR tải App"
                  >
                    <QrCode className="w-3.5 h-3.5 text-sky-700" />
                    <span>QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-[11px] font-bold transition"
                    title="Cổng Quản trị Giáo viên"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-teal-700" />
                    <span>GV</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Active View Container (Fluid across wide/ultrawide screens, aligned with header) */}
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6">
          {/* Smart 1-Tap Web App Install Strip on Home (non-intrusive, dismissible) */}
          {activeTab === 'home' && !isPwaInstalled && !pwaBannerDismissed && (canOneTapInstall || isMobile) && (
            <div className="mb-4 rounded-2xl bg-gradient-to-r from-sky-600 via-blue-600 to-teal-600 text-white px-3.5 py-2.5 shadow-md shadow-sky-600/20 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center shadow-sm">
                  <img
                    src="/icon_peersafe_192.png"
                    alt="PEER-SAFE"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-heading font-extrabold text-xs sm:text-sm leading-tight truncate">
                    Cài PEER-SAFE ra màn hình chính
                  </div>
                  <div className="text-[11px] text-sky-100 truncate">
                    {canOneTapInstall
                      ? 'Sẵn sàng cài 1 chạm • Không cần tải file APK'
                      : 'Mở toàn màn hình như App thật • Không cần APK'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleInstallAction}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-sky-900 font-extrabold text-xs shadow-sm transition active:scale-[0.98]"
                >
                  {canOneTapInstall ? 'Cài ngay' : 'Hướng dẫn'}
                </button>
                <button
                  type="button"
                  onClick={dismissPwaBanner}
                  className="p-1.5 rounded-lg text-sky-100 hover:bg-white/15 transition"
                  aria-label="Ẩn thông báo cài App"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'home' && (
            <HomeView
              learnDone={learnDone}
              gameScores={gameScores}
              onSelectTab={selectTab}
            />
          )}
          {activeTab === 'learn' && (
            <LearnView
              learnDone={learnDone}
              onCompleteTopic={handleCompleteTopic}
              onGoGames={() => selectTab('game')}
              onOpenScenarios={() => selectTab('scenarios')}
            />
          )}
          {activeTab === 'game' && (
            <GamesView onUpdateGameScore={handleUpdateGameScore} />
          )}
          {activeTab === 'ai' && <SafeAiView />}
          {activeTab === 'scenarios' && <ScenariosView />}
          {activeTab === 'sos' && (
            <PeerConnectView
              onTicketCreated={(code) => setLastTicket(code)}
            />
          )}
          {activeTab === 'track' && (
            <SafeTrackView
              studentCode={studentCode}
              onSaveStudentCode={handleSaveStudentCode}
              learnDone={learnDone}
              gameScores={gameScores}
              initialTicketCode={lastTicket}
              onOpenAdmin={() => onNavigate('/admin')}
            />
          )}
        </div>
      </main>

      {/* ===================================================================== */}
      {/* MOBILE BOTTOM TABBAR (rendered only in Mobile mode)                   */}
      {/* ===================================================================== */}
      {isMobile && (
        <nav
          aria-label="Điều hướng điện thoại"
          className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-sky-300 shadow-[0_-6px_24px_rgba(2,132,199,0.12)] pb-safe"
        >
          <div className="grid grid-cols-6 gap-0.5 px-1.5 pt-1.5 pb-1">
            {mobileTabs.map((t) => {
              const Icon = t.icon;
              const isActive =
                activeTab === t.id || (t.id === 'learn' && activeTab === 'scenarios');
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTab(t.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition min-h-[48px] ${
                    isActive
                      ? 'bg-sky-100 text-sky-900 font-extrabold'
                      : 'text-slate-700 font-semibold hover:bg-sky-50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] leading-tight truncate max-w-full px-0.5">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* QR MODAL */}
      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onNavigateStandee={() => onNavigate('/qr')}
      />

      {/* PWA INSTALL MODAL (TRIGGERED BY QR ?install=1 OR CÀI APP BUTTON) */}
      <PwaInstallModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        onInstalled={() => setIsPwaInstalled(true)}
      />
    </div>
  );
}
