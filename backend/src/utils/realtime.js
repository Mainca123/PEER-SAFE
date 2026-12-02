'use strict';

const clients = new Set();

function addClient(res) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const client = { res };
  clients.add(client);

  try {
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
  } catch {}

  const heartbeat = setInterval(() => {
    try {
      res.write(`: ping ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
      clients.delete(client);
    }
  }, 25000);

  res.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(client);
  });
}

function broadcastChange(scope = 'all') {
  if (clients.size === 0) return;
  const payload = `event: change\ndata: ${JSON.stringify({ scope, ts: Date.now() })}\n\n`;
  for (const client of Array.from(clients)) {
    try {
      client.res.write(payload);
    } catch {
      clients.delete(client);
    }
  }
}

module.exports = { addClient, broadcastChange };
