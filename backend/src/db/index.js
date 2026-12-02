'use strict';

const env = require('../config/env');
const PostgresStore = require('./postgresStore');
const FileStore = require('./fileStore');

let storeInstance = null;

async function initDatabase() {
  if (storeInstance) return storeInstance;

  if (env.databaseUrl) {
    const pgStore = new PostgresStore();
    await pgStore.init();
    storeInstance = pgStore;
    console.log('[DB] Connected to PostgreSQL via DATABASE_URL');
  } else {
    const fileStore = new FileStore();
    await fileStore.init();
    storeInstance = fileStore;
    console.log('[DB] DATABASE_URL not set -> using local encrypted JSON store:', fileStore.dbFile);
  }
  return storeInstance;
}

function getStore() {
  if (!storeInstance) {
    throw new Error('Database store not initialized. Call initDatabase() first.');
  }
  return storeInstance;
}

module.exports = {
  initDatabase,
  getStore
};
