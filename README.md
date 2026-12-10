# 京东移动端模仿与实现（三级项目）

- 学号：23001010601
- 姓名：邹思成
- 课程：高级网页设计I（三级项目）
- 所选端：移动端（375px 基准）
- 后端路径：A（Node.js + Express + MySQL）

## 项目概况

本项目模仿京东 App 移动端，使用原生 HTML5 / CSS3 / JavaScript 实现前台 8 个页面，并通过 Node.js + Express 中间层提供数据接口；后台管理包含商品、分类、用户三个实体的增删改查、搜索、分页与仪表盘图表；同时接入大语言模型实现 AI 导购客服。

## 技术架构

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（无框架、无 CDN，资源全部本地） |
| 后端 | Node.js + Express，RESTful + MVC，接口前缀 /api，端口 8601 |
| 数据库 | MySQL 8.0 |
| AI | 硅基流动 DeepSeek 模型，Key 仅保存在 backend/.env |

## 前台页面

| 页面 | 文件 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 首页 | index.html | 一级 | 搜索、轮播、金刚区、秒杀、推荐商品流 |
| 分类页 | category.html | 二级 | 左侧分类、右侧频道商品 |
| 列表/搜索 | list.html | 二级 | 关键词搜索、排序、双列列表 |
| 商品详情 | detail.html | 三级 | URL 传参 id、规格选择、加入购物车 |
| 购物车 | cart.html | — | 本地存储、数量修改、合计 |
| 登录 | login.html | — | 表单校验、登录态保持 |
| 注册 | register.html | — | 用户名/手机号/密码校验 |
| 个人中心 | profile.html | — | 用户信息、订单入口、退出登录 |

## 本地运行

```bash
# 1. 安装后端依赖
cd backend
npm i

# 2. 配置 backend/.env（数据库与大模型密钥）
# DB_USER=root
# DB_PASSWORD=你的密码
# DB_HOST=localhost
# DB_NAME=zsc_sanji_db

# 3. 启动服务
npm start

# 4. 浏览器打开
http://localhost:8601/
```

## 目录结构

```
SJ-23001010601-zsc/
├── frontend/        前台页面与静态资源
├── backend/         Express 接口、数据库脚本与文档
├── agents.md        项目开发规则
└── README.md
```

## 开发记录

- 提示词记录：工作区根目录 `zsc_prompt.md`
- 接口文档：`backend/wy_interface.md`
- 数据库文档：`backend/wy_database.md`
