/**
 * Kết nối an toàn số PWA Install & Environment Utilities
 */

export const DEFAULT_PUBLIC_ORIGIN = 'https://ketnoiantoanso.onrender.com';

export function buildInstallQrUrl(rawBaseUrl) {
  const fallback =
    typeof window !== 'undefined' && window.location.protocol.startsWith('http')
      ? window.location.origin
      : DEFAULT_PUBLIC_ORIGIN;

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
      isIosSafari: false,
      isIosChrome: false,
      isIosOther: false,
      isAndroid: false,
      isSamsungBrowser: false,
      isFirefox: false,
      isInAppBrowser: false,
      inAppName: '',
      isSecureContext: true,
      chromeIntentUrl: '',
      installUrl: buildInstallQrUrl(DEFAULT_PUBLIC_ORIGIN)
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
  const isIosChrome = isIos && /CriOS/i.test(ua);
  const isIosFirefox = isIos && /FxiOS/i.test(ua);
  const isIosEdge = isIos && /EdgiOS/i.test(ua);
  const isIosSafari =
    isIos && !isInAppBrowser && !isIosChrome && !isIosFirefox && !isIosEdge && /Safari/i.test(ua);
  const isIosOther = isIos && !isInAppBrowser && !isIosSafari && !isIosChrome;

  const isSamsungBrowser = /SamsungBrowser/i.test(ua);
  const isFirefox = /Firefox/i.test(ua) && !/Seamonkey/i.test(ua);

  const isSecureContext =
    window.isSecureContext ||
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  const installUrl = buildInstallQrUrl(
    window.location.protocol.startsWith('http') ? window.location.origin : DEFAULT_PUBLIC_ORIGIN
  );

  let chromeIntentUrl = '';
  if (isAndroid && window.location.protocol.startsWith('http')) {
    const scheme = window.location.protocol.replace(':', '');
    const noScheme = installUrl.replace(/^https?:\/\//i, '');
    chromeIntentUrl = `intent://${noScheme}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(installUrl)};end`;
  }

  return {
    isStandalone,
    isIos,
    isIosSafari,
    isIosChrome,
    isIosOther,
    isAndroid,
    isSamsungBrowser,
    isFirefox,
    isInAppBrowser,
    inAppName,
    isSecureContext,
    chromeIntentUrl,
    installUrl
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

/**
 * Triggers Chrome/Edge native PWA installation dialog.
 * MUST be invoked directly inside a user click/tap handler.
 */
export async function promptNativePwaInstall() {
  const promptEvt = getDeferredInstallPrompt();
  if (!promptEvt) {
    return { ok: false, outcome: 'unavailable' };
  }
  try {
    await promptEvt.prompt();
    const choice = await promptEvt.userChoice;
    clearDeferredInstallPrompt();
    if (choice?.outcome === 'accepted') {
      clearInstallParamFromUrl();
      return { ok: true, outcome: 'accepted' };
    }
    return { ok: false, outcome: 'dismissed' };
  } catch {
    return { ok: false, outcome: 'error' };
  }
}
