/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：订单接口控制器——创建订单、订单列表与状态更新
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

const ZSC_ORDER_STATUS = ['待付款', '待发货', '待收货', '已完成'];

function zsc_orderNo() {
  const zsc_d = new Date();
  const zsc_pad = function (zsc_n) { return zsc_n < 10 ? '0' + zsc_n : '' + zsc_n; };
  const zsc_rand = Math.floor(Math.random() * 90 + 10);
  return 'ZSC' + zsc_d.getFullYear() + zsc_pad(zsc_d.getMonth() + 1) + zsc_pad(zsc_d.getDate()) +
    zsc_pad(zsc_d.getHours()) + zsc_pad(zsc_d.getMinutes()) + zsc_pad(zsc_d.getSeconds()) + zsc_rand;
}

async function zsc_orderCreate(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_itemsIn = Array.isArray(zsc_body.items) ? zsc_body.items : [];
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '请先登录', 401); return; }
  if (!zsc_itemsIn.length) { zsc_utils.zsc_fail(zsc_res, '订单商品不能为空', 400); return; }

  const zsc_address = await zsc_model.zsc_getDefaultAddress(zsc_userId);
  if (!zsc_address) { zsc_utils.zsc_fail(zsc_res, '请先添加收货地址'); return; }

  const zsc_items = [];
  let zsc_total = 0;
  for (const zsc_item of zsc_itemsIn) {
    const zsc_product = await zsc_model.zsc_getProduct(Number(zsc_item.productId));
    if (!zsc_product) { zsc_utils.zsc_fail(zsc_res, '商品不存在：' + zsc_item.productId, 404); return; }
    const zsc_qty = Math.max(1, Number(zsc_item.qty) || 1);
    const zsc_unitPrice = Number(zsc_product.zsc_flash ? zsc_product.zsc_flash_price : zsc_product.zsc_price);
    zsc_items.push({
      zsc_product_id: zsc_product.zsc_id,
      zsc_name: zsc_product.zsc_name,
      zsc_price: zsc_unitPrice,
      zsc_img: zsc_product.zsc_img,
      zsc_qty: zsc_qty
    });
    zsc_total += zsc_unitPrice * zsc_qty;
  }

  const zsc_no = zsc_orderNo();
  const zsc_addressText = [zsc_address.zsc_name, zsc_address.zsc_phone, zsc_address.zsc_region, zsc_address.zsc_detail].join(' ');
  const zsc_orderId = await zsc_model.zsc_createOrder({
    zsc_no: zsc_no,
    zsc_user_id: zsc_userId,
    zsc_total: Number(zsc_total.toFixed(2)),
    zsc_status: '待发货',
    zsc_pay_type: String(zsc_body.payType || '在线支付'),
    zsc_address: zsc_addressText
  }, zsc_items);

  console.log('[接口] POST /api/order/create ->', zsc_no, '金额', zsc_total, '商品', zsc_items.length, '件');
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_orderId, zsc_no: zsc_no, zsc_total: zsc_total }, '下单成功');
}

async function zsc_orderList(zsc_req, zsc_res) {
  const zsc_userId = Number(zsc_req.query.userId);
  const zsc_status = String(zsc_req.query.status || '全部');
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  const zsc_data = await zsc_model.zsc_getOrders(zsc_userId, zsc_status);
  console.log('[接口] GET /api/order/list -> 用户', zsc_userId, '筛选', zsc_status, '共', zsc_data.length, '单');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_orderStatus(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_no = String(zsc_body.orderNo || '').trim();
  const zsc_status = String(zsc_body.status || '').trim();
  const zsc_userId = Number(zsc_body.userId);
  if (!zsc_no || !zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少订单号或用户 id', 400); return; }
  if (ZSC_ORDER_STATUS.indexOf(zsc_status) === -1) { zsc_utils.zsc_fail(zsc_res, '订单状态不合法', 400); return; }
  const zsc_count = await zsc_model.zsc_updateOrderStatus(zsc_no, zsc_userId, zsc_status);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '订单不存在', 404); return; }
  console.log('[接口] POST /api/order/status ->', zsc_no, zsc_status);
  zsc_utils.zsc_ok(zsc_res, { zsc_no: zsc_no, zsc_status: zsc_status }, '订单状态已更新');
}

async function zsc_orderCancel(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_no = String(zsc_body.orderNo || '').trim();
  const zsc_userId = Number(zsc_body.userId);
  if (!zsc_no || !zsc_userId) { zsc_utils.zsc_fail(zsc_res, '缺少订单号或用户 id', 400); return; }
  const zsc_count = await zsc_model.zsc_cancelOrder(zsc_no, zsc_userId);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '订单不存在', 404); return; }
  console.log('[接口] POST /api/order/cancel ->', zsc_no);
  zsc_utils.zsc_ok(zsc_res, { zsc_no: zsc_no }, '订单已取消');
}

module.exports = { zsc_orderCreate, zsc_orderList, zsc_orderStatus, zsc_orderCancel };
