/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：后台管理接口控制器——仪表盘、商品、分类、用户
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

async function zsc_adminDashboard(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_adminStats();
  console.log('[后台] 仪表盘：商品', zsc_data.zsc_counts.zsc_products, '用户', zsc_data.zsc_counts.zsc_users, '订单', zsc_data.zsc_counts.zsc_orders);
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_adminProducts(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_adminProductList({
    kw: zsc_req.query.kw || '',
    category: zsc_req.query.category || '',
    page: zsc_req.query.page,
    size: zsc_req.query.size
  });
  console.log('[后台] 商品列表：共', zsc_data.zsc_total, '条，第', zsc_data.zsc_page, '页');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_adminProductSave(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_name = String(zsc_body.zsc_name || '').trim();
  const zsc_price = Number(zsc_body.zsc_price);
  const zsc_category = String(zsc_body.zsc_category || '').trim();
  if (!zsc_name) { zsc_utils.zsc_fail(zsc_res, '商品名称不能为空', 400); return; }
  if (!zsc_price || zsc_price <= 0) { zsc_utils.zsc_fail(zsc_res, '商品价格必须大于 0', 400); return; }
  if (!zsc_category) { zsc_utils.zsc_fail(zsc_res, '请选择商品分类', 400); return; }

  const zsc_data = {
    zsc_id: Number(zsc_body.zsc_id) || 0,
    zsc_name: zsc_name,
    zsc_price: zsc_price,
    zsc_origin_price: Number(zsc_body.zsc_origin_price) || zsc_price,
    zsc_img: zsc_body.zsc_img || 'images/products/p_robot.jpg',
    zsc_tags: zsc_body.zsc_tags || '自营',
    zsc_sales: zsc_body.zsc_sales || '0',
    zsc_sales_num: Number(zsc_body.zsc_sales_num) || 0,
    zsc_category: zsc_category,
    zsc_flash: Number(zsc_body.zsc_flash) === 1,
    zsc_flash_price: Number(zsc_body.zsc_flash_price) || 0,
    zsc_stock: Math.max(0, Number(zsc_body.zsc_stock) || 0),
    zsc_desc: zsc_body.zsc_desc || ''
  };
  const zsc_id = await zsc_model.zsc_adminProductSave(zsc_data);
  console.log('[后台] 保存商品：', zsc_id, zsc_name);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, zsc_data.zsc_id ? '商品已更新' : '商品已新增');
}

async function zsc_adminProductDelete(zsc_req, zsc_res) {
  const zsc_id = Number((zsc_req.body || {}).zsc_id);
  if (!zsc_id) { zsc_utils.zsc_fail(zsc_res, '缺少商品 id', 400); return; }
  const zsc_count = await zsc_model.zsc_adminProductDelete(zsc_id);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '商品不存在', 404); return; }
  console.log('[后台] 删除商品：', zsc_id);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '商品已删除');
}

async function zsc_adminCategories(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_adminCategoryList();
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_adminCategorySave(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_key = String(zsc_body.zsc_key || '').trim();
  const zsc_name = String(zsc_body.zsc_name || '').trim();
  if (!/^[a-z0-9_]{2,30}$/.test(zsc_key)) { zsc_utils.zsc_fail(zsc_res, '分类标识需为 2-30 位小写字母、数字或下划线', 400); return; }
  if (!zsc_name) { zsc_utils.zsc_fail(zsc_res, '分类名称不能为空', 400); return; }
  const zsc_data = {
    zsc_id: Number(zsc_body.zsc_id) || 0,
    zsc_key: zsc_key,
    zsc_name: zsc_name,
    zsc_sort: Number(zsc_body.zsc_sort) || 0
  };
  try {
    const zsc_id = await zsc_model.zsc_adminCategorySave(zsc_data);
    console.log('[后台] 保存分类：', zsc_id, zsc_key);
    zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, zsc_data.zsc_id ? '分类已更新' : '分类已新增');
  } catch (zsc_err) {
    if (zsc_err.code === 'ER_DUP_ENTRY') { zsc_utils.zsc_fail(zsc_res, '分类标识已存在', 400); return; }
    throw zsc_err;
  }
}

async function zsc_adminCategoryDelete(zsc_req, zsc_res) {
  const zsc_id = Number((zsc_req.body || {}).zsc_id);
  if (!zsc_id) { zsc_utils.zsc_fail(zsc_res, '缺少分类 id', 400); return; }
  const zsc_count = await zsc_model.zsc_adminCategoryDelete(zsc_id);
  if (zsc_count === -2) { zsc_utils.zsc_fail(zsc_res, '该分类下仍有商品，不能删除', 400); return; }
  if (zsc_count <= 0) { zsc_utils.zsc_fail(zsc_res, '分类不存在', 404); return; }
  console.log('[后台] 删除分类：', zsc_id);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '分类已删除');
}

async function zsc_adminUsers(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_adminUserList({
    kw: zsc_req.query.kw || '',
    page: zsc_req.query.page,
    size: zsc_req.query.size
  });
  console.log('[后台] 用户列表：共', zsc_data.zsc_total, '条，第', zsc_data.zsc_page, '页');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_adminUserSave(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_id = Number(zsc_body.zsc_id) || 0;
  const zsc_phone = String(zsc_body.zsc_phone || '').trim();
  const zsc_nickname = String(zsc_body.zsc_nickname || '').trim();
  const zsc_password = String(zsc_body.zsc_password || '').trim();
  if (!/^1\d{10}$/.test(zsc_phone)) { zsc_utils.zsc_fail(zsc_res, '请输入 11 位手机号', 400); return; }
  if (!zsc_nickname) { zsc_utils.zsc_fail(zsc_res, '昵称不能为空', 400); return; }
  if (!zsc_id && zsc_password.length < 6) { zsc_utils.zsc_fail(zsc_res, '新增用户密码至少 6 位', 400); return; }
  try {
    const zsc_savedId = await zsc_model.zsc_adminUserSave({
      zsc_id: zsc_id,
      zsc_phone: zsc_phone,
      zsc_nickname: zsc_nickname,
      zsc_password: zsc_password
    });
    console.log('[后台] 保存用户：', zsc_savedId, zsc_phone);
    zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_savedId }, zsc_id ? '用户已更新' : '用户已新增');
  } catch (zsc_err) {
    if (zsc_err.code === 'ER_DUP_ENTRY') { zsc_utils.zsc_fail(zsc_res, '手机号已存在', 400); return; }
    throw zsc_err;
  }
}

async function zsc_adminUserDelete(zsc_req, zsc_res) {
  const zsc_id = Number((zsc_req.body || {}).zsc_id);
  if (!zsc_id) { zsc_utils.zsc_fail(zsc_res, '缺少用户 id', 400); return; }
  const zsc_count = await zsc_model.zsc_adminUserDelete(zsc_id);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '用户不存在', 404); return; }
  console.log('[后台] 删除用户：', zsc_id);
  zsc_utils.zsc_ok(zsc_res, { zsc_id: zsc_id }, '用户已删除');
}

module.exports = {
  zsc_adminDashboard,
  zsc_adminProducts,
  zsc_adminProductSave,
  zsc_adminProductDelete,
  zsc_adminCategories,
  zsc_adminCategorySave,
  zsc_adminCategoryDelete,
  zsc_adminUsers,
  zsc_adminUserSave,
  zsc_adminUserDelete
};
