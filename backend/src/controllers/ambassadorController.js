'use strict';

const ambassadorService = require('../services/ambassadorService');

async function verify(req, res, next) {
  try {
    const handbook = await ambassadorService.verifyCode(req.body?.code);
    if (!handbook) {
      return res.status(403).json({
        ok: false,
        error: 'Mã Đại sứ chưa đúng. Em hãy hỏi Tổ tư vấn để nhận mã.'
      });
    }
    return res.json({ ok: true, handbook });
  } catch (err) {
    return next(err);
  }
}

module.exports = { verify };
