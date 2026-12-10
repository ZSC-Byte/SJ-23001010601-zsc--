# 京东移动端模仿与实现（三级项目）

- 学号：23001010601
- 姓名：邹思成
- 课程：高级网页设计I（三级项目）
- 所选端：移动端（375px 基准）
- 后端路径：A（Node.js + Express + MySQL）

## 项目概况

本项目模仿京东 App 移动端，使用原生 HTML5 / CSS3 / JavaScript 实现前台 13 个页面、1 个独立的管理员登录页与 1 个后台管理页，并通过 Node.js + Express 中间层提供数据接口；前台商品、购物车、地址、订单均已接入后端接口；后台管理提供管理员登录、仪表盘图表以及商品、分类、用户、订单管理与商品图片上传；同时接入硅基流动大语言模型实现 AI 导购与商品 AI 全网评。

## 在线访问

### 静态部署（长期有效，无后端接口）

- 地址：https://37ouladvvlyl0mj21y8.traesite.cn
- 内容：仅发布 frontend/ 静态文件（13 个前台页 + 管理员登录页），可直接浏览页面结构、样式与响应式布局。
- 限制：未部署 Express 与 MySQL，商品列表、购物车、订单、地址、后台管理等依赖接口的数据区域会为空或提示加载失败；完整功能请使用下方临时穿透地址或本地运行。
- 可见性：所有人可见。

### 临时穿透（功能完整）

- 前台首页：https://nickname-tony-worthy-grab.trycloudflare.com/index.html
- 管理员登录：https://nickname-tony-worthy-grab.trycloudflare.com/admin_login.html（账号 admin / admin123）
- 有效条件：本机已运行 `zsc_start.bat`，且 cloudflared 临时隧道进程保持运行；本机或隧道停止后地址失效，重新建立隧道会生成新地址，需同步更新本节。
- 说明：该地址通过 Cloudflare Quick Tunnel 映射本地 8601 端口，仅用于课程演示，不属于长期部署；长期完整部署需将 Express 与 MySQL 部署到云服务器。

## 技术架构

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（无框架、无 CDN，资源全部本地） |
| 后端 | Node.js + Express，RESTful + MVC，接口前缀 /api，端口 8601 |
| 数据库 | MySQL 8.0 |
| AI | 硅基流动 DeepSeek 模型，Key 仅保存在 backend/.env |

## 前台页面

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 首页 | index.html | 搜索、轮播、金刚区、秒杀、推荐商品流 |
| 分类页 | category.html | 左侧分类、右侧频道与子分类宫格 |
| 列表/搜索 | list.html | 关键词搜索、价格/销量排序、空态 |
| 商品详情 | detail.html | URL 传参 id、规格选择、AI 全网评、加购 |
| 购物车 | cart.html | 接口加载、勾选、数量修改、合计结算 |
| 订单确认 | order.html | 收货地址、配送与支付方式、提交订单 |
| 我的订单 | orders.html | 状态筛选、支付、取消、确认收货 |
| 收货地址 | address.html | 地址列表、新增、删除、设为默认 |
| 登录 | login.html | 手机号/密码校验、登录态保持 |
| 注册 | register.html | 手机号/验证码/密码校验 |
| 个人中心 | profile.html | 用户信息、资产、订单入口、退出登录 |
| 设置 | settings.html | 账号信息、深色模式、退出登录 |
| AI 导购 | ai.html | 硅基流动大模型对话、推荐问题、购物建议 |
| 管理员登录 | admin_login.html | 管理员账号登录、Token 保存与跳转后台 |
| 后台管理 | admin.html | 管理员登录、仪表盘、商品/分类/用户/订单管理（含新增订单）、图片上传 |

## 本地运行

### 方式一：一键启动（Windows）

双击项目根目录的 `zsc_start.bat`：脚本会自动安装依赖、检查 `backend/.env`（不存在时由 `.env.example` 生成并打开编辑）、启动服务并打开浏览器。

首次建库可执行 `zsc_start.bat init`，脚本会在启动前运行 `npm run init-db` 重建表与测试数据。

### 方式二：手动启动

```bash
# 1. 安装后端依赖
cd backend
npm i

# 2. 配置 backend/.env（数据库与大模型密钥）
# DB_USER=root
# DB_PASSWORD=你的密码
# DB_HOST=127.0.0.1
# DB_NAME=zsc_sj_db
# SILICONFLOW_API_KEY=你的硅基流动 Key
# SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
# SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4.1-Flash

# 3. 启动服务
npm start

# 4. 浏览器打开
http://localhost:8601/
# 管理员登录：http://localhost:8601/admin_login.html（登录后进入后台 admin.html）
# 演示账号：admin / admin123
```

## 目录结构

```
SJ-23001010601-zsc/
├── frontend/        前台页面与静态资源
├── backend/         Express 接口、数据库脚本与文档
├── submit/          按附录 B 命名的提交文档副本
├── agents.md        项目开发规则
├── zsc_start.bat    一键启动脚本
└── README.md
```

## 开发记录

- 提示词记录：项目根目录 `zsc_prompt.md`
- 接口文档：`backend/wy_interface.md`
- 数据库文档：`backend/wy_database.md`
