'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('SOS chỉ được xác nhận khi có mã do máy chủ cấp', async (t) => {
  const { sendSos, lookupSos } = await import('../../frontend/src/utils/sos.js');
  const form = { category: 'Kiểm thử', content: 'Nội dung thử nghiệm', studentCode: 'HS-DEMO' };
  const mockFetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  await assert.rejects(sendSos('/reports', form), /offline/);
  for (const [status, body, message] of [
    [500, {}, /UNCONFIRMED/], [429, {}, /LIMIT/], [200, { ok: true, report: {} }, /UNCONFIRMED/]
  ]) {
    mockFetch.mock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));
    await assert.rejects(sendSos('/reports', form), message);
  }
  for (const call of mockFetch.mock.calls) {
    assert.deepEqual(JSON.parse(call.arguments[1].body), { category: form.category, content: form.content });
    assert.equal(call.arguments[1].credentials, 'omit');
  }
  await assert.rejects(lookupSos('/lookup', 'SOS-TEST'), /UNCONFIRMED/);
});

test('Gửi, tiếp nhận, phân loại, phản hồi và tra cứu trên máy chủ cục bộ', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skkn-test-'));
  Object.assign(process.env, {
    DATA_DIR: dir, DB_HOST: '', DB_USER: '', NODE_ENV: 'test', SERVE_FRONTEND: 'false',
    JWT_SECRET: randomUUID(), DATA_ENCRYPTION_KEY: randomUUID(), ADMIN_USER: 'testteacher',
    ADMIN_PASS: randomUUID(), GVCN_PASS: '', AMBASSADOR_CODES: '', CORS_ORIGIN: '*'
  });
  const { sendSos, lookupSos } = await import('../../frontend/src/utils/sos.js');
  const store = await require('../src/db').initDatabase();
  assert.equal(store.type, 'json-file');
  const server = require('../src/app')().listen(0, '127.0.0.1');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    fs.unlinkSync(path.join(dir, 'db.json'));
    fs.rmdirSync(dir);
  });
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const url = base + '/reports';
  const post = (endpoint, fields, token) => fetch(base + endpoint, {
    method: 'POST', body: JSON.stringify(fields),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }
  });
  const content = 'Nội dung riêng của phiếu thử nghiệm';
  const studentCode = 'HS-DEMO';
  assert.equal((await post('/reports', { content, evidenceImage: 'image' })).status, 400);
  const code = await sendSos(url, { category: 'Kiểm thử', content, studentCode });
  assert.match(code, /^SOS-[A-Z2-9]{12}$/);
  const saved = await store.getReportByCode(code);
  assert.equal(saved.studentCode, 'AN-DANH');
  assert.ok(!saved.content.includes(content));
  const lookup = key => lookupSos(url + '/lookup', key);
  assert.equal(await lookup('SOS-NOT-FOUND'), null);
  assert.equal((await lookup(code)).riskLevel, null);
  assert.equal((await post('/reports/status', { code, step: 2 })).status, 401);
  const login = await post('/login', { user: process.env.ADMIN_USER, pass: process.env.ADMIN_PASS });
  const { token } = await login.json();
  const update = fields => post('/reports/status', { code, ...fields }, token);
  assert.equal((await update({ riskLevel: 5 })).status, 400);
  assert.equal((await update({ riskLevel: 3 })).status, 200);
  assert.equal((await lookup(code)).step, 1);
  const note = 'Đã tiếp nhận thông tin.';
  assert.equal((await update({ step: 2, note })).status, 200);
  const result = await lookup(code);
  assert.equal(result.note, note);
  assert.equal(result.riskLevel, 3);
  assert.equal(result.step, 2);
  for (const key of ['studentCode', 'content', 'evidenceImage', 'evidenceName']) assert.ok(!(key in result));
  const legacy = 'PS-2026-ABC123';
  await store.saveReport({ ...saved, code: legacy, riskLevel: undefined });
  assert.equal((await lookup(legacy)).riskLevel, null);
  assert.ok(!JSON.stringify(store.state.logs).includes(code));
  assert.ok(!JSON.stringify(store.state).includes(studentCode));

  const MysqlStore = require('../src/db/mysqlStore');
  const mysql = new MysqlStore();
  mysql.pool = { query: async (sql, values) => {
    assert.equal(sql.match(/\?/g).length, values.length);
    assert.deepEqual(values.slice(7, 9), [3, 2]);
  }};
  await mysql.saveReport(await store.getReportByCode(code));
  assert.equal(mysql._rowToReport({ step: 2, risk_level: '3' }).riskLevel, 3);
  assert.equal(mysql._rowToReport({ step: 2 }).riskLevel, null);
});
