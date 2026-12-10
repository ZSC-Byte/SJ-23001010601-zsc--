/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：数据模型层——首页、分类、商品、用户、地址、订单的数据库查询
*/
const zsc_pool = require('../config/zsc_db');

async function zsc_query(zsc_sql, zsc_params) {
  const [zsc_rows] = await zsc_pool.query(zsc_sql, zsc_params || []);
  return zsc_rows;
}

async function zsc_getBanners() {
  return zsc_query('SELECT zsc_id, zsc_title, zsc_sub, zsc_style, zsc_tip FROM zsc_banner WHERE zsc_status = 1 ORDER BY zsc_sort, zsc_id');
}

async function zsc_getQuicks() {
  return zsc_query('SELECT zsc_id, zsc_name, zsc_char, zsc_color, zsc_href FROM zsc_quick WHERE zsc_status = 1 ORDER BY zsc_sort, zsc_id');
}

async function zsc_getCategories() {
  const zsc_cats = await zsc_query('SELECT zsc_id, zsc_key, zsc_name FROM zsc_category ORDER BY zsc_sort, zsc_id');
  const zsc_children = await zsc_query('SELECT zsc_id, zsc_category_id, zsc_name FROM zsc_category_child ORDER BY zsc_sort, zsc_id');
  return zsc_cats.map(function (zsc_c) {
    return {
      zsc_id: zsc_c.zsc_id,
      zsc_key: zsc_c.zsc_key,
      zsc_name: zsc_c.zsc_name,
      zsc_children: zsc_children.filter(function (zsc_x) {
        return zsc_x.zsc_category_id === zsc_c.zsc_id;
      }).map(function (zsc_x) { return zsc_x.zsc_name; })
    };
  });
}

const ZSC_PRODUCT_FIELDS = 'zsc_id, zsc_name, zsc_price, zsc_origin_price AS zsc_origin, zsc_img, ' +
  'zsc_tags, zsc_sales, zsc_category, zsc_flash, zsc_flash_price, zsc_stock';

async function zsc_getProducts(zsc_filter) {
  let zsc_sql = 'SELECT ' + ZSC_PRODUCT_FIELDS + ' FROM zsc_product WHERE zsc_status = 1';
  const zsc_params = [];
  if (zsc_filter.kw) {
    zsc_sql += ' AND (zsc_name LIKE ? OR zsc_tags LIKE ?)';
    zsc_params.push('%' + zsc_filter.kw + '%', '%' + zsc_filter.kw + '%');
  }
  if (zsc_filter.category) {
    zsc_sql += ' AND zsc_category = ?';
    zsc_params.push(zsc_filter.category);
  }
  if (zsc_filter.flash) zsc_sql += ' AND zsc_flash = 1';
  if (zsc_filter.sort === 'price-asc') zsc_sql += ' ORDER BY zsc_price ASC, zsc_id ASC';
  else if (zsc_filter.sort === 'price-desc') zsc_sql += ' ORDER BY zsc_price DESC, zsc_id ASC';
  else if (zsc_filter.sort === 'sales') zsc_sql += ' ORDER BY zsc_sales_num DESC, zsc_id ASC';
  else zsc_sql += ' ORDER BY zsc_id ASC';
  return zsc_query(zsc_sql, zsc_params);
}

async function zsc_getProduct(zsc_id) {
  const zsc_rows = await zsc_query('SELECT ' + ZSC_PRODUCT_FIELDS + ', zsc_desc FROM zsc_product WHERE zsc_id = ? AND zsc_status = 1', [zsc_id]);
  return zsc_rows[0] || null;
}

async function zsc_findUserByPhone(zsc_phone) {
  const zsc_rows = await zsc_query('SELECT zsc_id, zsc_phone, zsc_password, zsc_nickname, zsc_avatar FROM zsc_user WHERE zsc_phone = ?', [zsc_phone]);
  return zsc_rows[0] || null;
}

async function zsc_createUser(zsc_user) {
  const zsc_result = await zsc_query(
    'INSERT INTO zsc_user (zsc_phone, zsc_password, zsc_nickname, zsc_avatar) VALUES (?, ?, ?, ?)',
    [zsc_user.zsc_phone, zsc_user.zsc_password, zsc_user.zsc_nickname, 'images/products/p_robot.jpg']
  );
  return zsc_result.insertId;
}

async function zsc_getAddresses(zsc_userId) {
  return zsc_query('SELECT * FROM zsc_address WHERE zsc_user_id = ? ORDER BY zsc_default DESC, zsc_id ASC', [zsc_userId]);
}

async function zsc_getDefaultAddress(zsc_userId) {
  const zsc_rows = await zsc_query('SELECT * FROM zsc_address WHERE zsc_user_id = ? ORDER BY zsc_default DESC, zsc_id ASC LIMIT 1', [zsc_userId]);
  return zsc_rows[0] || null;
}

async function zsc_addAddress(zsc_addr) {
  const zsc_result = await zsc_query(
    'INSERT INTO zsc_address (zsc_user_id, zsc_name, zsc_phone, zsc_region, zsc_detail, zsc_default) VALUES (?, ?, ?, ?, ?, ?)',
    [zsc_addr.zsc_user_id, zsc_addr.zsc_name, zsc_addr.zsc_phone, zsc_addr.zsc_region, zsc_addr.zsc_detail, zsc_addr.zsc_default ? 1 : 0]
  );
  return zsc_result.insertId;
}

async function zsc_deleteAddress(zsc_id, zsc_userId) {
  const zsc_result = await zsc_query('DELETE FROM zsc_address WHERE zsc_id = ? AND zsc_user_id = ?', [zsc_id, zsc_userId]);
  return zsc_result.affectedRows;
}

async function zsc_setDefaultAddress(zsc_id, zsc_userId) {
  await zsc_query('UPDATE zsc_address SET zsc_default = 0 WHERE zsc_user_id = ?', [zsc_userId]);
  const zsc_result = await zsc_query('UPDATE zsc_address SET zsc_default = 1 WHERE zsc_id = ? AND zsc_user_id = ?', [zsc_id, zsc_userId]);
  return zsc_result.affectedRows;
}

async function zsc_createOrder(zsc_order, zsc_items) {
  const zsc_conn = await zsc_pool.getConnection();
  try {
    await zsc_conn.beginTransaction();
    const [zsc_result] = await zsc_conn.query(
      'INSERT INTO zsc_order (zsc_no, zsc_user_id, zsc_total, zsc_status, zsc_pay_type, zsc_address) VALUES (?, ?, ?, ?, ?, ?)',
      [zsc_order.zsc_no, zsc_order.zsc_user_id, zsc_order.zsc_total, zsc_order.zsc_status, zsc_order.zsc_pay_type, zsc_order.zsc_address]
    );
    const zsc_orderId = zsc_result.insertId;
    for (const zsc_item of zsc_items) {
      await zsc_conn.query(
        'INSERT INTO zsc_order_item (zsc_order_id, zsc_product_id, zsc_name, zsc_price, zsc_img, zsc_qty) VALUES (?, ?, ?, ?, ?, ?)',
        [zsc_orderId, zsc_item.zsc_product_id, zsc_item.zsc_name, zsc_item.zsc_price, zsc_item.zsc_img, zsc_item.zsc_qty]
      );
    }
    await zsc_conn.commit();
    return zsc_orderId;
  } catch (zsc_e) {
    await zsc_conn.rollback();
    throw zsc_e;
  } finally {
    zsc_conn.release();
  }
}

async function zsc_getOrders(zsc_userId, zsc_status) {
  let zsc_sql = 'SELECT * FROM zsc_order WHERE zsc_user_id = ?';
  const zsc_params = [zsc_userId];
  if (zsc_status && zsc_status !== '全部') {
    zsc_sql += ' AND zsc_status = ?';
    zsc_params.push(zsc_status);
  }
  zsc_sql += ' ORDER BY zsc_id DESC';
  const zsc_orders = await zsc_query(zsc_sql, zsc_params);
  if (!zsc_orders.length) return [];

  const zsc_ids = zsc_orders.map(function (zsc_o) { return zsc_o.zsc_id; });
  const zsc_items = await zsc_query(
    'SELECT * FROM zsc_order_item WHERE zsc_order_id IN (' + zsc_ids.map(function () { return '?'; }).join(',') + ') ORDER BY zsc_id ASC',
    zsc_ids
  );
  return zsc_orders.map(function (zsc_o) {
    return Object.assign({}, zsc_o, {
      zsc_items: zsc_items.filter(function (zsc_i) { return zsc_i.zsc_order_id === zsc_o.zsc_id; })
    });
  });
}

async function zsc_updateOrderStatus(zsc_no, zsc_userId, zsc_status) {
  const zsc_result = await zsc_query('UPDATE zsc_order SET zsc_status = ? WHERE zsc_no = ? AND zsc_user_id = ?', [zsc_status, zsc_no, zsc_userId]);
  return zsc_result.affectedRows;
}

async function zsc_cancelOrder(zsc_no, zsc_userId) {
  const zsc_rows = await zsc_query('SELECT zsc_id FROM zsc_order WHERE zsc_no = ? AND zsc_user_id = ?', [zsc_no, zsc_userId]);
  if (!zsc_rows.length) return 0;
  const zsc_orderId = zsc_rows[0].zsc_id;
  const zsc_conn = await zsc_pool.getConnection();
  try {
    await zsc_conn.beginTransaction();
    await zsc_conn.query('DELETE FROM zsc_order_item WHERE zsc_order_id = ?', [zsc_orderId]);
    await zsc_conn.query('DELETE FROM zsc_order WHERE zsc_id = ?', [zsc_orderId]);
    await zsc_conn.commit();
    return 1;
  } catch (zsc_e) {
    await zsc_conn.rollback();
    throw zsc_e;
  } finally {
    zsc_conn.release();
  }
}

async function zsc_getCart(zsc_userId) {
  return zsc_query(
    'SELECT c.zsc_id AS zsc_cart_id, c.zsc_product_id AS zsc_id, c.zsc_qty, p.zsc_name, ' +
    'IF(p.zsc_flash = 1, p.zsc_flash_price, p.zsc_price) AS zsc_price, p.zsc_img ' +
    'FROM zsc_cart c JOIN zsc_product p ON p.zsc_id = c.zsc_product_id ' +
    'WHERE c.zsc_user_id = ? ORDER BY c.zsc_id DESC',
    [zsc_userId]
  );
}

async function zsc_addCart(zsc_userId, zsc_productId, zsc_qty) {
  const zsc_rows = await zsc_query('SELECT zsc_id, zsc_qty FROM zsc_cart WHERE zsc_user_id = ? AND zsc_product_id = ?', [zsc_userId, zsc_productId]);
  if (zsc_rows.length) {
    const zsc_id = zsc_rows[0].zsc_id;
    await zsc_query('UPDATE zsc_cart SET zsc_qty = zsc_qty + ? WHERE zsc_id = ?', [zsc_qty, zsc_id]);
    return zsc_id;
  }
  const zsc_result = await zsc_query('INSERT INTO zsc_cart (zsc_user_id, zsc_product_id, zsc_qty) VALUES (?, ?, ?)', [zsc_userId, zsc_productId, zsc_qty]);
  return zsc_result.insertId;
}

async function zsc_updateCart(zsc_userId, zsc_id, zsc_qty) {
  const zsc_result = await zsc_query('UPDATE zsc_cart SET zsc_qty = ? WHERE zsc_id = ? AND zsc_user_id = ?', [zsc_qty, zsc_id, zsc_userId]);
  return zsc_result.affectedRows;
}

async function zsc_removeCart(zsc_userId, zsc_ids) {
  if (!zsc_ids.length) return 0;
  const zsc_result = await zsc_query(
    'DELETE FROM zsc_cart WHERE zsc_user_id = ? AND zsc_id IN (' + zsc_ids.map(function () { return '?'; }).join(',') + ')',
    [zsc_userId].concat(zsc_ids)
  );
  return zsc_result.affectedRows;
}

/* ---------- 后台管理 ---------- */
async function zsc_adminStats() {
  const zsc_counts = await zsc_query(
    'SELECT ' +
    '(SELECT COUNT(*) FROM zsc_product WHERE zsc_status = 1) AS zsc_products, ' +
    '(SELECT COUNT(*) FROM zsc_category) AS zsc_categories, ' +
    '(SELECT COUNT(*) FROM zsc_user) AS zsc_users, ' +
    '(SELECT COUNT(*) FROM zsc_order) AS zsc_orders, ' +
    '(SELECT IFNULL(SUM(zsc_total), 0) FROM zsc_order) AS zsc_sales, ' +
    '(SELECT COUNT(*) FROM zsc_product WHERE zsc_status = 1 AND zsc_stock < 20) AS zsc_low_stock'
  );
  const zsc_trendRaw = await zsc_query(
    "SELECT DATE_FORMAT(zsc_create_time, '%m-%d') AS zsc_date, COUNT(*) AS zsc_orders, IFNULL(SUM(zsc_total), 0) AS zsc_amount " +
    'FROM zsc_order WHERE zsc_create_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) ' +
    'GROUP BY DATE_FORMAT(zsc_create_time, \'%m-%d\') ORDER BY zsc_date'
  );
  const zsc_trend = [];
  const zsc_now = new Date();
  for (let zsc_i = 6; zsc_i >= 0; zsc_i--) {
    const zsc_d = new Date(zsc_now.getFullYear(), zsc_now.getMonth(), zsc_now.getDate() - zsc_i);
    const zsc_label = String(zsc_d.getMonth() + 1).padStart(2, '0') + '-' + String(zsc_d.getDate()).padStart(2, '0');
    const zsc_hit = zsc_trendRaw.filter(function (zsc_x) { return zsc_x.zsc_date === zsc_label; })[0];
    zsc_trend.push({
      zsc_date: zsc_label,
      zsc_orders: zsc_hit ? Number(zsc_hit.zsc_orders) : 0,
      zsc_amount: zsc_hit ? Number(zsc_hit.zsc_amount) : 0
    });
  }
  const zsc_categoryDist = await zsc_query(
    'SELECT zsc_category AS zsc_name, COUNT(*) AS zsc_count FROM zsc_product WHERE zsc_status = 1 GROUP BY zsc_category ORDER BY zsc_count DESC'
  );
  const zsc_statusDist = await zsc_query('SELECT zsc_status AS zsc_name, COUNT(*) AS zsc_count FROM zsc_order GROUP BY zsc_status');
  const zsc_recent = await zsc_query(
    "SELECT zsc_no, zsc_total, zsc_status, DATE_FORMAT(zsc_create_time, '%Y-%m-%d %H:%i') AS zsc_create_time " +
    'FROM zsc_order ORDER BY zsc_id DESC LIMIT 5'
  );
  return {
    zsc_counts: zsc_counts[0],
    zsc_trend: zsc_trend,
    zsc_category_dist: zsc_categoryDist,
    zsc_status_dist: zsc_statusDist,
    zsc_recent_orders: zsc_recent
  };
}

async function zsc_adminProductList(zsc_filter) {
  let zsc_where = 'WHERE zsc_status = 1';
  const zsc_params = [];
  if (zsc_filter.kw) {
    zsc_where += ' AND (zsc_name LIKE ? OR zsc_tags LIKE ?)';
    zsc_params.push('%' + zsc_filter.kw + '%', '%' + zsc_filter.kw + '%');
  }
  if (zsc_filter.category) {
    zsc_where += ' AND zsc_category = ?';
    zsc_params.push(zsc_filter.category);
  }
  const zsc_totalRows = await zsc_query('SELECT COUNT(*) AS zsc_total FROM zsc_product ' + zsc_where, zsc_params);
  const zsc_size = Math.min(50, Math.max(1, Number(zsc_filter.size) || 8));
  const zsc_page = Math.max(1, Number(zsc_filter.page) || 1);
  const zsc_list = await zsc_query(
    'SELECT zsc_id, zsc_name, zsc_price, zsc_origin_price, zsc_img, zsc_tags, zsc_category, zsc_stock, zsc_flash, zsc_flash_price, ' +
    'zsc_sales, zsc_sales_num, zsc_desc, ' +
    "DATE_FORMAT(zsc_create_time, '%Y-%m-%d') AS zsc_create_time FROM zsc_product " + zsc_where +
    ' ORDER BY zsc_id DESC LIMIT ' + zsc_size + ' OFFSET ' + ((zsc_page - 1) * zsc_size),
    zsc_params
  );
  return { zsc_list: zsc_list, zsc_total: zsc_totalRows[0].zsc_total, zsc_page: zsc_page, zsc_size: zsc_size };
}

async function zsc_adminProductSave(zsc_data) {
  const zsc_values = [
    zsc_data.zsc_name, zsc_data.zsc_price, zsc_data.zsc_origin_price, zsc_data.zsc_img,
    zsc_data.zsc_tags, zsc_data.zsc_sales || '0', zsc_data.zsc_sales_num || 0, zsc_data.zsc_category,
    zsc_data.zsc_flash ? 1 : 0, zsc_data.zsc_flash ? zsc_data.zsc_flash_price : null,
    zsc_data.zsc_stock, zsc_data.zsc_desc || ''
  ];
  if (zsc_data.zsc_id) {
    await zsc_query(
      'UPDATE zsc_product SET zsc_name = ?, zsc_price = ?, zsc_origin_price = ?, zsc_img = ?, zsc_tags = ?, ' +
      'zsc_sales = ?, zsc_sales_num = ?, zsc_category = ?, zsc_flash = ?, zsc_flash_price = ?, zsc_stock = ?, zsc_desc = ? ' +
      'WHERE zsc_id = ?',
      zsc_values.concat([zsc_data.zsc_id])
    );
    return zsc_data.zsc_id;
  }
  const zsc_result = await zsc_query(
    'INSERT INTO zsc_product (zsc_name, zsc_price, zsc_origin_price, zsc_img, zsc_tags, zsc_sales, zsc_sales_num, ' +
    'zsc_category, zsc_flash, zsc_flash_price, zsc_stock, zsc_desc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    zsc_values
  );
  return zsc_result.insertId;
}

async function zsc_adminProductDelete(zsc_id) {
  const zsc_result = await zsc_query('UPDATE zsc_product SET zsc_status = 0 WHERE zsc_id = ?', [zsc_id]);
  return zsc_result.affectedRows;
}

async function zsc_adminCategoryList() {
  return zsc_query(
    'SELECT c.zsc_id, c.zsc_key, c.zsc_name, c.zsc_sort, ' +
    '(SELECT COUNT(*) FROM zsc_product p WHERE p.zsc_category = c.zsc_key AND p.zsc_status = 1) AS zsc_product_count ' +
    'FROM zsc_category c ORDER BY c.zsc_sort, c.zsc_id'
  );
}

async function zsc_adminCategorySave(zsc_data) {
  if (zsc_data.zsc_id) {
    await zsc_query('UPDATE zsc_category SET zsc_key = ?, zsc_name = ?, zsc_sort = ? WHERE zsc_id = ?',
      [zsc_data.zsc_key, zsc_data.zsc_name, zsc_data.zsc_sort || 0, zsc_data.zsc_id]);
    return zsc_data.zsc_id;
  }
  const zsc_result = await zsc_query('INSERT INTO zsc_category (zsc_key, zsc_name, zsc_sort) VALUES (?, ?, ?)',
    [zsc_data.zsc_key, zsc_data.zsc_name, zsc_data.zsc_sort || 0]);
  return zsc_result.insertId;
}

async function zsc_adminCategoryDelete(zsc_id) {
  const zsc_rows = await zsc_query('SELECT zsc_key FROM zsc_category WHERE zsc_id = ?', [zsc_id]);
  if (!zsc_rows.length) return -1;
  const zsc_used = await zsc_query('SELECT COUNT(*) AS zsc_total FROM zsc_product WHERE zsc_category = ? AND zsc_status = 1', [zsc_rows[0].zsc_key]);
  if (zsc_used[0].zsc_total > 0) return -2;
  await zsc_query('DELETE FROM zsc_category_child WHERE zsc_category_id = ?', [zsc_id]);
  const zsc_result = await zsc_query('DELETE FROM zsc_category WHERE zsc_id = ?', [zsc_id]);
  return zsc_result.affectedRows;
}

async function zsc_adminUserList(zsc_filter) {
  let zsc_where = 'WHERE 1 = 1';
  const zsc_params = [];
  if (zsc_filter.kw) {
    zsc_where += ' AND (zsc_phone LIKE ? OR zsc_nickname LIKE ?)';
    zsc_params.push('%' + zsc_filter.kw + '%', '%' + zsc_filter.kw + '%');
  }
  const zsc_totalRows = await zsc_query('SELECT COUNT(*) AS zsc_total FROM zsc_user ' + zsc_where, zsc_params);
  const zsc_size = Math.min(50, Math.max(1, Number(zsc_filter.size) || 8));
  const zsc_page = Math.max(1, Number(zsc_filter.page) || 1);
  const zsc_list = await zsc_query(
    "SELECT zsc_id, zsc_phone, zsc_nickname, DATE_FORMAT(zsc_create_time, '%Y-%m-%d') AS zsc_create_time " +
    'FROM zsc_user ' + zsc_where + ' ORDER BY zsc_id DESC LIMIT ' + zsc_size + ' OFFSET ' + ((zsc_page - 1) * zsc_size),
    zsc_params
  );
  return { zsc_list: zsc_list, zsc_total: zsc_totalRows[0].zsc_total, zsc_page: zsc_page, zsc_size: zsc_size };
}

async function zsc_adminUserSave(zsc_data) {
  if (zsc_data.zsc_id) {
    if (zsc_data.zsc_password) {
      await zsc_query('UPDATE zsc_user SET zsc_phone = ?, zsc_nickname = ?, zsc_password = ? WHERE zsc_id = ?',
        [zsc_data.zsc_phone, zsc_data.zsc_nickname, zsc_data.zsc_password, zsc_data.zsc_id]);
    } else {
      await zsc_query('UPDATE zsc_user SET zsc_phone = ?, zsc_nickname = ? WHERE zsc_id = ?',
        [zsc_data.zsc_phone, zsc_data.zsc_nickname, zsc_data.zsc_id]);
    }
    return zsc_data.zsc_id;
  }
  const zsc_result = await zsc_query(
    'INSERT INTO zsc_user (zsc_phone, zsc_password, zsc_nickname, zsc_avatar) VALUES (?, ?, ?, ?)',
    [zsc_data.zsc_phone, zsc_data.zsc_password, zsc_data.zsc_nickname, 'images/products/p_robot.jpg']
  );
  return zsc_result.insertId;
}

async function zsc_adminUserDelete(zsc_id) {
  await zsc_query('DELETE FROM zsc_cart WHERE zsc_user_id = ?', [zsc_id]);
  await zsc_query('DELETE FROM zsc_address WHERE zsc_user_id = ?', [zsc_id]);
  const zsc_result = await zsc_query('DELETE FROM zsc_user WHERE zsc_id = ?', [zsc_id]);
  return zsc_result.affectedRows;
}

async function zsc_findAdmin(zsc_username) {
  const zsc_rows = await zsc_query(
    'SELECT zsc_id, zsc_username, zsc_password, zsc_name, zsc_role FROM zsc_admin WHERE zsc_username = ? AND zsc_status = 1',
    [zsc_username]
  );
  return zsc_rows[0] || null;
}

async function zsc_adminOrderList(zsc_filter) {
  let zsc_where = 'WHERE 1 = 1';
  const zsc_params = [];
  if (zsc_filter.kw) {
    zsc_where += ' AND (o.zsc_no LIKE ? OR u.zsc_nickname LIKE ? OR u.zsc_phone LIKE ?)';
    const zsc_like = '%' + zsc_filter.kw + '%';
    zsc_params.push(zsc_like, zsc_like, zsc_like);
  }
  if (zsc_filter.status) {
    zsc_where += ' AND o.zsc_status = ?';
    zsc_params.push(zsc_filter.status);
  }
  const zsc_totalRows = await zsc_query(
    'SELECT COUNT(*) AS zsc_total FROM zsc_order o LEFT JOIN zsc_user u ON u.zsc_id = o.zsc_user_id ' + zsc_where,
    zsc_params
  );
  const zsc_size = Math.min(50, Math.max(1, Number(zsc_filter.size) || 8));
  const zsc_page = Math.max(1, Number(zsc_filter.page) || 1);
  const zsc_list = await zsc_query(
    "SELECT o.zsc_no, o.zsc_user_id, o.zsc_total, o.zsc_status, o.zsc_pay_type, DATE_FORMAT(o.zsc_create_time, '%Y-%m-%d %H:%i') AS zsc_create_time, " +
    'u.zsc_nickname, u.zsc_phone, (SELECT COUNT(*) FROM zsc_order_item i WHERE i.zsc_order_id = o.zsc_id) AS zsc_item_count ' +
    'FROM zsc_order o LEFT JOIN zsc_user u ON u.zsc_id = o.zsc_user_id ' + zsc_where +
    ' ORDER BY o.zsc_id DESC LIMIT ' + zsc_size + ' OFFSET ' + ((zsc_page - 1) * zsc_size),
    zsc_params
  );
  return { zsc_list: zsc_list, zsc_total: zsc_totalRows[0].zsc_total, zsc_page: zsc_page, zsc_size: zsc_size };
}

async function zsc_adminOrderStatus(zsc_no, zsc_status) {
  const zsc_result = await zsc_query('UPDATE zsc_order SET zsc_status = ? WHERE zsc_no = ?', [zsc_status, zsc_no]);
  return zsc_result.affectedRows;
}

async function zsc_adminOrderDelete(zsc_no) {  const zsc_rows = await zsc_query('SELECT zsc_id FROM zsc_order WHERE zsc_no = ?', [zsc_no]);
  if (!zsc_rows.length) return 0;
  const zsc_orderId = zsc_rows[0].zsc_id;
  const zsc_conn = await zsc_pool.getConnection();
  try {
    await zsc_conn.beginTransaction();
    await zsc_conn.query('DELETE FROM zsc_order_item WHERE zsc_order_id = ?', [zsc_orderId]);
    await zsc_conn.query('DELETE FROM zsc_order WHERE zsc_id = ?', [zsc_orderId]);
    await zsc_conn.commit();
    return 1;
  } catch (zsc_e) {
    await zsc_conn.rollback();
    throw zsc_e;
  } finally {
    zsc_conn.release();
  }
}

async function zsc_getUserById(zsc_id) {
  const zsc_rows = await zsc_query('SELECT zsc_id, zsc_phone, zsc_nickname FROM zsc_user WHERE zsc_id = ?', [zsc_id]);
  return zsc_rows[0] || null;
}

module.exports = {
  zsc_getBanners,
  zsc_getQuicks,
  zsc_getCategories,
  zsc_getProducts,
  zsc_getProduct,
  zsc_findUserByPhone,
  zsc_createUser,
  zsc_getAddresses,
  zsc_getDefaultAddress,
  zsc_addAddress,
  zsc_deleteAddress,
  zsc_setDefaultAddress,
  zsc_createOrder,
  zsc_getOrders,
  zsc_updateOrderStatus,
  zsc_cancelOrder,
  zsc_getCart,
  zsc_addCart,
  zsc_updateCart,
  zsc_removeCart,
  zsc_adminStats,
  zsc_adminProductList,
  zsc_adminProductSave,
  zsc_adminProductDelete,
  zsc_adminCategoryList,
  zsc_adminCategorySave,
  zsc_adminCategoryDelete,
  zsc_adminUserList,
  zsc_adminUserSave,
  zsc_adminUserDelete,
  zsc_findAdmin,
  zsc_getUserById,
  zsc_adminOrderList,
  zsc_adminOrderStatus,
  zsc_adminOrderDelete
};
