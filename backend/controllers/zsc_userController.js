/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：用户与收货地址接口控制器——注册、登录、地址增删与默认设置
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

async function zsc_register(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_phone = String(zsc_body.phone || '').trim();
  const zsc_password = String(zsc_body.password || '');
  if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_utils.zsc_fail(zsc_res, '请输入正确的手机号', 400); return; }
  if (zsc_password.length < 6) { zsc_utils.zsc_fail(zsc_res, '密码不少于 6 位', 400); return; }

  const zsc_exists = await zsc_model.zsc_findUserByPhone(zsc_phone);
  if (zsc_exists) { zsc_utils.zsc_fail(zsc_res, '该手机号已注册，请直接登录'); return; }

  const zsc_nickname = String(zsc_body.nickname || ('京东用户' + zsc_phone.slice(-4)));
  const zsc_id = await zsc_model.zsc_createUser({
    zsc_phone: zsc_phone,
    zsc_password: zsc_utils.zsc_sha256(zsc_password),
    zsc_nickname: zsc_nickname
  });
  console.log('[接口] POST /api/user/register -> 新用户', zsc_id, zsc_phone);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id, zsc_phone: zsc_phone, zsc_nickname: zsc_nickname }, '注册成功');
}

async function zsc_login(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_phone = String(zsc_body.phone || '').trim();
  const zsc_password = String(zsc_body.password || '');
  if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_utils.zsc_fail(zsc_res, '请输入正确的手机号', 400); return; }
  if (!zsc_password) { zsc_utils.zsc_fail(zsc_res, '请输入密码', 400); return; }

  const zsc_user = await zsc_model.zsc_findUserByPhone(zsc_phone);
  if (!zsc_user) { zsc_utils.zsc_fail(zsc_res, '账号不存在，请先注册'); return; }
  if (zsc_user.zsc_password !== zsc_utils.zsc_sha256(zsc_password)) {
    zsc_utils.zsc_fail(zsc_res, '密码不正确');
    return;
  }
  const zsc_data = {
    zsc_id: zsc_user.zsc_id,
    zsc_phone: zsc_user.zsc_phone,
    zsc_nickname: zsc_user.zsc_nickname,
    zsc_avatar: zsc_user.zsc_avatar
  };
  console.log('[接口] POST /api/user/login ->', zsc_data.zsc_id, zsc_data.zsc_nickname);
  zsc_utils.zsc_ok(zsc_res, zsc_data, '登录成功');
}

async function zsc_addressList(zsc_req, zsc_res) {
  const zsc_userId = Number(zsc_req.query.userId);
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  const zsc_data = await zsc_model.zsc_getAddresses(zsc_userId);
  console.log('[接口] GET /api/address/list -> 用户', zsc_userId, '共', zsc_data.length, '条');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_addressAdd(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_name = String(zsc_body.name || '').trim();
  const zsc_phone = String(zsc_body.phone || '').trim();
  const zsc_region = String(zsc_body.region || '').trim();
  const zsc_detail = String(zsc_body.detail || '').trim();
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  if (!zsc_name) { zsc_utils.zsc_fail(zsc_res, '请输入收货人姓名', 400); return; }
  if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_utils.zsc_fail(zsc_res, '请输入正确的手机号', 400); return; }
  if (!zsc_region || !zsc_detail) { zsc_utils.zsc_fail(zsc_res, '请填写完整地址', 400); return; }

  const zsc_list = await zsc_model.zsc_getAddresses(zsc_userId);
  const zsc_isDefault = zsc_list.length === 0 || Boolean(zsc_body.isDefault);
  const zsc_id = await zsc_model.zsc_addAddress({
    zsc_user_id: zsc_userId,
    zsc_name: zsc_name,
    zsc_phone: zsc_phone,
    zsc_region: zsc_region,
    zsc_detail: zsc_detail,
    zsc_default: zsc_isDefault
  });
  if (zsc_isDefault) await zsc_model.zsc_setDefaultAddress(zsc_id, zsc_userId);
  console.log('[接口] POST /api/address/add ->', zsc_id, zsc_name, zsc_region);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '地址已保存');
}

async function zsc_addressDelete(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_id = Number(zsc_body.id);
  const zsc_userId = Number(zsc_body.userId);
  if (!zsc_id || !zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少地址或用户 id', 400); return; }
  const zsc_count = await zsc_model.zsc_deleteAddress(zsc_id, zsc_userId);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '地址不存在', 404); return; }
  console.log('[接口] POST /api/address/delete ->', zsc_id);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '地址已删除');
}

async function zsc_addressDefault(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_id = Number(zsc_body.id);
  const zsc_userId = Number(zsc_body.userId);
  if (!zsc_id || !zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少地址或用户 id', 400); return; }
  const zsc_count = await zsc_model.zsc_setDefaultAddress(zsc_id, zsc_userId);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '地址不存在', 404); return; }
  console.log('[接口] POST /api/address/default ->', zsc_id);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '已设为默认地址');
}

module.exports = {
  zsc_register,
  zsc_login,
  zsc_addressList,
  zsc_addressAdd,
  zsc_addressDelete,
  zsc_addressDefault
};
