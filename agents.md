# agents.md　项目开发规则（三级项目）

- 姓名：邹思成 | 学号：23001010601
- 课程：高级网页设计I（三级项目）
- 项目：京东移动端模仿与实现（单页移动端网站 + 后台管理）
- 技术：原生 HTML5 / CSS3 / 原生 JavaScript（ES6+）；后端 Node.js + Express；MySQL 8.0
- 端口：后端固定 8601（学号后三位 601），前端由 express.static 托管，接口统一以 /api/ 为前缀

## 命名约定

1. 所有 CSS 类名、id、JS 变量名、JS 函数名、数据库表名与字段名，一律以 `zsc_` 开头（历史文件除外）。
2. 文件名、目录名一律使用英文小写，禁止汉字文件名；页面文件名：index.html、category.html、list.html、detail.html、cart.html、login.html、register.html、profile.html、admin.html 等。
3. 接口路径使用小写英文与短横线，例如 `/api/product/list`、`/api/product/detail`。
4. 每个代码文件头部必须包含注释块：

```
姓名：邹思成 | 学号：23001010601 |
时间：yyyy-mm-dd | 大模型：DeepSeek-V4.1-Flash
```

## 目录约定

```
SJ-23001010601-zsc/
├── frontend/
│   ├── index.html          首页
│   ├── category.html       分类页
│   ├── list.html           商品列表/搜索页
│   ├── detail.html         商品详情页（URL 传参 id）
│   ├── cart.html           购物车
│   ├── login.html          登录
│   ├── register.html       注册
│   ├── profile.html        个人中心
│   ├── css/                样式（zsc_main.css + 各页样式）
│   ├── js/                 脚本（zsc_main.js、zsc_data.js 等）
│   ├── fonts/              本地 iconfont
│   └── images/             本地图片（products/、banner/、icons/）
├── backend/                Express 接口、数据库脚本、接口/数据库文档
├── agents.md
├── README.md
└── .gitignore
```

## 代码风格

- 前端只使用原生 HTML / CSS / JavaScript，禁止 Vue、React、jQuery、Bootstrap 及任何 UI 框架。
- 禁止任何 CDN 链接，图片、字体、图标全部本地存放，禁止使用带文字的截图充当页面图片。
- 布局使用 Flex / Grid，移动端以 375px 为基准，使用相对单位，不使用 float。
- 每个页面包含页头、主体、页脚，head 中正确设置 viewport。
- 所有 fetch 请求与响应数据输出到浏览器控制台（console.log / console.error）。
- 新建 HTML 页面后，在 `frontend/index.html` 页脚“全部页面”区追加超链接入口（detail 类页面除外）。

## 接口与数据库

- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，code=0 成功，非 0 失败。
- 后端通过 cors 中间件开放跨域（课程作业），使用 express.static 托管 frontend/。
- 数据库凭据仅写入 `backend/.env`（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不得出现在代码与文档；.env 加入 .gitignore。
- 每张表建立后插入不少于 8 条有业务意义的测试数据。
- 接口变更追加到 `backend/wy_interface.md`；建表与数据变更追加到 `backend/wy_database.md`，保证仅凭文档可重建数据库。

## 记录与提交

- 每次向 AI 发出指令后，在 `d:\GJWYSJ\zsc_prompt.md` 追加：时间 | 提示词全文 | 大模型名称。
- 最终提交物命名：学号-姓名.zip、学号-姓名.pdf/.docx、学号-姓名.mp4、学号-姓名-prompt.md、学号-姓名-interface.md、学号-姓名-database.md。

## Git 提交与 GitHub 推送

- 采用“完成一块、提交一次、推送一次”的增量提交方式：每完成一个可独立运行的模块（如一个前台页面、一组接口、一次建表），立即执行 `git add` → `git commit` → `git push`，不要攒到最后一次性提交。
- 课程报告需要体现开发过程，GitHub 仓库应保留多次有意义的提交记录，而不是只有一次“全部完成”的提交。
- 提交信息格式：`类型(范围): 中文简述`；类型使用 feat / fix / style / docs / chore，范围使用 frontend / backend / database / docs。
  示例：`feat(frontend): 完成分类页与搜索列表页`、`feat(backend): 新增商品列表与详情接口`、`docs(database): 补充建表与测试数据`。
- 一次提交只做一件事，不混入无关改动；提交前确认 `.env`、`node_modules` 未被 Git 跟踪，并确认对应页面或接口可正常运行。
- 后续修改已提交的内容时，新增一次提交说明改动原因和范围；禁止使用 `git commit --amend`、`git push -f` 覆盖已有历史。
- 推荐提交顺序：公共样式/脚本 → 首页 → 各内页 → 后端接口 → 数据库脚本 → 文档报告；每完成一步即可推送 GitHub。
