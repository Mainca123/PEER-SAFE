import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  LogOut,
  RefreshCw,
  Trash2,
  ShieldAlert,
  BookOpen,
  Users,
  ClipboardList
} from 'lucide-react';
import { STORAGE_KEYS, apiUrl, safeDataImage } from '../utils/storage';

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
  { id: 1, title: '1. Đại sứ ĐS-01 (Mã HS: HS-0001)', role: 'Hạt nhân NCKH • Phụ trách Tổ 1', highlight: true },
  { id: 2, title: '2. Đại sứ ĐS-02 (Mã HS: HS-0002)', role: 'Hạt nhân NCKH • Hỗ trợ Web App Tổ 1', highlight: true },
  { id: 3, title: '3. Đại sứ ĐS-03 (Mã HS: HS-0008)', role: 'Đại sứ Tổ 2 • Sơ cứu cảm xúc', highlight: false },
  { id: 4, title: '4. Đại sứ ĐS-04 (Mã HS: HS-0015)', role: 'Đại sứ Tổ 3 • Điều phối 15 Thẻ vi mô', highlight: false },
  { id: 5, title: '5. Đại sứ ĐS-05 (Mã HS: HS-0021)', role: 'Đại sứ Tổ 4 • Kết nối Tổ tư vấn', highlight: false },
  { id: 6, title: '6. Đại sứ ĐS-06 (Mã HS: HS-0027)', role: 'Đại sứ Khu Nội trú • Giám sát an toàn', highlight: false }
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

  const authFetch = (path, opts = {}) => {
    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
    const headers = { ...(opts.headers || {}) };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(apiUrl(path), { ...opts, headers });
  };

  const loadData = async () => {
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
    } catch {}
  };

  useEffect(() => {
    if (isAuth) loadData();
  }, [isAuth]);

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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#dbeafe]/95 backdrop-blur-xl border-b border-sky-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-11 h-11 rounded-xl bg-white border border-sky-400 p-1 shadow-sm hover:scale-105 transition shrink-0 flex items-center justify-center"
            >
              <img src="/logo_peersafe.png?v=4" alt="Logo PEER-SAFE" className="w-full h-full object-contain" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-extrabold text-sm sm:text-base text-slate-950 truncate">
                  PEER-SAFE 2.0 ADMIN
                </h1>
                <span className="hidden sm:inline text-[10px] font-black px-2 py-0.5 rounded bg-sky-200 text-slate-950 border border-sky-400">
                  CỔNG GIÁO VIÊN
                </span>
              </div>
              <div className="text-[11px] text-slate-700 font-medium truncate">
                Tổ Tư Vấn Tâm Lý Học Đường &amp; Ban Nghiên Cứu Đề Tài
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-slate-950 text-xs font-bold border border-sky-300 shadow-sm transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Về trang học sinh</span>
            </button>
            {isAuth && (
              <>
                <button
                  type="button"
                  onClick={exportHeaderCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Xuất Excel (.CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-900 hover:text-rose-700 text-xs font-bold border border-sky-300 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {!isAuth ? (
          /* Login View */
          <div className="max-w-md mx-auto my-8 p-7 rounded-3xl bg-white/95 border border-sky-300 shadow-xl space-y-6 animate-view-in">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-sky-50 flex items-center justify-center p-2 mx-auto border border-sky-300 shadow-sm">
                <img src="/logo_peersafe.png?v=4" alt="Logo PEER-SAFE" className="w-full h-full object-contain" />
              </div>
              <h2 className="font-heading text-xl font-extrabold text-slate-950">
                Đăng Nhập Cổng Quản Trị Giáo Viên
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed">
                Khu vực bảo mật dành cho Giáo viên hướng dẫn, Cán bộ Tổ tư vấn tâm lý học đường và
                Ban Giám hiệu nhà trường.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-900 mb-1">Tên đăng nhập:</label>
                <input
                  type="text"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin hoặc gvcn"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-900 mb-1">Mật khẩu:</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-950 placeholder-slate-500 focus:outline-none focus:border-sky-600 focus:bg-white"
                />
              </div>
              {loginError && (
                <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-400 text-rose-900 text-center font-semibold">
                  {loginError}
                </div>
              )}
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold rounded-xl shadow-md transition"
              >
                {loggingIn ? 'Đang xác thực...' : 'Đăng Nhập Quản Trị'}
              </button>
            </form>
          </div>
        ) : (
          /* Logged-in Dashboard */
          <div className="space-y-7 animate-view-in">
            {/* Welcome Banner */}
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-sky-200 via-blue-100 to-sky-200 border border-sky-300 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white border border-sky-300 p-1.5 flex items-center justify-center shrink-0 shadow-sm">
                  <img src="/logo_peersafe.png?v=4" alt="PEER-SAFE" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h2 className="font-heading text-base md:text-lg font-extrabold text-slate-950">
                    Chào mừng:{' '}
                    <span className="text-sky-800">Tổ Tư Vấn Tâm Lý Học Đường</span>
                  </h2>
                  <p className="text-xs text-slate-800 font-medium">
                    Hệ thống điều phối can thiệp đồng đẳng đa tầng &amp; quy trình SRP-4
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                <span className="text-slate-800 font-medium">Phiên bảo mật:</span>
                <span className="font-mono font-bold text-slate-950 bg-white px-2.5 py-1 rounded-lg border border-sky-300">
                  AES-256-GCM
                </span>
              </div>
            </div>

            {/* 2 KPI Cards ONLY (removed 325 HS & 83,3% cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white/95 border border-sky-300 shadow-card space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-800 font-bold">
                  <span>Hồ sơ SOS tiếp nhận</span>
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                </div>
                <div className="text-3xl font-black text-rose-700">{sosKeys.length}</div>
                <div className="text-[11px] text-slate-700">
                  <strong className="text-sky-800">100%</strong> bảo mật mã Ticket
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white/95 border border-sky-300 shadow-card space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-800 font-bold">
                  <span>Học sinh tham gia học tập</span>
                  <Users className="w-5 h-5 text-sky-700" />
                </div>
                <div className="text-3xl font-black text-sky-800">
                  {progressKeys.length}{' '}
                  <span className="text-xs font-normal text-slate-700">học sinh</span>
                </div>
                <div className="text-[11px] text-slate-700">
                  <strong className="text-emerald-700">{completedCount}</strong> em hoàn thành 6/6
                  chuyên đề
                </div>
              </div>
            </div>

            {/* 4 Admin Navigation Tabs (removed Thống Kê Dữ Liệu NCKH) */}
            <div className="flex border-b border-sky-300 gap-1 sm:gap-2 text-xs font-bold overflow-x-auto no-scrollbar">
              {[
                { id: 1, label: 'Hộp Thư SOS & SRP-4', icon: ShieldAlert, badge: sosKeys.length },
                { id: 3, label: 'Quản Lý Học Liệu & SAFE AI', icon: BookOpen },
                { id: 4, label: 'Mạng Lưới Đại Sứ SafePeer', icon: Users },
                {
                  id: 5,
                  label: 'Nhật Ký Web & Tiến Độ Học Sinh',
                  icon: ClipboardList,
                  badge: progressKeys.length
                }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      if (t.id === 5 || t.id === 1) loadData();
                    }}
                    className={`px-4 py-3 border-b-2 rounded-t-xl flex items-center gap-2 whitespace-nowrap transition ${
                      active
                        ? 'border-sky-700 text-slate-950 bg-sky-200/70'
                        : 'border-transparent text-slate-800 hover:bg-sky-100/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-sky-700" />
                    <span>{t.label}</span>
                    {typeof t.badge === 'number' && (
                      <span className="px-2 py-0.5 rounded-full bg-white text-slate-900 border border-sky-300 text-[10px]">
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: SOS */}
            {activeTab === 1 && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 p-4 rounded-2xl border border-sky-300 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-800 font-bold">Lọc theo trạng thái:</span>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-950 text-xs"
                    >
                      <option value="ALL">Tất cả hồ sơ</option>
                      <option value="STEP1">Bước 1: Đã tiếp nhận</option>
                      <option value="STEP2">Bước 2: Đang đánh giá rủi ro</option>
                      <option value="STEP3">Bước 3: Đang ổn định cảm xúc</option>
                      <option value="STEP4">Bước 4: Đã báo cáo chuyển cấp</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={loadData}
                    className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-slate-950 font-bold border border-sky-300 flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Tải lại dữ liệu</span>
                  </button>
                </div>

                {filteredSosKeys.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-white/95 border border-sky-300 text-center space-y-2">
                    <div className="text-4xl">📭</div>
                    <div className="font-bold text-slate-950 text-sm">Hộp thư hiện đang trống</div>
                    <p className="text-xs text-slate-700 max-w-sm mx-auto">
                      Khi học sinh gửi Nút SOS ẩn danh trên Web App, hồ sơ sẽ lập tức hiển thị tại
                      đây.
                    </p>
                  </div>
                ) : (
                  filteredSosKeys.map((code) => {
                    const item = reports[code];
                    const step = item.step || 1;
                    return (
                      <div
                        key={code}
                        className="p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-sky-200">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-black text-sm text-sky-900 bg-sky-100 px-3 py-1 rounded-xl border border-sky-300">
                              {item.code}
                            </span>
                            <span className="text-xs font-bold text-slate-950">
                              {item.category || 'Nguy cơ mạng'}
                            </span>
                            <span className="text-[10px] font-mono bg-sky-50 text-slate-800 border border-sky-200 px-2 py-0.5 rounded">
                              {item.studentCode || 'AN-DANH'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-600">{item.date}</span>
                            <button
                              type="button"
                              onClick={() => deleteTicket(code)}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-900 leading-relaxed space-y-2.5">
                          <div>
                            <strong className="text-slate-700 block text-[11px] mb-1">
                              Nội dung học sinh gửi (Ẩn danh):
                            </strong>
                            {item.content}
                          </div>
                          {safeDataImage(item.evidenceImage) && (
                            <div className="pt-2 border-t border-sky-200">
                              <strong className="text-sky-900 block text-[11px] mb-1.5">
                                📎 Ảnh bằng chứng ({item.evidenceName || 'Screenshot'}):
                              </strong>
                              <img
                                src={safeDataImage(item.evidenceImage)}
                                alt="Bằng chứng SOS"
                                className="max-h-52 rounded-xl border border-sky-300"
                              />
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-slate-800 uppercase">
                            Cập nhật tiến trình can thiệp SRP-4:
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
                            {[
                              { s: 1, label: '1. Tiếp nhận', activeCls: 'bg-rose-600 text-white border-rose-700' },
                              { s: 2, label: '2. Đánh giá rủi ro', activeCls: 'bg-amber-500 text-slate-950 border-amber-600' },
                              { s: 3, label: '3. Ổn định cảm xúc', activeCls: 'bg-sky-600 text-white border-sky-700' },
                              { s: 4, label: '4. Báo cáo', activeCls: 'bg-emerald-600 text-white border-emerald-700' }
                            ].map((btn) => (
                              <button
                                key={btn.s}
                                type="button"
                                onClick={() => updateStep(code, btn.s)}
                                className={`p-2 rounded-xl border transition ${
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

                        <div className="space-y-2 pt-2 border-t border-sky-200">
                          <div className="text-[11px] font-bold text-slate-800">
                            Ghi chú phản hồi gửi lại học sinh:
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={noteDrafts[code] ?? ''}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({ ...prev, [code]: e.target.value }))
                              }
                              placeholder="Nhập lời dặn an toàn của Tổ tư vấn..."
                              className="flex-1 px-3 py-2 rounded-xl bg-sky-50 border border-sky-300 text-xs text-slate-950"
                            />
                            <button
                              type="button"
                              onClick={() => saveNote(code)}
                              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shrink-0"
                            >
                              Lưu phản hồi
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 3: MATERIALS & AI */}
            {activeTab === 3 && (
              <div className="p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-200">
                  <h3 className="font-heading font-extrabold text-slate-950 text-sm">
                    Học Liệu Số &amp; Cấu Hình SAFE AI Đã Duyệt
                  </h3>
                  <span className="text-xs text-sky-800 font-bold">
                    6 Chuyên đề • 15 Thẻ phản xạ • Cẩm nang 8 trang
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                    <strong className="text-slate-950 block">Tài liệu đã số hóa trên hệ thống:</strong>
                    <ul className="space-y-1.5 text-slate-800 list-disc list-inside text-[11px]">
                      <li>Cẩm nang số "Lá chắn mạng học đường" (8 trang A5 in màu).</li>
                      <li>Bộ 15 Thẻ phản xạ vi mô "Phá bẫy thao túng".</li>
                      <li>Ngân hàng 15 kịch bản tình huống thực tế (Safe Scenario).</li>
                      <li>Quy trình chuyển gửi an toàn 4 cấp độ SRP-4 &amp; Sổ tay Đại sứ.</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                    <strong className="text-slate-950 block">Quy chuẩn an toàn đối với SAFE AI:</strong>
                    <p className="text-slate-800 text-[11px] leading-relaxed">
                      SAFE AI được cấu hình giới hạn chỉ trả lời trong phạm vi tình huống giả định
                      đã kiểm duyệt. Tuyệt đối không lưu dữ liệu danh tính hay ảnh cá nhân của học
                      sinh. Luôn hướng dẫn kết nối Tổ tư vấn khi phát hiện nguy cơ thật.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: AMBASSADORS */}
            {activeTab === 4 && (
              <div className="p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-200">
                  <div>
                    <h3 className="font-heading font-extrabold text-slate-950 text-sm">
                      Mạng Lưới Đại Sứ SafePeer Nòng Cốt
                    </h3>
                    <p className="text-xs text-slate-700">
                      Chốt chặn đồng đẳng phát hiện nguy cơ sớm và sơ cứu cảm xúc tại trường
                    </p>
                  </div>
                  <span className="text-xs bg-sky-100 text-slate-950 border border-sky-300 px-2.5 py-1 rounded-lg font-bold">
                    6 Đại sứ nòng cốt
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  {AMBASSADORS.map((a) => (
                    <div
                      key={a.id}
                      className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1"
                    >
                      <div
                        className={`font-bold ${
                          a.highlight ? 'text-sky-900' : 'text-slate-950'
                        }`}
                      >
                        {a.title}
                      </div>
                      <div className="text-[11px] text-slate-700">{a.role}</div>
                      <div className="text-[10px] text-emerald-700 font-bold">
                        Đã tập huấn PFA &amp; SRP-4
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: PROGRESS & SYSTEM LOGS */}
            {activeTab === 5 && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-200">
                    <div>
                      <h3 className="font-heading font-extrabold text-slate-950 text-sm">
                        📊 Bảng Theo Dõi Tiến Độ Học Tập Số ({progressKeys.length} học sinh)
                      </h3>
                      <p className="text-[11px] text-slate-700">
                        Đồng bộ thời gian thực qua Mã học sinh ẩn danh (HS-XXXX)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={exportProgressCsv}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                      >
                        📥 Xuất CSV Tiến độ
                      </button>
                      <button
                        type="button"
                        onClick={loadData}
                        className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-slate-950 font-bold text-xs border border-sky-300"
                      >
                        🔄 Làm mới
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto text-xs pr-1">
                    {progressKeys.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-slate-700">
                        Chưa có dữ liệu tiến độ học sinh.
                      </div>
                    ) : (
                      progressKeys.map((k) => {
                        const p = progressMap[k];
                        const modCount = Array.isArray(p.modulesDone) ? p.modulesDone.length : 0;
                        return (
                          <div
                            key={k}
                            className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <span className="font-mono font-bold text-sky-900">
                                {p.studentCode}
                              </span>
                              <span className="text-[11px] text-slate-700 ml-2">
                                Chuyên đề:{' '}
                                <strong className="text-emerald-700">{modCount}/6</strong>
                              </span>
                              {p.updatedAt && (
                                <span className="text-[10px] text-slate-600 ml-2">
                                  • {p.updatedAt}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-[11px]">
                              <span className="text-sky-800 font-bold">
                                Điểm Game: {p.gameScore || 0}
                              </span>
                              <span className="text-indigo-800 font-bold">
                                Huy hiệu: {p.badges || 0}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-white/95 border border-sky-300 shadow-card space-y-4">
                  <div className="pb-3 border-b border-sky-200">
                    <h3 className="font-heading font-extrabold text-slate-950 text-sm">
                      📝 Nhật Ký Hệ Thống &amp; Tín Hiệu SOS
                    </h3>
                    <p className="text-[11px] text-slate-700">
                      Ghi nhận tự động ẩn danh theo thời gian thực
                    </p>
                  </div>
                  <div className="space-y-2 max-h-[420px] overflow-y-auto text-xs pr-1">
                    {logs.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-slate-700">
                        Chưa có nhật ký hoạt động mới.
                      </div>
                    ) : (
                      logs.slice(0, 80).map((l, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-mono font-bold text-sky-900">
                              {l.actor || 'AN-DANH'}
                            </span>
                            <span className="text-slate-600">{l.time || ''}</span>
                          </div>
                          <div className="text-[11px] text-slate-900">{l.detail || l.action}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-5 bg-sky-200/80 border-t border-sky-300 text-xs text-slate-800 font-medium text-center">
        PEER-SAFE 2.0 ADMIN • Phục vụ công tác can thiệp tâm lý học đường &amp; Nghiên cứu khoa học
        kỹ thuật THPT 2026–2027
      </footer>
    </div>
  );
}
