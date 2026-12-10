/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：首页接口控制器——轮播、金刚区、分类
*/
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

async function zsc_bannerList(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_getBanners();
  console.log('[接口] GET /api/banner/list ->', zsc_data.length, '条');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_quickList(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_getQuicks();
  console.log('[接口] GET /api/quick/list ->', zsc_data.length, '条');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

async function zsc_categoryList(zsc_req, zsc_res) {
  const zsc_data = await zsc_model.zsc_getCategories();
  console.log('[接口] GET /api/category/list ->', zsc_data.length, '个一级分类');
  zsc_utils.zsc_ok(zsc_res, zsc_data);
}

module.exports = { zsc_bannerList, zsc_quickList, zsc_categoryList };
