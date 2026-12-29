export const STORAGE_KEYS = {
  REPORTS: 'peersafe_reports',
  CODE: 'peersafe_student_code',
  LEARN: 'peersafe_learn_progress',
  SCORE: 'peersafe_game_scores',
  SOS_TS: 'peersafe_last_sos_ts',
  ADMIN_AUTH: 'peersafe_admin_auth',
  ADMIN_TOKEN: 'peersafe_admin_token'
};

export const SOS_COOLDOWN_MS = 5 * 60 * 1000;

export function triggerHaptic() {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(15);
    } catch {}
  }
}

export function getApiBase() {
  return (window.PEERSAFE_API_BASE || '').replace(/\/+$/, '');
}

export function apiUrl(path) {
  return getApiBase() + path;
}

export function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function computeBadges(learnDone = [], scores = { escape: 0, flags: 0, action: 0 }) {
  let badges = 0;
  if (learnDone.length >= 3) badges += 1;
  if (learnDone.length >= 6) badges += 1;
  if ((scores.escape || 0) >= 80) badges += 1;
  if ((scores.flags || 0) >= 80) badges += 1;
  return badges;
}

export function computeTotalScore(scores = { escape: 0, flags: 0, action: 0 }) {
  return (scores.escape || 0) + (scores.flags || 0) + (scores.action || 0);
}

export async function logActivity(action, detail) {
  const actor = localStorage.getItem(STORAGE_KEYS.CODE) || 'AN-DANH';
  try {
    await fetch(apiUrl('/api/logs'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor, action, detail })
    });
  } catch {}
}

export async function syncProgressToServer(overrideCode, overrideLearn, overrideScores) {
  const studentCode = overrideCode ?? localStorage.getItem(STORAGE_KEYS.CODE);
  if (!studentCode) return;
  const learn = overrideLearn ?? readJsonStorage(STORAGE_KEYS.LEARN, []);
  const scores = overrideScores ?? readJsonStorage(STORAGE_KEYS.SCORE, { escape: 0, flags: 0, action: 0 });
  const gameScore = computeTotalScore(scores);
  const badges = computeBadges(learn, scores);

  try {
    const response = await fetch(apiUrl('/api/progress'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentCode, modulesDone: learn, gameScore, badges })
    });
    return response.ok && (await response.json())?.ok === true;
  } catch { return false; }
}

export const safeDataImage = (v) =>
  /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v || '') ? v : '';

export function scrollToTopInstant() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, 0);
  }
  if (document.documentElement) document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
}
