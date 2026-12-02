import React, { useEffect, useState } from 'react';
import { DeviceProvider } from './context/DeviceContext';
import StudentApp from './pages/StudentApp';
import AdminPage from './pages/AdminPage';
import StandeePage from './pages/StandeePage';
import { scrollToTopInstant } from './utils/storage';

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
    scrollToTopInstant();
  };

  return (
    <DeviceProvider>
      {route === 'admin' ? (
        <AdminPage onNavigate={navigate} />
      ) : route === 'standee' ? (
        <StandeePage onNavigate={navigate} />
      ) : (
        <StudentApp onNavigate={navigate} />
      )}
    </DeviceProvider>
  );
}
