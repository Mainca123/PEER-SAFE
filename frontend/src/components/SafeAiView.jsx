import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  AI_DEFAULT_REPLY,
  AI_KNOWLEDGE_RULES,
  AI_QUICK_PROMPTS,
  AI_QUIZ_OPTIONS
} from '../data/safeAi';
import { triggerHaptic } from '../utils/storage';

const INITIAL_MESSAGES = [
  {
    sender: 'ai',
    text: 'Mình là SAFE AI. Mình có thể giúp bạn học cách nhận diện tình huống giả định và tìm người hỗ trợ. Đừng nhập tên thật, địa chỉ, số điện thoại, mật khẩu, mã OTP, ảnh riêng tư hoặc thông tin nhận dạng. Nếu bạn đang gặp nguy hiểm ngay lúc này, hãy tìm người lớn đáng tin cậy/giáo viên ngay và sử dụng kênh khẩn cấp của nhà trường.'
  }
];

export default function SafeAiView() {
  const [quizChoice, setQuizChoice] = useState('');
  const [quizResult, setQuizResult] = useState(null);

  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkQuiz = () => {
    triggerHaptic();
    if (!quizChoice) {
      setQuizResult({
        tone: 'amber',
        title: 'Chưa chọn phương án',
        text: 'Vui lòng chọn một phương án A, B, C hoặc D để kiểm tra.'
      });
      return;
    }
    if (quizChoice === 'B') {
      setQuizResult({
        tone: 'emerald',
        title: '✓ PHÂN TÍCH TỪ SAFE AI:',
        text: 'Phương án B là quyết định an toàn chuẩn mực 100%! Em không bao giờ cần gửi ảnh riêng tư để chứng minh sự tin tưởng. Việc lưu thông tin và tìm người lớn đáng tin cậy hỗ trợ là lá chắn tốt nhất.'
      });
    } else {
      setQuizResult({
        tone: 'rose',
        title: '⚠️ PHÂN TÍCH TỪ SAFE AI:',
        text: 'Phương án này tiềm ẩn rủi ro rất cao! Kẻ xấu thường dùng lời hứa "không kể với ai" để đánh lừa cảm xúc. Khi có ảnh riêng tư, chúng sẽ quay sang tống tiền em. Hãy chọn phương án B để bảo vệ mình.'
      });
    }
  };

  const sendMessage = (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    triggerHaptic();
    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');

    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = AI_DEFAULT_REPLY;
      for (const rule of AI_KNOWLEDGE_RULES) {
        if (rule.keys.some((k) => lower.includes(k))) {
          reply = rule.reply;
          break;
        }
      }
      setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
    }, 300);
  };

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <div className="bg-white/90 border border-sky-300 rounded-3xl p-5 sm:p-6 shadow-card space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-purple-800">
          <Bot className="w-3.5 h-3.5" />
          <span>Phân hệ 03 • Điểm nhấn sáng tạo số</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
          TRỢ LÝ AI{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-700 via-fuchsia-700 to-indigo-700">
            (SAFE AI)
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
          Trợ lý AI đồng hành được kiểm duyệt nghiêm ngặt, hỗ trợ giải thích các thủ thuật thao
          túng tâm lý và định hướng tìm kiếm sự trợ giúp an toàn.
        </p>
      </div>

      {/* Safety Notice */}
      <div className="p-4 rounded-2xl bg-purple-50 border border-purple-300 text-xs text-slate-800 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div>
          <strong className="text-purple-900">Yêu cầu an toàn đối với SAFE AI:</strong>
          <p className="mt-0.5 leading-relaxed">
            Không cho AI tự chẩn đoán học sinh là nạn nhân hay xác định một người là tội phạm.
            Không yêu cầu nhập tên thật, địa chỉ, số điện thoại, hình ảnh riêng tư. AI chỉ sử dụng
            tình huống giả định đã kiểm duyệt và luôn kết nối đến người hỗ trợ thật.
          </p>
        </div>
      </div>

      {/* 2 Columns */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Practice Quiz */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
              <span className="font-heading font-extrabold text-slate-950 text-sm">
                SAFE AI – Tình huống luyện tập
              </span>
            </div>
            <span className="text-[10px] font-bold bg-teal-100 text-teal-900 border border-teal-300 px-2.5 py-0.5 rounded-full">
              Mô phỏng
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-900 leading-relaxed font-semibold">
            "Một người bạn mới quen trên mạng nói rằng rất quý em, muốn em gửi ảnh riêng tư và hứa
            sẽ không kể với ai. Em sẽ làm gì?"
          </p>

          <div className="space-y-2 text-xs">
            {AI_QUIZ_OPTIONS.map((opt) => (
              <label
                key={opt.key}
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                  quizChoice === opt.key
                    ? 'bg-sky-100 border-sky-500 text-slate-950 font-semibold'
                    : 'bg-sky-50/70 hover:bg-sky-100/70 border-sky-200 text-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="aiOption"
                  value={opt.key}
                  checked={quizChoice === opt.key}
                  onChange={() => setQuizChoice(opt.key)}
                  className="mt-0.5 accent-sky-600"
                />
                <span className="leading-relaxed">{opt.text}</span>
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={checkQuiz}
            className="w-full py-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow transition flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Kiểm tra lựa chọn</span>
          </button>

          {quizResult && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed ${
                quizResult.tone === 'emerald'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : quizResult.tone === 'amber'
                    ? 'bg-amber-50 border-amber-400 text-amber-950'
                    : 'bg-rose-50 border-rose-400 text-rose-950'
              }`}
            >
              <strong>{quizResult.title}</strong> {quizResult.text}
            </div>
          )}
        </div>

        {/* Right: Chat Sandbox */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-sky-200">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <span className="font-heading font-extrabold text-slate-950 text-sm">
                SAFE AI Sandbox: Hỏi đáp tình huống
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-600">Theo kịch bản</span>
          </div>

          <div className="h-72 overflow-y-auto space-y-3 p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs">
            {messages.map((m, idx) =>
              m.sender === 'ai' ? (
                <div key={idx} className="flex items-start gap-2.5 max-w-[92%]">
                  <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                    AI
                  </div>
                  <div className="p-3 rounded-2xl rounded-tl-sm bg-white border border-sky-200 text-slate-900 leading-relaxed shadow-sm">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={idx} className="flex items-start gap-2 max-w-[85%] ml-auto justify-end">
                  <div className="bg-sky-600 text-white font-medium p-3 rounded-2xl rounded-tr-sm shadow-sm leading-relaxed">
                    {m.text}
                  </div>
                  <div className="w-6 h-6 rounded-full bg-sky-200 text-sky-900 flex items-center justify-center font-bold text-[9px] shrink-0">
                    HS
                  </div>
                </div>
              )
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {AI_QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => sendMessage(q.text)}
                className="px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-slate-900 font-semibold border border-sky-300 transition"
              >
                {q.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi SAFE AI về tình huống giả định (không nhập thông tin cá nhân)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950 placeholder-slate-500 focus:outline-none focus:border-purple-600 focus:bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
