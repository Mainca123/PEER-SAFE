import React, { useEffect, useState } from 'react';
import StudentApp from './pages/StudentApp';
import AdminPage from './pages/AdminPage';
import StandeePage from './pages/StandeePage';

function resolveRoute(pathname) {
  const p = (pathname || '/').toLowerCase();
  if (p === '/admin' || p === '/gv' || p === '/admin.html' || p.includes('quan_tri_gv')) {
    return 'admin';
  }
  if (p === '/qr' || p === '/standee' || p === '/standee.html' || p.includes('standee_qr')) {
    return 'standee';
  }
  return 'student';
}

export default function App() {
  const [route, setRoute] = useState(() => resolveRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(resolveRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(resolveRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === 'admin') {
    return <AdminPage onNavigate={navigate} />;
  }
  if (route === 'standee') {
    return <StandeePage onNavigate={navigate} />;
  }
  return <StudentApp onNavigate={navigate} />;
}
