/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：后台管理接口控制器——仪表盘、商品、分类、用户
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');
const zsc_adminAuth = require('../services/zsc_adminAuth');
const zsc_crypto = require('crypto');
const zsc_fs = require('fs');
const zsc_path = require('path');

async function zsc_adminLogin(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_username = String(zsc_body.username || '').trim();
  const zsc_password = String(zsc_body.password || '');
  if (!zsc_username || !zsc_password) { zsc_utils.zsc_fail(zsc_res, '请输入管理员账号和密码', 400); return; }
  const zsc_admin = await zsc_model.zsc_findAdmin(zsc_username);
  const zsc_hash = zsc_crypto.createHash('sha256').update(zsc_password).digest('hex');
  if (!zsc_admin || zsc_hash !== zsc_admin.zsc_password) {
    zsc_utils.zsc_fail(zsc_res, '管理员账号或密码错误', 401);
    return;
  }
  const zsc_token = zsc_adminAuth.zsc_createToken(zsc_admin);
  console.log('[后台] 管理员登录：', zsc_username, zsc_admin.zsc_role);
  zsc_utils.zsc_ok(zsc_res, {
    zsc_token: zsc_token,
    zsc_admin: {
      zsc_id: zsc_admin.zsc_id,
      zsc_username: zsc_admin.zsc_username,
      zsc_name: zsc_admin.zsc_name,
      zsc_role: zsc_admin.zsc_role
    }
  }, '登录成功');
}

async function zsc_adminProfile(zsc_req, zsc_res) {
  zsc_utils.zsc_ok(zsc_res, zsc_req.zsc_admin);
}

async function zsc_adminLogout(zsc_req, zsc_res) {
  zsc_adminAuth.zsc_destroyToken(zsc_req);
  zsc_utils.zsc_ok(zsc_res, null, '已退出登录');
}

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
      zsc_password: zsc_password ? zsc_utils.zsc_sha256(zsc_password) : ''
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

async function zsc_adminOrders(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_adminOrderList({
    kw: zsc_req.query.kw || '',
    status: zsc_req.query.status || '',
    page: zsc_req.query.page,
    size: zsc_req.query.size
  });
  console.log('[后台] 订单列表：共', zsc_data.zsc_total, '条，第', zsc_data.zsc_page, '页');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_adminOrderStatus(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_no = String(zsc_body.orderNo || '').trim();
  const zsc_status = String(zsc_body.status || '').trim();
  const zsc_allowed = ['待付款', '待发货', '待收货', '已完成'];
  if (!zsc_no) { zsc_utils.zsc_fail(zsc_res, '缺少订单号', 400); return; }
  if (zsc_allowed.indexOf(zsc_status) === -1) { zsc_utils.zsc_fail(zsc_res, '订单状态不合法', 400); return; }
  const zsc_count = await zsc_model.zsc_adminOrderStatus(zsc_no, zsc_status);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '订单不存在', 404); return; }
  console.log('[后台] 更新订单状态：', zsc_no, zsc_status);
  zsc_utils.zsc_ok(zsc_res, { zsc_no: zsc_no, zsc_status: zsc_status }, '订单状态已更新');
}

async function zsc_adminOrderDelete(zsc_req, zsc_res) {
  const zsc_no = String((zsc_req.body || {}).orderNo || '').trim();
  if (!zsc_no) { zsc_utils.zsc_fail(zsc_res, '缺少订单号', 400); return; }
  const zsc_count = await zsc_model.zsc_adminOrderDelete(zsc_no);
  if (!zsc_count) { zsc_utils.zsc_fail(zsc_res, '订单不存在', 404); return; }
  console.log('[后台] 删除订单：', zsc_no);
  zsc_utils.zsc_ok(zsc_res, { zsc_no: zsc_no }, '订单已删除');
}

function zsc_adminOrderNo() {
  const zsc_d = new Date();
  const zsc_pad = function (zsc_n) { return zsc_n < 10 ? '0' + zsc_n : '' + zsc_n; };
  const zsc_rand = Math.floor(Math.random() * 90 + 10);
  return 'ZSC' + zsc_d.getFullYear() + zsc_pad(zsc_d.getMonth() + 1) + zsc_pad(zsc_d.getDate()) +
    zsc_pad(zsc_d.getHours()) + zsc_pad(zsc_d.getMinutes()) + zsc_pad(zsc_d.getSeconds()) + zsc_rand;
}

async function zsc_adminOrderSave(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_userId = Number(zsc_body.userId);
  const zsc_productId = Number(zsc_body.productId);
  const zsc_qty = Math.min(99, Math.max(1, Number(zsc_body.qty) || 1));
  const zsc_status = String(zsc_body.status || '待发货').trim();
  const zsc_payType = String(zsc_body.payType || '在线支付').trim();
  const zsc_allowed = ['待付款', '待发货', '待收货', '已完成'];
  if (!zsc_userId) { zsc_utils.zsc_fail(zsc_res, '请选择下单用户', 400); return; }
  if (!zsc_productId) { zsc_utils.zsc_fail(zsc_res, '请选择商品', 400); return; }
  if (zsc_allowed.indexOf(zsc_status) === -1) { zsc_utils.zsc_fail(zsc_res, '订单状态不合法', 400); return; }
  const zsc_user = await zsc_model.zsc_getUserById(zsc_userId);
  if (!zsc_user) { zsc_utils.zsc_fail(zsc_res, '用户不存在', 404); return; }
  const zsc_product = await zsc_model.zsc_getProduct(zsc_productId);
  if (!zsc_product) { zsc_utils.zsc_fail(zsc_res, '商品不存在', 404); return; }
  const zsc_unit = Number(zsc_product.zsc_flash ? zsc_product.zsc_flash_price : zsc_product.zsc_price);
  const zsc_total = Number((zsc_unit * zsc_qty).toFixed(2));
  const zsc_address = await zsc_model.zsc_getDefaultAddress(zsc_userId);
  const zsc_addressText = String(zsc_body.address || '').trim() ||
    (zsc_address ? [zsc_address.zsc_name, zsc_address.zsc_phone, zsc_address.zsc_region, zsc_address.zsc_detail].join(' ') : '后台代下单，暂无收货地址');
  const zsc_no = zsc_adminOrderNo();
  await zsc_model.zsc_createOrder({
    zsc_no: zsc_no,
    zsc_user_id: zsc_userId,
    zsc_total: zsc_total,
    zsc_status: zsc_status,
    zsc_pay_type: zsc_payType,
    zsc_address: zsc_addressText.slice(0, 255)
  }, [{
    zsc_product_id: zsc_product.zsc_id,
    zsc_name: zsc_product.zsc_name,
    zsc_price: zsc_unit,
    zsc_img: zsc_product.zsc_img,
    zsc_qty: zsc_qty
  }]);
  console.log('[后台] 新增订单：', zsc_no, '用户', zsc_userId, '金额', zsc_total);
  zsc_utils.zsc_ok(zsc_res, { zsc_no: zsc_no, zsc_total: zsc_total }, '订单创建成功');
}

async function zsc_adminUpload(zsc_req, zsc_res) {
  const zsc_data = String((zsc_req.body || {}).zsc_data || '');
  const zsc_match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(zsc_data);
  if (!zsc_match) { zsc_utils.zsc_fail(zsc_res, '仅支持 PNG、JPG、WEBP 图片', 400); return; }
  const zsc_ext = zsc_match[1].toLowerCase() === 'jpeg' ? 'jpg' : zsc_match[1].toLowerCase();
  const zsc_buffer = Buffer.from(zsc_match[2], 'base64');
  if (!zsc_buffer.length || zsc_buffer.length > 3 * 1024 * 1024) {
    zsc_utils.zsc_fail(zsc_res, '图片大小需在 3MB 以内', 400);
    return;
  }
  const zsc_name = 'zsc_upload_' + Date.now() + '_' + zsc_crypto.randomBytes(3).toString('hex') + '.' + zsc_ext;
  const zsc_dir = zsc_path.join(__dirname, '..', '..', 'frontend', 'images', 'products');
  zsc_fs.mkdirSync(zsc_dir, { recursive: true });
  zsc_fs.writeFileSync(zsc_path.join(zsc_dir, zsc_name), zsc_buffer);
  console.log('[后台] 上传图片：', zsc_name, zsc_buffer.length, '字节');
  zsc_utils.zsc_ok(zsc_res, { zsc_url: 'images/products/' + zsc_name }, '图片已上传');
}

module.exports = {
  zsc_adminLogin,
  zsc_adminProfile,
  zsc_adminLogout,
  zsc_adminDashboard,
  zsc_adminProducts,
  zsc_adminProductSave,
  zsc_adminProductDelete,
  zsc_adminCategories,
  zsc_adminCategorySave,
  zsc_adminCategoryDelete,
  zsc_adminUsers,
  zsc_adminUserSave,
  zsc_adminUserDelete,
  zsc_adminOrders,
  zsc_adminOrderSave,
  zsc_adminOrderStatus,
  zsc_adminOrderDelete,
  zsc_adminUpload
};
