# 数据库设计（wy_database.md）

> 姓名：邹思成 | 学号：23001010601 | 大模型：DeepSeek-V4.1-Flash
> 数据库：MySQL 8.0，库名 `zsc_sj_db`，字符集 `utf8mb4`
> 初始化方式：在 backend 目录执行 `npm run init-db`，或直接执行下方 SQL

## 2026-12-10 11:16 建库建表与测试数据

```sql
CREATE DATABASE IF NOT EXISTS zsc_sj_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE zsc_sj_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS zsc_order_item;
DROP TABLE IF EXISTS zsc_order;
DROP TABLE IF EXISTS zsc_cart;
DROP TABLE IF EXISTS zsc_address;
DROP TABLE IF EXISTS zsc_user;
DROP TABLE IF EXISTS zsc_product;
DROP TABLE IF EXISTS zsc_category_child;
DROP TABLE IF EXISTS zsc_category;
DROP TABLE IF EXISTS zsc_quick;
DROP TABLE IF EXISTS zsc_banner;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE zsc_banner (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_title VARCHAR(60) NOT NULL,
  zsc_sub VARCHAR(120) NOT NULL,
  zsc_style VARCHAR(120) NOT NULL,
  zsc_tip VARCHAR(30) NOT NULL,
  zsc_sort INT NOT NULL DEFAULT 0,
  zsc_status TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_quick (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_name VARCHAR(30) NOT NULL,
  zsc_char VARCHAR(4) NOT NULL,
  zsc_color VARCHAR(120) NOT NULL,
  zsc_href VARCHAR(120) NOT NULL,
  zsc_sort INT NOT NULL DEFAULT 0,
  zsc_status TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_category (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_key VARCHAR(30) NOT NULL UNIQUE,
  zsc_name VARCHAR(30) NOT NULL,
  zsc_sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_category_child (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_category_id INT NOT NULL,
  zsc_name VARCHAR(30) NOT NULL,
  zsc_sort INT NOT NULL DEFAULT 0,
  KEY zsc_idx_category (zsc_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_product (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_name VARCHAR(120) NOT NULL,
  zsc_price DECIMAL(10, 2) NOT NULL,
  zsc_origin_price DECIMAL(10, 2) NOT NULL,
  zsc_img VARCHAR(160) NOT NULL,
  zsc_tags VARCHAR(120) NOT NULL,
  zsc_sales VARCHAR(30) NOT NULL,
  zsc_sales_num INT NOT NULL DEFAULT 0,
  zsc_category VARCHAR(30) NOT NULL,
  zsc_flash TINYINT NOT NULL DEFAULT 0,
  zsc_flash_price DECIMAL(10, 2) DEFAULT NULL,
  zsc_stock INT NOT NULL DEFAULT 100,
  zsc_desc VARCHAR(255) DEFAULT NULL,
  zsc_status TINYINT NOT NULL DEFAULT 1,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY zsc_idx_category (zsc_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_user (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_phone CHAR(11) NOT NULL UNIQUE,
  zsc_password CHAR(64) NOT NULL,
  zsc_nickname VARCHAR(40) NOT NULL,
  zsc_avatar VARCHAR(160) DEFAULT NULL,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_address (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_user_id INT NOT NULL,
  zsc_name VARCHAR(40) NOT NULL,
  zsc_phone CHAR(11) NOT NULL,
  zsc_region VARCHAR(120) NOT NULL,
  zsc_detail VARCHAR(160) NOT NULL,
  zsc_default TINYINT NOT NULL DEFAULT 0,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY zsc_idx_user (zsc_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_order (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_no VARCHAR(32) NOT NULL UNIQUE,
  zsc_user_id INT NOT NULL,
  zsc_total DECIMAL(10, 2) NOT NULL,
  zsc_status VARCHAR(12) NOT NULL DEFAULT '待付款',
  zsc_pay_type VARCHAR(20) NOT NULL DEFAULT '在线支付',
  zsc_address VARCHAR(255) NOT NULL,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY zsc_idx_user (zsc_user_id),
  KEY zsc_idx_status (zsc_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_order_item (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_order_id INT NOT NULL,
  zsc_product_id INT NOT NULL,
  zsc_name VARCHAR(120) NOT NULL,
  zsc_price DECIMAL(10, 2) NOT NULL,
  zsc_img VARCHAR(160) NOT NULL,
  zsc_qty INT NOT NULL DEFAULT 1,
  KEY zsc_idx_order (zsc_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE zsc_cart (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_user_id INT NOT NULL,
  zsc_product_id INT NOT NULL,
  zsc_qty INT NOT NULL DEFAULT 1,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY zsc_idx_user (zsc_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 测试数据

```sql
INSERT INTO zsc_banner (zsc_title, zsc_sub, zsc_style, zsc_tip, zsc_sort) VALUES
('京东数码狂欢盛典', '爆款直降 满 300 减 50', 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)', '立即抢购', 1),
('AI 装备馆', '机器狗 / 算力服务器 新品首发', 'linear-gradient(135deg, #1e3c72 0%, #2a5298 60%, #4b79cf 100%)', '查看新品', 2),
('以旧换新专场', '至高补贴 1000 元 上门回收', 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', '了解详情', 3),
('京东秒杀', '整点开抢 爆款低至 5 折', 'linear-gradient(135deg, #e1251b 0%, #6d1611 100%)', '去抢购', 4),
('PLUS 会员日', '全年 360 元运费券 专享价', 'linear-gradient(135deg, #b8860b 0%, #f3d08a 100%)', '立即开通', 5),
('企业购采购节', '服务器 / 通信设备 批量优惠', 'linear-gradient(135deg, #0f2027 0%, #2c5364 100%)', '进入会场', 6),
('生鲜次日达', '产地直发 坏果包赔', 'linear-gradient(135deg, #4a9e2f 0%, #a8e063 100%)', '去逛逛', 7),
('京东超市', '满 99 减 10 囤货正当时', 'linear-gradient(135deg, #1d3a66 0%, #0e1c33 100%)', '立即购买', 8);

INSERT INTO zsc_quick (zsc_name, zsc_char, zsc_color, zsc_href, zsc_sort) VALUES
('秒杀', '秒', 'linear-gradient(135deg,#ff7a6b,#e1251b)', 'list.html?tag=秒杀', 1),
('优惠券', '券', 'linear-gradient(135deg,#ffc46b,#ff8f00)', 'list.html?tag=优惠券', 2),
('PLUS会员', 'P', 'linear-gradient(135deg,#f3d08a,#b8860b)', 'profile.html', 3),
('数码', '数', 'linear-gradient(135deg,#74a9ff,#2f6bff)', 'category.html?type=digital', 4),
('家电', '电', 'linear-gradient(135deg,#7fe0b0,#2fa36b)', 'category.html?type=appliance', 5),
('超市', '超', 'linear-gradient(135deg,#ff9a9a,#e1251b)', 'category.html?type=market', 6),
('生鲜', '鲜', 'linear-gradient(135deg,#a8e063,#4a9e2f)', 'category.html?type=fresh', 7),
('充值', '充', 'linear-gradient(135deg,#8fd3ff,#2e8ee0)', 'list.html?tag=充值', 8),
('领券', '领', 'linear-gradient(135deg,#ffb08f,#f4511e)', 'list.html?tag=领券', 9),
('更多', '多', 'linear-gradient(135deg,#c3cad6,#7a8797)', 'category.html', 10);

INSERT INTO zsc_category (zsc_key, zsc_name, zsc_sort) VALUES
('digital', '手机数码', 1), ('appliance', '家用电器', 2), ('market', '京东超市', 3), ('fresh', '生鲜', 4),
('business', '企业购', 5), ('coupon', '领券中心', 6), ('home', '家居日用', 7), ('sports', '运动户外', 8);

INSERT INTO zsc_category_child (zsc_category_id, zsc_name, zsc_sort) VALUES
(1, '手机通讯', 1), (1, '智能穿戴', 2), (1, '机器狗', 3), (1, 'AI 硬件', 4), (1, '卫星通信', 5),
(2, '大家电', 1), (2, '储能电源', 2), (2, '电动汽车', 3), (2, '厨房电器', 4), (2, '生活电器', 5),
(3, '食品饮料', 1), (3, '粮油调味', 2), (3, '清洁用品', 3), (3, '纸品湿巾', 4), (3, '酒水饮料', 5),
(4, '水果', 1), (4, '蔬菜', 2), (4, '肉禽蛋', 3), (4, '海鲜水产', 4), (4, '冷冻食品', 5),
(5, '服务器', 1), (5, '通信设备', 2), (5, '量子计算', 3), (5, '机柜托管', 4), (5, '定制方案', 5),
(6, '满减券', 1), (6, '品类券', 2), (6, 'PLUS 专享', 3), (6, '新人券', 4), (6, '企业券', 5),
(7, '床品布艺', 1), (7, '厨房用品', 2), (7, '收纳整理', 3), (7, '清洁工具', 4), (7, '家装建材', 5),
(8, '跑步鞋', 1), (8, '运动服', 2), (8, '健身器材', 3), (8, '户外装备', 4), (8, '骑行用品', 5);

INSERT INTO zsc_product (zsc_name, zsc_price, zsc_origin_price, zsc_img, zsc_tags, zsc_sales, zsc_sales_num, zsc_category, zsc_flash, zsc_flash_price, zsc_stock, zsc_desc) VALUES
('CyberDog 2 仿生四足机器狗 智能跟随 开发者版', 12999, 14999, 'images/products/p_robot.jpg', '自营,次日达', '2.1万+', 21000, 'digital', 1, 11999, 80, '仿生四足机器人，支持智能跟随与二次开发'),
('昇腾 AI 训练芯片开发套件 高性能异构算力', 4999, 5999, 'images/products/p_chip.jpg', '新品,自营', '8000+', 8000, 'digital', 1, 4599, 120, '高性能异构算力开发套件，适合 AI 训练'),
('6G 毫米波通信基站 教学实验平台 企业采购', 39999, 45999, 'images/products/p_6g.jpg', '企业购,上门安装', '300+', 300, 'business', 0, NULL, 20, '毫米波通信教学实验平台，支持企业采购'),
('量子计算原型机 教学实验平台 定制方案', 89999, 99999, 'images/products/p_quantum.jpg', '定制,企业购', '120+', 120, 'business', 0, NULL, 8, '量子计算教学原型机，提供定制化方案'),
('智能电动轿车 长续航版 城市通勤 送充电桩', 129900, 139900, 'images/products/p_car.jpg', '免息,送充电桩', '560+', 560, 'appliance', 0, NULL, 15, '长续航智能电动轿车，赠送家用充电桩'),
('固态动力电池 家用储能模组 光伏配套', 6999, 7999, 'images/products/p_battery.jpg', '自营,以旧换新', '1.2万+', 12000, 'appliance', 1, 6499, 200, '家用储能模组，支持光伏配套与以旧换新'),
('GPU 计算服务器 8 卡集群 深度学习训练', 189999, 209999, 'images/products/p_gpu.jpg', '企业购,上门安装', '260+', 260, 'business', 0, NULL, 6, '8 卡 GPU 集群服务器，面向深度学习训练'),
('AI 原生操作系统 个人授权 一年期', 399, 599, 'images/products/p_os.jpg', '自营,即时到账', '3.5万+', 35000, 'digital', 0, NULL, 999, 'AI 原生操作系统个人授权，一年期'),
('低轨卫星通信终端 便携站 户外应急', 15999, 17999, 'images/products/p_satellite.jpg', '新品,顺丰包邮', '900+', 900, 'digital', 1, 14999, 60, '低轨卫星便携终端，适合户外应急通信'),
('数据中心托管 标准机柜租赁 一年期 企业购', 29999, 35999, 'images/products/p_datacenter.jpg', '企业购,专属客服', '1500+', 1500, 'business', 0, NULL, 30, '标准机柜托管服务，含专属客服');

INSERT INTO zsc_user (zsc_phone, zsc_password, zsc_nickname, zsc_avatar) VALUES
('13800138000', SHA2('123456', 256), '京东用户8000', 'images/products/p_robot.jpg'),
('13800138001', SHA2('123456', 256), '京东用户8001', 'images/products/p_chip.jpg'),
('13800138002', SHA2('123456', 256), '京东用户8002', 'images/products/p_car.jpg'),
('13800138003', SHA2('123456', 256), '京东用户8003', 'images/products/p_6g.jpg'),
('13800138004', SHA2('123456', 256), '京东用户8004', 'images/products/p_battery.jpg'),
('13800138005', SHA2('123456', 256), '京东用户8005', 'images/products/p_gpu.jpg'),
('13800138006', SHA2('123456', 256), '京东用户8006', 'images/products/p_os.jpg'),
('13800138007', SHA2('123456', 256), '京东用户8007', 'images/products/p_satellite.jpg');

INSERT INTO zsc_address (zsc_user_id, zsc_name, zsc_phone, zsc_region, zsc_detail, zsc_default) VALUES
(1, '邹思成', '13800138000', '北京市 朝阳区 望京街道', '阜通东大街 6 号院 3 号楼 501', 1),
(1, '邹思成', '13800138000', '江苏省 南京市 玄武区', '中山路 100 号 2 栋 1203', 0),
(1, '邹思成', '13800138000', '上海市 浦东新区 张江镇', '科苑路 88 号 5 号楼 302', 0),
(2, '李明', '13800138001', '广东省 深圳市 南山区', '科技园南路 18 号 A 座 1508', 1),
(2, '李明', '13800138001', '广东省 广州市 天河区', '珠江新城华夏路 10 号 2201', 0),
(3, '王芳', '13800138002', '浙江省 杭州市 西湖区', '文三路 478 号 6 幢 402', 1),
(4, '张伟', '13800138003', '四川省 成都市 高新区', '天府大道中段 666 号 1 栋 1806', 1),
(5, '刘洋', '13800138004', '湖北省 武汉市 洪山区', '光谷大道 77 号 3 栋 901', 1);

INSERT INTO zsc_order (zsc_no, zsc_user_id, zsc_total, zsc_status, zsc_pay_type, zsc_address, zsc_create_time) VALUES
('ZSC20261205001', 1, 17998.00, '待收货', '在线支付', '邹思成 13800138000 北京市 朝阳区 望京街道 阜通东大街 6 号院 3 号楼 501', '2026-12-05 14:32:00'),
('ZSC20261204002', 1, 143898.00, '待付款', '京东白条', '邹思成 13800138000 北京市 朝阳区 望京街道 阜通东大街 6 号院 3 号楼 501', '2026-12-04 09:18:00'),
('ZSC20261203003', 1, 219998.00, '已完成', '在线支付', '邹思成 13800138000 江苏省 南京市 玄武区 中山路 100 号 2 栋 1203', '2026-12-03 20:05:00'),
('ZSC20261202004', 1, 16398.00, '已完成', '货到付款', '邹思成 13800138000 江苏省 南京市 玄武区 中山路 100 号 2 栋 1203', '2026-12-02 11:26:00'),
('ZSC20261201005', 2, 49997.00, '待发货', '在线支付', '李明 13800138001 广东省 深圳市 南山区 科技园南路 18 号 A 座 1508', '2026-12-01 16:40:00'),
('ZSC20261130006', 2, 96998.00, '待发货', '在线支付', '李明 13800138001 广东省 深圳市 南山区 科技园南路 18 号 A 座 1508', '2026-11-30 10:12:00'),
('ZSC20261129007', 3, 13797.00, '已完成', '在线支付', '王芳 13800138002 浙江省 杭州市 西湖区 文三路 478 号 6 幢 402', '2026-11-29 19:33:00'),
('ZSC20261128008', 4, 45998.00, '待收货', '京东白条', '张伟 13800138003 四川省 成都市 高新区 天府大道中段 666 号 1 栋 1806', '2026-11-28 08:55:00');

INSERT INTO zsc_order_item (zsc_order_id, zsc_product_id, zsc_name, zsc_price, zsc_img, zsc_qty) VALUES
(1, 1, 'CyberDog 2 仿生四足机器狗 智能跟随 开发者版', 12999.00, 'images/products/p_robot.jpg', 1),
(1, 2, '昇腾 AI 训练芯片开发套件 高性能异构算力', 4999.00, 'images/products/p_chip.jpg', 1),
(2, 5, '智能电动轿车 长续航版 城市通勤 送充电桩', 129900.00, 'images/products/p_car.jpg', 1),
(2, 6, '固态动力电池 家用储能模组 光伏配套', 6999.00, 'images/products/p_battery.jpg', 2),
(3, 7, 'GPU 计算服务器 8 卡集群 深度学习训练', 189999.00, 'images/products/p_gpu.jpg', 1),
(3, 10, '数据中心托管 标准机柜租赁 一年期 企业购', 29999.00, 'images/products/p_datacenter.jpg', 1),
(4, 8, 'AI 原生操作系统 个人授权 一年期', 399.00, 'images/products/p_os.jpg', 1),
(4, 9, '低轨卫星通信终端 便携站 户外应急', 15999.00, 'images/products/p_satellite.jpg', 1),
(5, 2, '昇腾 AI 训练芯片开发套件 高性能异构算力', 4999.00, 'images/products/p_chip.jpg', 2),
(5, 3, '6G 毫米波通信基站 教学实验平台 企业采购', 39999.00, 'images/products/p_6g.jpg', 1),
(6, 4, '量子计算原型机 教学实验平台 定制方案', 89999.00, 'images/products/p_quantum.jpg', 1),
(6, 6, '固态动力电池 家用储能模组 光伏配套', 6999.00, 'images/products/p_battery.jpg', 1),
(7, 1, 'CyberDog 2 仿生四足机器狗 智能跟随 开发者版', 12999.00, 'images/products/p_robot.jpg', 1),
(7, 8, 'AI 原生操作系统 个人授权 一年期', 399.00, 'images/products/p_os.jpg', 2),
(8, 9, '低轨卫星通信终端 便携站 户外应急', 15999.00, 'images/products/p_satellite.jpg', 1),
(8, 10, '数据中心托管 标准机柜租赁 一年期 企业购', 29999.00, 'images/products/p_datacenter.jpg', 1);

INSERT INTO zsc_cart (zsc_user_id, zsc_product_id, zsc_qty) VALUES
(1, 1, 1), (1, 2, 2), (1, 3, 1), (1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 1), (1, 8, 1);
```

## 2026-12-10 11:58 新增管理员表

- 说明：后台管理员登录使用 `zsc_admin` 表，密码保存为 SHA-256；演示密码统一为 `admin123`。

```sql
DROP TABLE IF EXISTS zsc_admin;

CREATE TABLE zsc_admin (
  zsc_id INT PRIMARY KEY AUTO_INCREMENT,
  zsc_username VARCHAR(30) NOT NULL UNIQUE,
  zsc_password CHAR(64) NOT NULL,
  zsc_name VARCHAR(40) NOT NULL,
  zsc_role VARCHAR(30) NOT NULL,
  zsc_status TINYINT NOT NULL DEFAULT 1,
  zsc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO zsc_admin (zsc_username, zsc_password, zsc_name, zsc_role) VALUES
('admin', SHA2('admin123', 256), '邹思成', '超级管理员'),
('product_admin', SHA2('admin123', 256), '商品运营', '商品管理员'),
('order_admin', SHA2('admin123', 256), '订单运营', '订单管理员'),
('user_admin', SHA2('admin123', 256), '用户运营', '用户管理员'),
('ops_admin', SHA2('admin123', 256), '活动运营', '运营管理员'),
('finance_admin', SHA2('admin123', 256), '财务专员', '财务管理员'),
('service_admin', SHA2('admin123', 256), '客服主管', '客服管理员'),
('audit_admin', SHA2('admin123', 256), '审计专员', '审计管理员');
```
