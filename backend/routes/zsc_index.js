/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：RESTful 路由定义——所有接口统一挂在 /api 前缀下
*/
const zsc_express = require('express');
const zsc_router = zsc_express.Router();
const zsc_pool = require('../config/zsc_db');
const zsc_home = require('../controllers/zsc_homeController');
const zsc_product = require('../controllers/zsc_productController');
const zsc_user = require('../controllers/zsc_userController');
const zsc_order = require('../controllers/zsc_orderController');
const zsc_cart = require('../controllers/zsc_cartController');
const zsc_llm = require('../controllers/zsc_llmController');
const zsc_admin = require('../controllers/zsc_adminController');
const zsc_adminAuth = require('../services/zsc_adminAuth');
const zsc_utils = require('../utils/zsc_utils');
const zsc_async = zsc_utils.zsc_async;

zsc_router.get('/health', zsc_async(async function (zsc_req, zsc_res) {
  const [zsc_rows] = await zsc_pool.query('SELECT 1 AS zsc_ok');
  console.log('[接口] GET /api/health -> 数据库连接正常');
  zsc_utils.zsc_ok(zsc_res, { zsc_db: zsc_rows[0].zsc_ok === 1, zsc_time: new Date().toISOString() }, '服务正常');
}));

zsc_router.get('/banner/list', zsc_async(zsc_home.zsc_bannerList));
zsc_router.get('/quick/list', zsc_async(zsc_home.zsc_quickList));
zsc_router.get('/category/list', zsc_async(zsc_home.zsc_categoryList));

zsc_router.get('/product/list', zsc_async(zsc_product.zsc_productList));
zsc_router.get('/product/detail', zsc_async(zsc_product.zsc_productDetail));

zsc_router.post('/user/register', zsc_async(zsc_user.zsc_register));
zsc_router.post('/user/login', zsc_async(zsc_user.zsc_login));

zsc_router.get('/address/list', zsc_async(zsc_user.zsc_addressList));
zsc_router.post('/address/add', zsc_async(zsc_user.zsc_addressAdd));
zsc_router.post('/address/delete', zsc_async(zsc_user.zsc_addressDelete));
zsc_router.post('/address/default', zsc_async(zsc_user.zsc_addressDefault));

zsc_router.post('/order/create', zsc_async(zsc_order.zsc_orderCreate));
zsc_router.get('/order/list', zsc_async(zsc_order.zsc_orderList));
zsc_router.post('/order/status', zsc_async(zsc_order.zsc_orderStatus));
zsc_router.post('/order/cancel', zsc_async(zsc_order.zsc_orderCancel));

zsc_router.get('/cart/list', zsc_async(zsc_cart.zsc_cartList));
zsc_router.post('/cart/add', zsc_async(zsc_cart.zsc_cartAdd));
zsc_router.post('/cart/update', zsc_async(zsc_cart.zsc_cartUpdate));
zsc_router.post('/cart/remove', zsc_async(zsc_cart.zsc_cartRemove));

zsc_router.get('/llm/status', zsc_async(zsc_llm.zsc_llmStatus));
zsc_router.post('/llm/chat', zsc_async(zsc_llm.zsc_llmChat));
zsc_router.post('/llm/review', zsc_async(zsc_llm.zsc_llmReview));

zsc_router.post('/admin/login', zsc_async(zsc_admin.zsc_adminLogin));
zsc_router.use('/admin', zsc_adminAuth.zsc_requireAdmin);
zsc_router.get('/admin/profile', zsc_async(zsc_admin.zsc_adminProfile));
zsc_router.post('/admin/logout', zsc_async(zsc_admin.zsc_adminLogout));
zsc_router.post('/admin/upload', zsc_async(zsc_admin.zsc_adminUpload));
zsc_router.get('/admin/dashboard', zsc_async(zsc_admin.zsc_adminDashboard));
zsc_router.get('/admin/product/list', zsc_async(zsc_admin.zsc_adminProducts));
zsc_router.post('/admin/product/save', zsc_async(zsc_admin.zsc_adminProductSave));
zsc_router.post('/admin/product/delete', zsc_async(zsc_admin.zsc_adminProductDelete));
zsc_router.get('/admin/category/list', zsc_async(zsc_admin.zsc_adminCategories));
zsc_router.post('/admin/category/save', zsc_async(zsc_admin.zsc_adminCategorySave));
zsc_router.post('/admin/category/delete', zsc_async(zsc_admin.zsc_adminCategoryDelete));
zsc_router.get('/admin/user/list', zsc_async(zsc_admin.zsc_adminUsers));
zsc_router.post('/admin/user/save', zsc_async(zsc_admin.zsc_adminUserSave));
zsc_router.post('/admin/user/delete', zsc_async(zsc_admin.zsc_adminUserDelete));
zsc_router.get('/admin/order/list', zsc_async(zsc_admin.zsc_adminOrders));
zsc_router.post('/admin/order/save', zsc_async(zsc_admin.zsc_adminOrderSave));
zsc_router.post('/admin/order/status', zsc_async(zsc_admin.zsc_adminOrderStatus));
zsc_router.post('/admin/order/delete', zsc_async(zsc_admin.zsc_adminOrderDelete));

module.exports = zsc_router;
