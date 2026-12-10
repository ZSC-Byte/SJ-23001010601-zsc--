/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：商品接口控制器——列表筛选、排序与详情
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

function zsc_formatProduct(zsc_p) {
  if (!zsc_p) return null;
  return Object.assign({}, zsc_p, {
    zsc_tags: zsc_p.zsc_tags ? String(zsc_p.zsc_tags).split(',') : [],
    zsc_price: Number(zsc_p.zsc_price),
    zsc_origin: Number(zsc_p.zsc_origin),
    zsc_flash_price: zsc_p.zsc_flash_price === null ? null : Number(zsc_p.zsc_flash_price),
    zsc_flash: Boolean(zsc_p.zsc_flash)
  });
}

async function zsc_productList(zsc_req, zsc_res) {
  const zsc_filter = {
    kw: (zsc_req.query.kw || '').trim(),
    category: (zsc_req.query.category || '').trim(),
    sort: (zsc_req.query.sort || '').trim(),
    flash: zsc_req.query.flash === '1'
  };
  const zsc_rows = await zsc_model.zsc_getProducts(zsc_filter);
  const zsc_data = zsc_rows.map(zsc_formatProduct);
  console.log('[接口] GET /api/product/list', zsc_filter, '->', zsc_data.length, '件');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_productDetail(zsc_req, zsc_res) {
  const zsc_id = Number(zsc_req.query.id);
  if (!zsc_id) { zsc_utils.zsc_fail(zsc_res, '缺少商品 id', 400); return; }
  const zsc_row = await zsc_model.zsc_getProduct(zsc_id);
  if (!zsc_row) { zsc_utils.zsc_fail(zsc_res, '商品不存在', 404); return; }
  const zsc_data = zsc_formatProduct(zsc_row);
  console.log('[接口] GET /api/product/detail ->', zsc_data.zsc_id, zsc_data.zsc_name);
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

module.exports = { zsc_productList, zsc_productDetail, zsc_formatProduct };
