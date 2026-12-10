/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：购物车接口控制器——列表、加购、修改数量与移除
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

async function zsc_cartList(zsc_req, zsc_res) {
  const zsc_userId = Number(zsc_req.query.userId);
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  const zsc_data = await zsc_model.zsc_getCart(zsc_userId);
  console.log('[接口] GET /api/cart/list -> 用户', zsc_userId, '共', zsc_data.length, '件');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_cartAdd(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_productId = Number(zsc_body.productId);
  const zsc_qty = Math.max(1, Number(zsc_body.qty) || 1);
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  if (!zsc_productId) { zsc_utils.zsc_fail(zsc_res, '缺少商品 id', 400); return; }
  const zsc_product = await zsc_model.zsc_getProduct(zsc_productId);
  if (!zsc_product) { zsc_utils.zsc_fail(zsc_res, '商品不存在', 404); return; }
  const zsc_id = await zsc_model.zsc_addCart(zsc_userId, zsc_productId, zsc_qty);
  console.log('[接口] POST /api/cart/add -> 用户', zsc_userId, '商品', zsc_productId, '数量', zsc_qty);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id, zsc_product_id: zsc_productId, zsc_qty: zsc_qty }, '已加入购物车');
}

async function zsc_cartUpdate(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_id = Number(zsc_body.id);
  const zsc_qty = Number(zsc_body.qty);
  if (!zsc_userId || !zsc_id) { zsc_utils.zsc_fail(zsc_res, '缺少用户或购物车 id', 400); return; }
  if (!zsc_qty || zsc_qty < 1) { zsc_utils.zsc_fail(zsc_res, '商品数量不能小于 1', 400); return; }
  const zsc_count = await zsc_model.zsc_updateCart(zsc_userId, zsc_id, Math.min(99, zsc_qty));
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '购物车商品不存在', 404); return; }
  console.log('[接口] POST /api/cart/update ->', zsc_id, '数量', zsc_qty);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id, zsc_qty: zsc_qty }, '数量已更新');
}

async function zsc_cartRemove(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_ids = (Array.isArray(zsc_body.ids) ? zsc_body.ids : []).map(Number).filter(Boolean);
  if (!zsc_userId || !zsc_ids.length) { zsc_utils.zsc_fail(zsc_res, '缺少用户或购物车 id', 400); return; }
  const zsc_count = await zsc_model.zsc_removeCart(zsc_userId, zsc_ids);
  console.log('[接口] POST /api/cart/remove ->', zsc_ids.join(','), '移除', zsc_count, '件');
  zsc_utils.zsc_ok(zsc_res, { zsc_count: zsc_count }, '商品已移除');
}

module.exports = { zsc_cartList, zsc_cartAdd, zsc_cartUpdate, zsc_cartRemove };
