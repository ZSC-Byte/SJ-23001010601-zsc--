/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：执行 zsc_schema.sql 初始化数据库，并输出各表数据量
*/
const zsc_fs = require('fs');
const zsc_path = require('path');
const zsc_mysql = require('mysql2/promise');
require('dotenv').config({ path: zsc_path.join(__dirname, '..', '.env') });

(async function () {
  const zsc_conn = await zsc_mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
  });

  const zsc_sql = zsc_fs.readFileSync(zsc_path.join(__dirname, '..', 'db', 'zsc_schema.sql'), 'utf8');
  await zsc_conn.query(zsc_sql);
  console.log('[数据库] 建库建表与测试数据执行完成');

  const zsc_dbName = process.env.DB_NAME || 'zsc_sj_db';
  const zsc_tables = ['zsc_banner', 'zsc_quick', 'zsc_category', 'zsc_category_child', 'zsc_product', 'zsc_user', 'zsc_address', 'zsc_order', 'zsc_order_item', 'zsc_cart', 'zsc_admin'];
  for (const zsc_table of zsc_tables) {
    const [zsc_rows] = await zsc_conn.query('SELECT COUNT(*) AS zsc_count FROM `' + zsc_dbName + '`.`' + zsc_table + '`');
    console.log('[数据库] ' + zsc_table + ' -> ' + zsc_rows[0].zsc_count + ' 条');
  }

  await zsc_conn.end();
})().catch(function (zsc_err) {
  console.error('[数据库] 初始化失败：', zsc_err.message);
  process.exit(1);
});
