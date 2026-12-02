import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Volume2, Square, X, ArrowRight, Library } from 'lucide-react';
import { LEARN_TOPICS } from '../data/learnTopics';
import { triggerHaptic } from '../utils/storage';

const ACCENT_MAP = {
  teal: 'bg-teal-100 text-teal-900 border-teal-300',
  sky: 'bg-sky-100 text-sky-900 border-sky-300',
  purple: 'bg-purple-100 text-purple-900 border-purple-300',
  amber: 'bg-amber-100 text-amber-900 border-amber-300',
  rose: 'bg-rose-100 text-rose-900 border-rose-300',
  emerald: 'bg-emerald-100 text-emerald-900 border-emerald-300'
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
  };

  const closeTopic = () => {
    stopSpeech();
    setActiveTopic(null);
    setSelectedOpt(null);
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

  return (
    <div className="space-y-6 animate-view-in">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Phân hệ 01 • Cẩm nang &amp; Tri thức phòng vệ</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            HỌC AN TOÀN{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-700 to-sky-700">
              (SAFE LEARN)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
            6 tình huống nhập vai gay cấn: đọc bối cảnh, chọn cách xử lý và mở khóa bí kíp để rèn
            luyện "hệ miễn dịch số" trước các cạm bẫy trực tuyến.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-300 text-xs text-slate-800">
            Tiến độ:{' '}
            <strong className="font-mono text-base font-black text-teal-800">
              {learnDone.length}/6
            </strong>{' '}
            chuyên đề
          </div>
          <button
            type="button"
            onClick={onOpenScenarios}
            className="px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Library className="w-3.5 h-3.5" />
            <span>Kho 15 Tình huống</span>
          </button>
        </div>
      </div>

      {/* 6 Modules Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {LEARN_TOPICS.map((topic) => {
          const isDone = learnDone.includes(topic.id);
          return (
            <div
              key={topic.id}
              className={`p-5 rounded-3xl bg-white/95 border shadow-card flex flex-col justify-between gap-4 transition ${
                isDone
                  ? 'border-emerald-400 ring-2 ring-emerald-400/30'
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
                  {topic.tipIcon} <strong className="text-slate-950">Ghi nhớ:</strong>{' '}
                  {topic.tipText}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openTopic(topic)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  isDone
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                }`}
              >
                <span>{isDone ? 'Xem lại bài học' : 'Mở bài học & Kiểm tra'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive Lesson Modal */}
      {activeTopic && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={closeTopic}
        >
          <div
            className="bg-white border border-sky-300 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto animate-view-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-sky-200">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                  {activeTopic.badge}
                </span>
                <h3 className="font-heading font-extrabold text-slate-950 text-base sm:text-lg mt-1.5 leading-snug">
                  {activeTopic.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeTopic}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-sky-100 hover:text-slate-950 transition"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={toggleSpeak}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-950 border border-sky-300 text-xs font-bold transition"
            >
              {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{speaking ? 'Dừng nghe' : 'Nghe chuyên đề'}</span>
            </button>

            {/* Scene card */}
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5 text-xs sm:text-sm text-slate-900 leading-relaxed">
              <div className="text-[11px] font-extrabold uppercase text-rose-800">
                {activeTopic.sceneTime}
              </div>
              <p>{activeTopic.sceneIntro}</p>
              {activeTopic.sceneMessages.map((msg, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-white border border-rose-200 italic text-slate-950 shadow-sm"
                >
                  💬 {msg}
                </div>
              ))}
              {activeTopic.sceneOutro && <p className="font-medium">{activeTopic.sceneOutro}</p>}
            </div>

            {/* Quiz */}
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-extrabold text-sky-900 uppercase">
                  🎯 Thử thách phản xạ hoàn thành chuyên đề
                </span>
                <span className="text-slate-600">Chọn 1 đáp án đúng nhất</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-950">{activeTopic.question}</p>

              <div className="space-y-2">
                {activeTopic.options.map((opt) => {
                  const isChosen = selectedOpt?.key === opt.key;
                  const cls = isChosen
                    ? opt.correct
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                      : 'bg-rose-100 border-rose-500 text-rose-950'
                    : 'bg-white hover:bg-sky-100/70 border-sky-200 text-slate-900';
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleChooseOption(opt)}
                      className={`w-full text-left p-3 rounded-xl border text-xs leading-relaxed transition ${cls}`}
                    >
                      <strong className="text-sky-900 mr-1.5">{opt.key}.</strong>
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {selectedOpt && (
                <div
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-2 ${
                    selectedOpt.correct
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-rose-50 border-rose-400 text-rose-950'
                  }`}
                >
                  <div className="font-bold">{selectedOpt.feedback}</div>
                  {selectedOpt.correct ? (
                    <>
                      <div className="p-3 rounded-xl bg-white border border-teal-300 text-slate-900 space-y-1">
                        <div className="font-extrabold text-teal-800">{activeTopic.revealTitle}</div>
                        {activeTopic.revealLines.map((line, i) => (
                          <p key={i} className="text-xs leading-relaxed">
                            {line}
                          </p>
                        ))}
                      </div>
                      <div className="text-[11px] font-bold text-emerald-800">
                        ✓ Đã ghi nhận hoàn thành Chuyên đề {activeTopic.id} vào Safe Track!
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-rose-800">
                      👉 Em hãy thử chọn lại phương án an toàn chuẩn xác nhất nhé!
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeTopic}
                className="flex-1 py-2.5 bg-sky-100 hover:bg-sky-200 text-slate-950 font-bold text-xs rounded-xl border border-sky-300 transition"
              >
                Đóng bài học
              </button>
              {selectedOpt?.correct && (
                <button
                  type="button"
                  onClick={goNextTopic}
                  className="flex-1 py-2.5 bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white font-extrabold text-xs rounded-xl shadow transition"
                >
                  {activeTopic.id < 6
                    ? `Sang Chuyên đề ${activeTopic.id + 1} →`
                    : '🎉 Hoàn tất 6/6 • Chơi Game →'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
