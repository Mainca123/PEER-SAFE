'use strict';

const { getStore } = require('../db');
const { sanitizeStudentCode, formatTimeVn } = require('../utils/validators');
const { broadcastChange } = require('../utils/realtime');

async function saveProgress(payload) {
  const studentCode = sanitizeStudentCode(payload.studentCode);
  if (!studentCode) {
    const err = new Error('Mã học sinh không hợp lệ.');
    err.status = 400;
    throw err;
  }

  const modulesDone = Array.isArray(payload.modulesDone)
    ? Array.from(new Set(payload.modulesDone.filter((n) => Number.isInteger(n) && n >= 1 && n <= 6)))
    : [];
  const gameScore = Math.max(0, Math.min(500, parseInt(payload.gameScore, 10) || 0));
  const badges = Math.max(0, Math.min(10, parseInt(payload.badges, 10) || 0));

  const record = {
    studentCode,
    modulesDone,
    gameScore,
    badges,
    updatedAt: formatTimeVn()
  };

  await getStore().saveProgress(record);
  broadcastChange('progress');
  return record;
}

async function listProgress() {
  return getStore().getAllProgress();
}

module.exports = { saveProgress, listProgress };
