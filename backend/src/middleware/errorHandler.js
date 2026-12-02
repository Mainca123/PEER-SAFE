'use strict';

function errorHandler(err, req, res, _next) {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Dữ liệu gửi lên vượt quá giới hạn cho phép (5MB).' });
  }
  if (err && err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error('[API Error]', err);
  return res.status(500).json({ error: 'Lỗi máy chủ nội bộ.' });
}

module.exports = errorHandler;
