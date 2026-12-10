/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
  说明：前台演示数据（后端接口完成后由 /api 数据替换，字段命名保持一致）
*/
var zsc_banners = [
  {
    zsc_id: 1,
    zsc_style: 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)',
    zsc_title: '京东数码狂欢盛典',
    zsc_sub: '爆款直降 满 300 减 50',
    zsc_tip: '立即抢购'
  },
  {
    zsc_id: 2,
    zsc_style: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 60%, #4b79cf 100%)',
    zsc_title: 'AI 装备馆',
    zsc_sub: '机器狗 / 算力服务器 新品首发',
    zsc_tip: '查看新品'
  },
  {
    zsc_id: 3,
    zsc_style: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    zsc_title: '以旧换新专场',
    zsc_sub: '至高补贴 1000 元 上门回收',
    zsc_tip: '了解详情'
  }
];

var zsc_quickEntries = [
  { zsc_id: 1, zsc_name: '秒杀', zsc_char: '秒', zsc_color: 'linear-gradient(135deg,#ff7a6b,#e1251b)', zsc_href: 'list.html?tag=秒杀' },
  { zsc_id: 2, zsc_name: '优惠券', zsc_char: '券', zsc_color: 'linear-gradient(135deg,#ffc46b,#ff8f00)', zsc_href: 'list.html?tag=优惠券' },
  { zsc_id: 3, zsc_name: 'PLUS会员', zsc_char: 'P', zsc_color: 'linear-gradient(135deg,#f3d08a,#b8860b)', zsc_href: 'profile.html' },
  { zsc_id: 4, zsc_name: '数码', zsc_char: '数', zsc_color: 'linear-gradient(135deg,#74a9ff,#2f6bff)', zsc_href: 'category.html?type=digital' },
  { zsc_id: 5, zsc_name: '家电', zsc_char: '电', zsc_color: 'linear-gradient(135deg,#7fe0b0,#2fa36b)', zsc_href: 'category.html?type=appliance' },
  { zsc_id: 6, zsc_name: '超市', zsc_char: '超', zsc_color: 'linear-gradient(135deg,#ff9a9a,#e1251b)', zsc_href: 'category.html?type=market' },
  { zsc_id: 7, zsc_name: '生鲜', zsc_char: '鲜', zsc_color: 'linear-gradient(135deg,#a8e063,#4a9e2f)', zsc_href: 'category.html?type=fresh' },
  { zsc_id: 8, zsc_name: '充值', zsc_char: '充', zsc_color: 'linear-gradient(135deg,#8fd3ff,#2e8ee0)', zsc_href: 'list.html?tag=充值' },
  { zsc_id: 9, zsc_name: '领券', zsc_char: '领', zsc_color: 'linear-gradient(135deg,#ffb08f,#f4511e)', zsc_href: 'list.html?tag=领券' },
  { zsc_id: 10, zsc_name: '更多', zsc_char: '多', zsc_color: 'linear-gradient(135deg,#c3cad6,#7a8797)', zsc_href: 'category.html' }
];

var zsc_products = [
  {
    zsc_id: 1, zsc_name: 'CyberDog 2 仿生四足机器狗 智能跟随 开发者版',
    zsc_price: 12999, zsc_origin: 14999, zsc_img: 'images/products/p_robot.jpg',
    zsc_tags: ['自营', '次日达'], zsc_sales: '2.1万+', zsc_category: 'digital', zsc_flash: true, zsc_flash_price: 11999
  },
  {
    zsc_id: 2, zsc_name: '昇腾 AI 训练芯片开发套件 高性能异构算力',
    zsc_price: 4999, zsc_origin: 5999, zsc_img: 'images/products/p_chip.jpg',
    zsc_tags: ['新品', '自营'], zsc_sales: '8000+', zsc_category: 'digital', zsc_flash: true, zsc_flash_price: 4599
  },
  {
    zsc_id: 3, zsc_name: '6G 毫米波通信基站 教学实验平台 企业采购',
    zsc_price: 39999, zsc_origin: 45999, zsc_img: 'images/products/p_6g.jpg',
    zsc_tags: ['企业购', '上门安装'], zsc_sales: '300+', zsc_category: 'business', zsc_flash: false
  },
  {
    zsc_id: 4, zsc_name: '量子计算原型机 教学实验平台 定制方案',
    zsc_price: 89999, zsc_origin: 99999, zsc_img: 'images/products/p_quantum.jpg',
    zsc_tags: ['定制', '企业购'], zsc_sales: '120+', zsc_category: 'business', zsc_flash: false
  },
  {
    zsc_id: 5, zsc_name: '智能电动轿车 长续航版 城市通勤 送充电桩',
    zsc_price: 129900, zsc_origin: 139900, zsc_img: 'images/products/p_car.jpg',
    zsc_tags: ['免息', '送充电桩'], zsc_sales: '560+', zsc_category: 'appliance', zsc_flash: false
  },
  {
    zsc_id: 6, zsc_name: '固态动力电池 家用储能模组 光伏配套',
    zsc_price: 6999, zsc_origin: 7999, zsc_img: 'images/products/p_battery.jpg',
    zsc_tags: ['自营', '以旧换新'], zsc_sales: '1.2万+', zsc_category: 'appliance', zsc_flash: true, zsc_flash_price: 6499
  },
  {
    zsc_id: 7, zsc_name: 'GPU 计算服务器 8 卡集群 深度学习训练',
    zsc_price: 189999, zsc_origin: 209999, zsc_img: 'images/products/p_gpu.jpg',
    zsc_tags: ['企业购', '上门安装'], zsc_sales: '260+', zsc_category: 'business', zsc_flash: false
  },
  {
    zsc_id: 8, zsc_name: 'AI 原生操作系统 个人授权 一年期',
    zsc_price: 399, zsc_origin: 599, zsc_img: 'images/products/p_os.jpg',
    zsc_tags: ['自营', '即时到账'], zsc_sales: '3.5万+', zsc_category: 'digital', zsc_flash: false
  },
  {
    zsc_id: 9, zsc_name: '低轨卫星通信终端 便携站 户外应急',
    zsc_price: 15999, zsc_origin: 17999, zsc_img: 'images/products/p_satellite.jpg',
    zsc_tags: ['新品', '顺丰包邮'], zsc_sales: '900+', zsc_category: 'digital', zsc_flash: true, zsc_flash_price: 14999
  },
  {
    zsc_id: 10, zsc_name: '数据中心托管 标准机柜租赁 一年期 企业购',
    zsc_price: 29999, zsc_origin: 35999, zsc_img: 'images/products/p_datacenter.jpg',
    zsc_tags: ['企业购', '专属客服'], zsc_sales: '1500+', zsc_category: 'business', zsc_flash: false
  }
];

var zsc_goodsTabs = [
  { zsc_key: 'all', zsc_name: '推荐' },
  { zsc_key: 'digital', zsc_name: '数码' },
  { zsc_key: 'appliance', zsc_name: '家电' },
  { zsc_key: 'business', zsc_name: '企业购' }
];

var zsc_categories = [
  { zsc_key: 'digital', zsc_name: '手机数码', zsc_children: ['手机通讯', '智能穿戴', '机器狗', 'AI 硬件', '卫星通信'] },
  { zsc_key: 'appliance', zsc_name: '家用电器', zsc_children: ['大家电', '储能电源', '电动汽车', '厨房电器', '生活电器'] },
  { zsc_key: 'market', zsc_name: '京东超市', zsc_children: ['食品饮料', '粮油调味', '清洁用品', '纸品湿巾', '酒水饮料'] },
  { zsc_key: 'fresh', zsc_name: '生鲜', zsc_children: ['水果', '蔬菜', '肉禽蛋', '海鲜水产', '冷冻食品'] },
  { zsc_key: 'business', zsc_name: '企业购', zsc_children: ['服务器', '通信设备', '量子计算', '机柜托管', '定制方案'] },
  { zsc_key: 'coupon', zsc_name: '领券中心', zsc_children: ['满减券', '品类券', 'PLUS 专享', '新人券', '企业券'] }
];
