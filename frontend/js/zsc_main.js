/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
  说明：全站公共脚本——数据渲染、轮播、倒计时、选项卡、购物车、滚动与粒子动画
*/
(function () {
  'use strict';

  /* ---------- 基础工具 ---------- */
  function zsc_$(zsc_sel, zsc_root) { return (zsc_root || document).querySelector(zsc_sel); }
  function zsc_$$(zsc_sel, zsc_root) { return Array.prototype.slice.call((zsc_root || document).querySelectorAll(zsc_sel)); }
  function zsc_money(zsc_num) { return Number(zsc_num).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- 后端接口封装 ---------- */
  var zsc_apiBase = location.protocol === 'file:' ? 'http://localhost:8601/api' : '/api';

  function zsc_apiParse(zsc_label, zsc_res) {
    return zsc_res.json().then(function (zsc_json) {
      console.log('[接口]', zsc_label, zsc_json);
      if (zsc_json.code !== 0) throw new Error(zsc_json.msg || '接口请求失败');
      return zsc_json.data;
    });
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
    return fetch(zsc_url).then(function (zsc_res) { return zsc_apiParse('GET ' + zsc_path, zsc_res); });
  }

  function zsc_apiPost(zsc_path, zsc_body) {
    return fetch(zsc_apiBase + zsc_path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(zsc_body || {})
    }).then(function (zsc_res) { return zsc_apiParse('POST ' + zsc_path, zsc_res); });
  }

  window.zsc_api = { get: zsc_apiGet, post: zsc_apiPost, base: zsc_apiBase };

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
    zsc_box.zsc_timer = setTimeout(function () { zsc_box.classList.remove('zsc_show'); }, 1600);
  }

  /* ---------- 购物车（后端接口 + 本地缓存） ---------- */
  var ZSC_CART_KEY = 'zsc_cart_list';
  var zsc_cartCache = null;
  var zsc_cartPromise = null;

  function zsc_cartUserId() {
    try {
      var zsc_now = JSON.parse(localStorage.getItem('zsc_user_info'));
      if (zsc_now && zsc_now.zsc_id) return Number(zsc_now.zsc_id);
    } catch (zsc_e) { /* 未登录时按演示用户 1 处理 */ }
    return 1;
  }

  function zsc_getCart() {
    if (zsc_cartCache) return zsc_cartCache;
    try { return JSON.parse(localStorage.getItem(ZSC_CART_KEY)) || []; }
    catch (zsc_e) { return []; }
  }

  function zsc_saveCart(zsc_list) {
    zsc_cartCache = zsc_list;
    localStorage.setItem(ZSC_CART_KEY, JSON.stringify(zsc_list));
    zsc_updateCartBadge();
  }

  function zsc_loadCart(zsc_force) {
    if (!zsc_force && zsc_cartPromise) return zsc_cartPromise;
    var zsc_local = zsc_getCart();
    if (!window.zsc_api) {
      zsc_cartCache = zsc_local;
      zsc_updateCartBadge();
      zsc_cartPromise = Promise.resolve(zsc_cartCache);
      return zsc_cartPromise;
    }
    zsc_cartPromise = zsc_apiGet('/cart/list', { userId: zsc_cartUserId() }).then(function (zsc_data) {
      zsc_cartCache = (zsc_data || []).map(function (zsc_item) {
        return {
          zsc_cart_id: zsc_item.zsc_cart_id,
          zsc_id: zsc_item.zsc_id,
          zsc_name: zsc_item.zsc_name,
          zsc_price: Number(zsc_item.zsc_price),
          zsc_img: zsc_item.zsc_img,
          zsc_qty: zsc_item.zsc_qty
        };
      });
      zsc_updateCartBadge();
      console.log('[购物车] 接口返回', zsc_cartCache.length, '件');
      return zsc_cartCache;
    }).catch(function (zsc_err) {
      console.error('[购物车] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_cartCache = zsc_local;
      zsc_updateCartBadge();
      return zsc_cartCache;
    });
    return zsc_cartPromise;
  }

  function zsc_updateCartQty(zsc_cartId, zsc_qty) {
    if (!window.zsc_api || !zsc_cartId) return Promise.reject(new Error('购物车接口不可用'));
    return zsc_apiPost('/cart/update', { userId: zsc_cartUserId(), id: zsc_cartId, qty: zsc_qty }).then(function () {
      return zsc_loadCart(true);
    });
  }

  function zsc_removeCartItems(zsc_ids) {
    if (!window.zsc_api || !zsc_ids || !zsc_ids.length) return Promise.reject(new Error('购物车接口不可用'));
    return zsc_apiPost('/cart/remove', { userId: zsc_cartUserId(), ids: zsc_ids }).then(function () {
      return zsc_loadCart(true);
    });
  }

  function zsc_cartCount() {
    return zsc_getCart().reduce(function (zsc_sum, zsc_item) { return zsc_sum + zsc_item.zsc_qty; }, 0);
  }

  function zsc_updateCartBadge() {
    var zsc_badges = zsc_$$('.zsc_cart_badge');
    var zsc_count = zsc_cartCount();
    zsc_badges.forEach(function (zsc_b) {
      zsc_b.textContent = zsc_count > 99 ? '99+' : zsc_count;
      zsc_b.style.display = zsc_count > 0 ? 'block' : 'none';
    });
  }

  function zsc_addToCart(zsc_id, zsc_qty) {
    var zsc_goods = (window.zsc_products || []).filter(function (zsc_p) { return zsc_p.zsc_id === Number(zsc_id); })[0];

    if (window.zsc_api) {
      zsc_apiPost('/cart/add', { userId: zsc_cartUserId(), productId: Number(zsc_id), qty: zsc_qty || 1 }).then(function () {
        zsc_toast('已加入购物车');
        console.log('[购物车] 已加入商品 ID：', zsc_id);
        return zsc_loadCart(true);
      }).catch(function (zsc_err) {
        console.error('[购物车] 加入失败：', zsc_err.message);
        zsc_toast('加入购物车失败');
      });
      return;
    }

    if (!zsc_goods) return;
    var zsc_list = zsc_getCart();
    var zsc_hit = zsc_list.filter(function (zsc_item) { return zsc_item.zsc_id === zsc_goods.zsc_id; })[0];
    if (zsc_hit) {
      zsc_hit.zsc_qty += zsc_qty || 1;
    } else {
      zsc_list.push({
        zsc_id: zsc_goods.zsc_id,
        zsc_name: zsc_goods.zsc_name,
        zsc_price: zsc_goods.zsc_flash ? zsc_goods.zsc_flash_price : zsc_goods.zsc_price,
        zsc_img: zsc_goods.zsc_img,
        zsc_qty: zsc_qty || 1
      });
    }
    zsc_saveCart(zsc_list);
    zsc_toast('已加入购物车');
    console.log('[购物车] 新增商品', zsc_goods.zsc_name, '当前共', zsc_cartCount(), '件');
  }

  /* ---------- 首页轮播（原生实现，自动播放 + 触摸滑动） ---------- */
  function zsc_initBanner() {
    var zsc_track = zsc_$('#zsc_banner_track');
    if (!zsc_track || !window.zsc_banners) return;

    zsc_track.innerHTML = window.zsc_banners.map(function (zsc_b) {
      return '<div class="zsc_banner_slide" style="background:' + zsc_b.zsc_style + '">' +
        '<h2>' + zsc_b.zsc_title + '</h2>' +
        '<p>' + zsc_b.zsc_sub + '</p>' +
        '<span>' + zsc_b.zsc_tip + '</span>' +
        '</div>';
    }).join('');

    var zsc_dots = zsc_$('#zsc_banner_dots');
    zsc_dots.innerHTML = window.zsc_banners.map(function (zsc_b, zsc_i) {
      return '<i class="zsc_banner_dot' + (zsc_i === 0 ? ' zsc_active' : '') + '" data-index="' + zsc_i + '"></i>';
    }).join('');

    var zsc_index = 0;
    var zsc_total = window.zsc_banners.length;
    var zsc_timer = null;

    function zsc_go(zsc_to) {
      zsc_index = (zsc_to + zsc_total) % zsc_total;
      zsc_track.style.transform = 'translateX(-' + zsc_index * 100 + '%)';
      zsc_$$('.zsc_banner_dot').forEach(function (zsc_dot, zsc_i) {
        zsc_dot.classList.toggle('zsc_active', zsc_i === zsc_index);
      });
    }

    function zsc_play() {
      clearInterval(zsc_timer);
      zsc_timer = setInterval(function () { zsc_go(zsc_index + 1); }, 3500);
    }

    zsc_dots.addEventListener('click', function (zsc_event) {
      var zsc_dot = zsc_event.target.closest('.zsc_banner_dot');
      if (!zsc_dot) return;
      zsc_go(Number(zsc_dot.dataset.index));
      zsc_play();
    });

    var zsc_startX = 0;
    zsc_track.addEventListener('touchstart', function (zsc_event) {
      zsc_startX = zsc_event.touches[0].clientX;
      clearInterval(zsc_timer);
    }, { passive: true });

    zsc_track.addEventListener('touchend', function (zsc_event) {
      var zsc_dx = zsc_event.changedTouches[0].clientX - zsc_startX;
      if (Math.abs(zsc_dx) > 40) zsc_go(zsc_index + (zsc_dx < 0 ? 1 : -1));
      zsc_play();
    }, { passive: true });

    zsc_play();
  }

  /* ---------- 金刚区 ---------- */
  function zsc_initQuick() {
    var zsc_box = zsc_$('#zsc_quick');
    if (!zsc_box || !window.zsc_quickEntries) return;
    zsc_box.innerHTML = window.zsc_quickEntries.map(function (zsc_q) {
      return '<a class="zsc_quick_item" href="' + zsc_q.zsc_href + '">' +
        '<span class="zsc_quick_icon" style="background:' + zsc_q.zsc_color + '">' + zsc_q.zsc_char + '</span>' +
        '<span>' + zsc_q.zsc_name + '</span></a>';
    }).join('');
  }

  /* ---------- 秒杀倒计时 ---------- */
  function zsc_initCountdown() {
    var zsc_box = zsc_$('#zsc_countdown');
    if (!zsc_box) return;

    function zsc_tick() {
      var zsc_now = new Date();
      var zsc_end = new Date(zsc_now);
      zsc_end.setHours(zsc_now.getHours() + (2 - zsc_now.getHours() % 2), 0, 0, 0);
      var zsc_left = Math.max(0, Math.floor((zsc_end - zsc_now) / 1000));
      var zsc_h = Math.floor(zsc_left / 3600);
      var zsc_m = Math.floor((zsc_left % 3600) / 60);
      var zsc_s = zsc_left % 60;
      zsc_box.innerHTML = '距结束 <b>' + String(zsc_h).padStart(2, '0') + '</b>:' +
        '<b>' + String(zsc_m).padStart(2, '0') + '</b>:' +
        '<b>' + String(zsc_s).padStart(2, '0') + '</b>';
    }

    zsc_tick();
    setInterval(zsc_tick, 1000);
  }

  /* ---------- 秒杀商品 ---------- */
  function zsc_initFlash() {
    var zsc_box = zsc_$('#zsc_flash_list');
    if (!zsc_box || !window.zsc_products) return;
    var zsc_list = window.zsc_products.filter(function (zsc_p) { return zsc_p.zsc_flash; });
    zsc_box.innerHTML = zsc_list.map(function (zsc_p) {
      return '<a class="zsc_flash_item" href="detail.html?id=' + zsc_p.zsc_id + '">' +
        '<img src="' + zsc_p.zsc_img + '" alt="' + zsc_p.zsc_name + '">' +
        '<div class="zsc_flash_price">¥' + zsc_money(zsc_p.zsc_flash_price) + '</div>' +
        '<div class="zsc_flash_origin">¥' + zsc_money(zsc_p.zsc_origin) + '</div></a>';
    }).join('');
  }

  /* ---------- 商品选项卡 + 双列商品流 ---------- */
  function zsc_goodsCard(zsc_p) {
    return '<article class="zsc_goods_item">' +
      '<a href="detail.html?id=' + zsc_p.zsc_id + '">' +
      '<img class="zsc_goods_img" src="' + zsc_p.zsc_img + '" alt="' + zsc_p.zsc_name + '" loading="lazy">' +
      '</a>' +
      '<div class="zsc_goods_info">' +
      '<a class="zsc_goods_name" href="detail.html?id=' + zsc_p.zsc_id + '">' + zsc_p.zsc_name + '</a>' +
      '<div class="zsc_goods_tags">' + zsc_p.zsc_tags.map(function (zsc_t) {
        return '<span class="zsc_goods_tag">' + zsc_t + '</span>';
      }).join('') + '</div>' +
      '<div class="zsc_goods_bottom">' +
      '<div class="zsc_goods_price"><small>¥</small>' + zsc_money(zsc_p.zsc_price) + '</div>' +
      '<button class="zsc_add_cart" type="button" data-id="' + zsc_p.zsc_id + '" aria-label="加入购物车">+</button>' +
      '</div>' +
      '<div class="zsc_goods_sales">' + zsc_p.zsc_sales + '人付款</div>' +
      '</div></article>';
  }

  function zsc_initGoods() {
    var zsc_tabs = zsc_$('#zsc_goods_tabs');
    var zsc_grid = zsc_$('#zsc_goods_grid');
    if (!zsc_tabs || !zsc_grid || !window.zsc_products) return;

    zsc_tabs.innerHTML = window.zsc_goodsTabs.map(function (zsc_t, zsc_i) {
      return '<button class="zsc_tab' + (zsc_i === 0 ? ' zsc_active' : '') + '" type="button" data-key="' + zsc_t.zsc_key + '">' + zsc_t.zsc_name + '</button>';
    }).join('');

    function zsc_render(zsc_key) {
      var zsc_list = zsc_key === 'all' ? window.zsc_products : window.zsc_products.filter(function (zsc_p) {
        return zsc_p.zsc_category === zsc_key;
      });
      zsc_grid.innerHTML = zsc_list.map(zsc_goodsCard).join('');
      console.log('[首页] 商品选项卡切换：', zsc_key, '共', zsc_list.length, '件');
    }

    zsc_tabs.addEventListener('click', function (zsc_event) {
      var zsc_btn = zsc_event.target.closest('.zsc_tab');
      if (!zsc_btn) return;
      zsc_$$('.zsc_tab', zsc_tabs).forEach(function (zsc_b) { zsc_b.classList.remove('zsc_active'); });
      zsc_btn.classList.add('zsc_active');
      zsc_render(zsc_btn.dataset.key);
    });

    zsc_grid.addEventListener('click', function (zsc_event) {
      var zsc_btn = zsc_event.target.closest('.zsc_add_cart');
      if (!zsc_btn) return;
      zsc_event.preventDefault();
      zsc_addToCart(zsc_btn.dataset.id, 1);
    });

    zsc_render('all');
  }

  /* ---------- Canvas 粒子动画（轮播图上层） ---------- */
  function zsc_initCanvas() {
    var zsc_canvas = zsc_$('#zsc_canvas');
    if (!zsc_canvas) return;
    var zsc_ctx = zsc_canvas.getContext('2d');
    var zsc_ratio = window.devicePixelRatio || 1;
    var zsc_particles = [];

    function zsc_resize() {
      var zsc_rect = zsc_canvas.parentNode.getBoundingClientRect();
      zsc_canvas.width = zsc_rect.width * zsc_ratio;
      zsc_canvas.height = zsc_rect.height * zsc_ratio;
      zsc_ctx.scale(zsc_ratio, zsc_ratio);
      zsc_particles = Array.from({ length: 28 }, function () {
        return {
          zsc_x: Math.random() * zsc_rect.width,
          zsc_y: Math.random() * zsc_rect.height,
          zsc_r: Math.random() * 1.8 + 0.6,
          zsc_v: Math.random() * 0.35 + 0.12,
          zsc_z: Math.random() * 0.5 + 0.2
        };
      });
    }

    function zsc_draw() {
      var zsc_w = zsc_canvas.width / zsc_ratio;
      var zsc_h = zsc_canvas.height / zsc_ratio;
      zsc_ctx.clearRect(0, 0, zsc_w, zsc_h);
      zsc_particles.forEach(function (zsc_p) {
        zsc_p.zsc_y -= zsc_p.zsc_v;
        if (zsc_p.zsc_y < -4) {
          zsc_p.zsc_y = zsc_h + 4;
          zsc_p.zsc_x = Math.random() * zsc_w;
        }
        zsc_ctx.beginPath();
        zsc_ctx.arc(zsc_p.zsc_x, zsc_p.zsc_y, zsc_p.zsc_r, 0, Math.PI * 2);
        zsc_ctx.fillStyle = 'rgba(255,255,255,' + zsc_p.zsc_z + ')';
        zsc_ctx.fill();
      });
      requestAnimationFrame(zsc_draw);
    }

    zsc_resize();
    window.addEventListener('resize', zsc_resize);
    zsc_draw();
  }

  /* ---------- 搜索 ---------- */
  function zsc_initSearch() {
    var zsc_input = zsc_$('#zsc_search_input');
    var zsc_btn = zsc_$('#zsc_search_btn');
    if (!zsc_input) return;

    function zsc_go() {
      var zsc_kw = zsc_input.value.trim();
      if (!zsc_kw) { zsc_toast('请输入搜索内容'); return; }
      console.log('[搜索] 关键词：', zsc_kw);
      location.href = 'list.html?kw=' + encodeURIComponent(zsc_kw);
    }

    if (zsc_btn) zsc_btn.addEventListener('click', zsc_go);
    zsc_input.addEventListener('keydown', function (zsc_event) {
      if (zsc_event.key === 'Enter') zsc_go();
    });
  }

  /* ---------- 滚动：导航阴影 + 返回顶部 ---------- */
  function zsc_initScroll() {
    var zsc_header = zsc_$('.zsc_header');
    var zsc_top = zsc_$('#zsc_back_top');
    if (zsc_top) {
      zsc_top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
    window.addEventListener('scroll', function () {
      var zsc_y = window.scrollY;
      if (zsc_header) zsc_header.classList.toggle('zsc_header_scrolled', zsc_y > 8);
      if (zsc_top) zsc_top.classList.toggle('zsc_show', zsc_y > 420);
    }, { passive: true });
  }

  /* ---------- 底部导航高亮 ---------- */
  function zsc_initTabbar() {
    var zsc_page = document.body.dataset.page;
    if (!zsc_page) return;
    zsc_$$('.zsc_tabbar_item').forEach(function (zsc_item) {
      zsc_item.classList.toggle('zsc_active', zsc_item.dataset.page === zsc_page);
    });
  }

  /* ---------- 首页接口数据 ---------- */
  function zsc_loadHomeData() {
    return Promise.all([
      zsc_apiGet('/banner/list'),
      zsc_apiGet('/quick/list'),
      zsc_apiGet('/product/list')
    ]).then(function (zsc_res) {
      if (zsc_res[0] && zsc_res[0].length) window.zsc_banners = zsc_res[0];
      if (zsc_res[1] && zsc_res[1].length) window.zsc_quickEntries = zsc_res[1];
      if (zsc_res[2] && zsc_res[2].length) window.zsc_products = zsc_res[2];
      console.log('[首页] 接口数据：轮播', (zsc_res[0] || []).length, '金刚区', (zsc_res[1] || []).length, '商品', (zsc_res[2] || []).length);
    }).catch(function (zsc_err) {
      console.error('[首页] 接口加载失败，使用本地演示数据：', zsc_err.message);
    });
  }

  function zsc_boot() {
    zsc_initBanner();
    zsc_initQuick();
    zsc_initCountdown();
    zsc_initFlash();
    zsc_initGoods();
    zsc_initCanvas();
    zsc_initSearch();
    zsc_initScroll();
    zsc_initTabbar();
    zsc_loadCart();
    zsc_updateCartBadge();
    if (document.body.dataset.page === 'index') {
      console.log('[首页] 数据加载完成，商品数量：', (window.zsc_products || []).length);
    }
  }

  /* ---------- 启动 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.dataset.page === 'index') {
      zsc_loadHomeData().then(zsc_boot);
    } else {
      zsc_boot();
    }
  });

  window.zsc_toast = zsc_toast;
  window.zsc_addToCart = zsc_addToCart;
  window.zsc_getCart = zsc_getCart;
  window.zsc_saveCart = zsc_saveCart;
  window.zsc_loadCart = zsc_loadCart;
  window.zsc_updateCartQty = zsc_updateCartQty;
  window.zsc_removeCartItems = zsc_removeCartItems;
  window.zsc_updateCartBadge = zsc_updateCartBadge;
  window.zsc_money = zsc_money;
})();
