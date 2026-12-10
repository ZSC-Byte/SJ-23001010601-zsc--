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
  zsc_removeCart
};
