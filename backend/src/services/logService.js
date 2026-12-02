'use strict';

const { getStore } = require('../db');
const { formatTimeVn } = require('../utils/validators');

async function record(actor, action, detail) {
  const entry = {
    time: formatTimeVn(),
    actor: String(actor || 'AN-DANH').slice(0, 48),
    action: String(action || 'EVENT').slice(0, 64),
    detail: String(detail || '').slice(0, 300)
  };
  await getStore().addLog(entry);
  return entry;
}

async function list(limit = 100) {
  return getStore().getLogs(limit);
}

module.exports = { record, list };
