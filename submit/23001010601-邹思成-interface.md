# 接口文档（wy_interface.md）

> 姓名：邹思成 | 学号：23001010601 | 大模型：DeepSeek-V4.1-Flash
> 服务地址：http://localhost:8601 ，所有接口以 `/api` 为前缀
> 统一响应：`{ "code": 0, "msg": "提示信息", "data": ... }`，`code=0` 表示成功

## 2026-12-10 11:16 初始化后端接口

### 1. 健康检查

- 路径：`/api/health`
- 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "服务正常", "data": { "zsc_db": true, "zsc_time": "2026-12-10T03:14:36.522Z" } }
```

### 2. 首页轮播

- 路径：`/api/banner/list`
- 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    { "zsc_id": 1, "zsc_title": "京东数码狂欢盛典", "zsc_sub": "爆款直降 满 300 减 50", "zsc_style": "linear-gradient(135deg, #ff512f 0%, #dd2476 100%)", "zsc_tip": "立即抢购" }
  ]
}
```

### 3. 金刚区入口

- 路径：`/api/quick/list`
- 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    { "zsc_id": 1, "zsc_name": "秒杀", "zsc_char": "秒", "zsc_color": "linear-gradient(135deg,#ff7a6b,#e1251b)", "zsc_href": "list.html?tag=秒杀" }
  ]
}
```

### 4. 分类列表（含子分类）

- 路径：`/api/category/list`
- 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    { "zsc_id": 1, "zsc_key": "digital", "zsc_name": "手机数码", "zsc_children": ["手机通讯", "智能穿戴", "机器狗", "AI 硬件", "卫星通信"] }
  ]
}
```

### 5. 商品列表 / 搜索

- 路径：`/api/product/list`
- 方法：`GET`
- 请求参数（query）：

| 参数 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| kw | 否 | 关键词，匹配名称与标签 | 机器狗 |
| category | 否 | 分类 key | digital |
| sort | 否 | 排序：price-asc / price-desc / sales | sales |
| flash | 否 | 传 1 只看秒杀商品 | 1 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "zsc_id": 1,
      "zsc_name": "CyberDog 2 仿生四足机器狗 智能跟随 开发者版",
      "zsc_price": 12999,
      "zsc_origin": 14999,
      "zsc_img": "images/products/p_robot.jpg",
      "zsc_tags": ["自营", "次日达"],
      "zsc_sales": "2.1万+",
      "zsc_category": "digital",
      "zsc_flash": true,
      "zsc_flash_price": 11999,
      "zsc_stock": 80
    }
  ]
}
```

### 6. 商品详情

- 路径：`/api/product/detail`
- 方法：`GET`
- 请求参数：`id`（query，必填，商品 id）
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_id": 1,
    "zsc_name": "CyberDog 2 仿生四足机器狗 智能跟随 开发者版",
    "zsc_price": 12999,
    "zsc_origin": 14999,
    "zsc_img": "images/products/p_robot.jpg",
    "zsc_tags": ["自营", "次日达"],
    "zsc_desc": "仿生四足机器人，支持智能跟随与二次开发"
  }
}
```

### 7. 用户注册

- 路径：`/api/user/register`
- 方法：`POST`
- 请求体：

```json
{ "phone": "13900000001", "password": "123456", "nickname": "接口测试用户" }
```

- 响应示例：

```json
{ "code": 0, "msg": "注册成功", "data": { "zsc_id": 9, "zsc_phone": "13900000001", "zsc_nickname": "接口测试用户" } }
```

### 8. 用户登录

- 路径：`/api/user/login`
- 方法：`POST`
- 请求体：

```json
{ "phone": "13800138000", "password": "123456" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": { "zsc_id": 1, "zsc_phone": "13800138000", "zsc_nickname": "京东用户8000", "zsc_avatar": "images/products/p_robot.jpg" }
}
```

### 9. 收货地址列表

- 路径：`/api/address/list`
- 方法：`GET`
- 请求参数：`userId`（query，必填）
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    { "zsc_id": 1, "zsc_user_id": 1, "zsc_name": "邹思成", "zsc_phone": "13800138000", "zsc_region": "北京市 朝阳区 望京街道", "zsc_detail": "阜通东大街 6 号院 3 号楼 501", "zsc_default": 1 }
  ]
}
```

### 10. 新增收货地址

- 路径：`/api/address/add`
- 方法：`POST`
- 请求体：

```json
{ "userId": 1, "name": "邹思成", "phone": "13800138000", "region": "北京市 朝阳区 望京街道", "detail": "阜通东大街 6 号院 3 号楼 501", "isDefault": true }
```

- 响应示例：

```json
{ "code": 0, "msg": "地址已保存", "data": { "zsc_id": 9 } }
```

### 11. 删除收货地址

- 路径：`/api/address/delete`
- 方法：`POST`
- 请求体：`{ "id": 2, "userId": 1 }`
- 响应示例：`{ "code": 0, "msg": "地址已删除", "data": { "zsc_id": 2 } }`

### 12. 设为默认地址

- 路径：`/api/address/default`
- 方法：`POST`
- 请求体：`{ "id": 2, "userId": 1 }`
- 响应示例：`{ "code": 0, "msg": "已设为默认地址", "data": { "zsc_id": 2 } }`

### 13. 创建订单

- 路径：`/api/order/create`
- 方法：`POST`
- 请求体：

```json
{
  "userId": 1,
  "payType": "在线支付",
  "items": [
    { "productId": 1, "qty": 1 },
    { "productId": 8, "qty": 2 }
  ]
}
```

- 响应示例：

```json
{ "code": 0, "msg": "下单成功", "data": { "zsc_id": 9, "zsc_no": "ZSC2026121011144828", "zsc_total": 13797 } }
```

### 14. 订单列表

- 路径：`/api/order/list`
- 方法：`GET`
- 请求参数：`userId`（必填）、`status`（可选：全部/待付款/待发货/待收货/已完成）
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "zsc_id": 1,
      "zsc_no": "ZSC20261205001",
      "zsc_user_id": 1,
      "zsc_total": "17998.00",
      "zsc_status": "待收货",
      "zsc_pay_type": "在线支付",
      "zsc_address": "邹思成 13800138000 北京市 朝阳区 望京街道 阜通东大街 6 号院 3 号楼 501",
      "zsc_items": [
        { "zsc_product_id": 1, "zsc_name": "CyberDog 2 仿生四足机器狗 智能跟随 开发者版", "zsc_price": "12999.00", "zsc_qty": 1 }
      ]
    }
  ]
}
```

### 15. 更新订单状态

- 路径：`/api/order/status`
- 方法：`POST`
- 请求体：`{ "orderNo": "ZSC20261205001", "userId": 1, "status": "已完成" }`
- 响应示例：`{ "code": 0, "msg": "订单状态已更新", "data": { "zsc_no": "ZSC20261205001", "zsc_status": "已完成" } }`

## 2026-12-10 11:24 新增取消订单接口

### 16. 取消订单

- 路径：`/api/order/cancel`
- 方法：`POST`
- 请求参数：

```json
{ "orderNo": "ZSC20261204002", "userId": 1 }
```

- 说明：删除指定用户的订单及其订单明细，用于“待付款”订单取消。
- 响应格式：

```json
{ "code": 0, "msg": "订单已取消", "data": { "zsc_no": "ZSC20261204002" } }
```

## 2026-12-10 11:28 新增购物车接口

### 17. 购物车列表

- 路径：`/api/cart/list`
- 方法：`GET`
- 请求参数：`userId`（query，必填）
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "zsc_cart_id": 1,
      "zsc_id": 1,
      "zsc_qty": 1,
      "zsc_name": "CyberDog 2 仿生四足机器狗 智能跟随 开发者版",
      "zsc_price": "11999.00",
      "zsc_img": "images/products/p_robot.jpg"
    }
  ]
}
```

### 18. 加入购物车

- 路径：`/api/cart/add`
- 方法：`POST`
- 请求体：`{ "userId": 1, "productId": 9, "qty": 2 }`
- 说明：同一商品重复加购时累加数量。
- 响应示例：

```json
{ "code": 0, "msg": "已加入购物车", "data": { "zsc_id": 10, "zsc_product_id": 9, "zsc_qty": 2 } }
```

### 19. 修改购物车数量

- 路径：`/api/cart/update`
- 方法：`POST`
- 请求体：`{ "userId": 1, "id": 10, "qty": 3 }`
- 说明：`id` 为购物车记录 id（`zsc_cart_id`），数量范围 1–99。
- 响应示例：

```json
{ "code": 0, "msg": "数量已更新", "data": { "zsc_id": 10, "zsc_qty": 3 } }
```

### 20. 移除购物车商品

- 路径：`/api/cart/remove`
- 方法：`POST`
- 请求体：`{ "userId": 1, "ids": [10] }`
- 说明：支持批量移除，`ids` 为购物车记录 id 数组。
- 响应示例：

```json
{ "code": 0, "msg": "商品已移除", "data": { "zsc_count": 1 } }
```

## 2026-12-10 11:38 新增硅基流动 AI 接口

### 21. AI 服务状态

- 路径：`/api/llm/status`
- 方法：`GET`
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_ready": true,
    "zsc_model": "deepseek-ai/DeepSeek-V4.1-Flash",
    "zsc_provider": "SiliconFlow"
  }
}
```

### 22. AI 导购对话

- 路径：`/api/llm/chat`
- 方法：`POST`
- 请求体：

```json
{
  "messages": [
    { "role": "user", "content": "预算 5000 元以内推荐一套 AI 开发板" }
  ]
}
```

- 说明：后端自动追加京东导购系统提示词，最多接收最近 10 条 user/assistant 消息，单条内容截断至 2000 字。
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_text": "站内暂无 5000 元以内的 AI 开发板，建议明确用途或提高预算……",
    "zsc_model": "deepseek-ai/DeepSeek-V4.1-Flash",
    "zsc_usage": { "total_tokens": 924 }
  }
}
```

### 23. 商品 AI 评价总结

- 路径：`/api/llm/review`
- 方法：`POST`
- 请求体：`{ "productId": 1 }`
- 说明：按商品名称、秒杀价、标签、销量生成 60–90 字总结，同一商品在服务运行期间缓存。
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_summary": "CyberDog 2 智能跟随表现亮眼，开发者版拓展性强……",
    "zsc_cached": false
  }
}
```

- 失败响应示例：

```json
{ "code": 1, "msg": "API Key 或模型配置无效，请检查 backend/.env", "data": null }
```

## 2026-12-10 11:44 新增后台管理接口

### 24. 仪表盘数据

- 路径：`/api/admin/dashboard`
- 方法：`GET`
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_counts": {
      "zsc_products": 10,
      "zsc_categories": 8,
      "zsc_users": 8,
      "zsc_orders": 8,
      "zsc_sales": "605082.00",
      "zsc_low_stock": 0
    },
    "zsc_trend": [{ "zsc_date": "12-04", "zsc_orders": 1, "zsc_amount": 11999 }],
    "zsc_category_dist": [{ "zsc_name": "digital", "zsc_count": 5 }],
    "zsc_status_dist": [{ "zsc_name": "待发货", "zsc_count": 4 }],
    "zsc_recent_orders": [{ "zsc_no": "ZSC20261204001", "zsc_total": "11999.00", "zsc_status": "待发货", "zsc_create_time": "2026-12-04 10:00" }]
  }
}
```

### 25. 后台商品列表

- 路径：`/api/admin/product/list`
- 方法：`GET`
- 请求参数：`kw`（名称/标签）、`category`（分类标识）、`page`、`size`（默认 8，最大 50）
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_list": [{ "zsc_id": 1, "zsc_name": "CyberDog 2 仿生四足机器狗", "zsc_price": "12999.00", "zsc_stock": 80, "zsc_category": "digital" }],
    "zsc_total": 10,
    "zsc_page": 1,
    "zsc_size": 8
  }
}
```

### 26. 新增 / 编辑商品

- 路径：`/api/admin/product/save`
- 方法：`POST`
- 请求体：

```json
{
  "zsc_id": 0,
  "zsc_name": "后台测试商品",
  "zsc_price": 9.9,
  "zsc_origin_price": 19.9,
  "zsc_img": "images/products/p_robot.jpg",
  "zsc_tags": "自营",
  "zsc_sales": "0",
  "zsc_sales_num": 0,
  "zsc_category": "digital",
  "zsc_flash": 0,
  "zsc_flash_price": 0,
  "zsc_stock": 5,
  "zsc_desc": "商品描述"
}
```

- 说明：`zsc_id` 为 0 时新增，大于 0 时编辑。
- 响应示例：`{ "code": 0, "msg": "商品已新增", "data": { "zsc_id": 11 } }`

### 27. 删除商品

- 路径：`/api/admin/product/delete`
- 方法：`POST`
- 请求体：`{ "zsc_id": 11 }`
- 说明：软删除，将 `zsc_status` 置为 0。
- 响应示例：`{ "code": 0, "msg": "商品已删除", "data": { "zsc_id": 11 } }`

### 28. 后台分类列表

- 路径：`/api/admin/category/list`
- 方法：`GET`
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": [{ "zsc_id": 1, "zsc_key": "digital", "zsc_name": "手机数码", "zsc_sort": 1, "zsc_product_count": 5 }]
}
```

### 29. 新增 / 编辑分类

- 路径：`/api/admin/category/save`
- 方法：`POST`
- 请求体：`{ "zsc_id": 0, "zsc_key": "testcat", "zsc_name": "测试分类", "zsc_sort": 99 }`
- 说明：`zsc_key` 仅允许 2–30 位小写字母、数字或下划线；重复时返回错误。
- 响应示例：`{ "code": 0, "msg": "分类已新增", "data": { "zsc_id": 9 } }`

### 30. 删除分类

- 路径：`/api/admin/category/delete`
- 方法：`POST`
- 请求体：`{ "zsc_id": 9 }`
- 说明：分类下仍有商品时拒绝删除，返回 `该分类下仍有商品，不能删除`。
- 响应示例：`{ "code": 0, "msg": "分类已删除", "data": { "zsc_id": 9 } }`

### 31. 后台用户列表

- 路径：`/api/admin/user/list`
- 方法：`GET`
- 请求参数：`kw`（手机号/昵称）、`page`、`size`
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_list": [{ "zsc_id": 1, "zsc_phone": "13800138000", "zsc_nickname": "京东用户8000", "zsc_create_time": "2026-12-01" }],
    "zsc_total": 8,
    "zsc_page": 1,
    "zsc_size": 8
  }
}
```

### 32. 新增 / 编辑用户

- 路径：`/api/admin/user/save`
- 方法：`POST`
- 请求体：`{ "zsc_id": 0, "zsc_phone": "13900000001", "zsc_nickname": "测试用户", "zsc_password": "123456" }`
- 说明：新增时密码至少 6 位；编辑时密码留空表示不修改。
- 响应示例：`{ "code": 0, "msg": "用户已新增", "data": { "zsc_id": 9 } }`

### 33. 删除用户

- 路径：`/api/admin/user/delete`
- 方法：`POST`
- 请求体：`{ "zsc_id": 9 }`
- 说明：同时清理该用户的购物车与收货地址。
- 响应示例：`{ "code": 0, "msg": "用户已删除", "data": { "zsc_id": 9 } }`

## 2026-12-10 11:58 后台登录、订单与图片上传

- 鉴权说明：登录成功后返回 `zsc_token`，除 `/api/admin/login` 外的后台接口均需携带请求头 `Authorization: Bearer <zsc_token>`；未登录或过期返回 HTTP 401 与 `{ "code": 401, "msg": "登录已失效，请重新登录" }`。
- 演示账号：`admin / admin123`。

### 34. 管理员登录

- 路径：`/api/admin/login`
- 方法：`POST`
- 请求体：`{ "username": "admin", "password": "admin123" }`
- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "zsc_token": "5f2c...",
    "zsc_admin": { "zsc_id": 1, "zsc_username": "admin", "zsc_name": "邹思成", "zsc_role": "超级管理员" }
  }
}
```

### 35. 当前管理员信息

- 路径：`/api/admin/profile`
- 方法：`GET`
- 响应示例：`{ "code": 0, "msg": "success", "data": { "zsc_id": 1, "zsc_username": "admin", "zsc_name": "邹思成", "zsc_role": "超级管理员" } }`

### 36. 退出登录

- 路径：`/api/admin/logout`
- 方法：`POST`
- 响应示例：`{ "code": 0, "msg": "已退出登录", "data": null }`

### 37. 商品图片上传

- 路径：`/api/admin/upload`
- 方法：`POST`
- 请求体：`{ "zsc_data": "data:image/png;base64,iVBORw0KGgo..." }`
- 说明：支持 PNG/JPG/WEBP，最大 3MB，保存到 `frontend/images/products/`。
- 响应示例：`{ "code": 0, "msg": "图片已上传", "data": { "zsc_url": "images/products/zsc_upload_1796874624649_b14102.png" } }`

### 38. 后台订单列表

- 路径：`/api/admin/order/list`
- 方法：`GET`
- 请求参数：`kw`（订单号/手机号/昵称）、`status`（待付款/待发货/待收货/已完成）、`page`、`size`
- 响应示例：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "zsc_list": [{
      "zsc_no": "ZSC20261205001",
      "zsc_nickname": "京东用户8000",
      "zsc_phone": "13800138000",
      "zsc_item_count": 2,
      "zsc_total": "17998.00",
      "zsc_status": "待收货",
      "zsc_create_time": "2026-12-05 14:32"
    }],
    "zsc_total": 8,
    "zsc_page": 1,
    "zsc_size": 8
  }
}
```

### 39. 修改订单状态

- 路径：`/api/admin/order/status`
- 方法：`POST`
- 请求体：`{ "orderNo": "ZSC20261205001", "status": "已完成" }`
- 说明：`status` 仅允许“待付款、待发货、待收货、已完成”。
- 响应示例：`{ "code": 0, "msg": "订单状态已更新", "data": { "zsc_no": "ZSC20261205001", "zsc_status": "已完成" } }`

### 40. 删除订单

- 路径：`/api/admin/order/delete`
- 方法：`POST`
- 请求体：`{ "orderNo": "ZSC20261205001" }`
- 说明：同时删除订单明细，事务提交。
- 响应示例：`{ "code": 0, "msg": "订单已删除", "data": { "zsc_no": "ZSC20261205001" } }`

## 2026-12-10 13:15 新增后台订单创建接口

### 41. 后台新增订单

- 路径：`/api/admin/order/save`
- 方法：`POST`
- 鉴权：需 `Authorization: Bearer <zsc_token>`
- 请求体示例：

```json
{
  "userId": 1,
  "productId": 8,
  "qty": 2,
  "status": "待发货",
  "payType": "在线支付",
  "address": ""
}
```

- 请求参数说明：`userId` 为下单用户 id；`productId` 为商品 id；`qty` 为数量（1–99）；`status` 仅允许“待付款、待发货、待收货、已完成”，默认待发货；`payType` 为在线支付/货到付款；`address` 可留空，留空时自动使用该用户默认收货地址。
- 说明：订单号由后端按 `ZSC + 年月日时分秒 + 两位随机数` 生成；单价优先取秒杀价，订单金额按单价 × 数量计算，并写入订单明细。
- 响应示例：

```json
{
  "code": 0,
  "msg": "订单创建成功",
  "data": { "zsc_no": "ZSC2026121013135864", "zsc_total": 798 }
}
```

