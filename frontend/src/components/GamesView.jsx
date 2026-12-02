import React, { useRef, useState } from 'react';
import { Gamepad2, Flag, Scale, Flashlight, Shield, RotateCcw } from 'lucide-react';
import {
  ESCAPE_DOORS,
  MAZE_POINTS,
  RED_FLAG_MESSAGES,
  SAFE_ACTION_BRANCHES
} from '../data/games';
import { logActivity, triggerHaptic } from '../utils/storage';

const MAZE_MAX = ESCAPE_DOORS.length * 4;

export default function GamesView({ onUpdateGameScore }) {
  const [activeGame, setActiveGame] = useState(1);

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

  // --- GAME 2: RED FLAG DETECTOR ---
  const [foundFlags, setFoundFlags] = useState([]);
  const [flagFeedback, setFlagFeedback] = useState({
    tone: 'sky',
    title: '💡 Thợ săn cờ đỏ:',
    body: 'Chạm vào các tin nhắn có dấu hiệu đáng ngờ ở trên để bóc trần thủ đoạn kẻ xấu!'
  });

  // --- GAME 3: SAFE ACTION ---
  const [selectedAction, setSelectedAction] = useState(null);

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

  const handleEscapeChoice = (c) => {
    if (choiceDone || deadKeys.includes(c.key)) return;
    triggerHaptic();
    if (!c.correct) {
      setDoorMistakes((m) => m + 1);
      setTraps((t) => t + 1);
      setDeadKeys((prev) => [...prev, c.key]);
      setChoiceFeedback({
        ok: false,
        title: '⛔ NGÕ CỤT',
        text: c.feedback,
        sub: '↩️ Quay lại ngã rẽ và chọn lối khác.'
      });
      triggerShake();
      return;
    }

    const pts = Math.max(0, [3, 2, 1][Math.min(doorMistakes, 2)] - (clueUsed ? 1 : 0));
    setEnergy((e) => e + pts);
    setChoiceDone(true);
    setChoiceFeedback({
      ok: true,
      title: `✅ GIẢI ĐÚNG TÌNH HUỐNG • +${pts} NĂNG LƯỢNG`,
      text: c.feedback,
      skill: door.skill
    });
    setTimeout(() => shieldRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150);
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
          ? '⚡ Chưa đến lượt việc này. Việc gì cần làm trước?'
          : '⚡ Lá chắn bị nứt! Cách này chưa bảo vệ được an toàn. Thử lại.'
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
    setTimeout(() => roomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const handleRedFlagClick = (item) => {
    triggerHaptic();
    if (!item.isFlag) {
      setFlagFeedback({
        tone: 'amber',
        title: '🔎 Gợi ý phân tích:',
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
        title: `✓ BẮT ĐƯỢC CỜ ĐỎ ${item.id}:`,
        body: `${item.reason}! Đây là dấu hiệu thao túng nguy hiểm. (+20 điểm)`
      });
    } else {
      setFlagFeedback({
        tone: 'sky',
        title: '🚩 Đã nhận diện:',
        body: item.reason
      });
    }
  };

  const handleSafeAction = (branch) => {
    triggerHaptic();
    setSelectedAction(branch);
    onUpdateGameScore('action', branch.score);
    logActivity('SAFE_ACTION_PLAYED', `Thực hành nhánh ${branch.key}`);
  };

  const finalPercent = Math.round((energy * 100) / MAZE_MAX);
  const rankLabel =
    finalPercent === 100
      ? '🏆 LÁ CHẮN THÉP'
      : finalPercent >= 80
        ? '🛡️ LÁ CHẮN TỈNH TÁO'
        : '🌱 LÁ CHẮN ĐANG LỚN';

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header & Game Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Phân hệ 02 • Trải nghiệm tương tác đồng đẳng</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            THỬ THÁCH{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-700 via-indigo-700 to-purple-700">
              (SAFE GAME)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
            3 trò chơi nhập vai thực chiến: Thoát khỏi mê cung thao túng 7 cửa, Săn tìm cờ đỏ tâm
            lý và Rèn luyện quyết định ứng biến tức thì.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1.5 bg-sky-100 rounded-2xl border border-sky-300 shrink-0">
          {[
            { id: 1, label: '1. Mê cung 7 cửa', icon: Gamepad2 },
            { id: 2, label: '2. Red Flag', icon: Flag },
            { id: 3, label: '3. Safe Action', icon: Scale }
          ].map((tab) => {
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-800 hover:bg-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GAME 1: ESCAPE ROOM */}
      {activeGame === 1 && (
        <div
          className={`rounded-3xl bg-gradient-to-b from-sky-100 via-blue-50 to-white border-2 border-sky-300 shadow-soft p-5 sm:p-7 ${
            shaking ? 'animate-trap ring-4 ring-rose-400/50' : ''
          }`}
        >
          <div className="max-w-3xl mx-auto">
            {!started ? (
              <div className="text-center space-y-4 py-4">
                <div className="text-5xl">👁️</div>
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-amber-800">
                  HỒ SƠ MẬT • CHƯA CÓ LỜI GIẢI
                </div>
                <h2 className="font-heading text-2xl sm:text-4xl font-black text-slate-950">
                  MÊ CUNG THAO TÚNG
                </h2>
                <p className="text-xs sm:text-sm text-slate-800 max-w-lg mx-auto leading-relaxed">
                  Nửa đêm, điện thoại bạn nhận một tin nhắn không tên:
                  <br />
                  <strong className="text-slate-950">
                    "Trong mê cung này, thứ trông an toàn nhất có thể là cái bẫy. Bạn có dám bước
                    vào?"
                  </strong>
                </p>
                <div className="max-w-lg mx-auto p-4 rounded-2xl bg-white/95 border border-sky-200 text-xs text-slate-800 space-y-1.5 text-left shadow-sm">
                  <div>🏰 3 tầng, 7 cửa: Tự vệ → Lá chắn bạn bè → Thử thách khó</div>
                  <div>
                    ⚔️ Mỗi cửa 2 ải: <strong>nhìn thấu bẫy</strong> rồi{' '}
                    <strong>bật lá chắn</strong>
                  </div>
                  <div>
                    🛡️ Ải 1: đúng ngay +3, sai 1 lần +2, sai từ 2 lần +1; dùng đèn pin 🔦 trừ 1
                  </div>
                  <div>✨ Ải 2: không sai lần nào +1 năng lượng</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic();
                    setStarted(true);
                  }}
                  className="px-7 py-3.5 rounded-full bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/25 transition active:scale-95"
                >
                  BƯỚC VÀO MÊ CUNG →
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* HUD */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-900 bg-white/90 px-4 py-2.5 rounded-2xl border border-sky-200">
                  <span>
                    Cửa {door.door}/{ESCAPE_DOORS.length}
                  </span>
                  <span className="text-sky-800">
                    🛡️ Năng lượng: {energy}/{MAZE_MAX}
                  </span>
                  <span className="text-rose-700">🪤 Bẫy đã dính: {traps}</span>
                </div>

                {/* SVG Maze Map */}
                <div className="bg-white/80 rounded-2xl border border-sky-200 p-2">
                  <svg viewBox="0 0 500 110" className="w-full h-auto max-h-24">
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
                            fill={done ? '#dcfce7' : here ? '#fef3c7' : '#f1f5f9'}
                            stroke={done ? '#059669' : here ? '#d97706' : '#94a3b8'}
                            strokeWidth="3"
                          />
                          <text x={x} y={y + 6} textAnchor="middle" fontSize="15">
                            {done ? '🔓' : here ? '🔦' : '❔'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Secret Code Bar */}
                <div>
                  <div className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider mb-1.5">
                    🔐 Mật thư giải mã
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {ESCAPE_DOORS.map((d, i) => {
                      const on = i < openedCount;
                      return (
                        <div
                          key={d.door}
                          className={`py-2 px-1 rounded-xl text-center text-[10px] sm:text-xs font-extrabold border transition ${
                            on
                              ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-sm'
                              : 'bg-white border-dashed border-sky-400 text-sky-700'
                          }`}
                        >
                          {on ? d.code : '???'}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Current Door Room */}
                <div
                  ref={roomRef}
                  className="bg-white border border-sky-300 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
                >
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                      {door.tier} • 📍 {door.place}
                    </div>
                    <h3 className="font-heading font-extrabold text-slate-950 text-lg sm:text-xl mt-1">
                      {door.title}
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm text-slate-900 leading-relaxed">
                    {door.story
                      .split('\n')
                      .filter(Boolean)
                      .map((line, i) =>
                        line.startsWith('💬') ? (
                          <p
                            key={i}
                            className="p-3 rounded-2xl rounded-tl-sm bg-sky-50 border border-sky-200 font-medium text-slate-950 mr-4"
                          >
                            {line}
                          </p>
                        ) : (
                          <p key={i}>{line}</p>
                        )
                      )}
                  </div>

                  {!choiceDone && !clueUsed && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setClueUsed(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-400 text-amber-950 text-xs font-bold transition"
                    >
                      <Flashlight className="w-3.5 h-3.5" />
                      <span>Bật đèn pin soi manh mối (−1 năng lượng)</span>
                    </button>
                  )}

                  {clueUsed && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-400 text-xs text-amber-950 font-medium">
                      🔦 <strong>Manh mối:</strong> {door.clue}
                    </div>
                  )}

                  {/* Choices */}
                  <div className="grid gap-2.5">
                    {door.choices.map((c) => {
                      const isDead = deadKeys.includes(c.key);
                      const isOpen = choiceDone && c.correct;
                      const cls = isOpen
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : isDead
                          ? 'bg-rose-50 border-rose-400 text-rose-900 opacity-80'
                          : 'bg-sky-50/70 hover:bg-sky-100 border-sky-200 hover:border-sky-500 text-slate-950';
                      return (
                        <button
                          key={c.key}
                          type="button"
                          disabled={choiceDone || isDead}
                          onClick={() => handleEscapeChoice(c)}
                          className={`flex items-start gap-3 w-full text-left p-3.5 rounded-2xl border text-xs sm:text-sm transition ${cls}`}
                        >
                          <span className="w-7 h-7 rounded-full bg-white border border-sky-400 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                            {c.key}
                          </span>
                          <span className="leading-relaxed">{c.text}</span>
                        </button>
                      );
                    })}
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
                      <div className="text-[11px] font-extrabold uppercase tracking-wider">
                        {choiceFeedback.title}
                      </div>
                      <div className="font-bold">{choiceFeedback.text}</div>
                      {choiceFeedback.sub && <div>{choiceFeedback.sub}</div>}
                      {choiceFeedback.skill && (
                        <p className="pt-1">
                          🔑 <strong>Chìa khóa:</strong> {choiceFeedback.skill}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Stage 2: Shield Activation */}
                  {choiceDone && (
                    <div
                      ref={shieldRef}
                      className="p-4 sm:p-5 rounded-2xl bg-sky-100/75 border-2 border-sky-400 space-y-3"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-900">
                        <Shield className="w-4 h-4" />
                        <span>BẬT LÁ CHẮN: {door.shield.name.toUpperCase()}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-950">
                        {door.shield.ask}
                      </p>

                      <div className="grid gap-2">
                        {(door.shield.steps ? door.shield.order : door.shield.options.map((_, i) => i)).map(
                          (optIdx) => {
                            const label = (door.shield.steps || door.shield.options)[optIdx];
                            const isDead = shieldDead.includes(optIdx);
                            const stepBadge = shieldStepOrderDone[optIdx];
                            const isSolvedOption =
                              (doorSolved && !door.shield.steps && optIdx === door.shield.answer) ||
                              Boolean(stepBadge);
                            const cls = isSolvedOption
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                              : isDead
                                ? 'bg-rose-50 border-rose-400 text-rose-900 opacity-80'
                                : 'bg-white hover:bg-sky-50 border-sky-300 text-slate-950';
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={doorSolved || isDead || Boolean(stepBadge)}
                                onClick={() => handleShieldAnswer(optIdx)}
                                className={`flex items-start gap-3 w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition ${cls}`}
                              >
                                <span className="w-7 h-7 rounded-full bg-sky-100 border border-sky-400 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                                  {door.shield.steps ? stepBadge || '?' : '◆'}
                                </span>
                                <span className="leading-relaxed">{label}</span>
                              </button>
                            );
                          }
                        )}
                      </div>

                      {shieldMsg && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900">
                          {shieldMsg}
                        </div>
                      )}

                      {doorSolved && (
                        <div className="space-y-3 pt-1">
                          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-400 text-emerald-950 text-xs sm:text-sm space-y-1.5">
                            <div className="text-[11px] font-extrabold uppercase text-emerald-800">
                              🔓 CỬA ĐÃ MỞ • THƯỞNG +{doorBonus} NĂNG LƯỢNG
                            </div>
                            <div className="font-bold">Kỹ năng mới: {door.shield.name}</div>
                            <p>{door.shield.guide}</p>
                            <div>
                              🧩 Mảnh mật thư:{' '}
                              <strong className="text-amber-900">{door.code}</strong>
                            </div>
                          </div>

                          {isLastDoor && (
                            <>
                              <div className="p-4 rounded-2xl bg-white border-2 border-amber-400 text-center space-y-1">
                                <div className="text-[11px] font-extrabold uppercase text-amber-800">
                                  MẬT THƯ ĐÃ GIẢI
                                </div>
                                <div className="font-heading text-lg sm:text-xl font-black text-slate-950">
                                  “TỈNH TÁO • LÊN TIẾNG • LÀ LÁ CHẮN”
                                </div>
                                <div className="font-bold text-sky-900">{rankLabel}</div>
                                <div className="text-xs text-slate-700">
                                  Quy đổi: <strong>{finalPercent}/100</strong> • Số lần dính bẫy:{' '}
                                  <strong>{traps}</strong>
                                </div>
                              </div>
                              <div className="p-4 rounded-2xl bg-white border border-sky-200 text-xs text-slate-800 space-y-1.5">
                                <div className="font-extrabold text-sky-900 uppercase text-[11px]">
                                  📘 Sổ tay Lá chắn của bạn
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
                            </>
                          )}

                          <div className="text-center">
                            <button
                              type="button"
                              onClick={handleNextDoor}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition"
                            >
                              {isLastDoor && <RotateCcw className="w-4 h-4" />}
                              <span>
                                {isLastDoor
                                  ? 'Khám phá lại mê cung'
                                  : 'Tiến vào cửa tiếp theo →'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GAME 2: RED FLAG DETECTOR */}
      {activeGame === 2 && (
        <div className="p-5 sm:p-8 rounded-3xl bg-white/95 border border-sky-300 shadow-card">
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-sky-200">
              <div>
                <span className="text-[11px] font-extrabold text-sky-800 uppercase tracking-wider">
                  Trò chơi 2
                </span>
                <h2 className="font-heading text-lg sm:text-xl font-extrabold text-slate-950">
                  RED FLAG DETECTOR – Săn Tìm Dấu Hiệu Nguy Cơ
                </h2>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs text-slate-600">Đã phát hiện:</span>
                <div className="text-base font-black text-rose-700">{foundFlags.length}/5 Cờ đỏ</div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700">
              👉 <strong>Hướng dẫn:</strong> Đọc đoạn tin nhắn giả lập dưới đây và{' '}
              <strong>chạm/bấm trực tiếp</strong> vào các tin nhắn em nghi ngờ có dấu hiệu "Cờ đỏ"
              để bắt bẫy thao túng:
            </p>

            {/* Simulated Chat Phone */}
            <div className="max-w-md mx-auto p-4 rounded-3xl bg-sky-50 border-2 border-sky-300 shadow-inner space-y-3">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-sky-200 text-xs">
                <div className="w-8 h-8 rounded-full bg-sky-200 text-sky-900 flex items-center justify-center font-bold">
                  👤
                </div>
                <div>
                  <div className="font-bold text-slate-950">Người quen lạ (Nick ẩn danh)</div>
                  <div className="text-[10px] text-teal-700 font-semibold">Đang hoạt động</div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                {RED_FLAG_MESSAGES.map((m) => {
                  const flagged = m.isFlag && foundFlags.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleRedFlagClick(m)}
                      className={`block w-[92%] text-left p-3 rounded-2xl rounded-tl-sm border leading-relaxed transition ${
                        flagged
                          ? 'bg-rose-100 border-rose-500 text-rose-950 font-medium shadow-sm'
                          : 'bg-white hover:bg-sky-100/70 border-sky-200 text-slate-900'
                      }`}
                    >
                      {flagged && <span className="mr-1">🚩</span>}
                      {m.text}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                flagFeedback.tone === 'emerald'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : flagFeedback.tone === 'amber'
                    ? 'bg-amber-50 border-amber-400 text-amber-950'
                    : 'bg-sky-50 border-sky-300 text-slate-900'
              }`}
            >
              <strong>{flagFeedback.title}</strong> {flagFeedback.body}
            </div>
          </div>
        </div>
      )}

      {/* GAME 3: CHOOSE YOUR SAFE ACTION */}
      {activeGame === 3 && (
        <div className="p-5 sm:p-8 rounded-3xl bg-white/95 border border-sky-300 shadow-card">
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-sky-200">
              <div>
                <span className="text-[11px] font-extrabold text-purple-800 uppercase tracking-wider">
                  Trò chơi 3
                </span>
                <h2 className="font-heading text-lg sm:text-xl font-extrabold text-slate-950">
                  CHOOSE YOUR SAFE ACTION – Quyết Định An Toàn
                </h2>
              </div>
              <span className="text-xs bg-purple-100 text-purple-900 border border-purple-300 px-2.5 py-1 rounded-xl font-bold shrink-0">
                Mô phỏng đa nhánh
              </span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
              <h3 className="text-sm font-extrabold text-slate-950">
                🎭 Tình huống mô phỏng: Kẻ lạ gạ gặp mặt tặng quà
              </h3>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                Một người quen qua game online gửi tặng em một chiếc điện thoại iPhone mới tinh và
                dặn:{' '}
                <em>
                  "Anh đang ở khách sạn gần trường em. Em ra nhận quà đi, chỉ có 2 anh em mình
                  thôi. Nhớ đừng kể cho bố mẹ hay bạn bè kẻo bị mắng nhé!"
                </em>
                . Em sẽ quyết định thế nào?
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {SAFE_ACTION_BRANCHES.map((b) => {
                const active = selectedAction?.key === b.key;
                const titleColor =
                  b.color === 'rose'
                    ? 'text-rose-800'
                    : b.color === 'amber'
                      ? 'text-amber-800'
                      : b.color === 'sky'
                        ? 'text-sky-800'
                        : 'text-emerald-800';
                return (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => handleSafeAction(b)}
                    className={`p-4 rounded-2xl border text-left space-y-1.5 transition ${
                      active
                        ? 'bg-sky-100 border-sky-600 ring-2 ring-sky-500/30 shadow-sm'
                        : 'bg-sky-50/70 hover:bg-sky-100 border-sky-200'
                    }`}
                  >
                    <div className={`text-xs sm:text-sm font-extrabold ${titleColor}`}>{b.title}</div>
                    <p className="text-xs text-slate-700 leading-relaxed">{b.desc}</p>
                  </button>
                );
              })}
            </div>

            {selectedAction && (
              <div
                className={`p-5 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-1.5 ${
                  selectedAction.resultTone === 'emerald'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : selectedAction.resultTone === 'sky'
                      ? 'bg-sky-50 border-sky-400 text-sky-950'
                      : selectedAction.resultTone === 'amber'
                        ? 'bg-amber-50 border-amber-400 text-amber-950'
                        : 'bg-rose-50 border-rose-400 text-rose-950'
                }`}
              >
                <div className="font-extrabold">{selectedAction.resultTitle}</div>
                <p>{selectedAction.resultBody}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
