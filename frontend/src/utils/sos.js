// SOS requests never include a learning ID, analytics event or locally generated ticket.
async function request(url, fields) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields), credentials: 'omit', cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) {
      if (response.status === 429) throw new Error('LIMIT');
      throw new Error('UNCONFIRMED');
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function sendSos(url, { category, content }) {
  const result = await request(url, { category, content: content.trim() });
  const code = result?.report?.code;
  if (result?.ok !== true || typeof code !== 'string' || !code.trim()) throw new Error('UNCONFIRMED');
  return code;
}

export async function lookupSos(url, code) {
  const result = await request(url, { code });
  if (result?.found === false) return null;
  if (result?.found !== true || result.report?.code !== code) throw new Error('UNCONFIRMED');
  return result.report;
}
