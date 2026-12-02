import React, { useEffect, useRef, useState } from 'react';
import {
  Gamepad2,
  Flag,
  Scale,
  Flashlight,
  Shield,
  RotateCcw,
  Compass,
  Layers,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
  ArrowLeft,
  ArrowRight,
  MessageSquareWarning,
  UserRound,
  Trophy,
  KeyRound,
  MessageSquareQuote,
  FileText,
  Target,
  Map,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  ESCAPE_DOORS,
  MAZE_POINTS,
  RED_FLAG_MESSAGES,
  SAFE_ACTION_BRANCHES
} from '../data/games';
import { useDeviceMode } from '../context/DeviceContext';
import { logActivity, scrollToTopInstant, triggerHaptic } from '../utils/storage';

const MAZE_MAX = ESCAPE_DOORS.length * 4;

export default function GamesView({ onUpdateGameScore }) {
  const { isMobile, isDesktop } = useDeviceMode();

  // Desktop always has an active tab (1..3).
  // Mobile starts on the Game Hub (mobileGameOpen = null) so new users clearly pick a game first.
  const [activeGame, setActiveGame] = useState(1);
  const [mobileGameOpen, setMobileGameOpen] = useState(null);
  const [showMobileMazeMap, setShowMobileMazeMap] = useState(false);

  // --- GAME 1: ESCAPE ROOM STATE ---
  const [started, setStarted] = useState(false);
  const [doorIdx, setDoorIdx] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [traps, setTraps] = useState(0);
  const [doorMistakes, setDoorMistakes] = useState(0);
  const [deadKeys, setDeadKeys] = useState([]);
  const [clueUsed, setClueUsed] = useState(false);
  const [choiceDone, setChoiceDone] = useState(false);
  const [choiceFeedback, setChoiceFeedback] = useState(null);
  const [shieldDead, setShieldDead] = useState([]);
  const [shieldMistakes, setShieldMistakes] = useState(0);
  const [shieldStep, setShieldStep] = useState(0);
  const [shieldStepOrderDone, setShieldStepOrderDone] = useState({});
  const [shieldMsg, setShieldMsg] = useState('');
  const [doorSolved, setDoorSolved] = useState(false);
  const [doorBonus, setDoorBonus] = useState(0);
  const [shaking, setShaking] = useState(false);

  const shieldRef = useRef(null);
  const roomRef = useRef(null);
  const actionResultRef = useRef(null);

  // --- GAME 2: RED FLAG DETECTOR ---
  const [foundFlags, setFoundFlags] = useState([]);
  const [flagFeedback, setFlagFeedback] = useState({
    tone: 'sky',
    title: 'Cách chơi',
    body: 'Chạm trực tiếp vào những tin nhắn có dấu hiệu bất thường để bóc trần thủ đoạn thao túng.'
  });

  // --- GAME 3: SAFE ACTION ---
  const [selectedAction, setSelectedAction] = useState(null);

  // Snap to top cleanly when opening/closing a game on mobile or advancing doors
  useEffect(() => {
    if (!isMobile) return;
    scrollToTopInstant();
    const raf = requestAnimationFrame(scrollToTopInstant);
    const t = setTimeout(scrollToTopInstant, 50);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [mobileGameOpen, isMobile]);

  useEffect(() => {
    if (!started) return;
    scrollToTopInstant();
    const raf = requestAnimationFrame(scrollToTopInstant);
    return () => cancelAnimationFrame(raf);
  }, [doorIdx, started]);

  const openMobileGame = (gameId) => {
    triggerHaptic();
    setActiveGame(gameId);
    setMobileGameOpen(gameId);
    setShowMobileMazeMap(false);
  };

  const closeMobileGame = () => {
    triggerHaptic();
    setMobileGameOpen(null);
    setShowMobileMazeMap(false);
  };

  const triggerShake = () => {
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  };

  const resetDoorState = () => {
    setDoorMistakes(0);
    setDeadKeys([]);
    setClueUsed(false);
    setChoiceDone(false);
    setChoiceFeedback(null);
    setShieldDead([]);
    setShieldMistakes(0);
    setShieldStep(0);
    setShieldStepOrderDone({});
    setShieldMsg('');
    setDoorSolved(false);
    setDoorBonus(0);
  };

  const door = ESCAPE_DOORS[doorIdx];
  const openedCount = doorSolved ? doorIdx + 1 : doorIdx;
  const isLastDoor = doorIdx === ESCAPE_DOORS.length - 1;
  const storyLines = door.story.split('\n').filter(Boolean);
  const hasTrailingQuestion =
    storyLines.length > 1 && !storyLines[storyLines.length - 1].startsWith('💬');
  const scenarioLines = hasTrailingQuestion ? storyLines.slice(0, -1) : storyLines;
  const doorQuestion = hasTrailingQuestion
    ? storyLines[storyLines.length - 1]
    : 'Em sẽ xử lý tình huống này như thế nào?';

  const handleEscapeChoice = (c) => {
    if (choiceDone || deadKeys.includes(c.key)) return;
    triggerHaptic();
    if (!c.correct) {
      setDoorMistakes((m) => m + 1);
      setTraps((t) => t + 1);
      setDeadKeys((prev) => [...prev, c.key]);
      setChoiceFeedback({
        ok: false,
        title: 'NGÕ CỤT — CẨN THẬN BẪY THAO TÚNG',
        text: c.feedback,
        sub: 'Hãy chọn lại phương án an toàn hơn.'
      });
      triggerShake();
      return;
    }

    const pts = Math.max(0, [3, 2, 1][Math.min(doorMistakes, 2)] - (clueUsed ? 1 : 0));
    setEnergy((e) => e + pts);
    setChoiceDone(true);
    setChoiceFeedback({
      ok: true,
      title: `GIẢI ĐÚNG TÌNH HUỐNG • +${pts} NĂNG LƯỢNG`,
      text: c.feedback,
      skill: door.skill
    });
    setTimeout(
      () => shieldRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      150
    );
  };

  const handleShieldAnswer = (idx) => {
    if (doorSolved) return;
    const sh = door.shield;
    if (!sh.steps && shieldDead.includes(idx)) return;
    if (sh.steps && shieldStepOrderDone[idx]) return;
    triggerHaptic();

    const expected = sh.steps ? shieldStep : sh.answer;
    if (idx !== expected) {
      setShieldMistakes((m) => m + 1);
      setTraps((t) => t + 1);
      if (!sh.steps) setShieldDead((prev) => [...prev, idx]);
      setShieldMsg(
        sh.steps
          ? 'Chưa đến lượt bước này. Hãy cân nhắc việc gì cần làm trước tiên?'
          : 'Lá chắn bị nứt! Cách này chưa bảo vệ được an toàn. Hãy thử lại.'
      );
      triggerShake();
      return;
    }

    if (sh.steps) {
      const nextStep = shieldStep + 1;
      setShieldStep(nextStep);
      setShieldStepOrderDone((prev) => ({ ...prev, [idx]: nextStep }));
      setShieldMsg('');
      if (nextStep < sh.steps.length) return;
    }

    const bonus = shieldMistakes === 0 ? 1 : 0;
    const nextEnergy = energy + bonus;
    setEnergy(nextEnergy);
    setDoorBonus(bonus);
    setDoorSolved(true);
    setShieldMsg('');

    const percent = Math.round((nextEnergy * 100) / MAZE_MAX);
    onUpdateGameScore('escape', percent);
    if (isLastDoor) {
      logActivity('ESCAPE_ROOM_DONE', 'Hoàn thành 7 cửa Escape Room');
    }
  };

  const handleNextDoor = () => {
    triggerHaptic();
    if (!doorSolved) return;
    if (!isLastDoor) {
      setDoorIdx((i) => i + 1);
    } else {
      setDoorIdx(0);
      setEnergy(0);
      setTraps(0);
    }
    resetDoorState();
    setShowMobileMazeMap(false);
  };

  const handleRedFlagClick = (item) => {
    triggerHaptic();
    if (!item.isFlag) {
      setFlagFeedback({
        tone: 'amber',
        title: 'Gợi ý phân tích',
        body: item.hint
      });
      return;
    }
    if (!foundFlags.includes(item.id)) {
      const next = [...foundFlags, item.id];
      setFoundFlags(next);
      onUpdateGameScore('flags', next.length * 20);
      if (next.length === 5) {
        logActivity('RED_FLAG_DONE', 'Bắt đủ 5/5 Cờ đỏ tâm lý');
      }
      setFlagFeedback({
        tone: 'emerald',
        title: `Đã bắt Cờ đỏ #${next.length}`,
        body: `${item.reason}! Đây là dấu hiệu thao túng nguy hiểm (+20 điểm).`
      });
    } else {
      setFlagFeedback({
        tone: 'sky',
        title: 'Đã nhận diện cờ đỏ này',
        body: item.reason
      });
    }
  };

  const resetRedFlags = () => {
    triggerHaptic();
    setFoundFlags([]);
    setFlagFeedback({
      tone: 'sky',
      title: 'Cách chơi',
      body: 'Chạm trực tiếp vào những tin nhắn có dấu hiệu bất thường để bóc trần thủ đoạn thao túng.'
    });
  };

  const handleSafeAction = (branch) => {
    triggerHaptic();
    setSelectedAction(branch);
    onUpdateGameScore('action', branch.score);
    logActivity('SAFE_ACTION_PLAYED', `Thực hành nhánh ${branch.key}`);
    if (isMobile) {
      setTimeout(
        () => actionResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
        120
      );
    }
  };

  const finalPercent = Math.round((energy * 100) / MAZE_MAX);
  const rankLabel =
    finalPercent === 100
      ? 'LÁ CHẮN THÉP'
      : finalPercent >= 80
        ? 'LÁ CHẮN TỈNH TÁO'
        : 'LÁ CHẮN ĐANG LỚN';

  const gameTabs = [
    {
      id: 1,
      num: 'TRÒ CHƠI 01',
      title: 'Mê cung 7 cửa',
      desc: 'Giải mã tình huống thao túng & bật lá chắn an toàn',
      status: started ? `Cửa ${door.door}/7 • ${finalPercent}%` : '7 cửa thử thách',
      cta: started ? `Tiếp tục Cửa ${door.door}/7` : 'Chơi ngay',
      icon: Compass,
      activeGradient: 'from-sky-600 via-blue-600 to-teal-600 shadow-sky-600/25',
      ctaBg: 'bg-gradient-to-r from-sky-600 to-teal-600 text-white',
      inactiveIcon: 'bg-sky-50 text-sky-700 border-sky-200',
      inactivePill: 'bg-sky-50 text-sky-900 border-sky-200'
    },
    {
      id: 2,
      num: 'TRÒ CHƠI 02',
      title: 'Red Flag Detector',
      desc: 'Soi tin nhắn giả lập & bắt gọn 5 dấu hiệu cờ đỏ',
      status: `${foundFlags.length}/5 Cờ đỏ`,
      cta: foundFlags.length > 0 ? `Tiếp tục (${foundFlags.length}/5)` : 'Chơi ngay',
      icon: Flag,
      activeGradient: 'from-rose-600 via-red-600 to-orange-500 shadow-rose-600/25',
      ctaBg: 'bg-gradient-to-r from-rose-600 to-orange-500 text-white',
      inactiveIcon: 'bg-rose-50 text-rose-600 border-rose-200',
      inactivePill: 'bg-rose-50 text-rose-800 border-rose-200'
    },
    {
      id: 3,
      num: 'TRÒ CHƠI 03',
      title: 'Safe Action',
      desc: 'Mô phỏng đa nhánh & luyện phản xạ quyết định an toàn',
      status: selectedAction ? `${selectedAction.score} điểm` : '4 phương án',
      cta: selectedAction ? 'Xem / chọn lại' : 'Chơi ngay',
      icon: Scale,
      activeGradient: 'from-indigo-600 via-purple-600 to-violet-600 shadow-indigo-600/25',
      ctaBg: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white',
      inactiveIcon: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      inactivePill: 'bg-indigo-50 text-indigo-900 border-indigo-200'
    }
  ];

  const caughtFlagItems = RED_FLAG_MESSAGES.filter((m) => m.isFlag && foundFlags.includes(m.id));
  const currentTabObj = gameTabs.find((g) => g.id === (isMobile ? mobileGameOpen : activeGame)) || gameTabs[0];

  /* ===================================================================== */
  /* MOBILE GAME HUB SCREEN (Clean 3 Launch Cards — Tap to enter game)     */
  /* ===================================================================== */
  if (isMobile && mobileGameOpen === null) {
    return (
      <div className="space-y-4 animate-view-in">
        <div className="px-1 space-y-0.5">
          <h2 className="font-heading text-base font-extrabold text-slate-950">
            Chọn trò chơi muốn trải nghiệm
          </h2>
          <p className="text-xs text-slate-600">
            Mỗi trò chơi rèn một kỹ năng tự vệ số khác nhau — chạm để vào chơi ngay.
          </p>
        </div>

        <div className="space-y-3.5">
          {gameTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <div
                key={tab.id}
                onClick={() => openMobileGame(tab.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openMobileGame(tab.id);
                }}
                className="p-4 rounded-3xl bg-white/95 border border-sky-200 hover:border-sky-400 shadow-card space-y-3.5 active:scale-[0.99] transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${tab.inactiveIcon}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        {tab.num}
                      </div>
                      <div className="font-heading font-extrabold text-base text-slate-950 leading-tight truncate">
                        {tab.title}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${tab.inactivePill}`}
                  >
                    {tab.status}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{tab.desc}</p>

                <div
                  className={`w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm ${tab.ctaBg}`}
                >
                  <span>{tab.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const displayedGame = isMobile ? mobileGameOpen : activeGame;

  /* Reusable SVG Maze Map & Secret Code block (sidebar on Desktop, collapsible drawer on Mobile) */
  const renderMazeMapAndCode = () => (
    <div className="space-y-3.5">
      <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800 uppercase tracking-wide">
          <span>Bản đồ mê cung</span>
          <span className="text-sky-800">{finalPercent}%</span>
        </div>
        <svg viewBox="0 0 500 110" className="w-full h-auto">
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M32 80V15H72M105 28V98H145M178 80V12H218M251 28V98H291M324 80V12H364M397 28V98H437"
              stroke="#cbd5e1"
              strokeWidth="4"
            />
            <polyline
              points={MAZE_POINTS.map((p) => p.join(',')).join(' ')}
              stroke="#94a3b8"
              strokeWidth="3"
              strokeDasharray="3 8"
            />
            <polyline
              points={MAZE_POINTS.slice(0, Math.min(openedCount + 1, MAZE_POINTS.length))
                .map((p) => p.join(','))
                .join(' ')}
              stroke="#0284c7"
              strokeWidth="4"
            />
          </g>
          {MAZE_POINTS.map(([x, y], i) => {
            const done = i < openedCount;
            const here = i === doorIdx && !done;
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={here ? 20 : 16}
                  fill={done ? '#dcfce7' : here ? '#fef3c7' : '#ffffff'}
                  stroke={done ? '#059669' : here ? '#d97706' : '#94a3b8'}
                  strokeWidth="3"
                />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="800"
                  fill={done ? '#047857' : here ? '#b45309' : '#64748b'}
                >
                  {done ? '✓' : i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900 uppercase tracking-wide">
          <KeyRound className="w-3.5 h-3.5 text-amber-700" />
          <span>Mật thư giải mã ({openedCount}/7)</span>
        </div>
        <div className="grid grid-cols-7 lg:grid-cols-4 gap-1.5">
          {ESCAPE_DOORS.map((d, i) => {
            const on = i < openedCount;
            return (
              <div
                key={d.door}
                className={`py-2 px-1 rounded-xl text-center text-[10px] font-extrabold border transition ${
                  on
                    ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-sm'
                    : 'bg-white border-dashed border-amber-300 text-amber-700/70'
                }`}
              >
                {on ? d.code : `#${d.door}`}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div key={isMobile ? `m-${mobileGameOpen}` : `d-${activeGame}`} className="space-y-4 sm:space-y-6 animate-view-in">
      {/* ================================================================= */}
      {/* TOP BAR: Compact Back Bar on Mobile | 3 Horizontal Cards Desktop  */}
      {/* ================================================================= */}
      {isMobile ? (
        <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/95 border border-sky-200 shadow-sm">
          <button
            type="button"
            onClick={closeMobileGame}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-xs font-bold transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
            <span>Chọn game</span>
          </button>
          <div className="font-heading font-extrabold text-xs text-slate-950 truncate">
            {currentTabObj.title}
          </div>
          <span
            className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${currentTabObj.inactivePill}`}
          >
            {currentTabObj.status}
          </span>
        </div>
      ) : (
        <section
          aria-label="Chọn trò chơi thử thách"
          className="grid grid-cols-3 gap-3.5"
        >
          {gameTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeGame === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setActiveGame(tab.id);
                }}
                className={`group text-left p-4 sm:p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between gap-3 ${
                  active
                    ? `bg-gradient-to-br ${tab.activeGradient} text-white border-transparent shadow-lg -translate-y-0.5`
                    : 'bg-white/95 hover:bg-white border-sky-200 hover:border-sky-400 text-slate-950 shadow-card hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition ${
                      active ? 'bg-white/20 border-white/30 text-white' : tab.inactiveIcon
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${
                      active ? 'bg-white/20 border-white/30 text-white' : tab.inactivePill
                    }`}
                  >
                    {tab.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <div
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      active ? 'text-white/80' : 'text-slate-500'
                    }`}
                  >
                    {tab.num}
                  </div>
                  <div className="font-heading font-extrabold text-base sm:text-lg leading-tight">
                    {tab.title}
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      active ? 'text-white/90' : 'text-slate-600'
                    }`}
                  >
                    {tab.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* ================================================================= */}
      {/* GAME 1: ESCAPE ROOM (MÊ CUNG 7 CỬA)                               */}
      {/* ================================================================= */}
      {displayedGame === 1 && (
        <section
          className={`rounded-3xl bg-white/95 border border-sky-300 shadow-soft p-4 sm:p-7 xl:p-8 ${
            shaking ? 'animate-trap ring-4 ring-rose-400/50' : ''
          }`}
        >
          {!started ? (
            <div className={`grid gap-6 items-center ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
              {/* Intro Story */}
              <div className={`${isMobile ? '' : 'col-span-7'} space-y-4 sm:space-y-5`}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span>Hồ sơ mật • Digital Escape Room</span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-heading text-2xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
                    Mê Cung Thao Túng{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-700 to-teal-600">
                      7 Cửa
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
                    Nửa đêm, điện thoại bạn rung lên với một tin nhắn không rõ danh tính. Mỗi cánh
                    cửa phía trước ẩn chứa một chiêu trò tâm lý quen thuộc trên mạng xã hội.
                  </p>
                </div>

                <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 sm:p-5 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-200/80 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sky-900">
                      <MessageSquareQuote className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                      <span>Tin nhắn ẩn danh • 00:14</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-sky-200 text-slate-600">
                      KHÔNG RÕ NGUỒN
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-950 font-semibold leading-relaxed">
                    “Trong mê cung này, thứ trông an toàn nhất có thể là cái bẫy. Bạn có đủ tỉnh táo
                    để nhìn thấu và mở hết 7 cánh cửa?”
                  </p>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setStarted(true);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/25 transition active:scale-[0.98]"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    <span>Bước vào mê cung</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 4 Clean Rule Cards */}
              <div className={`${isMobile ? '' : 'col-span-5'} grid grid-cols-1 gap-2.5 sm:gap-3`}>
                {[
                  {
                    icon: Layers,
                    tone: 'bg-sky-50 text-sky-700 border-sky-200',
                    title: '3 tầng, 7 cửa thử thách',
                    desc: 'Đi qua 3 cấp độ: Tự vệ cá nhân → Lá chắn bạn bè → Tình huống nâng cao.'
                  },
                  {
                    icon: Shield,
                    tone: 'bg-teal-50 text-teal-700 border-teal-200',
                    title: 'Mỗi cửa gồm 2 ải liên tiếp',
                    desc: 'Ải 1 nhìn thấu cái bẫy tâm lý, Ải 2 bật đúng lá chắn phản xạ an toàn.'
                  },
                  {
                    icon: Flashlight,
                    tone: 'bg-amber-50 text-amber-700 border-amber-200',
                    title: 'Tính điểm năng lượng lá chắn',
                    desc: 'Đúng ngay +3 điểm, sai 1 lần +2, từ 2 lần +1; bật đèn pin soi manh mối −1.'
                  },
                  {
                    icon: Sparkles,
                    tone: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    title: 'Thưởng chuẩn xác & giải mật thư',
                    desc: 'Bật lá chắn không sai lần nào +1 điểm và mở từng mảnh mật thư bí mật.'
                  }
                ].map((r, i) => {
                  const Icon = r.icon;
                  return (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-start gap-3"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${r.tone}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5 text-xs">
                        <div className="font-heading font-extrabold text-slate-950">{r.title}</div>
                        <p className="text-slate-700 leading-relaxed">{r.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className={`grid gap-4 sm:gap-6 items-start ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
              {/* MOBILE COMPACT HUD BAR + COLLAPSIBLE MAP | DESKTOP STICKY SIDEBAR HUD */}
              {isMobile ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs">
                    <div className="flex items-center gap-3 font-extrabold">
                      <span className="text-slate-950">
                        Cửa {door.door}/{ESCAPE_DOORS.length}
                      </span>
                      <span className="text-teal-800">
                        Điểm: {energy}/{MAZE_MAX}
                      </span>
                      <span className="text-rose-700">Bẫy: {traps}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMobileMazeMap((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-sky-200 text-[11px] font-bold text-sky-900 shrink-0"
                    >
                      <Map className="w-3.5 h-3.5 text-sky-700" />
                      <span>Bản đồ</span>
                      {showMobileMazeMap ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {showMobileMazeMap && (
                    <div className="animate-view-in">{renderMazeMapAndCode()}</div>
                  )}
                </div>
              ) : (
                <div className="col-span-4 space-y-4 sticky top-20">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-center">
                      <div className="text-[10px] font-bold uppercase text-slate-600">Tiến độ</div>
                      <div className="font-heading text-lg font-black text-slate-950">
                        {door.door}/{ESCAPE_DOORS.length}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 text-center">
                      <div className="text-[10px] font-bold uppercase text-teal-800">Năng lượng</div>
                      <div className="font-heading text-lg font-black text-teal-800">
                        {energy}/{MAZE_MAX}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-center">
                      <div className="text-[10px] font-bold uppercase text-rose-700">Dính bẫy</div>
                      <div className="font-heading text-lg font-black text-rose-700">{traps}</div>
                    </div>
                  </div>
                  {renderMazeMapAndCode()}
                </div>
              )}

              {/* CHALLENGE ROOM */}
              <div
                ref={roomRef}
                className={`${
                  isMobile ? '' : 'col-span-8'
                } bg-sky-50/40 border border-sky-200 rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-sky-200">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      <span>{door.tier}</span>
                      <span>•</span>
                      <span>{door.place}</span>
                    </div>
                    <h3 className="font-heading font-extrabold text-slate-950 text-base sm:text-2xl">
                      {door.title}
                    </h3>
                  </div>

                  {!choiceDone && !clueUsed && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setClueUsed(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-bold transition shrink-0"
                    >
                      <Flashlight className="w-3.5 h-3.5" />
                      <span>Soi manh mối (−1)</span>
                    </button>
                  )}
                </div>

                {/* BLOCK 1: SCENARIO INFO CARD */}
                <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                      <FileText className="w-3.5 h-3.5 text-amber-700" />
                      <span>Thông tin tình huống</span>
                    </span>
                    <span className="text-[10px] font-bold text-amber-900 bg-white border border-amber-200 px-2.5 py-0.5 rounded-full">
                      Ải 1 • Nhận diện bẫy
                    </span>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm text-slate-900 leading-relaxed">
                    {scenarioLines.map((line, i) =>
                      line.startsWith('💬') ? (
                        <div
                          key={i}
                          className="rounded-xl bg-white border border-rose-200 p-3.5 space-y-1.5 shadow-sm"
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700">
                            <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" />
                            <span>Tin nhắn / Lời nói nhận được</span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-950 leading-relaxed">
                            {line.replace(/^💬\s*/, '')}
                          </p>
                        </div>
                      ) : (
                        <p key={i} className="text-slate-900 font-medium">
                          {line}
                        </p>
                      )
                    )}
                  </div>

                  {clueUsed && (
                    <div className="p-3.5 rounded-xl bg-amber-100/80 border border-amber-300 text-xs text-amber-950 flex items-start gap-2.5">
                      <Flashlight className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                      <div>
                        <strong>Manh mối đèn pin:</strong> {door.clue}
                      </div>
                    </div>
                  )}
                </div>

                {/* BLOCK 2: QUESTION & CHOICES CARD */}
                <div className="rounded-2xl bg-white border border-sky-200 p-4 sm:p-5 space-y-3.5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-sky-100">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-900">
                      <Target className="w-3.5 h-3.5 text-sky-700" />
                      <span>Quyết định của bạn</span>
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-600">
                      Chọn 1 phương án đúng nhất
                    </span>
                  </div>

                  <p className="font-heading text-sm sm:text-base font-extrabold text-slate-950 leading-snug">
                    {doorQuestion}
                  </p>

                  <div className="grid gap-2.5">
                    {door.choices.map((c) => {
                      const isDead = deadKeys.includes(c.key);
                      const isOpen = choiceDone && c.correct;
                      const cls = isOpen
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200'
                        : isDead
                          ? 'bg-rose-50 border-rose-300 text-rose-900 opacity-75'
                          : 'bg-sky-50/55 hover:bg-sky-100/75 border-sky-200 hover:border-sky-500 text-slate-950';
                      return (
                        <button
                          key={c.key}
                          type="button"
                          disabled={choiceDone || isDead}
                          onClick={() => handleEscapeChoice(c)}
                          className={`flex items-start gap-3 w-full text-left p-3.5 sm:p-4 rounded-2xl border text-xs sm:text-sm transition ${cls}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 border ${
                              isOpen
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : isDead
                                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                                  : 'bg-white text-sky-900 border-sky-300'
                            }`}
                          >
                            {c.key}
                          </span>
                          <span className="leading-relaxed font-medium">{c.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Choice Feedback */}
                {choiceFeedback && (
                  <div
                    className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-1.5 ${
                      choiceFeedback.ok
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-rose-50 border-rose-400 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider">
                      {choiceFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                      )}
                      <span>{choiceFeedback.title}</span>
                    </div>
                    <div className="font-bold">{choiceFeedback.text}</div>
                    {choiceFeedback.sub && <div>{choiceFeedback.sub}</div>}
                    {choiceFeedback.skill && (
                      <p className="pt-1 text-emerald-900">
                        <strong>Chìa khóa nhận diện:</strong> {choiceFeedback.skill}
                      </p>
                    )}
                  </div>
                )}

                {/* Stage 2: Shield Activation */}
                {choiceDone && (
                  <div
                    ref={shieldRef}
                    className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-sky-400 shadow-sm space-y-3.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-900">
                      <Shield className="w-4 h-4 text-sky-700 shrink-0" />
                      <span>Ải 2 • Bật lá chắn: {door.shield.name}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-950">
                      {door.shield.ask}
                    </p>

                    <div className="grid gap-2">
                      {(door.shield.steps
                        ? door.shield.order
                        : door.shield.options.map((_, i) => i)
                      ).map((optIdx) => {
                        const label = (door.shield.steps || door.shield.options)[optIdx];
                        const isDead = shieldDead.includes(optIdx);
                        const stepBadge = shieldStepOrderDone[optIdx];
                        const isSolvedOption =
                          (doorSolved && !door.shield.steps && optIdx === door.shield.answer) ||
                          Boolean(stepBadge);
                        const cls = isSolvedOption
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : isDead
                            ? 'bg-rose-50 border-rose-300 text-rose-900 opacity-75'
                            : 'bg-sky-50/70 hover:bg-sky-100 border-sky-200 text-slate-950';
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={doorSolved || isDead || Boolean(stepBadge)}
                            onClick={() => handleShieldAnswer(optIdx)}
                            className={`flex items-start gap-3 w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
                          >
                            <span className="w-7 h-7 rounded-xl bg-white border border-sky-300 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                              {door.shield.steps ? stepBadge || '?' : '•'}
                            </span>
                            <span className="leading-relaxed font-medium">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {shieldMsg && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900">
                        {shieldMsg}
                      </div>
                    )}

                    {doorSolved && (
                      <div className="space-y-3 pt-1">
                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs sm:text-sm space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-emerald-800">
                            <Unlock className="w-4 h-4 shrink-0" />
                            <span>Cửa đã mở • Thưởng +{doorBonus} năng lượng</span>
                          </div>
                          <div className="font-bold">Kỹ năng mở khóa: {door.shield.name}</div>
                          <p>{door.shield.guide}</p>
                          <div>
                            Mảnh mật thư:{' '}
                            <strong className="font-mono text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                              {door.code}
                            </strong>
                          </div>
                        </div>

                        {isLastDoor && (
                          <div className="space-y-3">
                            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-sky-50 border-2 border-amber-400 text-center space-y-1.5">
                              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-amber-900">
                                <Trophy className="w-4 h-4 text-amber-700" />
                                <span>Mật thư đã giải hoàn tất</span>
                              </div>
                              <div className="font-heading text-lg sm:text-2xl font-black text-slate-950">
                                “TỈNH TÁO • LÊN TIẾNG • LÀ LÁ CHẮN”
                              </div>
                              <div className="font-bold text-sky-900">{rankLabel}</div>
                              <div className="text-xs text-slate-700">
                                Quy đổi: <strong>{finalPercent}/100</strong> • Số lần dính bẫy:{' '}
                                <strong>{traps}</strong>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-800 space-y-1.5">
                              <div className="font-extrabold text-sky-900 uppercase text-[11px]">
                                Sổ tay Lá chắn của bạn
                              </div>
                              {ESCAPE_DOORS.map((d, n) => (
                                <p key={d.door}>
                                  <strong>
                                    {n + 1}. {d.shield.name}:
                                  </strong>{' '}
                                  {d.shield.guide}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleNextDoor}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition"
                          >
                            {isLastDoor && <RotateCcw className="w-4 h-4" />}
                            <span>
                              {isLastDoor ? 'Khám phá lại mê cung' : 'Tiến vào cửa tiếp theo'}
                            </span>
                            {!isLastDoor && <ArrowRight className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* GAME 2: RED FLAG DETECTOR                                         */}
      {/* ================================================================= */}
      {displayedGame === 2 && (
        <section className={`grid gap-4 sm:gap-6 items-start ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          {/* Mobile live progress + instant feedback ABOVE chat so tapping messages gives immediate visual feedback */}
          {isMobile && (
            <div className="p-4 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-slate-950">
                  Đã bắt <span className="text-rose-700">{foundFlags.length}/5 Cờ đỏ</span>{' '}
                  <span className="text-slate-500 font-semibold">({foundFlags.length * 20}đ)</span>
                </div>
                {foundFlags.length > 0 && (
                  <button
                    type="button"
                    onClick={resetRedFlags}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-[11px] font-bold text-slate-800"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Chơi lại</span>
                  </button>
                )}
              </div>
              <div className="w-full h-2 rounded-full bg-rose-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 to-orange-500 rounded-full transition-all duration-300"
                  style={{ width: `${(foundFlags.length / 5) * 100}%` }}
                />
              </div>
              <div
                className={`p-3 rounded-2xl border text-xs leading-relaxed ${
                  flagFeedback.tone === 'emerald'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : flagFeedback.tone === 'amber'
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-sky-50 border-sky-200 text-slate-900'
                }`}
              >
                <strong>{flagFeedback.title}:</strong> {flagFeedback.body}
              </div>
            </div>
          )}

          {/* Simulated Chat Window */}
          <div
            className={`${
              isMobile ? '' : 'col-span-7'
            } p-4 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-3.5`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-sky-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-slate-100 border border-sky-200 flex items-center justify-center shrink-0">
                  <UserRound className="w-4 h-4 text-slate-700" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading font-extrabold text-xs sm:text-sm text-slate-950 truncate">
                    Người quen lạ (Nick ẩn danh)
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-emerald-700 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Chạm vào tin nhắn đáng ngờ</span>
                  </div>
                </div>
              </div>
              {isDesktop && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 shrink-0">
                  Chạm tin nhắn để soi
                </span>
              )}
            </div>

            <div className="p-3 sm:p-4 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-2.5">
              {RED_FLAG_MESSAGES.map((m) => {
                const flagged = m.isFlag && foundFlags.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleRedFlagClick(m)}
                    className={`group flex items-start justify-between gap-2.5 w-full sm:w-[92%] text-left p-3.5 rounded-2xl rounded-tl-sm border text-xs sm:text-sm leading-relaxed transition ${
                      flagged
                        ? 'bg-rose-50 border-rose-500 text-rose-950 font-semibold shadow-sm'
                        : 'bg-white hover:bg-sky-100/70 border-sky-200 hover:border-sky-400 text-slate-900'
                    }`}
                  >
                    <span>{m.text}</span>
                    {flagged && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
                        <Flag className="w-3 h-3" />
                        <span>Cờ đỏ</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Right Radar Panel | Mobile Bottom Caught-Flags Summary */}
          {isDesktop ? (
            <div className="col-span-5 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-5 sticky top-20">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-sky-200">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                    Bảng phân tích Cờ đỏ
                  </div>
                  <div className="font-heading text-2xl font-black text-slate-950">
                    {foundFlags.length}/5{' '}
                    <span className="text-xs font-semibold text-slate-600">dấu hiệu đã bắt</span>
                  </div>
                </div>
                {foundFlags.length > 0 && (
                  <button
                    type="button"
                    onClick={resetRedFlags}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-slate-800 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Chơi lại</span>
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-rose-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-600 to-orange-500 rounded-full transition-all duration-300"
                    style={{ width: `${(foundFlags.length / 5) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 font-semibold">
                  <span>Điểm kỹ năng: {foundFlags.length * 20}/100</span>
                  <span>
                    {foundFlags.length === 5 ? 'Hoàn thành xuất sắc!' : 'Tiếp tục rà soát'}
                  </span>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-1 ${
                  flagFeedback.tone === 'emerald'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : flagFeedback.tone === 'amber'
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-sky-50 border-sky-300 text-slate-900'
                }`}
              >
                <div className="font-extrabold">{flagFeedback.title}</div>
                <p>{flagFeedback.body}</p>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                  Thủ đoạn đã bóc trần ({caughtFlagItems.length})
                </div>
                {caughtFlagItems.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-dashed border-sky-300 text-xs text-slate-600">
                    Chưa có cờ đỏ nào được đánh dấu. Hãy bấm vào các tin nhắn có dấu hiệu đáng ngờ
                    bên trái.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {caughtFlagItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 text-xs text-rose-950 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Cờ đỏ {idx + 1}:</strong> {item.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            caughtFlagItems.length > 0 && (
              <div className="p-4 rounded-3xl bg-white/95 border border-sky-200 shadow-card space-y-2.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                  Thủ đoạn đã bóc trần ({caughtFlagItems.length}/5)
                </div>
                <div className="space-y-2">
                  {caughtFlagItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 text-xs text-rose-950 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Cờ đỏ {idx + 1}:</strong> {item.reason}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* GAME 3: CHOOSE YOUR SAFE ACTION                                   */}
      {/* ================================================================= */}
      {displayedGame === 3 && (
        <section className={`grid gap-4 sm:gap-6 items-start ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          {/* Scenario Card */}
          <div className={`${isMobile ? '' : 'col-span-5'} space-y-4`}>
            <div className="p-4 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-800 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                  <MessageSquareWarning className="w-3.5 h-3.5" />
                  <span>Tình huống mô phỏng</span>
                </span>
                <span className="text-[11px] font-bold text-slate-600">4 nhánh quyết định</span>
              </div>

              <h2 className="font-heading text-base sm:text-xl font-extrabold text-slate-950">
                Kẻ lạ quen qua game gạ gặp mặt tặng quà
              </h2>

              <div className="rounded-2xl bg-indigo-50/60 border border-indigo-200 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-indigo-200/80 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-indigo-900">
                    <MessageSquareQuote className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                    <span>Tin nhắn từ người quen qua game</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-800">
                    MÔ PHỎNG
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  Một người quen qua game online hứa tặng em một chiếc điện thoại iPhone mới tinh và
                  nhắn:
                </p>
                <div className="p-3.5 rounded-xl bg-white border border-indigo-200/90 text-xs sm:text-sm font-medium text-slate-950 leading-relaxed shadow-sm">
                  “Anh đang ở khách sạn gần trường em. Em ra nhận quà đi, chỉ có 2 anh em mình thôi.
                  Nhớ đừng kể cho bố mẹ hay bạn bè kẻo bị mắng nhé!”
                </div>
              </div>

              <p className="text-xs text-slate-700">
                {isMobile
                  ? 'Chọn 1 trong 4 hướng xử lý bên dưới để xem hệ quả và điểm phản xạ an toàn.'
                  : 'Chọn 1 trong 4 hướng xử lý ở cột bên phải để xem hệ quả và điểm đánh giá phản xạ an toàn.'}
              </p>
            </div>

            {isDesktop && selectedAction && (
              <div
                className={`p-5 rounded-3xl border-2 text-xs sm:text-sm leading-relaxed space-y-2 shadow-card animate-view-in ${
                  selectedAction.resultTone === 'emerald'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : selectedAction.resultTone === 'sky'
                      ? 'bg-sky-50 border-sky-400 text-sky-950'
                      : selectedAction.resultTone === 'amber'
                        ? 'bg-amber-50 border-amber-400 text-amber-950'
                        : 'bg-rose-50 border-rose-400 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-heading font-extrabold text-sm">
                    {selectedAction.resultTitle}
                  </div>
                  <span className="font-mono font-black text-xs px-2.5 py-1 rounded-full bg-white/80 border border-current shrink-0">
                    {selectedAction.score} điểm
                  </span>
                </div>
                <p>{selectedAction.resultBody}</p>
              </div>
            )}
          </div>

          {/* 4 Choice Branch Cards */}
          <div className={`${isMobile ? '' : 'col-span-7'} grid sm:grid-cols-2 gap-3`}>
            {SAFE_ACTION_BRANCHES.map((b) => {
              const active = selectedAction?.key === b.key;
              const badgeCls =
                b.color === 'rose'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : b.color === 'amber'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : b.color === 'sky'
                      ? 'bg-sky-50 text-sky-800 border-sky-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200';
              return (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => handleSafeAction(b)}
                  className={`p-4 sm:p-5 rounded-3xl border text-left space-y-2.5 transition-all flex flex-col justify-between ${
                    active
                      ? 'bg-white border-indigo-600 ring-2 ring-indigo-300 shadow-soft'
                      : 'bg-white/95 hover:bg-white border-sky-200 hover:border-indigo-400 shadow-card'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-8 h-8 rounded-xl border font-heading font-black text-xs flex items-center justify-center ${badgeCls}`}
                      >
                        {b.key}
                      </span>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Đang chọn</span>
                        </span>
                      )}
                    </div>
                    <div className="font-heading text-sm sm:text-base font-extrabold text-slate-950 leading-snug">
                      {b.title}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{b.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Result Analysis appears cleanly below choices and auto-scrolls into view */}
          {isMobile && selectedAction && (
            <div
              ref={actionResultRef}
              className={`p-4 rounded-3xl border-2 text-xs leading-relaxed space-y-2 shadow-card animate-view-in ${
                selectedAction.resultTone === 'emerald'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : selectedAction.resultTone === 'sky'
                    ? 'bg-sky-50 border-sky-400 text-sky-950'
                    : selectedAction.resultTone === 'amber'
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-rose-50 border-rose-400 text-rose-950'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-heading font-extrabold text-sm">
                  {selectedAction.resultTitle}
                </div>
                <span className="font-mono font-black text-xs px-2.5 py-1 rounded-full bg-white/80 border border-current shrink-0">
                  {selectedAction.score} điểm
                </span>
              </div>
              <p>{selectedAction.resultBody}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
