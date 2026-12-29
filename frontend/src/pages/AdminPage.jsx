import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  LogOut,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  BookOpen,
  Users,
  ClipboardList,
  Inbox,
  CheckCircle2,
  Award,
  Activity,
  Bot,
  FileText,
  KeyRound,
  Paperclip,
  Eye,
  EyeOff
} from 'lucide-react';
import { useDeviceMode } from '../context/DeviceContext';
import {
  STORAGE_KEYS,
  apiUrl,
  safeDataImage,
  scrollToTopInstant,
  triggerHaptic
} from '../utils/storage';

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
  { id: 1, code: 'CTV-01', studentCode: 'HS-0001', title: 'Cộng tác viên 01', role: 'Tổ 1 • Lắng nghe và hỗ trợ bạn', highlight: true },
  { id: 2, code: 'CTV-02', studentCode: 'HS-0002', title: 'Cộng tác viên 02', role: 'Tổ 1 • Hướng dẫn sử dụng SOS', highlight: true },
  { id: 3, code: 'CTV-03', studentCode: 'HS-0008', title: 'Cộng tác viên 03', role: 'CTV Tổ 2 • Sơ cứu cảm xúc', highlight: false },
  { id: 4, code: 'CTV-04', studentCode: 'HS-0015', title: 'Cộng tác viên 04', role: 'CTV Tổ 3 • Điều phối 15 Thẻ vi mô', highlight: false },
  { id: 5, code: 'CTV-05', studentCode: 'HS-0021', title: 'Cộng tác viên 05', role: 'CTV Tổ 4 • Kết nối Tổ tư vấn', highlight: false },
  { id: 6, code: 'CTV-06', studentCode: 'HS-0027', title: 'Cộng tác viên 06', role: 'Ký túc xá • Kết nối giáo viên trực', highlight: false }
];

const ADMIN_TAB_META = {
  1: {
    title: 'Hộp thư SOS & QT 4-4',
    subtitle: 'Tổ Tư Vấn Tâm Lý Học Đường • Điều phối bảo vệ ẩn danh',
    icon: ShieldAlert,
    tone: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  3: {
    title: 'Học liệu & SAFE AI',
    subtitle: 'Quản lý nội dung phòng ngừa & quy chuẩn AI học đường',
    icon: BookOpen,
    tone: 'bg-teal-50 text-teal-700 border-teal-200'
  },
  4: {
    title: 'Cộng tác viên An toàn số',
    subtitle: '06 học sinh nòng cốt hỗ trợ bạn tại lớp và ký túc xá',
    icon: Users,
    tone: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  5: {
    title: 'Tiến độ & Nhật ký',
    subtitle: 'Đồng bộ thời gian thực theo Mã học sinh ẩn danh HS-XXXX',
    icon: ClipboardList,
    tone: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
};

export default function AdminPage({ onNavigate }) {
  const { isMobile, isDesktop } = useDeviceMode();
  const [isAuth, setIsAuth] = useState(
    () =>
      sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true' &&
      Boolean(sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN))
  );
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState(1); // 1: SOS, 3: Materials, 4: Ambassadors, 5: Progress/Logs
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [reports, setReports] = useState({});
  const [noteDrafts, setNoteDrafts] = useState({});
  const [progressMap, setProgressMap] = useState({});
  const [logs, setLogs] = useState([]);
  const syncTimerRef = useRef(null);

  const authFetch = useCallback((path, opts = {}) => {
    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
    const headers = { ...(opts.headers || {}) };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(apiUrl(path), { ...opts, headers });
  }, []);

  const loadData = useCallback(async () => {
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
        setNoteDrafts((prev) => {
          const next = {};
          Object.keys(repData).forEach((k) => {
            next[k] = prev[k] !== undefined ? prev[k] : repData[k].note || '';
          });
          return next;
        });
      }
      if (pRes.ok) setProgressMap((await pRes.json()) || {});
      if (lRes.ok) setLogs((await lRes.json()) || []);
    } catch {}
  }, [authFetch]);

  // Real-time automatic sync via SSE (/api/events) + visibility & lightweight fallback
  useEffect(() => {
    if (!isAuth) return undefined;
    loadData();

    const scheduleSync = () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        loadData();
      }, 200);
    };

    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
    let es = null;
    if (token && typeof EventSource !== 'undefined') {
      es = new EventSource(apiUrl('/api/events?token=' + encodeURIComponent(token)));
      es.addEventListener('change', scheduleSync);
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') loadData();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const fallbackTimer = setInterval(() => {
      if (document.visibilityState === 'visible') loadData();
    }, 15000);

    return () => {
      if (es) es.close();
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(fallbackTimer);
    };
  }, [isAuth, loadData]);

  useEffect(() => {
    scrollToTopInstant();
    const raf = requestAnimationFrame(scrollToTopInstant);
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  const selectTab = (tabId) => {
    triggerHaptic();
    setActiveTab(tabId);
    if (tabId === 1 || tabId === 5) loadData();
    scrollToTopInstant();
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

  const saving = useRef(new Set());
  const [pending, setPending] = useState({});
  const saveReport = async (code, changes) => {
    if (saving.current.has(code)) return;
    saving.current.add(code);
    setPending(prev => ({ ...prev, [code]: true }));
    try {
      const res = await authFetch('/api/reports/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, ...changes })
      });
      const data = res.ok ? await res.json() : null;
      if (!data?.ok || data.report?.code !== code ||
          Object.keys(changes).some(k => data.report[k] !== changes[k])) {
        throw new Error('UNCONFIRMED');
      }
      setReports(prev => ({ ...prev, [code]: data.report }));
      if ('note' in changes) alert('Đã lưu phản hồi. Học sinh có thể tra cứu bằng mã SOS.');
    } catch {
      alert('Chưa xác nhận được thay đổi. Thầy cô kiểm tra kết nối và thử lại.');
    } finally {
      saving.current.delete(code);
      setPending(prev => ({ ...prev, [code]: false }));
    }
  };
  const saveNote = code => saveReport(code, { note: (noteDrafts[code] || '').trim() });

  const deleteTicket = async (code) => {
    if (!window.confirm(`Thầy/cô có chắc chắn muốn xóa hồ sơ ${code} khỏi hệ thống?`)) return;
    try {
      const res = await authFetch('/api/reports?code=' + encodeURIComponent(code), {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('DELETE_FAILED');
      if (res.ok) {
        setReports((prev) => {
          const copy = { ...prev };
          delete copy[code];
          return copy;
        });
      }
    } catch { alert('Không thể xác nhận đã xóa hồ sơ.'); }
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
      `Ket_noi_an_toan_so_Tien_Do_Hoc_Sinh_${new Date().toISOString().slice(0, 10)}.csv`,
      csv
    );
  };

  const exportSosCsv = () => {
    const keys = Object.keys(reports);
    if (keys.length === 0) {
      alert('Chưa có hồ sơ SOS nào để xuất CSV!');
      return;
    }
    let csv =
      '\uFEFFMã SOS,Loại nguy cơ,Nội dung phản ánh,Ngày gửi,Cấp rủi ro,Tiến trình QT 4-4,Trạng thái,Ghi chú Tổ tư vấn\n';
    keys.forEach((k) => {
      const r = reports[k];
      const cleanDate = String(r.date || '').replace(/[^0-9/:.,\-\s]/g, '');
      csv +=
        [
          r.code,
          `"${csvSafe(r.category || '').replace(/"/g, '""')}"`,
          `"${csvSafe(r.content || '').replace(/"/g, '""')}"`,
          excelText(cleanDate),
          r.riskLevel || 'Chưa phân loại',
          `Bước ${r.step || 1}`,
          `"${(r.status || '').replace(/"/g, '""')}"`,
          `"${csvSafe(r.note || '').replace(/"/g, '""')}"`
        ].join(',') + '\n';
    });
    downloadCsvFile(`Ket_noi_an_toan_so_Bao_Cao_SOS_${new Date().toISOString().slice(0, 10)}.csv`, csv);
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
    { id: 1, label: 'Hộp thư SOS & QT 4-4', shortLabel: 'SOS', icon: ShieldAlert, urgent: true },
    { id: 3, label: 'Học liệu & SAFE AI', shortLabel: 'Học liệu', icon: BookOpen },
    { id: 4, label: 'Cộng tác viên An toàn số', shortLabel: 'CTV', icon: Users },
    { id: 5, label: 'Tiến độ & Nhật ký', shortLabel: 'Tiến độ', icon: ClipboardList }
  ];

  const currentMeta = ADMIN_TAB_META[activeTab] || ADMIN_TAB_META[1];

  /* ===================================================================== */
  /* UNAUTHENTICATED VIEW                                                  */
  /* ===================================================================== */
  if (!isAuth) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 h-14 sm:h-[60px] bg-white/85 backdrop-blur-xl border-b border-sky-200/90">
          <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-sky-300 p-1 shadow-sm flex items-center justify-center group-hover:scale-105 transition">
                <img
                  src="/logo_peersafe.png?v=4"
                  alt="Logo Kết nối an toàn số"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-heading font-black text-base text-slate-950 leading-tight">
                  Kết nối an toàn số
                </div>
                <div className="text-[10.5px] font-semibold text-sky-900">
                  Cổng Quản trị Giáo viên
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-xs font-bold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
              <span>Về trang học sinh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-white/95 border border-sky-300 shadow-soft space-y-6 animate-view-in">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900">
                <KeyRound className="w-3.5 h-3.5 text-sky-700" />
                <span>Xác thực Tổ Tư Vấn &amp; Giáo Viên</span>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-sky-50 flex items-center justify-center p-2 mx-auto border border-sky-300 shadow-sm">
                <img
                  src="/logo_peersafe.png?v=4"
                  alt="Logo Kết nối an toàn số"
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
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Nhập mật khẩu quản trị"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-2xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                    title={showPass ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-slate-600 hover:text-sky-800 hover:bg-sky-100 transition"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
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
      </div>
    );
  }

  /* ===================================================================== */
  /* AUTHENTICATED DASHBOARD (Slim Left Sidebar + Unified Sticky Top Bar)  */
  /* ===================================================================== */
  return (
    <div className="min-h-screen flex flex-col">
      {/* ===================================================================== */}
      {/* DESKTOP / LAPTOP SLIM LEFT SIDEBAR (rendered only in Desktop mode)    */}
      {/* ===================================================================== */}
      {isDesktop && (
        <aside
          aria-label="Thanh điều hướng quản trị"
          className="flex fixed top-0 left-0 bottom-0 w-[236px] z-40 bg-white/90 backdrop-blur-xl border-r border-sky-200/90 shadow-[0_0_28px_rgba(2,132,199,0.08)] flex-col justify-between p-3.5"
        >
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => selectTab(1)}
            className="w-full flex items-center gap-2.5 p-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 transition text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-sky-300 p-1 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src="/logo_peersafe.png?v=4"
                alt="Logo Kết nối an toàn số"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-heading font-black text-sm text-slate-950 leading-tight">
                Kết nối an toàn số
              </div>
              <div className="text-[10px] font-semibold text-sky-900 truncate">
                Cổng Quản trị Giáo viên
              </div>
            </div>
          </button>

          <nav className="space-y-1">
            <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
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
        <div className="pt-3 border-t border-sky-200">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="truncate">Trang HS</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-2 px-2 rounded-xl bg-sky-50 hover:bg-rose-50 border border-sky-200 hover:border-rose-300 text-slate-950 hover:text-rose-700 font-bold text-[11px] flex items-center justify-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="truncate">Thoát</span>
            </button>
          </div>
        </div>
        </aside>
      )}

      {/* ===================================================================== */}
      {/* MAIN CONTENT SHELL                                                    */}
      {/* ===================================================================== */}
      <main
        className={`flex-1 flex flex-col min-w-0 ${
          isDesktop ? 'pl-[236px] pb-8' : 'pb-24'
        }`}
      >
        {/* UNIFIED STICKY TOP BAR */}
        <header className="sticky top-0 z-30 h-14 sm:h-[60px] bg-white/85 backdrop-blur-xl border-b border-sky-200/90 shadow-[0_2px_12px_rgba(2,132,199,0.05)]">
          <div className="w-full h-full px-4 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-3">
            {/* Left: Clean Dynamic Active Tab Title */}
            <div className="min-w-0">
              <h1 className="font-heading font-extrabold text-sm sm:text-base text-slate-950 leading-tight truncate">
                {currentMeta.title}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-600 font-medium truncate">
                {currentMeta.subtitle}
              </p>
            </div>

            {/* Right: Mode-specific Status & Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {isDesktop ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="font-mono font-bold text-emerald-950">AES-256-GCM</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-950 text-[11px] font-bold transition"
                    title="Về trang học sinh"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-sky-700" />
                    <span>HS</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 rounded-xl bg-sky-50 hover:bg-rose-50 border border-sky-200 text-slate-800 hover:text-rose-700 transition"
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Body (Fluid across wide screens, aligned with header) */}
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6 space-y-5 animate-view-in">
          {/* 2 KPI CARDS ONLY */}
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
                  Mã SOS tách riêng với mã học tập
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
          {/* TAB 1: HỘP THƯ SOS & QT 4-4                                        */}
          {/* ================================================================= */}
          {activeTab === 1 && (
            <section className="space-y-4 animate-view-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 p-4 rounded-3xl border border-sky-300 shadow-card">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-heading font-extrabold text-slate-950 text-sm">
                    Danh sách hồ sơ SOS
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
                    <option value="STEP3">Bước 3: Lưu chứng cứ và khóa tương tác</option>
                    <option value="STEP4">Bước 4: Chuyển gửi và theo dõi</option>
                  </select>
                  <button
                    type="button"
                    onClick={exportSosCsv}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất CSV SOS</span>
                  </button>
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
                    Khi học sinh gửi Nút SOS ẩn danh trên Web App, hồ sơ mã hóa kèm mã SOS sẽ lập
                    tức hiển thị tại đây để Tổ tư vấn điều phối theo 4 bước QT 4-4.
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
                            {'Ẩn danh'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-600 font-medium">{item.date}</span>
                          <button
                            type="button"
                            disabled={pending[code]} onClick={() => deleteTicket(code)}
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
                          <label className="flex flex-wrap items-center gap-2 mb-2">
                            Cấp rủi ro
                            <select className="p-2 rounded-xl bg-white border border-sky-300 text-slate-900 normal-case"
                              disabled={pending[code]} value={item.riskLevel ?? ''}
                              onChange={e => saveReport(code, { riskLevel: Number(e.target.value) })}>
                              <option value="" disabled>Chưa phân loại</option>
                              <option value="1">1 · Nhẹ</option>
                              <option value="2">2 · Vừa</option>
                              <option value="3">3 · Nặng</option>
                              <option value="4">4 · Khẩn cấp</option>
                            </select>
                          </label>
                          <p className="text-xs mb-2 font-medium normal-case tracking-normal" aria-live="polite">
                            {[
                              'Đánh giá mức nguy cơ độc lập với bước xử lý. Nguy hiểm tức thời cần chuyển tuyến ngay.',
                              'Hướng dẫn chặn liên hệ, bảo vệ tài khoản. Sau 21h30 kết nối giáo viên trực nội trú và GVCN.',
                              'Trấn an, trao đổi kín. Nhờ CTV An toàn số hỗ trợ, sau 21h30 báo giáo viên trực nội trú và GVCN.',
                              'Báo Ban Giám hiệu, Tổ Tư vấn, phối hợp gia đình. Nếu có đe dọa, tống tiền hoặc ép rời trường, gọi ngay 111 hoặc 113 và báo giáo viên trực.',
                              'Gọi ngay 111 hoặc 113, báo Ban Giám hiệu, giáo viên trực nội trú và gia đình. Không đợi hoàn thành các bước trên web.'
                            ][item.riskLevel || 0]}
                          </p>
                          Tiến trình hỗ trợ QT 4-4
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
                          {[
                            { s: 1, label: '1. Tiếp nhận, trấn an', activeCls: 'bg-rose-600 text-white border-rose-700 shadow-sm' },
                            { s: 2, label: '2. Phân loại rủi ro', activeCls: 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm' },
                            { s: 3, label: '3. Lưu chứng cứ, khóa tương tác', activeCls: 'bg-sky-600 text-white border-sky-700 shadow-sm' },
                            { s: 4, label: '4. Chuyển gửi, theo dõi', activeCls: 'bg-emerald-600 text-white border-emerald-700 shadow-sm' }
                          ].map((btn) => (
                            <button
                              key={btn.s}
                              type="button"
                              disabled={pending[code]} onClick={() => saveReport(code, { step: btn.s })}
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
                            maxLength={2000} placeholder="Nhập phản hồi cho học sinh..."
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950 focus:outline-none focus:border-sky-600 focus:bg-white"
                          />
                          <button
                            type="button"
                            disabled={pending[code]} onClick={() => saveNote(code)}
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
                      'Quy trình 4 Bước – 4 Tầng Hỗ trợ An toàn và sổ tay CTV.'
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
          {/* TAB 4: CỘNG TÁC VIÊN AN TOÀN SỐ                                  */}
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
                      Mạng lưới Cộng tác viên An toàn số
                    </h2>
                    <p className="text-xs text-slate-700">
                      Phát hiện sớm nguy cơ, lắng nghe và kết nối bạn với thầy cô
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-sky-50 text-sky-900 border border-sky-200 px-3 py-1 rounded-full font-bold">
                  6 CTV nòng cốt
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
                      <span>3 KHÔNG và QT 4-4</span>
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
                      <span>Xuất CSV Tiến độ</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-[480px] overflow-y-auto text-xs pr-1">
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

                <div className="space-y-2 max-h-[480px] overflow-y-auto text-xs pr-1">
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
        </div>
      </main>

      {/* ===================================================================== */}
      {/* MOBILE BOTTOM TABBAR (rendered only in Mobile mode)                   */}
      {/* ===================================================================== */}
      {isMobile && (
        <nav
          aria-label="Điều hướng quản trị điện thoại"
          className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-sky-300 shadow-[0_-6px_24px_rgba(2,132,199,0.12)] pb-safe"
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
                      ? 'bg-sky-100 text-sky-900 font-extrabold'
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
      )}
    </div>
  );
}
