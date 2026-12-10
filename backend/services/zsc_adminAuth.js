/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：后台管理员令牌服务——登录签发、请求校验与退出
*/
const zsc_crypto = require('crypto');

const zsc_tokens = new Map();
const ZSC_TTL = 2 * 60 * 60 * 1000;

function zsc_createToken(zsc_admin) {
  const zsc_token = zsc_crypto.randomBytes(24).toString('hex');
  zsc_tokens.set(zsc_token, {
    zsc_id: zsc_admin.zsc_id,
    zsc_username: zsc_admin.zsc_username,
    zsc_name: zsc_admin.zsc_name,
    zsc_role: zsc_admin.zsc_role,
    zsc_expire: Date.now() + ZSC_TTL
  });
  return zsc_token;
}

function zsc_readToken(zsc_req) {
  const zsc_header = zsc_req.headers.authorization || '';
  if (zsc_header.indexOf('Bearer ') === 0) return zsc_header.slice(7).trim();
  return String(zsc_req.headers['x-admin-token'] || '').trim();
}

function zsc_getAdmin(zsc_req) {
  const zsc_token = zsc_readToken(zsc_req);
  if (!zsc_token) return null;
  const zsc_info = zsc_tokens.get(zsc_token);
  if (!zsc_info) return null;
  if (zsc_info.zsc_expire < Date.now()) {
    zsc_tokens.delete(zsc_token);
    return null;
  }
  return zsc_info;
}

function zsc_requireAdmin(zsc_req, zsc_res, zsc_next) {
  const zsc_info = zsc_getAdmin(zsc_req);
  if (!zsc_info) {
    zsc_res.status(401).json({ code: 401, msg: '登录已失效，请重新登录', data: null });
    return;
  }
  zsc_req.zsc_admin = zsc_info;
  zsc_next();
}

function zsc_destroyToken(zsc_req) {
  const zsc_token = zsc_readToken(zsc_req);
  if (zsc_token) zsc_tokens.delete(zsc_token);
}

module.exports = { zsc_createToken, zsc_getAdmin, zsc_requireAdmin, zsc_destroyToken };
