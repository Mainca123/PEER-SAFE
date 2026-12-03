/**
 * PEER-SAFE PWA Auto-Install & QR URL Utilities
 */

export function buildInstallQrUrl(rawBaseUrl) {
  const fallback =
    typeof window !== 'undefined' && window.location.protocol.startsWith('http')
      ? window.location.origin
      : 'https://peer-safe.onrender.com';

  const clean = (rawBaseUrl || fallback).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(clean.includes('://') ? clean : `https://${clean}`);
    parsed.pathname = '/';
    parsed.searchParams.set('install', '1');
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return `${clean}/?install=1`;
  }
}

export function isInstallRequestFromUrl() {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const path = (window.location.pathname || '/').toLowerCase();
  return (
    params.get('install') === '1' ||
    params.get('install') === 'true' ||
    path === '/install' ||
    path === '/install/'
  );
}

export function clearInstallParamFromUrl() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    let changed = false;
    if (url.searchParams.has('install')) {
      url.searchParams.delete('install');
      changed = true;
    }
    if (url.pathname.toLowerCase() === '/install' || url.pathname.toLowerCase() === '/install/') {
      url.pathname = '/';
      changed = true;
    }
    if (changed) {
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  } catch {}
}

export function detectPwaEnv() {
  if (typeof window === 'undefined') {
    return {
      isStandalone: false,
      isIos: false,
      isAndroid: false,
      isInAppBrowser: false,
      inAppName: '',
      isSecureContext: true,
      chromeIntentUrl: ''
    };
  }

  const ua = navigator.userAgent || '';
  const isStandalone =
    Boolean(window.__peersafePwa?.installed) ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const isIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const isAndroid = /Android/i.test(ua);

  let inAppName = '';
  if (/Zalo/i.test(ua)) inAppName = 'Zalo';
  else if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) inAppName = 'Facebook / Messenger';
  else if (/Instagram/i.test(ua)) inAppName = 'Instagram';
  else if (/Line\//i.test(ua)) inAppName = 'LINE';
  else if (/TikTok|BytedanceWebview|Musical_ly/i.test(ua)) inAppName = 'TikTok';
  else if (/; wv\)/i.test(ua)) inAppName = 'trình duyệt nhúng';

  const isInAppBrowser = Boolean(inAppName);
  const isSecureContext =
    window.isSecureContext ||
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  let chromeIntentUrl = '';
  if (isAndroid && window.location.protocol.startsWith('http')) {
    const scheme = window.location.protocol.replace(':', '');
    const target = buildInstallQrUrl(window.location.origin);
    const noScheme = target.replace(/^https?:\/\//i, '');
    chromeIntentUrl = `intent://${noScheme}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(target)};end`;
  }

  return {
    isStandalone,
    isIos,
    isAndroid,
    isInAppBrowser,
    inAppName,
    isSecureContext,
    chromeIntentUrl
  };
}

export function getDeferredInstallPrompt() {
  if (typeof window === 'undefined') return null;
  return window.__peersafePwa?.deferredPrompt || null;
}

export function clearDeferredInstallPrompt() {
  if (typeof window !== 'undefined' && window.__peersafePwa) {
    window.__peersafePwa.deferredPrompt = null;
  }
}
