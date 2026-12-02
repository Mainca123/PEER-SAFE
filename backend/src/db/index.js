'use strict';

const env = require('../config/env');
const MysqlStore = require('./mysqlStore');
const FileStore = require('./fileStore');

let storeInstance = null;

async function initDatabase() {
  if (storeInstance) return storeInstance;

  if (env.db.host && env.db.user) {
    const mysqlStore = new MysqlStore();
    await mysqlStore.init();
    storeInstance = mysqlStore;
    console.log(
      `[DB] Connected to ${mysqlStore.type.toUpperCase()} (${env.db.host}:${env.db.port}/${env.db.name})`
    );
  } else {
    const fileStore = new FileStore();
    await fileStore.init();
    storeInstance = fileStore;
    console.log('[DB] DB_HOST not set -> using local encrypted JSON store:', fileStore.dbFile);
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
