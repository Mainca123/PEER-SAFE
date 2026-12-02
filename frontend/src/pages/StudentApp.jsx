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
  KeyRound
} from 'lucide-react';
import HomeView from '../components/HomeView';
import LearnView from '../components/LearnView';
import GamesView from '../components/GamesView';
import SafeAiView from '../components/SafeAiView';
import ScenariosView from '../components/ScenariosView';
import PeerConnectView from '../components/PeerConnectView';
import SafeTrackView from '../components/SafeTrackView';
import QrModal from '../components/QrModal';
import {
  STORAGE_KEYS,
  logActivity,
  readJsonStorage,
  syncProgressToServer,
  triggerHaptic
} from '../utils/storage';

export default function StudentApp({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('home');
  const [qrOpen, setQrOpen] = useState(false);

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

  const selectTab = (tabId) => {
    triggerHaptic();
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    { id: 'learn', label: 'Học an toàn', icon: BookOpen, badge: `${learnDone.length}/6` },
    { id: 'game', label: 'Thử thách', icon: Gamepad2, badge: '3 Game' },
    { id: 'ai', label: 'Trợ lý AI', icon: Bot },
    { id: 'scenarios', label: 'Thư viện tình huống', icon: Library, badge: '15' },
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

  return (
    <div className="min-h-screen flex flex-col">
      {/* MOBILE TOP BAR (< lg ONLY — hidden on laptop because right sidebar handles brand & actions) */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#dbeafe]/95 backdrop-blur-xl border-b border-sky-300 shadow-sm">
        <div className="h-14 px-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => selectTab('home')}
            className="flex items-center gap-2 min-w-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-white border border-sky-400 p-1 shadow-sm shrink-0 flex items-center justify-center">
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
              <div className="text-[10px] text-sky-900 font-semibold truncate">
                An toàn số học đường
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-slate-950 text-[11px] font-bold shadow-sm transition"
              title="Quét mã QR"
            >
              <QrCode className="w-3.5 h-3.5 text-sky-700" />
              <span>QR</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-slate-950 text-[11px] font-bold shadow-sm transition"
              title="Cổng Quản trị Giáo viên"
            >
              <KeyRound className="w-3.5 h-3.5 text-teal-700" />
              <span>GV</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA — shifts smoothly to leave room for Right Sidebar on Laptop (lg:pr-[268px]) and Bottom Bar on Mobile (pb-24) */}
      <main className="flex-1 lg:pr-[268px] pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7">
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

          {/* Clean Footer */}
          <footer className="mt-10 pt-5 border-t border-sky-300/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-700">
            <div className="flex items-center gap-2 font-bold text-slate-950">
              <img src="/logo_peersafe.png?v=4" alt="PEER-SAFE" className="w-5 h-5 object-contain" />
              <span>PEER-SAFE</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-sky-300 text-sky-900">
                Học an toàn – Chơi thông minh – Sống bản lĩnh
              </span>
            </div>
            <div className="text-[11px] text-slate-700">
              Nền tảng can thiệp đồng đẳng số dành cho học sinh THPT
            </div>
          </footer>
        </div>
      </main>

      {/* ===================================================================== */}
      {/* DESKTOP / LAPTOP RIGHT SIDEBAR TABBAR (fixed right, lg+)              */}
      {/* ===================================================================== */}
      <aside
        aria-label="Thanh điều hướng chính"
        className="hidden lg:flex fixed top-0 right-0 bottom-0 w-[268px] z-40 bg-white/90 backdrop-blur-xl border-l border-sky-300 shadow-[0_0_32px_rgba(2,132,199,0.1)] flex-col justify-between p-4"
      >
        {/* Top Brand Identity */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => selectTab('home')}
            className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 transition text-left"
          >
            <div className="w-11 h-11 rounded-xl bg-white border border-sky-400 p-1 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src="/logo_peersafe.png?v=4"
                alt="Logo PEER-SAFE"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-heading font-black text-lg text-slate-950 leading-tight">
                PEER-SAFE
              </div>
              <div className="text-[10.5px] font-semibold text-sky-900 truncate">
                An toàn số học đường
              </div>
            </div>
          </button>

          {/* Vertical Navigation Tabs */}
          <nav className="space-y-1.5">
            <div className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Danh mục trải nghiệm
            </div>
            {desktopTabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTab(t.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-xs font-bold transition relative ${
                    isActive
                      ? t.urgent
                        ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md shadow-rose-600/25'
                        : 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-md shadow-sky-600/20'
                      : 'text-slate-800 hover:bg-sky-100/80 hover:text-slate-950'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-white'
                          : t.urgent
                            ? 'text-rose-600'
                            : 'text-sky-700'
                      }`}
                    />
                    <span className="truncate">{t.label}</span>
                  </span>
                  {t.badge && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-sky-100 text-sky-900 border border-sky-200'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Quick Actions */}
        <div className="space-y-2.5 pt-3 border-t border-sky-200">
          <button
            type="button"
            onClick={() => selectTab('sos')}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:to-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>SOS ẩn danh ngay</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="py-2 px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition"
            >
              <QrCode className="w-3.5 h-3.5 text-sky-700" />
              <span>Quét QR ĐT</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="py-2 px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition"
            >
              <KeyRound className="w-3.5 h-3.5 text-teal-700" />
              <span>Quản trị GV</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* MOBILE BOTTOM TABBAR (fixed bottom, < lg)                             */}
      {/* ===================================================================== */}
      <nav
        aria-label="Điều hướng điện thoại"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-sky-300 shadow-[0_-6px_24px_rgba(2,132,199,0.12)] pb-safe"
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
                    ? t.urgent
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-sky-100 text-sky-900 font-extrabold'
                    : t.urgent
                      ? 'text-rose-700 font-bold'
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

      {/* QR MODAL */}
      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onNavigateStandee={() => onNavigate('/qr')}
      />
    </div>
  );
}
