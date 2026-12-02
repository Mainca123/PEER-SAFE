import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  LogOut,
  RefreshCw,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  BookOpen,
  Users,
  ClipboardList,
  Lock,
  Inbox,
  CheckCircle2,
  Award,
  Activity,
  Bot,
  FileText,
  KeyRound,
  Paperclip
} from 'lucide-react';
import { STORAGE_KEYS, apiUrl, safeDataImage, triggerHaptic } from '../utils/storage';

const csvSafe = (v) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);
const excelText = (v) => '="' + String(v == null ? '' : v).replace(/["\r\n]/g, '') + '"';

function downloadCsvFile(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const AMBASSADORS = [
  { id: 1, code: 'ĐS-01', studentCode: 'HS-0001', title: 'Đại sứ ĐS-01', role: 'Hạt nhân NCKH • Phụ trách Tổ 1', highlight: true },
  { id: 2, code: 'ĐS-02', studentCode: 'HS-0002', title: 'Đại sứ ĐS-02', role: 'Hạt nhân NCKH • Hỗ trợ Web App Tổ 1', highlight: true },
  { id: 3, code: 'ĐS-03', studentCode: 'HS-0008', title: 'Đại sứ ĐS-03', role: 'Đại sứ Tổ 2 • Sơ cứu cảm xúc', highlight: false },
  { id: 4, code: 'ĐS-04', studentCode: 'HS-0015', title: 'Đại sứ ĐS-04', role: 'Đại sứ Tổ 3 • Điều phối 15 Thẻ vi mô', highlight: false },
  { id: 5, code: 'ĐS-05', studentCode: 'HS-0021', title: 'Đại sứ ĐS-05', role: 'Đại sứ Tổ 4 • Kết nối Tổ tư vấn', highlight: false },
  { id: 6, code: 'ĐS-06', studentCode: 'HS-0027', title: 'Đại sứ ĐS-06', role: 'Đại sứ Khu Nội trú • Giám sát an toàn', highlight: false }
];

export default function AdminPage({ onNavigate }) {
  const [isAuth, setIsAuth] = useState(
    () =>
      sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true' &&
      Boolean(sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN))
  );
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState(1); // 1: SOS, 3: Materials, 4: Ambassadors, 5: Progress/Logs
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [reports, setReports] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [progressMap, setProgressMap] = useState({});
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const authFetch = (path, opts = {}) => {
    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
    const headers = { ...(opts.headers || {}) };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(apiUrl(path), { ...opts, headers });
  };

  const loadData = async () => {
    setRefreshing(true);
    try {
      const [rRes, pRes, lRes] = await Promise.all([
        authFetch('/api/reports'),
        authFetch('/api/progress'),
        authFetch('/api/logs')
      ]);
      if (rRes.status === 401) {
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
        setIsAuth(false);
        return;
      }
      if (rRes.ok) {
        const repData = (await rRes.json()) || {};
        setReports(repData);
        const drafts = {};
        Object.keys(repData).forEach((k) => {
          drafts[k] = repData[k].note || '';
        });
        setNoteDrafts(drafts);
      }
      if (pRes.ok) setProgressMap((await pRes.json()) || {});
      if (lRes.ok) setLogs((await lRes.json()) || []);
    } catch {} finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAuth) loadData();
  }, [isAuth]);

  const selectTab = (tabId) => {
    triggerHaptic();
    setActiveTab(tabId);
    if (tabId === 1 || tabId === 5) loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const r = await fetch(apiUrl('/api/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: loginUser.trim(), pass: loginPass })
      });
      const d = r.ok ? await r.json() : null;
      if (d?.token) {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, d.token);
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
        setIsAuth(true);
        setLoggingIn(false);
        return;
      }
    } catch {}
    setLoggingIn(false);
    setLoginError('Sai tên đăng nhập hoặc mật khẩu quản trị!');
  };

  const handleLogout = () => {
    if (!window.confirm('Thầy/cô có chắc chắn muốn đăng xuất khỏi Cổng Quản Trị?')) return;
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
    setIsAuth(false);
  };

  const updateStep = async (code, step) => {
    const statusMap = {
      1: 'Đã tiếp nhận',
      2: 'Đang đánh giá rủi ro',
      3: 'Đang ổn định cảm xúc, hỗ trợ em',
      4: 'Đã báo cáo chuyển cấp xử lý'
    };
    const nextNote = noteDrafts[code] ?? reports[code]?.note ?? '';
    setReports((prev) => ({
      ...prev,
      [code]: { ...prev[code], step, status: statusMap[step], note: nextNote }
    }));
    try {
      await authFetch('/api/reports/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, step, note: nextNote })
      });
    } catch {}
  };

  const saveNote = async (code) => {
    const noteText = (noteDrafts[code] || '').trim();
    const step = reports[code]?.step || 1;
    setReports((prev) => ({ ...prev, [code]: { ...prev[code], note: noteText } }));
    try {
      await authFetch('/api/reports/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, step, note: noteText })
      });
    } catch {}
    alert(`Đã lưu phản hồi cho vé ${code}! Học sinh tra cứu sẽ đọc được thông báo này.`);
  };

  const deleteTicket = async (code) => {
    if (!window.confirm(`Thầy/cô có chắc chắn muốn xóa hồ sơ ${code} khỏi hệ thống?`)) return;
    try {
      const res = await authFetch('/api/reports?code=' + encodeURIComponent(code), {
        method: 'DELETE'
      });
      if (res.ok) {
        setReports((prev) => {
          const copy = { ...prev };
          delete copy[code];
          return copy;
        });
      }
    } catch {}
  };

  const exportProgressCsv = () => {
    const pKeys = Object.keys(progressMap).sort();
    if (pKeys.length === 0) {
      alert('Chưa có dữ liệu tiến độ học sinh để xuất CSV!');
      return;
    }
    let csv =
      '\uFEFFMã học sinh,Chuyên đề hoàn thành,Tỷ lệ hoàn thành,Điểm Game,Huy hiệu,Thời gian hoàn thành\n';
    pKeys.forEach((k) => {
      const p = progressMap[k];
      const modCount = Array.isArray(p.modulesDone) ? p.modulesDone.length : 0;
      const pct = Math.round((modCount / 6) * 100) + '%';
      const cleanDate = String(p.updatedAt || '').replace(/[^0-9/:.,\-\s]/g, '');
      csv +=
        [
          `"${csvSafe(p.studentCode || k).replace(/"/g, '""')}"`,
          excelText(`${modCount}/6`),
          pct,
          p.gameScore || 0,
          p.badges || 0,
          excelText(cleanDate)
        ].join(',') + '\n';
    });
    downloadCsvFile(
      `PEER_SAFE_Tien_Do_Hoc_Sinh_${new Date().toISOString().slice(0, 10)}.csv`,
      csv
    );
  };

  const exportHeaderCsv = () => {
    const sosKeys = Object.keys(reports);
    if (activeTab === 5 || sosKeys.length === 0) {
      return exportProgressCsv();
    }
    let csv =
      '\uFEFFMã Ticket,Loại nguy cơ,Nội dung phản ánh,Ngày gửi,Tiến trình SRP-4,Trạng thái,Ghi chú Tổ tư vấn\n';
    sosKeys.forEach((k) => {
      const r = reports[k];
      const cleanDate = String(r.date || '').replace(/[^0-9/:.,\-\s]/g, '');
      csv +=
        [
          r.code,
          `"${csvSafe(r.category || '').replace(/"/g, '""')}"`,
          `"${csvSafe(r.content || '').replace(/"/g, '""')}"`,
          excelText(cleanDate),
          `Bước ${r.step || 1}`,
          `"${(r.status || '').replace(/"/g, '""')}"`,
          `"${csvSafe(r.note || '').replace(/"/g, '""')}"`
        ].join(',') + '\n';
    });
    downloadCsvFile(`PEER_SAFE_Bao_Cao_SOS_${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  const sosKeys = Object.keys(reports);
  const filteredSosKeys = sosKeys
    .slice()
    .reverse()
    .filter((k) => filterStatus === 'ALL' || `STEP${reports[k].step || 1}` === filterStatus);
  const progressKeys = Object.keys(progressMap).sort();
  const completedCount = progressKeys.filter(
    (k) => Array.isArray(progressMap[k].modulesDone) && progressMap[k].modulesDone.length >= 6
  ).length;

  const adminTabs = [
    {
      id: 1,
      label: 'Hộp thư SOS & SRP-4',
      shortLabel: 'SOS',
      icon: ShieldAlert,
      badge: `${sosKeys.length}`,
      urgent: true
    },
    {
      id: 3,
      label: 'Học liệu & SAFE AI',
      shortLabel: 'Học liệu',
      icon: BookOpen
    },
    {
      id: 4,
      label: 'Đại sứ SafePeer',
      shortLabel: 'Đại sứ',
      icon: Users,
      badge: '6'
    },
    {
      id: 5,
      label: 'Tiến độ & Nhật ký',
      shortLabel: 'Tiến độ',
      icon: ClipboardList,
      badge: `${progressKeys.length}`
    }
  ];

  /* ===================================================================== */
  /* UNAUTHENTICATED VIEW (Synchronized Student Card Aesthetic)            */
  /* ===================================================================== */
  if (!isAuth) {
    return (
      <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-sky-400 p-1 shadow-sm flex items-center justify-center group-hover:scale-105 transition">
              <img
                src="/logo_peersafe.png?v=4"
                alt="Logo PEER-SAFE"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-heading font-black text-base text-slate-950 leading-tight">
                PEER-SAFE
              </div>
              <div className="text-[11px] font-semibold text-sky-900">
                Cổng Quản trị Giáo viên
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-slate-950 text-xs font-bold shadow-sm transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
            <span>Về trang học sinh</span>
          </button>
        </div>

        <main className="flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 border border-sky-300 shadow-soft space-y-6 animate-view-in">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900">
                <KeyRound className="w-3.5 h-3.5 text-sky-700" />
                <span>Xác thực Tổ Tư Vấn &amp; Giáo Viên</span>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-sky-50 flex items-center justify-center p-2 mx-auto border border-sky-300 shadow-sm">
                <img
                  src="/logo_peersafe.png?v=4"
                  alt="Logo PEER-SAFE"
                  className="w-full h-full object-contain"
                />
              </div>
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-slate-950">
                Đăng nhập Cổng Quản trị
              </h1>
              <p className="text-xs text-slate-700 leading-relaxed">
                Khu vực bảo mật mã hóa <strong className="text-sky-900">AES-256-GCM</strong> dành
                cho Giáo viên hướng dẫn, Tổ Tư vấn tâm lý học đường và Ban Giám hiệu.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-900 mb-1.5">Tên đăng nhập</label>
                <input
                  type="text"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin hoặc gvcn"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white transition"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-900 mb-1.5">Mật khẩu</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white transition"
                />
              </div>
              {loginError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-center font-bold">
                  {loginError}
                </div>
              )}
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-extrabold rounded-2xl shadow-md shadow-sky-600/20 transition active:scale-[0.99]"
              >
                {loggingIn ? 'Đang xác thực...' : 'Đăng nhập quản trị'}
              </button>
            </form>
          </div>
        </main>

        <footer className="max-w-5xl mx-auto w-full pt-4 border-t border-sky-300/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-700">
          <div className="flex items-center gap-2 font-bold text-slate-950">
            <img src="/logo_peersafe.png?v=4" alt="PEER-SAFE" className="w-4 h-4 object-contain" />
            <span>PEER-SAFE ADMIN</span>
          </div>
          <span>Nền tảng can thiệp đồng đẳng số dành cho học sinh THPT</span>
        </footer>
      </div>
    );
  }

  /* ===================================================================== */
  /* AUTHENTICATED DASHBOARD (100% Synchronized with StudentApp Layout)    */
  /* ===================================================================== */
  return (
    <div className="min-h-screen flex flex-col">
      {/* MOBILE TOP BAR (< lg ONLY — identical to StudentApp.jsx) */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#dbeafe]/95 backdrop-blur-xl border-b border-sky-300 shadow-sm">
        <div className="h-14 px-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => selectTab(1)}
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
                Cổng Quản trị Giáo viên
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={exportHeaderCsv}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold shadow-sm transition"
              title="Xuất Excel (.CSV)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-slate-950 text-[11px] font-bold shadow-sm transition"
              title="Về trang học sinh"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
              <span>HS</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center p-1.5 rounded-xl bg-white hover:bg-rose-50 border border-sky-300 text-slate-800 hover:text-rose-700 shadow-sm transition"
              title="Đăng xuất"
              aria-label="Đăng xuất"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* DESKTOP / LAPTOP LEFT SIDEBAR TABBAR (fixed left, lg+)                */}
      {/* ===================================================================== */}
      <aside
        aria-label="Thanh điều hướng quản trị"
        className="hidden lg:flex fixed top-0 left-0 bottom-0 w-[268px] z-40 bg-white/90 backdrop-blur-xl border-r border-sky-300 shadow-[0_0_32px_rgba(2,132,199,0.1)] flex-col justify-between p-4"
      >
        {/* Top Brand Identity + Vertical Tabs */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => selectTab(1)}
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
                Cổng Quản trị Giáo viên
              </div>
            </div>
          </button>

          {/* Vertical Navigation Tabs */}
          <nav className="space-y-1.5">
            <div className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Danh mục quản trị
            </div>
            {adminTabs.map((t) => {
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
                  {t.badge !== undefined && (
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

        {/* Bottom Quick Actions (matching StudentApp.jsx sidebar footer) */}
        <div className="space-y-2.5 pt-3 border-t border-sky-200">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[10.5px]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Lock className="w-3.5 h-3.5 text-emerald-700" />
              <span>Mã hóa dữ liệu</span>
            </span>
            <span className="font-mono font-extrabold text-sky-900">AES-256</span>
          </div>

          <button
            type="button"
            onClick={exportHeaderCsv}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-extrabold text-xs shadow-md shadow-sky-600/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>Xuất Excel (.CSV)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="py-2 px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
              <span>Trang HS</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-2 px-2.5 rounded-xl bg-sky-50 hover:bg-rose-50 border border-sky-300 hover:border-rose-300 text-slate-950 hover:text-rose-700 font-bold text-[11px] flex items-center justify-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* MAIN CONTENT AREA (shifts smoothly for Left Sidebar & Bottom Bar)     */}
      {/* ===================================================================== */}
      <main className="flex-1 lg:pl-[268px] pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6 animate-view-in">
          {/* HERO / WELCOME CARD (Matching HomeView Hero Card styling) */}
          <section className="rounded-3xl bg-gradient-to-br from-sky-100 via-blue-50 to-white border border-sky-300 shadow-soft p-5 sm:p-7">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 bg-white text-sky-900 text-[11px] font-bold px-3 py-1 rounded-full border border-sky-300 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-sky-600 animate-ping" />
                  <span>CỔNG GIÁO VIÊN • Điều Phối Can Thiệp Đồng Đẳng</span>
                </div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight">
                  Tổ Tư Vấn{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-800 via-sky-700 to-teal-700">
                    Tâm Lý Học Đường
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
                  Theo dõi tín hiệu SOS ẩn danh theo quy trình <strong className="text-slate-950">SRP-4</strong>,
                  quản lý học liệu số và đồng bộ tiến độ rèn luyện kỹ năng an toàn mạng của học sinh.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-sky-300 text-xs shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span className="font-mono font-bold text-slate-950">AES-256-GCM</span>
                </div>
                <button
                  type="button"
                  onClick={loadData}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white hover:bg-sky-50 border border-sky-300 text-slate-950 text-xs font-bold shadow-sm transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-sky-700 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>{refreshing ? 'Đang tải...' : 'Làm mới'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2 KPI CARDS ONLY (Consistent with approved report scope) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => selectTab(1)}
              className={`text-left p-5 rounded-3xl bg-white/95 border transition shadow-card flex items-start justify-between gap-4 hover:-translate-y-0.5 ${
                activeTab === 1 ? 'border-rose-400 ring-2 ring-rose-200' : 'border-sky-300'
              }`}
            >
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Hồ sơ SOS tiếp nhận</div>
                <div className="font-heading text-3xl font-black text-rose-700 leading-none">
                  {sosKeys.length}
                </div>
                <div className="text-[11px] text-slate-700">
                  <strong className="text-sky-800">100%</strong> bảo mật ẩn danh mã Ticket
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab(5)}
              className={`text-left p-5 rounded-3xl bg-white/95 border transition shadow-card flex items-start justify-between gap-4 hover:-translate-y-0.5 ${
                activeTab === 5 ? 'border-sky-500 ring-2 ring-sky-200' : 'border-sky-300'
              }`}
            >
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Học sinh tham gia học tập</div>
                <div className="font-heading text-3xl font-black text-sky-800 leading-none">
                  {progressKeys.length}{' '}
                  <span className="text-xs font-semibold text-slate-600">học sinh</span>
                </div>
                <div className="text-[11px] text-slate-700">
                  <strong className="text-emerald-700">{completedCount}</strong> em hoàn thành 6/6
                  chuyên đề
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-sky-700" />
              </div>
            </button>
          </section>

          {/* ================================================================= */}
          {/* TAB 1: HỘP THƯ SOS & SRP-4                                        */}
          {/* ================================================================= */}
          {activeTab === 1 && (
            <section className="space-y-4 animate-view-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 p-4 rounded-3xl border border-sky-300 shadow-card">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-heading font-extrabold text-slate-950 text-sm">
                    Hộp Thư SOS &amp; Quy Trình SRP-4
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold">
                    {filteredSosKeys.length} hồ sơ
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label htmlFor="sosFilter" className="text-slate-700 font-bold">
                    Lọc trạng thái:
                  </label>
                  <select
                    id="sosFilter"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-950 text-xs font-semibold focus:outline-none focus:border-sky-600"
                  >
                    <option value="ALL">Tất cả hồ sơ</option>
                    <option value="STEP1">Bước 1: Đã tiếp nhận</option>
                    <option value="STEP2">Bước 2: Đang đánh giá rủi ro</option>
                    <option value="STEP3">Bước 3: Đang ổn định cảm xúc</option>
                    <option value="STEP4">Bước 4: Đã báo cáo chuyển cấp</option>
                  </select>
                </div>
              </div>

              {filteredSosKeys.length === 0 ? (
                <div className="p-8 sm:p-10 rounded-3xl bg-white/95 border border-sky-300 shadow-card text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto">
                    <Inbox className="w-7 h-7 text-sky-700" />
                  </div>
                  <div className="font-heading font-extrabold text-slate-950 text-base">
                    Hộp thư SOS hiện đang trống
                  </div>
                  <p className="text-xs text-slate-700 max-w-md mx-auto leading-relaxed">
                    Khi học sinh gửi Nút SOS ẩn danh trên Web App, hồ sơ mã hóa kèm mã Ticket sẽ lập
                    tức hiển thị tại đây để Tổ tư vấn điều phối theo 4 bước SRP-4.
                  </p>
                </div>
              ) : (
                filteredSosKeys.map((code) => {
                  const item = reports[code];
                  const step = item.step || 1;
                  return (
                    <article
                      key={code}
                      className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-sky-200">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-xs sm:text-sm text-sky-900 bg-sky-100 px-3 py-1 rounded-xl border border-sky-300">
                            {item.code}
                          </span>
                          <span className="text-xs font-extrabold text-slate-950">
                            {item.category || 'Nguy cơ mạng'}
                          </span>
                          <span className="text-[10.5px] font-mono bg-sky-50 text-slate-800 border border-sky-200 px-2 py-0.5 rounded-lg">
                            {item.studentCode || 'AN-DANH'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-600 font-medium">{item.date}</span>
                          <button
                            type="button"
                            onClick={() => deleteTicket(code)}
                            className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 text-[11px] font-bold flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-900 leading-relaxed space-y-3">
                        <div>
                          <strong className="text-slate-700 block text-[11px] mb-1">
                            Nội dung học sinh gửi (Ẩn danh):
                          </strong>
                          {item.content}
                        </div>
                        {safeDataImage(item.evidenceImage) && (
                          <div className="pt-2.5 border-t border-sky-200 space-y-1.5">
                            <strong className="text-sky-900 flex items-center gap-1.5 text-[11px]">
                              <Paperclip className="w-3.5 h-3.5" />
                              <span>Ảnh bằng chứng ({item.evidenceName || 'Screenshot'}):</span>
                            </strong>
                            <img
                              src={safeDataImage(item.evidenceImage)}
                              alt="Bằng chứng SOS"
                              className="max-h-56 rounded-xl border border-sky-300"
                            />
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wide">
                          Cập nhật tiến trình can thiệp SRP-4
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
                          {[
                            { s: 1, label: '1. Tiếp nhận', activeCls: 'bg-rose-600 text-white border-rose-700 shadow-sm' },
                            { s: 2, label: '2. Đánh giá rủi ro', activeCls: 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm' },
                            { s: 3, label: '3. Ổn định cảm xúc', activeCls: 'bg-sky-600 text-white border-sky-700 shadow-sm' },
                            { s: 4, label: '4. Báo cáo', activeCls: 'bg-emerald-600 text-white border-emerald-700 shadow-sm' }
                          ].map((btn) => (
                            <button
                              key={btn.s}
                              type="button"
                              onClick={() => updateStep(code, btn.s)}
                              className={`p-2.5 rounded-xl border transition ${
                                step === btn.s
                                  ? btn.activeCls
                                  : 'bg-sky-50 text-slate-800 border-sky-200 hover:bg-sky-100'
                              }`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-sky-200">
                        <div className="text-[11px] font-bold text-slate-800">
                          Ghi chú phản hồi gửi lại học sinh:
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={noteDrafts[code] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [code]: e.target.value }))
                            }
                            placeholder="Nhập lời dặn an toàn của Tổ tư vấn..."
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950 focus:outline-none focus:border-sky-600 focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => saveNote(code)}
                            className="px-4 py-2.5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-xs rounded-xl shadow-sm shrink-0 transition"
                          >
                            Lưu phản hồi
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          )}

          {/* ================================================================= */}
          {/* TAB 3: QUẢN LÝ HỌC LIỆU & SAFE AI                                 */}
          {/* ================================================================= */}
          {activeTab === 3 && (
            <section className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-5 animate-view-in">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sky-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-teal-700" />
                  </div>
                  <div>
                    <h2 className="font-heading font-extrabold text-slate-950 text-base">
                      Học Liệu Số &amp; Cấu Hình SAFE AI Đã Duyệt
                    </h2>
                    <p className="text-xs text-slate-700">
                      Nội dung giáo dục chuẩn hóa đồng bộ trực tiếp tới giao diện học sinh
                    </p>
                  </div>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-sky-50 text-sky-900 border border-sky-200 font-bold">
                  6 Chuyên đề • 15 Thẻ phản xạ • Cẩm nang 8 trang
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
                  <div className="flex items-center gap-2 font-heading font-extrabold text-slate-950 text-sm">
                    <FileText className="w-4 h-4 text-sky-700" />
                    <span>Tài liệu đã số hóa trên hệ thống</span>
                  </div>
                  <ul className="space-y-2 text-slate-800 text-xs">
                    {[
                      'Cẩm nang số "Lá chắn mạng học đường" (8 trang A5 in màu).',
                      'Bộ 15 Thẻ phản xạ vi mô "Phá bẫy thao túng".',
                      'Ngân hàng 15 kịch bản tình huống thực tế (Safe Scenario).',
                      'Quy trình chuyển gửi an toàn 4 cấp độ SRP-4 & Sổ tay Đại sứ.'
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
                  <div className="flex items-center gap-2 font-heading font-extrabold text-slate-950 text-sm">
                    <Bot className="w-4 h-4 text-purple-700" />
                    <span>Quy chuẩn an toàn đối với SAFE AI</span>
                  </div>
                  <p className="text-slate-800 text-xs leading-relaxed">
                    SAFE AI được cấu hình giới hạn chỉ trả lời trong phạm vi tình huống giả định đã
                    kiểm duyệt. Tuyệt đối không lưu dữ liệu danh tính hay ảnh cá nhân của học sinh.
                    Luôn hướng dẫn kết nối Tổ tư vấn khi phát hiện nguy cơ thật.
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-[11px] font-bold text-purple-900">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                    <span>Chế độ phản xạ an toàn đang bật 24/7</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================= */}
          {/* TAB 4: MẠNG LƯỚI ĐẠI SỨ SAFEPEER                                  */}
          {/* ================================================================= */}
          {activeTab === 4 && (
            <section className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-5 animate-view-in">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-sky-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-sky-700" />
                  </div>
                  <div>
                    <h2 className="font-heading font-extrabold text-slate-950 text-base">
                      Mạng Lưới Đại Sứ SafePeer Nòng Cốt
                    </h2>
                    <p className="text-xs text-slate-700">
                      Chốt chặn đồng đẳng phát hiện nguy cơ sớm và sơ cứu cảm xúc tại trường
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-sky-50 text-sky-900 border border-sky-200 px-3 py-1 rounded-full font-bold">
                  6 Đại sứ nòng cốt
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                {AMBASSADORS.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl bg-sky-50/90 border border-sky-200 hover:border-sky-400 transition space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-heading font-extrabold text-sm ${
                          a.highlight ? 'text-sky-900' : 'text-slate-950'
                        }`}
                      >
                        {a.id}. {a.title}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-sky-900">
                        {a.studentCode}
                      </span>
                    </div>
                    <div className="text-xs text-slate-700">{a.role}</div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Đã tập huấn PFA &amp; SRP-4</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================================================================= */}
          {/* TAB 5: NHẬT KÝ WEB & TIẾN ĐỘ HỌC SINH                             */}
          {/* ================================================================= */}
          {activeTab === 5 && (
            <section className="grid lg:grid-cols-12 gap-5 animate-view-in">
              <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-sky-200">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-emerald-700" />
                    </div>
                    <div>
                      <h2 className="font-heading font-extrabold text-slate-950 text-sm sm:text-base">
                        Tiến Độ Học Tập Số ({progressKeys.length} học sinh)
                      </h2>
                      <p className="text-[11px] text-slate-700">
                        Đồng bộ thời gian thực qua Mã học sinh ẩn danh (HS-XXXX)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={exportProgressCsv}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Xuất CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={loadData}
                      className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-slate-950 font-bold text-xs border border-sky-300 flex items-center gap-1.5 transition"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-sky-700 ${refreshing ? 'animate-spin' : ''}`} />
                      <span>Làm mới</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto text-xs pr-1">
                  {progressKeys.length === 0 ? (
                    <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-slate-700 text-center">
                      Chưa có dữ liệu tiến độ học sinh.
                    </div>
                  ) : (
                    progressKeys.map((k) => {
                      const p = progressMap[k];
                      const modCount = Array.isArray(p.modulesDone) ? p.modulesDone.length : 0;
                      return (
                        <div
                          key={k}
                          className="p-3 rounded-2xl bg-sky-50/90 hover:bg-sky-100/70 border border-sky-200 flex flex-wrap items-center justify-between gap-2 transition"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-extrabold text-sky-900 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                              {p.studentCode}
                            </span>
                            <span className="text-[11px] text-slate-800">
                              Chuyên đề:{' '}
                              <strong className="text-emerald-700">{modCount}/6</strong>
                            </span>
                            {p.updatedAt && (
                              <span className="text-[10.5px] text-slate-600">• {p.updatedAt}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-sky-900 font-bold">
                              Điểm: {p.gameScore || 0}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold">
                              {p.badges || 0} huy hiệu
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-sky-200">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                    <Activity className="w-5 h-5 text-sky-700" />
                  </div>
                  <div>
                    <h2 className="font-heading font-extrabold text-slate-950 text-sm sm:text-base">
                      Nhật Ký Hệ Thống &amp; SOS
                    </h2>
                    <p className="text-[11px] text-slate-700">
                      Ghi nhận tự động ẩn danh theo thời gian thực
                    </p>
                  </div>
                </div>

                <div className="space-y-2 max-h-[460px] overflow-y-auto text-xs pr-1">
                  {logs.length === 0 ? (
                    <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-slate-700 text-center">
                      Chưa có nhật ký hoạt động mới.
                    </div>
                  ) : (
                    logs.slice(0, 80).map((l, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-sky-50/90 border border-sky-200 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span className="font-mono font-bold text-sky-900 bg-white px-2 py-0.5 rounded-md border border-sky-200">
                            {l.actor || 'AN-DANH'}
                          </span>
                          <span className="text-slate-600">{l.time || ''}</span>
                        </div>
                        <div className="text-[11.5px] text-slate-900 leading-relaxed">
                          {l.detail || l.action}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Clean Footer (Matching StudentApp.jsx Footer) */}
          <footer className="mt-10 pt-5 border-t border-sky-300/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-700">
            <div className="flex items-center gap-2 font-bold text-slate-950">
              <img src="/logo_peersafe.png?v=4" alt="PEER-SAFE" className="w-5 h-5 object-contain" />
              <span>PEER-SAFE ADMIN</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-sky-300 text-sky-900">
                Cổng Quản trị Giáo viên
              </span>
            </div>
            <div className="text-[11px] text-slate-700">
              Phục vụ công tác can thiệp tâm lý học đường &amp; NCKH THPT 2026–2027
            </div>
          </footer>
        </div>
      </main>

      {/* ===================================================================== */}
      {/* MOBILE BOTTOM TABBAR (fixed bottom, < lg — identical to StudentApp)   */}
      {/* ===================================================================== */}
      <nav
        aria-label="Điều hướng quản trị điện thoại"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-sky-300 shadow-[0_-6px_24px_rgba(2,132,199,0.12)] pb-safe"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5 pb-1">
          {adminTabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTab(t.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition min-h-[48px] relative ${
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
                  {t.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
