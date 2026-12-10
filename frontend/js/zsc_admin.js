/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：后台管理脚本——仪表盘图表、商品/分类/用户增删改查、搜索与分页
*/
(function () {
  'use strict';

  var zsc_apiBase = location.port === '8601' ? '/api' : 'http://localhost:8601/api';

  var zsc_state = {
    product: { kw: '', category: '', page: 1, size: 8, total: 0 },
    user: { kw: '', page: 1, size: 8, total: 0 },
    categories: [],
    products: [],
    users: [],
    trend: []
  };

  function zsc_$(zsc_sel, zsc_root) { return (zsc_root || document).querySelector(zsc_sel); }
  function zsc_$$(zsc_sel, zsc_root) { return Array.prototype.slice.call((zsc_root || document).querySelectorAll(zsc_sel)); }
  function zsc_escape(zsc_str) {
    return String(zsc_str == null ? '' : zsc_str).replace(/[&<>"']/g, function (zsc_ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[zsc_ch];
    });
  }
  function zsc_money(zsc_num) {
    return Number(zsc_num || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function zsc_toast(zsc_text) {
    var zsc_box = zsc_$('.zsc_toast');
    if (!zsc_box) {
      zsc_box = document.createElement('div');
      zsc_box.className = 'zsc_toast';
      document.body.appendChild(zsc_box);
    }
    zsc_box.textContent = zsc_text;
    zsc_box.classList.add('zsc_show');
    clearTimeout(zsc_box.zsc_timer);
    zsc_box.zsc_timer = setTimeout(function () { zsc_box.classList.remove('zsc_show'); }, 1800);
  }

  function zsc_apiGet(zsc_path, zsc_params) {
    var zsc_query = [];
    Object.keys(zsc_params || {}).forEach(function (zsc_key) {
      var zsc_val = zsc_params[zsc_key];
      if (zsc_val !== undefined && zsc_val !== null && zsc_val !== '') {
        zsc_query.push(encodeURIComponent(zsc_key) + '=' + encodeURIComponent(zsc_val));
      }
    });
    var zsc_url = zsc_apiBase + zsc_path + (zsc_query.length ? '?' + zsc_query.join('&') : '');
    return fetch(zsc_url).then(function (zsc_res) { return zsc_parse(zsc_path, zsc_res); });
  }

  function zsc_apiPost(zsc_path, zsc_body) {
    return fetch(zsc_apiBase + zsc_path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(zsc_body || {})
    }).then(function (zsc_res) { return zsc_parse(zsc_path, zsc_res); });
  }

  function zsc_parse(zsc_path, zsc_res) {
    return zsc_res.json().then(function (zsc_json) {
      console.log('[后台接口]', zsc_path, zsc_json);
      if (zsc_json.code !== 0) throw new Error(zsc_json.msg || '接口请求失败');
      return zsc_json.data;
    });
  }

  function zsc_categoryName(zsc_key) {
    var zsc_hit = zsc_state.categories.filter(function (zsc_c) { return zsc_c.zsc_key === zsc_key; })[0];
    return zsc_hit ? zsc_hit.zsc_name : zsc_key;
  }

  /* ---------- 导航 ---------- */
  function zsc_switchView(zsc_view) {
    zsc_$$('#zsc_admin_nav button').forEach(function (zsc_btn) {
      zsc_btn.classList.toggle('zsc_active', zsc_btn.dataset.view === zsc_view);
    });
    zsc_$$('.zsc_admin_view').forEach(function (zsc_sec) {
      zsc_sec.classList.toggle('zsc_active', zsc_sec.id === 'zsc_view_' + zsc_view);
    });
    if (zsc_view === 'dashboard') zsc_loadDashboard();
    else if (zsc_view === 'products') zsc_loadProducts();
    else if (zsc_view === 'categories') zsc_loadCategoriesForTable();
    else if (zsc_view === 'users') zsc_loadUsers();
  }

  /* ---------- 仪表盘 ---------- */
  function zsc_loadDashboard() {
    zsc_apiGet('/admin/dashboard').then(function (zsc_data) {
      var zsc_c = zsc_data.zsc_counts;
      zsc_$('#zsc_admin_stats').innerHTML =
        '<div class="zsc_admin_stat"><span>商品总数</span><b>' + zsc_c.zsc_products + '</b></div>' +
        '<div class="zsc_admin_stat"><span>分类总数</span><b>' + zsc_c.zsc_categories + '</b></div>' +
        '<div class="zsc_admin_stat"><span>注册用户</span><b>' + zsc_c.zsc_users + '</b></div>' +
        '<div class="zsc_admin_stat"><span>订单总数</span><b>' + zsc_c.zsc_orders + '</b></div>' +
        '<div class="zsc_admin_stat"><span>销售总额</span><b class="zsc_red">¥' + zsc_money(zsc_c.zsc_sales) + '</b></div>' +
        '<div class="zsc_admin_stat"><span>低库存商品</span><b class="zsc_gold">' + zsc_c.zsc_low_stock + '</b></div>';

      zsc_state.trend = zsc_data.zsc_trend || [];
      zsc_drawTrend();

      zsc_renderBars('#zsc_admin_cat_bars', (zsc_data.zsc_category_dist || []).map(function (zsc_x) {
        return { zsc_name: zsc_categoryName(zsc_x.zsc_name), zsc_count: zsc_x.zsc_count };
      }));
      zsc_renderBars('#zsc_admin_status_bars', zsc_data.zsc_status_dist || []);

      var zsc_recent = zsc_data.zsc_recent_orders || [];
      zsc_$('#zsc_admin_recent').innerHTML = zsc_recent.length ? (
        '<div class="zsc_admin_table_wrap"><table class="zsc_admin_table"><thead><tr>' +
        '<th>订单号</th><th>金额</th><th>状态</th><th>时间</th></tr></thead><tbody>' +
        zsc_recent.map(function (zsc_o) {
          return '<tr><td>' + zsc_escape(zsc_o.zsc_no) + '</td><td>¥' + zsc_money(zsc_o.zsc_total) +
            '</td><td><span class="zsc_admin_tag">' + zsc_escape(zsc_o.zsc_status) + '</span></td><td>' +
            zsc_escape(zsc_o.zsc_create_time) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      ) : '<div class="zsc_admin_empty">暂无订单</div>';
    }).catch(function (zsc_err) {
      console.error('[后台] 仪表盘加载失败：', zsc_err.message);
      zsc_toast('仪表盘加载失败：' + zsc_err.message);
    });
  }

  function zsc_renderBars(zsc_sel, zsc_list) {
    var zsc_box = zsc_$(zsc_sel);
    if (!zsc_box) return;
    if (!zsc_list.length) { zsc_box.innerHTML = '<div class="zsc_admin_empty">暂无数据</div>'; return; }
    var zsc_max = Math.max.apply(null, zsc_list.map(function (zsc_x) { return Number(zsc_x.zsc_count) || 0; })) || 1;
    zsc_box.innerHTML = zsc_list.map(function (zsc_x) {
      var zsc_pct = Math.round((Number(zsc_x.zsc_count) || 0) / zsc_max * 100);
      return '<div class="zsc_admin_bar_row"><span>' + zsc_escape(zsc_x.zsc_name) + '</span>' +
        '<div class="zsc_admin_bar_track"><div class="zsc_admin_bar_fill" style="width:' + zsc_pct + '%"></div></div>' +
        '<b>' + zsc_x.zsc_count + '</b></div>';
    }).join('');
  }

  function zsc_drawTrend() {
    var zsc_canvas = zsc_$('#zsc_admin_trend');
    if (!zsc_canvas) return;
    var zsc_data = zsc_state.trend || [];
    var zsc_w = zsc_canvas.clientWidth || 520;
    var zsc_h = 220;
    var zsc_dpr = window.devicePixelRatio || 1;
    zsc_canvas.width = zsc_w * zsc_dpr;
    zsc_canvas.height = zsc_h * zsc_dpr;
    var zsc_ctx = zsc_canvas.getContext('2d');
    zsc_ctx.setTransform(zsc_dpr, 0, 0, zsc_dpr, 0, 0);
    zsc_ctx.clearRect(0, 0, zsc_w, zsc_h);

    var zsc_padL = 34;
    var zsc_padR = 10;
    var zsc_padT = 16;
    var zsc_padB = 28;
    var zsc_max = Math.max.apply(null, zsc_data.map(function (zsc_x) { return zsc_x.zsc_orders; }).concat([1]));

    zsc_ctx.font = '10px -apple-system, sans-serif';
    zsc_ctx.textAlign = 'right';
    zsc_ctx.textBaseline = 'middle';
    for (var zsc_i = 0; zsc_i <= 4; zsc_i++) {
      var zsc_y = zsc_padT + (zsc_h - zsc_padT - zsc_padB) * zsc_i / 4;
      zsc_ctx.strokeStyle = '#242429';
      zsc_ctx.beginPath();
      zsc_ctx.moveTo(zsc_padL, zsc_y);
      zsc_ctx.lineTo(zsc_w - zsc_padR, zsc_y);
      zsc_ctx.stroke();
      zsc_ctx.fillStyle = '#6f6f75';
      zsc_ctx.fillText(String(Math.round(zsc_max * (4 - zsc_i) / 4)), zsc_padL - 6, zsc_y);
    }

    if (!zsc_data.length) return;
    var zsc_innerW = zsc_w - zsc_padL - zsc_padR;
    var zsc_step = zsc_innerW / zsc_data.length;
    var zsc_barW = Math.min(34, zsc_step * 0.5);
    zsc_data.forEach(function (zsc_d, zsc_idx) {
      var zsc_barH = (zsc_h - zsc_padT - zsc_padB) * zsc_d.zsc_orders / zsc_max;
      var zsc_x = zsc_padL + zsc_step * zsc_idx + (zsc_step - zsc_barW) / 2;
      var zsc_y = zsc_h - zsc_padB - zsc_barH;
      var zsc_grad = zsc_ctx.createLinearGradient(0, zsc_y, 0, zsc_h - zsc_padB);
      zsc_grad.addColorStop(0, '#ff6a5f');
      zsc_grad.addColorStop(1, '#a90f09');
      zsc_ctx.fillStyle = zsc_grad;
      zsc_ctx.fillRect(zsc_x, zsc_y, zsc_barW, Math.max(2, zsc_barH));

      zsc_ctx.fillStyle = '#c9c9ce';
      zsc_ctx.textAlign = 'center';
      zsc_ctx.fillText(String(zsc_d.zsc_orders), zsc_x + zsc_barW / 2, zsc_y - 7);
      zsc_ctx.fillStyle = '#85858b';
      zsc_ctx.fillText(zsc_d.zsc_date, zsc_x + zsc_barW / 2, zsc_h - 12);
    });
  }

  window.addEventListener('resize', function () {
    if (zsc_$('#zsc_view_dashboard').classList.contains('zsc_active')) zsc_drawTrend();
  });

  /* ---------- 分类数据（供下拉与名称映射） ---------- */
  function zsc_loadCategories() {
    return zsc_apiGet('/admin/category/list').then(function (zsc_data) {
      zsc_state.categories = zsc_data || [];
      zsc_fillCategoryOptions();
      return zsc_state.categories;
    }).catch(function (zsc_err) {
      console.error('[后台] 分类加载失败：', zsc_err.message);
    });
  }

  function zsc_fillCategoryOptions() {
    var zsc_filter = zsc_$('#zsc_admin_product_cat');
    var zsc_form = zsc_$('#zsc_admin_p_category');
    var zsc_keep = zsc_filter.value;
    zsc_filter.innerHTML = '<option value="">全部分类</option>' + zsc_state.categories.map(function (zsc_c) {
      return '<option value="' + zsc_escape(zsc_c.zsc_key) + '">' + zsc_escape(zsc_c.zsc_name) + '</option>';
    }).join('');
    zsc_filter.value = zsc_keep;
    zsc_form.innerHTML = zsc_state.categories.map(function (zsc_c) {
      return '<option value="' + zsc_escape(zsc_c.zsc_key) + '">' + zsc_escape(zsc_c.zsc_name) + '</option>';
    }).join('');
  }

  /* ---------- 商品管理 ---------- */
  function zsc_loadProducts() {
    var zsc_s = zsc_state.product;
    zsc_apiGet('/admin/product/list', {
      kw: zsc_s.kw, category: zsc_s.category, page: zsc_s.page, size: zsc_s.size
    }).then(function (zsc_data) {
      zsc_s.total = zsc_data.zsc_total;
      zsc_s.page = zsc_data.zsc_page;
      zsc_state.products = zsc_data.zsc_list || [];
      zsc_$('#zsc_admin_product_body').innerHTML = zsc_state.products.length ? zsc_state.products.map(function (zsc_p) {
        return '<tr><td>' + zsc_p.zsc_id + '</td>' +
          '<td><div class="zsc_admin_goods"><img src="' + zsc_escape(zsc_p.zsc_img) + '" alt="">' +
          '<span>' + zsc_escape(zsc_p.zsc_name) + '<br><em style="color:#7f7f85;font-style:normal">' + zsc_escape(zsc_p.zsc_tags) + '</em></span></div></td>' +
          '<td>' + zsc_escape(zsc_categoryName(zsc_p.zsc_category)) + '</td>' +
          '<td>¥' + zsc_money(zsc_p.zsc_price) + (zsc_p.zsc_flash ? ' <span class="zsc_admin_tag">秒杀</span>' : '') + '</td>' +
          '<td>' + zsc_p.zsc_stock + '</td><td>' + zsc_escape(zsc_p.zsc_create_time) + '</td>' +
          '<td><div class="zsc_admin_actions"><button type="button" data-edit="' + zsc_p.zsc_id + '">编辑</button>' +
          '<button type="button" class="zsc_del" data-del="' + zsc_p.zsc_id + '">删除</button></div></td></tr>';
      }).join('') : '<tr><td colspan="7"><div class="zsc_admin_empty">暂无商品</div></td></tr>';
      zsc_renderPager('#zsc_admin_product_pager', zsc_s, function (zsc_page) {
        zsc_s.page = zsc_page;
        zsc_loadProducts();
      });
    }).catch(function (zsc_err) {
      console.error('[后台] 商品加载失败：', zsc_err.message);
      zsc_toast('商品加载失败：' + zsc_err.message);
    });
  }

  function zsc_renderPager(zsc_sel, zsc_s, zsc_go) {
    var zsc_pages = Math.max(1, Math.ceil(zsc_s.total / zsc_s.size));
    var zsc_box = zsc_$(zsc_sel);
    zsc_box.innerHTML = '<span>共 ' + zsc_s.total + ' 条 · 第 ' + zsc_s.page + ' / ' + zsc_pages + ' 页</span>' +
      '<button class="zsc_admin_btn" type="button" data-go="prev"' + (zsc_s.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<button class="zsc_admin_btn" type="button" data-go="next"' + (zsc_s.page >= zsc_pages ? ' disabled' : '') + '>下一页</button>';
    zsc_box.querySelector('[data-go="prev"]').addEventListener('click', function () { zsc_go(zsc_s.page - 1); });
    zsc_box.querySelector('[data-go="next"]').addEventListener('click', function () { zsc_go(zsc_s.page + 1); });
  }

  function zsc_openProductModal(zsc_product) {
    var zsc_p = zsc_product || {};
    zsc_$('#zsc_admin_product_modal_title').textContent = zsc_p.zsc_id ? '编辑商品' : '新增商品';
    zsc_$('#zsc_admin_p_id').value = zsc_p.zsc_id || '';
    zsc_$('#zsc_admin_p_name').value = zsc_p.zsc_name || '';
    zsc_$('#zsc_admin_p_category').value = zsc_p.zsc_category || (zsc_state.categories[0] && zsc_state.categories[0].zsc_key) || '';
    zsc_$('#zsc_admin_p_img').value = zsc_p.zsc_img || 'images/products/p_robot.jpg';
    zsc_$('#zsc_admin_p_price').value = zsc_p.zsc_price || '';
    zsc_$('#zsc_admin_p_origin').value = zsc_p.zsc_origin_price || '';
    zsc_$('#zsc_admin_p_stock').value = zsc_p.zsc_stock == null ? 100 : zsc_p.zsc_stock;
    zsc_$('#zsc_admin_p_tags').value = zsc_p.zsc_tags || '自营';
    zsc_$('#zsc_admin_p_sales').value = zsc_p.zsc_sales || '0';
    zsc_$('#zsc_admin_p_sales_num').value = zsc_p.zsc_sales_num || 0;
    zsc_$('#zsc_admin_p_flash').value = zsc_p.zsc_flash ? '1' : '0';
    zsc_$('#zsc_admin_p_flash_price').value = zsc_p.zsc_flash_price || '';
    zsc_$('#zsc_admin_p_desc').value = zsc_p.zsc_desc || '';
    zsc_$('#zsc_admin_product_modal').classList.add('zsc_show');
  }

  function zsc_bindProducts() {
    zsc_$('#zsc_admin_product_search').addEventListener('click', function () {
      zsc_state.product.kw = zsc_$('#zsc_admin_product_kw').value.trim();
      zsc_state.product.category = zsc_$('#zsc_admin_product_cat').value;
      zsc_state.product.page = 1;
      zsc_loadProducts();
    });
    zsc_$('#zsc_admin_product_kw').addEventListener('keydown', function (zsc_e) {
      if (zsc_e.key === 'Enter') zsc_$('#zsc_admin_product_search').click();
    });
    zsc_$('#zsc_admin_product_add').addEventListener('click', function () { zsc_openProductModal(null); });

    zsc_$('#zsc_admin_product_body').addEventListener('click', function (zsc_e) {
      var zsc_edit = zsc_e.target.closest('[data-edit]');
      if (zsc_edit) {
        var zsc_hit = zsc_state.products.filter(function (zsc_x) { return zsc_x.zsc_id === Number(zsc_edit.dataset.edit); })[0];
        if (zsc_hit) zsc_openProductModal(zsc_hit);
        return;
      }
      var zsc_del = zsc_e.target.closest('[data-del]');
      if (zsc_del) {
        var zsc_id = Number(zsc_del.dataset.del);
        if (!window.confirm('确定删除该商品吗？')) return;
        zsc_apiPost('/admin/product/delete', { zsc_id: zsc_id }).then(function () {
          zsc_toast('商品已删除');
          zsc_loadProducts();
        }).catch(function (zsc_err) {
          console.error('[后台] 删除商品失败：', zsc_err.message);
          zsc_toast('删除失败：' + zsc_err.message);
        });
      }
    });

    zsc_$('#zsc_admin_product_form').addEventListener('submit', function (zsc_e) {
      zsc_e.preventDefault();
      var zsc_flash = Number(zsc_$('#zsc_admin_p_flash').value) === 1;
      var zsc_flashPrice = Number(zsc_$('#zsc_admin_p_flash_price').value) || 0;
      if (zsc_flash && !zsc_flashPrice) { zsc_toast('参加秒杀时必须填写秒杀价'); return; }
      var zsc_payload = {
        zsc_id: Number(zsc_$('#zsc_admin_p_id').value) || 0,
        zsc_name: zsc_$('#zsc_admin_p_name').value.trim(),
        zsc_category: zsc_$('#zsc_admin_p_category').value,
        zsc_img: zsc_$('#zsc_admin_p_img').value,
        zsc_price: Number(zsc_$('#zsc_admin_p_price').value),
        zsc_origin_price: Number(zsc_$('#zsc_admin_p_origin').value) || Number(zsc_$('#zsc_admin_p_price').value),
        zsc_stock: Number(zsc_$('#zsc_admin_p_stock').value) || 0,
        zsc_tags: zsc_$('#zsc_admin_p_tags').value.trim(),
        zsc_sales: zsc_$('#zsc_admin_p_sales').value.trim(),
        zsc_sales_num: Number(zsc_$('#zsc_admin_p_sales_num').value) || 0,
        zsc_flash: zsc_flash ? 1 : 0,
        zsc_flash_price: zsc_flashPrice,
        zsc_desc: zsc_$('#zsc_admin_p_desc').value.trim()
      };
      zsc_apiPost('/admin/product/save', zsc_payload).then(function (zsc_data) {
        zsc_toast(zsc_payload.zsc_id ? '商品已更新' : '商品已新增');
        console.log('[后台] 商品保存成功：', zsc_data.zsc_id);
        zsc_$('#zsc_admin_product_modal').classList.remove('zsc_show');
        zsc_loadProducts();
        if (zsc_$('#zsc_view_dashboard').classList.contains('zsc_active')) zsc_loadDashboard();
      }).catch(function (zsc_err) {
        console.error('[后台] 保存商品失败：', zsc_err.message);
        zsc_toast('保存失败：' + zsc_err.message);
      });
    });
  }

  /* ---------- 分类管理 ---------- */
  function zsc_loadCategoriesForTable() {
    zsc_apiGet('/admin/category/list').then(function (zsc_data) {
      zsc_state.categories = zsc_data || [];
      zsc_fillCategoryOptions();
      zsc_$('#zsc_admin_category_body').innerHTML = zsc_state.categories.map(function (zsc_c) {
        return '<tr><td>' + zsc_c.zsc_id + '</td><td>' + zsc_escape(zsc_c.zsc_key) + '</td><td>' +
          zsc_escape(zsc_c.zsc_name) + '</td><td>' + zsc_c.zsc_sort + '</td><td>' + zsc_c.zsc_product_count +
          '</td><td><div class="zsc_admin_actions"><button type="button" data-cedit="' + zsc_c.zsc_id + '">编辑</button>' +
          '<button type="button" class="zsc_del" data-cdel="' + zsc_c.zsc_id + '">删除</button></div></td></tr>';
      }).join('');
    }).catch(function (zsc_err) {
      console.error('[后台] 分类加载失败：', zsc_err.message);
      zsc_toast('分类加载失败：' + zsc_err.message);
    });
  }

  function zsc_openCategoryModal(zsc_cat) {
    var zsc_c = zsc_cat || {};
    zsc_$('#zsc_admin_category_modal_title').textContent = zsc_c.zsc_id ? '编辑分类' : '新增分类';
    zsc_$('#zsc_admin_c_id').value = zsc_c.zsc_id || '';
    zsc_$('#zsc_admin_c_key').value = zsc_c.zsc_key || '';
    zsc_$('#zsc_admin_c_name').value = zsc_c.zsc_name || '';
    zsc_$('#zsc_admin_c_sort').value = zsc_c.zsc_sort || 0;
    zsc_$('#zsc_admin_category_modal').classList.add('zsc_show');
  }

  function zsc_bindCategories() {
    zsc_$('#zsc_admin_category_add').addEventListener('click', function () { zsc_openCategoryModal(null); });
    zsc_$('#zsc_admin_category_body').addEventListener('click', function (zsc_e) {
      var zsc_edit = zsc_e.target.closest('[data-cedit]');
      if (zsc_edit) {
        var zsc_hit = zsc_state.categories.filter(function (zsc_x) { return zsc_x.zsc_id === Number(zsc_edit.dataset.cedit); })[0];
        if (zsc_hit) zsc_openCategoryModal(zsc_hit);
        return;
      }
      var zsc_del = zsc_e.target.closest('[data-cdel]');
      if (zsc_del) {
        if (!window.confirm('确定删除该分类吗？')) return;
        zsc_apiPost('/admin/category/delete', { zsc_id: Number(zsc_del.dataset.cdel) }).then(function () {
          zsc_toast('分类已删除');
          zsc_loadCategoriesForTable();
        }).catch(function (zsc_err) {
          console.error('[后台] 删除分类失败：', zsc_err.message);
          zsc_toast('删除失败：' + zsc_err.message);
        });
      }
    });

    zsc_$('#zsc_admin_category_form').addEventListener('submit', function (zsc_e) {
      zsc_e.preventDefault();
      var zsc_payload = {
        zsc_id: Number(zsc_$('#zsc_admin_c_id').value) || 0,
        zsc_key: zsc_$('#zsc_admin_c_key').value.trim(),
        zsc_name: zsc_$('#zsc_admin_c_name').value.trim(),
        zsc_sort: Number(zsc_$('#zsc_admin_c_sort').value) || 0
      };
      zsc_apiPost('/admin/category/save', zsc_payload).then(function () {
        zsc_toast(zsc_payload.zsc_id ? '分类已更新' : '分类已新增');
        zsc_$('#zsc_admin_category_modal').classList.remove('zsc_show');
        zsc_loadCategoriesForTable();
        zsc_loadProducts();
      }).catch(function (zsc_err) {
        console.error('[后台] 保存分类失败：', zsc_err.message);
        zsc_toast('保存失败：' + zsc_err.message);
      });
    });
  }

  /* ---------- 用户管理 ---------- */
  function zsc_loadUsers() {
    var zsc_s = zsc_state.user;
    zsc_apiGet('/admin/user/list', {
      kw: zsc_s.kw, page: zsc_s.page, size: zsc_s.size
    }).then(function (zsc_data) {
      zsc_s.total = zsc_data.zsc_total;
      zsc_s.page = zsc_data.zsc_page;
      zsc_state.users = zsc_data.zsc_list || [];
      zsc_$('#zsc_admin_user_body').innerHTML = zsc_state.users.length ? zsc_state.users.map(function (zsc_u) {
        return '<tr><td>' + zsc_u.zsc_id + '</td><td>' + zsc_escape(zsc_u.zsc_phone) + '</td><td>' +
          zsc_escape(zsc_u.zsc_nickname) + '</td><td>' + zsc_escape(zsc_u.zsc_create_time) + '</td>' +
          '<td><div class="zsc_admin_actions"><button type="button" data-uedit="' + zsc_u.zsc_id + '">编辑</button>' +
          '<button type="button" class="zsc_del" data-udel="' + zsc_u.zsc_id + '">删除</button></div></td></tr>';
      }).join('') : '<tr><td colspan="5"><div class="zsc_admin_empty">暂无用户</div></td></tr>';
      zsc_renderPager('#zsc_admin_user_pager', zsc_s, function (zsc_page) {
        zsc_s.page = zsc_page;
        zsc_loadUsers();
      });
    }).catch(function (zsc_err) {
      console.error('[后台] 用户加载失败：', zsc_err.message);
      zsc_toast('用户加载失败：' + zsc_err.message);
    });
  }

  function zsc_openUserModal(zsc_user) {
    var zsc_u = zsc_user || {};
    zsc_$('#zsc_admin_user_modal_title').textContent = zsc_u.zsc_id ? '编辑用户' : '新增用户';
    zsc_$('#zsc_admin_u_id').value = zsc_u.zsc_id || '';
    zsc_$('#zsc_admin_u_phone').value = zsc_u.zsc_phone || '';
    zsc_$('#zsc_admin_u_nickname').value = zsc_u.zsc_nickname || '';
    zsc_$('#zsc_admin_u_password').value = '';
    zsc_$('#zsc_admin_user_modal').classList.add('zsc_show');
  }

  function zsc_bindUsers() {
    zsc_$('#zsc_admin_user_search').addEventListener('click', function () {
      zsc_state.user.kw = zsc_$('#zsc_admin_user_kw').value.trim();
      zsc_state.user.page = 1;
      zsc_loadUsers();
    });
    zsc_$('#zsc_admin_user_kw').addEventListener('keydown', function (zsc_e) {
      if (zsc_e.key === 'Enter') zsc_$('#zsc_admin_user_search').click();
    });
    zsc_$('#zsc_admin_user_add').addEventListener('click', function () { zsc_openUserModal(null); });

    zsc_$('#zsc_admin_user_body').addEventListener('click', function (zsc_e) {
      var zsc_edit = zsc_e.target.closest('[data-uedit]');
      if (zsc_edit) {
        var zsc_hit = zsc_state.users.filter(function (zsc_x) { return zsc_x.zsc_id === Number(zsc_edit.dataset.uedit); })[0];
        if (zsc_hit) zsc_openUserModal(zsc_hit);
        return;
      }
      var zsc_del = zsc_e.target.closest('[data-udel]');
      if (zsc_del) {
        if (!window.confirm('确定删除该用户吗？其购物车与地址会一并清理。')) return;
        zsc_apiPost('/admin/user/delete', { zsc_id: Number(zsc_del.dataset.udel) }).then(function () {
          zsc_toast('用户已删除');
          zsc_loadUsers();
        }).catch(function (zsc_err) {
          console.error('[后台] 删除用户失败：', zsc_err.message);
          zsc_toast('删除失败：' + zsc_err.message);
        });
      }
    });

    zsc_$('#zsc_admin_user_form').addEventListener('submit', function (zsc_e) {
      zsc_e.preventDefault();
      var zsc_payload = {
        zsc_id: Number(zsc_$('#zsc_admin_u_id').value) || 0,
        zsc_phone: zsc_$('#zsc_admin_u_phone').value.trim(),
        zsc_nickname: zsc_$('#zsc_admin_u_nickname').value.trim(),
        zsc_password: zsc_$('#zsc_admin_u_password').value.trim()
      };
      zsc_apiPost('/admin/user/save', zsc_payload).then(function () {
        zsc_toast(zsc_payload.zsc_id ? '用户已更新' : '用户已新增');
        zsc_$('#zsc_admin_user_modal').classList.remove('zsc_show');
        zsc_loadUsers();
      }).catch(function (zsc_err) {
        console.error('[后台] 保存用户失败：', zsc_err.message);
        zsc_toast('保存失败：' + zsc_err.message);
      });
    });
  }

  /* ---------- 初始化 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    zsc_$$('#zsc_admin_nav button').forEach(function (zsc_btn) {
      zsc_btn.addEventListener('click', function () { zsc_switchView(zsc_btn.dataset.view); });
    });
    zsc_$$('[data-close]').forEach(function (zsc_btn) {
      zsc_btn.addEventListener('click', function () {
        zsc_$('#' + zsc_btn.dataset.close).classList.remove('zsc_show');
      });
    });
    zsc_$$('.zsc_admin_modal').forEach(function (zsc_modal) {
      zsc_modal.addEventListener('click', function (zsc_e) {
        if (zsc_e.target === zsc_modal) zsc_modal.classList.remove('zsc_show');
      });
    });

    zsc_bindProducts();
    zsc_bindCategories();
    zsc_bindUsers();
    zsc_loadCategories().then(function () { zsc_loadDashboard(); });
  });
})();
