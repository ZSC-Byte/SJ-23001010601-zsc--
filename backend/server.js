/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：Express 服务入口——cors、静态托管、/api 路由与统一错误处理
*/
require('dotenv').config();
const zsc_express = require('express');
const zsc_cors = require('cors');
const zsc_path = require('path');
const zsc_routes = require('./routes/zsc_index');

const zsc_app = zsc_express();
const zsc_port = Number(process.env.PORT) || 8601;

zsc_app.use(zsc_cors());
zsc_app.use(zsc_express.json());
zsc_app.use(zsc_express.urlencoded({ extended: true }));

zsc_app.use(zsc_express.static(zsc_path.join(__dirname, '..', 'frontend')));

zsc_app.use('/api', zsc_routes);

zsc_app.use(function (zsc_req, zsc_res) {
  zsc_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

zsc_app.use(function (zsc_err, zsc_req, zsc_res, zsc_next) {
  console.error('[后端错误]', zsc_err);
  zsc_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

zsc_app.listen(zsc_port, function () {
  console.log('[后端] 服务已启动：http://localhost:' + zsc_port);
  console.log('[后端] 静态页面：http://localhost:' + zsc_port + '/index.html');
  console.log('[后端] 接口前缀：http://localhost:' + zsc_port + '/api');
});
