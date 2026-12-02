import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Volume2,
  Square,
  ArrowLeft,
  ArrowRight,
  Library,
  ShieldCheck,
  Lock,
  AlertTriangle,
  Lightbulb,
  Clock,
  Target,
  MessageSquareQuote
} from 'lucide-react';
import { LEARN_TOPICS } from '../data/learnTopics';
import { triggerHaptic } from '../utils/storage';

const ACCENT_MAP = {
  teal: 'bg-teal-50 text-teal-900 border-teal-300',
  sky: 'bg-sky-50 text-sky-900 border-sky-300',
  purple: 'bg-purple-50 text-purple-900 border-purple-300',
  amber: 'bg-amber-50 text-amber-900 border-amber-300',
  rose: 'bg-rose-50 text-rose-900 border-rose-300',
  emerald: 'bg-emerald-50 text-emerald-900 border-emerald-300'
};

export default function LearnView({ learnDone, onCompleteTopic, onGoGames, onOpenScenarios }) {
  const [activeTopic, setActiveTopic] = useState(null);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [speaking, setSpeaking] = useState(false);

  const stopSpeech = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const openTopic = (topic) => {
    triggerHaptic();
    stopSpeech();
    setActiveTopic(topic);
    setSelectedOpt(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeTopic = () => {
    triggerHaptic();
    stopSpeech();
    setActiveTopic(null);
    setSelectedOpt(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSpeak = () => {
    if (!activeTopic) return;
    if (!('speechSynthesis' in window)) {
      alert('Thiết bị chưa hỗ trợ đọc to. Em hãy đọc nội dung trên màn hình nhé.');
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }
    const text = [
      activeTopic.title,
      activeTopic.sceneTime,
      activeTopic.sceneIntro,
      ...activeTopic.sceneMessages,
      activeTopic.sceneOutro,
      'Câu hỏi. ' + activeTopic.question
    ]
      .filter(Boolean)
      .join('. ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.95;
    const viVoice = window.speechSynthesis
      .getVoices()
      .find((v) => (v.lang || '').toLowerCase().startsWith('vi'));
    if (viVoice) utter.voice = viVoice;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleChooseOption = (opt) => {
    triggerHaptic();
    setSelectedOpt(opt);
    if (opt.correct && activeTopic) {
      onCompleteTopic(activeTopic.id);
    }
  };

  const goNextTopic = () => {
    if (!activeTopic) return;
    const next = LEARN_TOPICS.find((t) => t.id === activeTopic.id + 1);
    if (next) {
      openTopic(next);
    } else {
      closeTopic();
      onGoGames();
    }
  };

  const goPrevTopic = () => {
    if (!activeTopic) return;
    const prev = LEARN_TOPICS.find((t) => t.id === activeTopic.id - 1);
    if (prev) openTopic(prev);
  };

  /* ===================================================================== */
  /* FULL-WIDTH 2-COLUMN LESSON STUDIO (replaces cramped modal popup)      */
  /* ===================================================================== */
  if (activeTopic) {
    const isTopicDone = learnDone.includes(activeTopic.id);
    const unlocked = Boolean(selectedOpt?.correct) || isTopicDone;

    return (
      <div className="space-y-5 animate-view-in">
        {/* Top Lesson Control & Topic Switcher Bar */}
        <section className="p-4 sm:p-5 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={closeTopic}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-xs font-bold transition"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
                <span>Tất cả 6 chuyên đề</span>
              </button>
              <span
                className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xl border ${
                  ACCENT_MAP[activeTopic.accent] || ACCENT_MAP.sky
                }`}
              >
                {activeTopic.badge}
              </span>
              {isTopicDone && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Đã hoàn thành</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleSpeak}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                speaking
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700 shadow-sm'
                  : 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-300'
              }`}
            >
              {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Dừng đọc' : 'Nghe chuyên đề'}</span>
            </button>
          </div>

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-3 border-t border-sky-200">
            <h2 className="font-heading text-xl sm:text-2xl font-black text-slate-950 leading-snug">
              {activeTopic.title}
            </h2>

            {/* Quick 6-Topic Stepper */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
              {LEARN_TOPICS.map((t) => {
                const isCurrent = t.id === activeTopic.id;
                const done = learnDone.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTopic(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap flex items-center gap-1 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white border-transparent shadow-sm'
                        : done
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-sky-50/70 hover:bg-sky-100 text-slate-800 border-sky-200'
                    }`}
                  >
                    {done && !isCurrent && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                    <span>CĐ {t.id}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main 2-Column Full-Width Split Workspace */}
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Roleplay Scene + Key Takeaway / Unlocked Secret */}
          <div className="lg:col-span-6 space-y-5">
            {/* Roleplay Scene Card */}
            <article className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-rose-200 shadow-card space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-rose-100">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-800 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeTopic.sceneTime.replace(/^[^\p{L}\p{N}]+\s*/u, '')}</span>
                </span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Bối cảnh nhập vai
                </span>
              </div>

              <p className="text-sm text-slate-800 leading-relaxed">{activeTopic.sceneIntro}</p>

              <div className="space-y-3">
                {activeTopic.sceneMessages.map((msg, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-rose-50/55 border border-rose-200 p-4 space-y-2 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-rose-200/70 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-bold text-rose-800">
                        <MessageSquareQuote className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>
                          {activeTopic.sceneMessages.length > 1
                            ? `Tin nhắn #${i + 1}`
                            : 'Lời nói / Tin nhắn đối tượng'}
                        </span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-rose-200 text-rose-700">
                        Tình huống
                      </span>
                    </div>
                    <p className="text-sm text-slate-950 font-medium leading-relaxed">
                      “{msg}”
                    </p>
                  </div>
                ))}
              </div>

              {activeTopic.sceneOutro && (
                <p className="text-sm font-bold text-slate-950 pt-1 leading-relaxed">
                  {activeTopic.sceneOutro}
                </p>
              )}
            </article>

            {/* Unlocked Defense Playbook OR Locked Hint */}
            {unlocked ? (
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-white border-2 border-emerald-400 shadow-card space-y-3 animate-view-in">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>Bí kíp phòng vệ đã mở khóa</span>
                </div>
                <h3 className="font-heading text-base sm:text-lg font-black text-slate-950">
                  {activeTopic.revealTitle.replace(/^[^\p{L}\p{N}]+\s*/u, '')}
                </h3>
                <div className="space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {activeTopic.revealLines.map((line, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-2xl bg-white/90 border border-emerald-200 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-sky-50/90 border border-sky-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-sky-900">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>Gợi ý ghi nhớ nhanh</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  {activeTopic.tipText}
                </p>
                <div className="pt-2 border-t border-sky-200 flex items-center gap-2 text-[11px] text-slate-600 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                  <span>
                    Trả lời đúng thử thách phản xạ ở cột bên phải để mở khóa trọn bộ bí kíp phòng vệ
                    và ghi nhận hoàn thành chuyên đề.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Interactive Reflection Quiz + Feedback + Next Controls */}
          <div className="lg:col-span-6 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-sky-200">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-900">
                <Target className="w-4 h-4 text-sky-700" />
                <span>Thử thách phản xạ</span>
              </div>
              <span className="text-[11px] font-bold text-slate-600 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full">
                Chọn 1 đáp án đúng nhất
              </span>
            </div>

            <h3 className="font-heading text-base sm:text-lg font-extrabold text-slate-950 leading-snug">
              {activeTopic.question}
            </h3>

            <div className="space-y-2.5">
              {activeTopic.options.map((opt) => {
                const isChosen = selectedOpt?.key === opt.key;
                const cls = isChosen
                  ? opt.correct
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200'
                    : 'bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-200'
                  : 'bg-sky-50/50 hover:bg-sky-50 border-sky-200 hover:border-sky-400 text-slate-900';
                const badgeCls = isChosen
                  ? opt.correct
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-white text-sky-900 border-sky-300';
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleChooseOption(opt)}
                    className={`flex items-start gap-3 w-full text-left p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed transition ${cls}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-xl border font-heading font-black text-xs flex items-center justify-center shrink-0 ${badgeCls}`}
                    >
                      {opt.key}
                    </span>
                    <span className="font-medium">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {selectedOpt && (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-2 animate-view-in ${
                  selectedOpt.correct
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-rose-50 border-rose-400 text-rose-950'
                }`}
              >
                <div className="flex items-start gap-2 font-bold">
                  {selectedOpt.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  )}
                  <span>{selectedOpt.feedback}</span>
                </div>
                {selectedOpt.correct ? (
                  <div className="text-xs font-bold text-emerald-800 pl-6">
                    Đã ghi nhận hoàn thành Chuyên đề {activeTopic.id} vào Tiến trình cá nhân!
                  </div>
                ) : (
                  <div className="text-xs text-rose-800 pl-6">
                    Hãy đọc lại tình huống bên trái và thử chọn phương án an toàn hơn nhé.
                  </div>
                )}
              </div>
            )}

            {/* Bottom Navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-sky-200">
              <button
                type="button"
                onClick={activeTopic.id > 1 ? goPrevTopic : closeTopic}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-900 font-bold text-xs transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{activeTopic.id > 1 ? `Chuyên đề ${activeTopic.id - 1}` : 'Danh sách'}</span>
              </button>

              {unlocked && (
                <button
                  type="button"
                  onClick={goNextTopic}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white font-extrabold text-xs shadow-md transition"
                >
                  <span>
                    {activeTopic.id < 6
                      ? `Sang Chuyên đề ${activeTopic.id + 1}`
                      : 'Hoàn tất 6/6 • Chơi Thử thách số'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ===================================================================== */
  /* 6 MODULES OVERVIEW GRID                                               */
  /* ===================================================================== */
  return (
    <div className="space-y-5 animate-view-in">
      {/* Compact mobile progress & scenarios shortcut */}
      <div className="lg:hidden flex items-center justify-between gap-2">
        <div className="px-3 py-1.5 rounded-xl bg-white/95 border border-sky-200 text-xs text-slate-800">
          Tiến độ:{' '}
          <strong className="font-mono font-black text-teal-800">{learnDone.length}/6</strong>
        </div>
        <button
          type="button"
          onClick={onOpenScenarios}
          className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold flex items-center gap-1.5 transition"
        >
          <Library className="w-3.5 h-3.5 text-amber-700" />
          <span>Kho 15 tình huống</span>
        </button>
      </div>

      {/* 6 Modules Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {LEARN_TOPICS.map((topic) => {
          const isDone = learnDone.includes(topic.id);
          return (
            <div
              key={topic.id}
              className={`p-5 rounded-3xl bg-white/95 border shadow-card flex flex-col justify-between gap-4 transition hover:-translate-y-0.5 ${
                isDone
                  ? 'border-emerald-400 ring-2 ring-emerald-400/25'
                  : 'border-sky-200 hover:border-sky-400'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                      ACCENT_MAP[topic.accent] || ACCENT_MAP.sky
                    }`}
                  >
                    {topic.tag}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Hoàn thành
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-600 font-medium">{topic.duration}</span>
                  )}
                </div>

                <h3 className="font-heading font-extrabold text-slate-950 text-base leading-snug">
                  {topic.title}
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{topic.summary}</p>

                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-[11px] text-slate-800 leading-relaxed">
                  <strong className="text-slate-950">Ghi nhớ:</strong> {topic.tipText}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openTopic(topic)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  isDone
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white shadow-sm'
                }`}
              >
                <span>{isDone ? 'Xem lại bài học' : 'Mở bài học & Kiểm tra'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
