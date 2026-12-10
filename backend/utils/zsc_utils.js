/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：接口通用工具——统一响应、密码哈希、异步路由包装
*/
const zsc_crypto = require('crypto');

function zsc_ok(zsc_res, zsc_data, zsc_msg) {
  zsc_res.json({ code: 0, msg: zsc_msg || 'success', data: zsc_data === undefined ? null : zsc_data });
}
function zsc_fail(zsc_res, zsc_msg, zsc_code) {
  zsc_res.json({ code: zsc_code || 1, msg: zsc_msg || '操作失败', data: null });
}
function zsc_sha256(zsc_text) {
  return zsc_crypto.createHash('sha256').update(String(zsc_text)).digest('hex');
}
function zsc_async(zsc_fn) {
  return function (zsc_req, zsc_res, zsc_next) {
    Promise.resolve(zsc_fn(zsc_req, zsc_res, zsc_next)).catch(zsc_next);
  };
}

module.exports = { zsc_ok, zsc_fail, zsc_sha256, zsc_async };
