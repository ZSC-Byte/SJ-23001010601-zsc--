/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
  说明：内页脚本——分类、搜索/列表、详情、购物车、登录注册、个人中心、设置
*/
(function () {
  'use strict';

  var ZSC_USER_KEY = 'zsc_user_info';
  var ZSC_HISTORY_KEY = 'zsc_search_history';
  var ZSC_ADDRESS_KEY = 'zsc_addresses';
  var ZSC_ORDER_KEY = 'zsc_orders';
  var ZSC_CHECKOUT_KEY = 'zsc_checkout_ids';
  var ZSC_DEMO_CODE = '1234';
  var zsc_addressCache = null;
  var zsc_orderCache = null;

  function zsc_$(zsc_sel, zsc_root) { return (zsc_root || document).querySelector(zsc_sel); }
  function zsc_$$(zsc_sel, zsc_root) { return Array.prototype.slice.call((zsc_root || document).querySelectorAll(zsc_sel)); }
  function zsc_param(zsc_name) { return new URLSearchParams(location.search).get(zsc_name) || ''; }
  function zsc_money(zsc_num) { return window.zsc_money ? window.zsc_money(zsc_num) : zsc_num; }
  function zsc_tip(zsc_text) { if (window.zsc_toast) { window.zsc_toast(zsc_text); } else { alert(zsc_text); } }
  function zsc_products() { return window.zsc_products || []; }
  function zsc_cart() { return window.zsc_getCart ? window.zsc_getCart() : []; }
  function zsc_saveCart(zsc_list) { if (window.zsc_saveCart) window.zsc_saveCart(zsc_list); }
  function zsc_badge() { if (window.zsc_updateCartBadge) window.zsc_updateCartBadge(); }

  function zsc_user() {
    try { return JSON.parse(localStorage.getItem(ZSC_USER_KEY)) || null; } catch (zsc_e) { return null; }
  }
  function zsc_setUser(zsc_obj) { localStorage.setItem(ZSC_USER_KEY, JSON.stringify(zsc_obj)); }

  function zsc_readJSON(zsc_key, zsc_default) {
    try {
      var zsc_val = JSON.parse(localStorage.getItem(zsc_key));
      return zsc_val || zsc_default;
    } catch (zsc_e) {
      return zsc_default;
    }
  }
  function zsc_writeJSON(zsc_key, zsc_val) { localStorage.setItem(zsc_key, JSON.stringify(zsc_val)); }
  function zsc_phoneText(zsc_phone) {
    return String(zsc_phone).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  }

  function zsc_addresses() {
    if (zsc_addressCache) return zsc_addressCache;
    var zsc_list = zsc_readJSON(ZSC_ADDRESS_KEY, null);
    if (!zsc_list) {
      zsc_list = [
        { zsc_id: 1, zsc_name: '邹思成', zsc_phone: '13800138000', zsc_region: '北京市 朝阳区 望京街道', zsc_detail: '阜通东大街 6 号院 3 号楼 501', zsc_default: true },
        { zsc_id: 2, zsc_name: '邹思成', zsc_phone: '13800138000', zsc_region: '江苏省 南京市 玄武区', zsc_detail: '中山路 100 号 2 栋 1203', zsc_default: false }
      ];
      zsc_writeJSON(ZSC_ADDRESS_KEY, zsc_list);
    }
    return zsc_list;
  }
  function zsc_defaultAddress() {
    var zsc_list = zsc_addresses();
    return zsc_list.filter(function (zsc_a) { return zsc_a.zsc_default; })[0] || zsc_list[0] || null;
  }
  function zsc_uid() {
    var zsc_now = zsc_user();
    if (zsc_now && zsc_now.zsc_id) return Number(zsc_now.zsc_id);
    console.warn('[用户] 未获取到登录用户 id，演示环境按用户 1 处理');
    return 1;
  }
  function zsc_refreshAddresses() {
    if (!window.zsc_api) {
      zsc_addressCache = zsc_addresses();
      return Promise.resolve(zsc_addressCache);
    }
    return window.zsc_api.get('/address/list', { userId: zsc_uid() }).then(function (zsc_data) {
      zsc_addressCache = zsc_data || [];
      console.log('[收货地址] 接口返回', zsc_addressCache.length, '条');
      return zsc_addressCache;
    }).catch(function (zsc_err) {
      console.error('[收货地址] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_addressCache = zsc_addresses();
      return zsc_addressCache;
    });
  }

  function zsc_normalizeOrder(zsc_order) {
    return {
      zsc_no: zsc_order.zsc_no,
      zsc_time: String(zsc_order.zsc_time || '').replace('T', ' ').slice(0, 16),
      zsc_status: zsc_order.zsc_status,
      zsc_total: Number(zsc_order.zsc_total),
      zsc_items: (zsc_order.zsc_items || []).map(function (zsc_item) {
        return {
          zsc_id: zsc_item.zsc_product_id,
          zsc_name: zsc_item.zsc_name,
          zsc_price: Number(zsc_item.zsc_price),
          zsc_img: zsc_item.zsc_img,
          zsc_qty: zsc_item.zsc_qty
        };
      })
    };
  }

  function zsc_orderItem(zsc_p, zsc_qty) {
    return {
      zsc_id: zsc_p.zsc_id,
      zsc_name: zsc_p.zsc_name,
      zsc_price: zsc_p.zsc_price,
      zsc_img: zsc_p.zsc_img,
      zsc_qty: zsc_qty
    };
  }

  function zsc_orders() {
    if (zsc_orderCache) return zsc_orderCache;
    var zsc_list = zsc_readJSON(ZSC_ORDER_KEY, null);
    if (!zsc_list) {
      var zsc_all = zsc_products();
      var zsc_make = function (zsc_index, zsc_qty) { return zsc_orderItem(zsc_all[zsc_index] || zsc_all[0], zsc_qty); };
      zsc_list = [
        {
          zsc_no: 'ZSC20261205001', zsc_time: '2026-12-05 14:32', zsc_status: '待收货',
          zsc_items: [zsc_make(4, 1)], zsc_total: (zsc_all[4] || zsc_all[0]).zsc_price
        },
        {
          zsc_no: 'ZSC20261203002', zsc_time: '2026-12-03 09:18', zsc_status: '待付款',
          zsc_items: [zsc_make(1, 2)], zsc_total: (zsc_all[1] || zsc_all[0]).zsc_price * 2
        },
        {
          zsc_no: 'ZSC20261128003', zsc_time: '2026-11-28 20:05', zsc_status: '已完成',
          zsc_items: [zsc_make(6, 1), zsc_make(8, 1)],
          zsc_total: (zsc_all[6] || zsc_all[0]).zsc_price + (zsc_all[8] || zsc_all[0]).zsc_price
        }
      ];
      zsc_writeJSON(ZSC_ORDER_KEY, zsc_list);
    }
    return zsc_list;
  }

  function zsc_refreshOrders() {
    if (!window.zsc_api) {
      zsc_orderCache = zsc_orders();
      return Promise.resolve(zsc_orderCache);
    }
    return window.zsc_api.get('/order/list', { userId: zsc_uid() }).then(function (zsc_data) {
      zsc_orderCache = (zsc_data || []).map(zsc_normalizeOrder);
      console.log('[我的订单] 接口返回', zsc_orderCache.length, '单');
      return zsc_orderCache;
    }).catch(function (zsc_err) {
      console.error('[我的订单] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_orderCache = zsc_orders();
      return zsc_orderCache;
    });
  }

  function zsc_moneyText(zsc_num) { return '¥' + zsc_money(zsc_num); }

  function zsc_salesNum(zsc_text) {
    var zsc_n = parseFloat(String(zsc_text).replace(/[^\d.]/g, '')) || 0;
    return String(zsc_text).indexOf('万') > -1 ? zsc_n * 10000 : zsc_n;
  }

  function zsc_goodsCard(zsc_p) {
    return '<article class="zsc_goods_item">' +
      '<a href="detail.html?id=' + zsc_p.zsc_id + '">' +
      '<img class="zsc_goods_img" src="' + zsc_p.zsc_img + '" alt="' + zsc_p.zsc_name + '" loading="lazy"></a>' +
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

  /* ================= 分类页 ================= */
  function zsc_initCategory() {
    var zsc_nav = zsc_$('#zsc_cat_nav');
    var zsc_tabs = zsc_$('#zsc_cat_tabs');
    var zsc_grid = zsc_$('#zsc_cat_grid');
    var zsc_banner = zsc_$('#zsc_cat_banner');
    if (!zsc_nav || !window.zsc_categories) return;

    var zsc_colors = [
      'linear-gradient(135deg,#ff7a6b,#e1251b)',
      'linear-gradient(135deg,#74a9ff,#2f6bff)',
      'linear-gradient(135deg,#7fe0b0,#2fa36b)',
      'linear-gradient(135deg,#ffc46b,#ff8f00)',
      'linear-gradient(135deg,#b79bff,#6f47e8)',
      'linear-gradient(135deg,#8fd3ff,#2e8ee0)'
    ];
    var zsc_tabNames = ['推荐', '热销', '新品', '精选'];
    var zsc_activeKey = zsc_param('type') || window.zsc_categories[0].zsc_key;
    var zsc_activeTab = 0;

    zsc_nav.innerHTML = window.zsc_categories.map(function (zsc_c) {
      return '<a href="category.html?type=' + zsc_c.zsc_key + '" data-key="' + zsc_c.zsc_key + '">' + zsc_c.zsc_name + '</a>';
    }).join('');

    zsc_tabs.innerHTML = zsc_tabNames.map(function (zsc_t, zsc_i) {
      return '<button class="zsc_cat_tab' + (zsc_i === 0 ? ' zsc_active' : '') + '" type="button" data-tab="' + zsc_i + '">' + zsc_t + '</button>';
    }).join('');

    function zsc_render() {
      var zsc_cat = window.zsc_categories.filter(function (zsc_c) { return zsc_c.zsc_key === zsc_activeKey; })[0] || window.zsc_categories[0];
      zsc_activeKey = zsc_cat.zsc_key;
      zsc_$$('a', zsc_nav).forEach(function (zsc_a) {
        zsc_a.classList.toggle('zsc_active', zsc_a.dataset.key === zsc_activeKey);
      });
      zsc_banner.innerHTML = '<b>' + zsc_cat.zsc_name + '</b><span>精选好物 · 品质保障 · 京东物流极速达</span>';
      zsc_$$('.zsc_cat_tab', zsc_tabs).forEach(function (zsc_b) {
        zsc_b.classList.toggle('zsc_active', Number(zsc_b.dataset.tab) === zsc_activeTab);
      });

      var zsc_children = zsc_cat.zsc_children.slice();
      if (zsc_activeTab === 1) zsc_children.reverse();
      if (zsc_activeTab === 2) zsc_children = zsc_children.slice().sort();
      if (zsc_activeTab === 3) zsc_children = zsc_children.slice(1).concat(zsc_children.slice(0, 1));

      zsc_grid.innerHTML = zsc_children.map(function (zsc_child, zsc_i) {
        return '<a class="zsc_cat_tile" href="list.html?cat=' + zsc_cat.zsc_key + '&sub=' + encodeURIComponent(zsc_child) + '">' +
          '<i style="background:' + zsc_colors[zsc_i % zsc_colors.length] + '">' + zsc_child.slice(0, 1) + '</i>' +
          zsc_child + '</a>';
      }).join('');
      console.log('[分类] 当前分类：', zsc_cat.zsc_name, '子分类数：', zsc_children.length, '标签：', zsc_tabNames[zsc_activeTab]);
    }

    zsc_nav.addEventListener('click', function (zsc_e) {
      var zsc_a = zsc_e.target.closest('a');
      if (!zsc_a) return;
      zsc_e.preventDefault();
      zsc_activeKey = zsc_a.dataset.key;
      zsc_activeTab = 0;
      history.replaceState(null, '', 'category.html?type=' + zsc_activeKey);
      zsc_render();
    });

    zsc_tabs.addEventListener('click', function (zsc_e) {
      var zsc_b = zsc_e.target.closest('.zsc_cat_tab');
      if (!zsc_b) return;
      zsc_activeTab = Number(zsc_b.dataset.tab);
      zsc_render();
    });

    zsc_render();
  }

  /* ================= 搜索 / 列表页 ================= */
  function zsc_initList() {
    var zsc_grid = zsc_$('#zsc_list_grid');
    if (!zsc_grid) return;

    var zsc_sortbar = zsc_$('#zsc_sortbar');
    var zsc_meta = zsc_$('#zsc_list_meta');
    var zsc_board = zsc_$('#zsc_search_board');
    var zsc_input = zsc_$('#zsc_list_kw');
    var zsc_btn = zsc_$('#zsc_list_btn');

    var zsc_state = {
      zsc_kw: zsc_param('kw'),
      zsc_tag: zsc_param('tag'),
      zsc_cat: zsc_param('cat'),
      zsc_sub: zsc_param('sub'),
      zsc_sort: 'default'
    };
    if (zsc_input) zsc_input.value = zsc_state.zsc_kw;

    function zsc_addHistory(zsc_kw) {
      var zsc_hist = [];
      try { zsc_hist = JSON.parse(localStorage.getItem(ZSC_HISTORY_KEY)) || []; } catch (zsc_e) { zsc_hist = []; }
      zsc_hist = zsc_hist.filter(function (zsc_k) { return zsc_k !== zsc_kw; });
      zsc_hist.unshift(zsc_kw);
      localStorage.setItem(ZSC_HISTORY_KEY, JSON.stringify(zsc_hist.slice(0, 8)));
    }

    function zsc_label(zsc_n) {
      if (zsc_state.zsc_kw) return '搜索“' + zsc_state.zsc_kw + '” · 共 ' + zsc_n + ' 件商品';
      if (zsc_state.zsc_tag) return zsc_state.zsc_tag + ' · 共 ' + zsc_n + ' 件商品';
      if (zsc_state.zsc_cat) {
        var zsc_cat = (window.zsc_categories || []).filter(function (zsc_c) { return zsc_c.zsc_key === zsc_state.zsc_cat; })[0];
        return (zsc_cat ? zsc_cat.zsc_name : '分类') + (zsc_state.zsc_sub ? ' / ' + zsc_state.zsc_sub : '') + ' · 共 ' + zsc_n + ' 件商品';
      }
      return '为你推荐 · 共 ' + zsc_n + ' 件商品';
    }

    function zsc_filter() {
      var zsc_list = zsc_products().slice();
      if (zsc_state.zsc_tag === '秒杀') {
        zsc_list = zsc_list.filter(function (zsc_p) { return zsc_p.zsc_flash; });
      } else if (zsc_state.zsc_cat) {
        zsc_list = zsc_list.filter(function (zsc_p) { return zsc_p.zsc_category === zsc_state.zsc_cat; });
      }
      if (zsc_state.zsc_kw) {
        var zsc_kw = zsc_state.zsc_kw.toLowerCase();
        zsc_list = zsc_list.filter(function (zsc_p) {
          return zsc_p.zsc_name.toLowerCase().indexOf(zsc_kw) > -1 ||
            zsc_p.zsc_tags.join('').toLowerCase().indexOf(zsc_kw) > -1;
        });
      }
      if (zsc_state.zsc_sort === 'price-asc') {
        zsc_list.sort(function (zsc_a, zsc_b) { return zsc_a.zsc_price - zsc_b.zsc_price; });
      } else if (zsc_state.zsc_sort === 'price-desc') {
        zsc_list.sort(function (zsc_a, zsc_b) { return zsc_b.zsc_price - zsc_a.zsc_price; });
      } else if (zsc_state.zsc_sort === 'sales') {
        zsc_list.sort(function (zsc_a, zsc_b) { return zsc_salesNum(zsc_b.zsc_sales) - zsc_salesNum(zsc_a.zsc_sales); });
      }
      return zsc_list;
    }

    function zsc_renderBoard() {
      var zsc_hist = [];
      try { zsc_hist = JSON.parse(localStorage.getItem(ZSC_HISTORY_KEY)) || []; } catch (zsc_e) { zsc_hist = []; }
      var zsc_hot = ['CyberDog 2 机器狗', 'AI 训练芯片', '6G 基站', '量子计算', '卫星通信终端', '固态电池', 'GPU 服务器', '京东秒杀'];

      var zsc_html = '<div class="zsc_board_head"><span>搜索历史</span>' +
        (zsc_hist.length ? '<button class="zsc_board_clear" id="zsc_history_clear" type="button">清空</button>' : '') + '</div>';
      zsc_html += zsc_hist.length ?
        '<div class="zsc_chips">' + zsc_hist.map(function (zsc_k) {
          return '<button class="zsc_chip" type="button" data-kw="' + zsc_k + '">' + zsc_k + '</button>';
        }).join('') + '</div>' :
        '<div class="zsc_empty" style="padding:10px 0">暂无搜索历史</div>';
      zsc_html += '<div class="zsc_board_head"><span>搜索发现</span><span class="zsc_board_clear">实时热搜</span></div><div class="zsc_hot_list">';
      zsc_html += zsc_hot.map(function (zsc_k, zsc_i) {
        var zsc_tag = zsc_i < 3 ? '<span class="zsc_hot_tag">热</span>' : (zsc_i === 3 ? '<span class="zsc_hot_tag">新</span>' : '');
        return '<div class="zsc_hot_item" data-kw="' + zsc_k + '"><b>' + (zsc_i + 1) + '</b><span>' + zsc_k + '</span>' + zsc_tag + '</div>';
      }).join('');
      zsc_html += '</div>';
      zsc_board.innerHTML = zsc_html;

      zsc_board.onclick = function (zsc_e) {
        if (zsc_e.target.closest('#zsc_history_clear')) {
          localStorage.removeItem(ZSC_HISTORY_KEY);
          console.log('[搜索] 已清空搜索历史');
          zsc_renderBoard();
          return;
        }
        var zsc_item = zsc_e.target.closest('[data-kw]');
        if (!zsc_item) return;
        zsc_state.zsc_kw = zsc_item.dataset.kw;
        zsc_state.zsc_tag = '';
        zsc_state.zsc_cat = '';
        zsc_state.zsc_sub = '';
        if (zsc_input) zsc_input.value = zsc_state.zsc_kw;
        zsc_addHistory(zsc_state.zsc_kw);
        history.replaceState(null, '', 'list.html?kw=' + encodeURIComponent(zsc_state.zsc_kw));
        zsc_render();
      };
    }

    function zsc_render() {
      var zsc_searchMode = !zsc_state.zsc_kw && !zsc_state.zsc_tag && !zsc_state.zsc_cat;
      if (zsc_searchMode) {
        zsc_board.style.display = 'block';
        zsc_sortbar.style.display = 'none';
        zsc_meta.style.display = 'none';
        zsc_grid.style.display = 'none';
        zsc_renderBoard();
        return;
      }

      var zsc_list = zsc_filter();
      zsc_board.style.display = 'none';
      zsc_sortbar.style.display = 'flex';
      zsc_meta.style.display = 'block';
      zsc_grid.style.display = 'grid';
      zsc_meta.textContent = zsc_label(zsc_list.length);
      zsc_grid.innerHTML = zsc_list.length ? zsc_list.map(zsc_goodsCard).join('') :
        '<div class="zsc_empty" style="grid-column:1/-1">没有找到相关商品，换个关键词试试</div>';
      console.log('[列表] 筛选条件：', zsc_state, '结果：', zsc_list.length, '件');
    }

    function zsc_search() {
      var zsc_kw = zsc_input.value.trim();
      if (!zsc_kw) { zsc_tip('请输入搜索内容'); return; }
      zsc_state.zsc_kw = zsc_kw;
      zsc_state.zsc_tag = '';
      zsc_state.zsc_cat = '';
      zsc_state.zsc_sub = '';
      zsc_addHistory(zsc_kw);
      history.replaceState(null, '', 'list.html?kw=' + encodeURIComponent(zsc_kw));
      zsc_render();
    }

    if (zsc_btn) zsc_btn.addEventListener('click', zsc_search);
    if (zsc_input) {
      zsc_input.addEventListener('keydown', function (zsc_e) {
        if (zsc_e.key === 'Enter') zsc_search();
      });
    }

    if (zsc_sortbar) {
      zsc_sortbar.addEventListener('click', function (zsc_e) {
        var zsc_b = zsc_e.target.closest('.zsc_sort_item');
        if (!zsc_b) return;
        var zsc_sort = zsc_b.dataset.sort;
        if (zsc_sort === 'price') {
          zsc_state.zsc_sort = zsc_state.zsc_sort === 'price-asc' ? 'price-desc' : 'price-asc';
          zsc_b.querySelector('.zsc_sort_price').textContent = zsc_state.zsc_sort === 'price-asc' ? '↑' : '↓';
        } else {
          zsc_state.zsc_sort = zsc_sort;
        }
        zsc_$$('.zsc_sort_item', zsc_sortbar).forEach(function (zsc_x) {
          zsc_x.classList.toggle('zsc_active', zsc_x === zsc_b);
        });
        zsc_render();
      });
    }

    zsc_grid.addEventListener('click', function (zsc_e) {
      var zsc_add = zsc_e.target.closest('.zsc_add_cart');
      if (!zsc_add) return;
      zsc_e.preventDefault();
      if (window.zsc_addToCart) window.zsc_addToCart(zsc_add.dataset.id, 1);
    });

    zsc_render();
  }

  /* ================= 商品详情页 ================= */
  function zsc_initDetail() {
    var zsc_img = zsc_$('#zsc_detail_img');
    if (!zsc_img) return;

    var zsc_id = Number(zsc_param('id')) || 1;
    var zsc_p = zsc_products().filter(function (zsc_x) { return zsc_x.zsc_id === zsc_id; })[0] || zsc_products()[0];
    if (!zsc_p) return;

    zsc_img.src = zsc_p.zsc_img;
    zsc_img.alt = zsc_p.zsc_name;
    zsc_$('#zsc_detail_price').textContent = zsc_money(zsc_p.zsc_flash ? zsc_p.zsc_flash_price : zsc_p.zsc_price);
    zsc_$('#zsc_detail_origin').textContent = zsc_moneyText(zsc_p.zsc_origin);
    zsc_$('#zsc_detail_sales').textContent = zsc_p.zsc_sales + '人已购';
    zsc_$('#zsc_detail_tags').innerHTML = zsc_p.zsc_tags.map(function (zsc_t) {
      return '<span>' + zsc_t + '</span>';
    }).join('');
    zsc_$('#zsc_detail_title').innerHTML =
      '<div>' + zsc_p.zsc_name + '</div>' +
      '<div class="zsc_detail_sub">京东自营 · 正品保障 · 全国联保 · 支持以旧换新</div>';

    var zsc_specNames = ['官方标配', '套装版', '企业定制'];
    var zsc_specBox = zsc_$('#zsc_detail_specs');
    zsc_specBox.innerHTML = zsc_specNames.map(function (zsc_s, zsc_i) {
      return '<button class="zsc_spec' + (zsc_i === 0 ? ' zsc_active' : '') + '" type="button" data-spec="' + zsc_s + '">' + zsc_s + '</button>';
    }).join('');

    zsc_specBox.addEventListener('click', function (zsc_e) {
      var zsc_b = zsc_e.target.closest('.zsc_spec');
      if (!zsc_b) return;
      zsc_$$('.zsc_spec', zsc_specBox).forEach(function (zsc_x) {
        zsc_x.classList.toggle('zsc_active', zsc_x === zsc_b);
      });
      zsc_$('#zsc_detail_spec_text').textContent = zsc_b.dataset.spec + ' · 1 件';
      console.log('[详情] 选择规格：', zsc_b.dataset.spec);
    });

    var zsc_aiBox = zsc_$('#zsc_review_ai');
    if (zsc_aiBox) {
      zsc_aiBox.innerHTML = '<div id="zsc_review_ai_text"><b>AI 全网评</b> 98% 的用户推荐：做工扎实、性能强劲，物流速度与售后满意度高于同价位 92% 的商品。</div>' +
        '<div><button type="button" class="zsc_ai_btn" id="zsc_ai_review_btn">AI 重新总结</button>' +
        '<a class="zsc_ai_link" href="ai.html">问问 AI 导购 ›</a></div>';

      var zsc_aiReviewBtn = zsc_$('#zsc_ai_review_btn');
      zsc_aiReviewBtn.addEventListener('click', function () {
        if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }
        zsc_aiReviewBtn.disabled = true;
        zsc_aiReviewBtn.textContent = 'AI 正在总结…';
        window.zsc_api.post('/llm/review', { productId: zsc_p.zsc_id }).then(function (zsc_data) {
          zsc_$('#zsc_review_ai_text').innerHTML = '<b>AI 全网评</b> ' + zsc_escapeHtml(zsc_data.zsc_summary);
          zsc_aiReviewBtn.textContent = '重新生成';
          console.log('[详情] AI 评价总结：', zsc_data.zsc_summary);
        }).catch(function (zsc_err) {
          console.error('[详情] AI 评价失败：', zsc_err.message);
          zsc_tip('AI 总结失败：' + zsc_err.message);
          zsc_aiReviewBtn.textContent = 'AI 重新总结';
        }).then(function () {
          zsc_aiReviewBtn.disabled = false;
        });
      });
    }

    var zsc_add = zsc_$('#zsc_detail_addcart');
    if (zsc_add) {
      zsc_add.addEventListener('click', function () {
        if (window.zsc_addToCart) window.zsc_addToCart(zsc_p.zsc_id, 1);
      });
    }

    var zsc_buy = zsc_$('#zsc_detail_buy');
    if (zsc_buy) {
      zsc_buy.addEventListener('click', function () {
        if (window.zsc_addToCart) window.zsc_addToCart(zsc_p.zsc_id, 1);
        console.log('[详情] 立即购买：', zsc_p.zsc_name);
        setTimeout(function () { location.href = 'cart.html'; }, 500);
      });
    }

    console.log('[详情] 商品 ID：', zsc_p.zsc_id, '名称：', zsc_p.zsc_name, '价格：', zsc_p.zsc_price);
  }

  /* ================= 购物车页 ================= */
  function zsc_initCart() {
    var zsc_box = zsc_$('#zsc_cart_list');
    if (!zsc_box) return;

    var zsc_empty = zsc_$('#zsc_cart_empty');
    var zsc_filled = zsc_$('#zsc_cart_filled');
    var zsc_bar = zsc_$('#zsc_cart_bar');
    var zsc_rank = zsc_$('#zsc_cart_rank');
    var zsc_selected = {};
    var zsc_list = zsc_cart();

    if (zsc_rank) {
      zsc_rank.innerHTML = zsc_products().slice(0, 6).map(function (zsc_p, zsc_i) {
        return '<a class="zsc_rank_item" href="detail.html?id=' + zsc_p.zsc_id + '">' +
          '<span class="zsc_rank_no">' + (zsc_i + 1) + '</span>' +
          '<img src="' + zsc_p.zsc_img + '" alt="' + zsc_p.zsc_name + '">' +
          '<div class="zsc_rank_price">' + zsc_moneyText(zsc_p.zsc_price) + '</div>' +
          '<div class="zsc_rank_sales">' + zsc_p.zsc_sales + '人付款</div></a>';
      }).join('');
    }

    function zsc_total() {
      var zsc_sum = 0;
      var zsc_count = 0;
      var zsc_all = zsc_list.length > 0;
      zsc_list.forEach(function (zsc_item) {
        if (zsc_selected[zsc_item.zsc_id] !== false) {
          zsc_sum += zsc_item.zsc_price * zsc_item.zsc_qty;
          zsc_count += zsc_item.zsc_qty;
        } else {
          zsc_all = false;
        }
      });
      zsc_$('#zsc_cart_total').textContent = zsc_money(zsc_sum);
      zsc_$('#zsc_cart_count').textContent = zsc_count;
      zsc_$('#zsc_cart_pay_count').textContent = zsc_count;
      zsc_$('#zsc_cart_all_check').classList.toggle('zsc_checked', zsc_all);
      console.log('[购物车] 合计：¥' + zsc_sum, '已选：', zsc_count, '件');
    }

    function zsc_render() {
      zsc_list = zsc_cart();
      if (!zsc_list.length) {
        zsc_empty.style.display = 'block';
        zsc_filled.style.display = 'none';
        zsc_bar.style.display = 'none';
        zsc_badge();
        console.log('[购物车] 当前为空');
        return;
      }
      zsc_empty.style.display = 'none';
      zsc_filled.style.display = 'block';
      zsc_bar.style.display = 'flex';

      zsc_box.innerHTML = zsc_list.map(function (zsc_item) {
        var zsc_on = zsc_selected[zsc_item.zsc_id] !== false;
        zsc_selected[zsc_item.zsc_id] = zsc_on;
        return '<div class="zsc_cart_item" data-id="' + zsc_item.zsc_id + '">' +
          '<i class="zsc_check' + (zsc_on ? ' zsc_checked' : '') + '" data-act="check"></i>' +
          '<img class="zsc_cart_img" src="' + zsc_item.zsc_img + '" alt="' + zsc_item.zsc_name + '">' +
          '<div class="zsc_cart_info">' +
          '<div class="zsc_cart_name">' + zsc_item.zsc_name + '</div>' +
          '<div class="zsc_cart_bottom">' +
          '<span style="color:#ff5a4f;font-size:15px;font-weight:700">' + zsc_moneyText(zsc_item.zsc_price) + '</span>' +
          '<div class="zsc_stepper">' +
          '<button type="button" data-act="minus">−</button><span>' + zsc_item.zsc_qty + '</span>' +
          '<button type="button" data-act="plus">+</button></div>' +
          '</div></div>' +
          '<button class="zsc_cart_del" type="button" data-act="del">删除</button>' +
          '</div>';
      }).join('');
      zsc_total();
      zsc_badge();
    }

    zsc_box.addEventListener('click', function (zsc_e) {
      var zsc_itemEl = zsc_e.target.closest('.zsc_cart_item');
      if (!zsc_itemEl) return;
      var zsc_id = Number(zsc_itemEl.dataset.id);
      var zsc_act = zsc_e.target.dataset.act;
      var zsc_hit = zsc_list.filter(function (zsc_x) { return zsc_x.zsc_id === zsc_id; })[0];
      if (!zsc_hit || !zsc_act) return;

      if (zsc_act === 'check') {
        zsc_selected[zsc_id] = !(zsc_selected[zsc_id] !== false);
        zsc_$('.zsc_check', zsc_itemEl).classList.toggle('zsc_checked', zsc_selected[zsc_id]);
        zsc_total();
      } else if (zsc_act === 'plus' || zsc_act === 'minus') {
        var zsc_newQty = zsc_hit.zsc_qty + (zsc_act === 'plus' ? 1 : -1);
        if (zsc_newQty < 1) zsc_newQty = 1;
        if (window.zsc_updateCartQty && zsc_hit.zsc_cart_id) {
          window.zsc_updateCartQty(zsc_hit.zsc_cart_id, zsc_newQty).then(function () {
            zsc_render();
          }).catch(function (zsc_err) {
            console.error('[购物车] 修改数量失败：', zsc_err.message);
            zsc_tip('修改数量失败');
          });
          return;
        }
        zsc_hit.zsc_qty = zsc_newQty;
        zsc_saveCart(zsc_list);
        zsc_render();
      } else if (zsc_act === 'del') {
        if (window.zsc_removeCartItems && zsc_hit.zsc_cart_id) {
          window.zsc_removeCartItems([zsc_hit.zsc_cart_id]).then(function () {
            delete zsc_selected[zsc_id];
            console.log('[购物车] 移除商品 ID：', zsc_id);
            zsc_tip('已移除商品');
            zsc_render();
          }).catch(function (zsc_err) {
            console.error('[购物车] 移除失败：', zsc_err.message);
            zsc_tip('移除失败');
          });
          return;
        }
        zsc_saveCart(zsc_list.filter(function (zsc_x) { return zsc_x.zsc_id !== zsc_id; }));
        delete zsc_selected[zsc_id];
        console.log('[购物车] 移除商品 ID：', zsc_id);
        zsc_tip('已移除商品');
        zsc_render();
      }
    });

    var zsc_allCheck = zsc_$('#zsc_cart_all_check');
    if (zsc_allCheck) {
      zsc_allCheck.addEventListener('click', function () {
        var zsc_on = !this.classList.contains('zsc_checked');
        zsc_list.forEach(function (zsc_item) { zsc_selected[zsc_item.zsc_id] = zsc_on; });
        zsc_render();
      });
    }

    var zsc_pay = zsc_$('#zsc_cart_pay');
    if (zsc_pay) {
      zsc_pay.addEventListener('click', function () {
        var zsc_ids = zsc_list.filter(function (zsc_item) {
          return zsc_selected[zsc_item.zsc_id] !== false;
        }).map(function (zsc_item) { return zsc_item.zsc_id; });
        if (!zsc_ids.length) { zsc_tip('请先选择商品'); return; }
        sessionStorage.setItem(ZSC_CHECKOUT_KEY, JSON.stringify(zsc_ids));
        console.log('[购物车] 去结算，商品 ID：', zsc_ids);
        location.href = 'order.html';
      });
    }

    var zsc_manage = zsc_$('#zsc_cart_manage');
    if (zsc_manage) {
      zsc_manage.addEventListener('click', function () { zsc_tip('点击商品右侧“删除”即可移除'); });
    }

    zsc_render();
  }

  /* ================= 登录页 ================= */
  function zsc_initLogin() {
    var zsc_form = zsc_$('#zsc_login_form');
    if (!zsc_form) return;

    var zsc_err = zsc_$('#zsc_login_err');

    zsc_form.addEventListener('submit', function (zsc_e) {
      zsc_e.preventDefault();
      var zsc_phone = zsc_$('#zsc_login_phone').value.trim();
      var zsc_pwd = zsc_$('#zsc_login_pwd').value;

      if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_err.textContent = '请输入正确的 11 位手机号'; return; }
      if (zsc_pwd.length < 6) { zsc_err.textContent = '密码不少于 6 位'; return; }
      if (!zsc_$('#zsc_login_agree').checked) { zsc_err.textContent = '请先阅读并同意用户协议'; return; }

      if (!window.zsc_api) { zsc_err.textContent = '后端服务未连接，请先启动 8601 服务'; return; }
      zsc_err.textContent = '';
      var zsc_submit = zsc_form.querySelector('button[type="submit"]');
      if (zsc_submit) zsc_submit.disabled = true;
      window.zsc_api.post('/user/login', { phone: zsc_phone, password: zsc_pwd }).then(function (zsc_data) {
        zsc_setUser({
          zsc_id: zsc_data.zsc_id,
          zsc_name: zsc_data.zsc_nickname,
          zsc_phone: zsc_data.zsc_phone,
          zsc_avatar: zsc_data.zsc_avatar,
          zsc_time: Date.now()
        });
        console.log('[登录] 成功：', zsc_data.zsc_nickname, zsc_phone);
        zsc_tip('登录成功');
        setTimeout(function () { location.href = 'profile.html'; }, 600);
      }).catch(function (zsc_err2) {
        zsc_err.textContent = zsc_err2.message;
        console.error('[登录] 失败：', zsc_err2.message);
      }).then(function () {
        if (zsc_submit) zsc_submit.disabled = false;
      });
    });

    ['#zsc_login_phone', '#zsc_login_pwd'].forEach(function (zsc_sel) {
      var zsc_el = zsc_$(zsc_sel);
      if (zsc_el) zsc_el.addEventListener('input', function () { zsc_err.textContent = ''; });
    });

    var zsc_forget = zsc_$('#zsc_login_forget');
    if (zsc_forget) {
      zsc_forget.addEventListener('click', function () { zsc_tip('演示项目：请联系客服重置密码'); });
    }

    var zsc_now = zsc_user();
    if (zsc_now) console.log('[登录] 当前已登录：', zsc_now.zsc_name);
  }

  /* ================= 注册页 ================= */
  function zsc_initRegister() {
    var zsc_form = zsc_$('#zsc_register_form');
    if (!zsc_form) return;

    var zsc_err = zsc_$('#zsc_register_err');
    var zsc_codeBtn = zsc_$('#zsc_register_code_btn');

    if (zsc_codeBtn) {
      zsc_codeBtn.addEventListener('click', function () {
        var zsc_phone = zsc_$('#zsc_register_phone').value.trim();
        if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_err.textContent = '请先输入正确的手机号'; return; }
        zsc_err.textContent = '';
        zsc_tip('验证码已发送（演示码 ' + ZSC_DEMO_CODE + '）');
        console.log('[注册] 验证码已发送至：', zsc_phone, '演示码：', ZSC_DEMO_CODE);
        var zsc_left = 60;
        zsc_codeBtn.disabled = true;
        zsc_codeBtn.textContent = zsc_left + 's';
        var zsc_timer = setInterval(function () {
          zsc_left -= 1;
          zsc_codeBtn.textContent = zsc_left + 's';
          if (zsc_left <= 0) {
            clearInterval(zsc_timer);
            zsc_codeBtn.disabled = false;
            zsc_codeBtn.textContent = '获取验证码';
          }
        }, 1000);
      });
    }

    zsc_form.addEventListener('submit', function (zsc_e) {
      zsc_e.preventDefault();
      var zsc_phone = zsc_$('#zsc_register_phone').value.trim();
      var zsc_code = zsc_$('#zsc_register_code').value.trim();
      var zsc_pwd = zsc_$('#zsc_register_pwd').value;
      var zsc_confirm = zsc_$('#zsc_register_confirm').value;

      if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_err.textContent = '请输入正确的 11 位手机号'; return; }
      if (zsc_code !== ZSC_DEMO_CODE) { zsc_err.textContent = '验证码不正确（演示码 ' + ZSC_DEMO_CODE + '）'; return; }
      if (zsc_pwd.length < 6) { zsc_err.textContent = '密码不少于 6 位'; return; }
      if (zsc_pwd !== zsc_confirm) { zsc_err.textContent = '两次输入的密码不一致'; return; }
      if (!zsc_$('#zsc_register_agree').checked) { zsc_err.textContent = '请先阅读并同意用户协议'; return; }

      if (!window.zsc_api) { zsc_err.textContent = '后端服务未连接，请先启动 8601 服务'; return; }
      zsc_err.textContent = '';
      var zsc_submit = zsc_form.querySelector('button[type="submit"]');
      if (zsc_submit) zsc_submit.disabled = true;
      var zsc_name = '京东用户' + zsc_phone.slice(-4);

      window.zsc_api.post('/user/register', {
        phone: zsc_phone,
        password: zsc_pwd,
        nickname: zsc_name
      }).then(function (zsc_data) {
        zsc_setUser({
          zsc_id: zsc_data.zsc_id,
          zsc_name: zsc_data.zsc_nickname,
          zsc_phone: zsc_data.zsc_phone,
          zsc_time: Date.now()
        });
        console.log('[注册] 注册成功：', zsc_data.zsc_nickname, zsc_phone);
        zsc_tip('注册成功，正在登录');
        setTimeout(function () { location.href = 'profile.html'; }, 700);
      }).catch(function (zsc_err2) {
        zsc_err.textContent = zsc_err2.message;
        console.error('[注册] 失败：', zsc_err2.message);
      }).then(function () {
        if (zsc_submit) zsc_submit.disabled = false;
      });
    });

    zsc_$$('#zsc_register_form input').forEach(function (zsc_el) {
      zsc_el.addEventListener('input', function () { zsc_err.textContent = ''; });
    });
  }

  /* ================= 个人中心 ================= */
  function zsc_initProfile() {
    var zsc_nameEl = zsc_$('#zsc_profile_name');
    if (!zsc_nameEl) return;

    var zsc_now = zsc_user();
    var zsc_meta = zsc_$('#zsc_profile_meta');
    var zsc_avatar = zsc_$('#zsc_profile_avatar');
    var zsc_userBox = zsc_$('#zsc_profile_user');

    if (zsc_now) {
      zsc_nameEl.textContent = zsc_now.zsc_name;
      zsc_meta.textContent = zsc_now.zsc_phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') + ' · PLUS 会员';
      zsc_avatar.textContent = zsc_now.zsc_name.slice(-2);
    } else {
      zsc_nameEl.textContent = '登录 / 注册';
      zsc_meta.textContent = '登录后享受更多会员权益';
      zsc_avatar.textContent = '京';
    }

    if (zsc_userBox) {
      zsc_userBox.addEventListener('click', function () {
        if (!zsc_user()) location.href = 'login.html';
      });
    }

    zsc_badge();
    console.log('[个人中心] 当前用户：', zsc_now ? zsc_now.zsc_name : '未登录');
  }

  /* ================= 设置页 ================= */
  function zsc_initSettings() {
    var zsc_logout = zsc_$('#zsc_logout');
    if (!zsc_logout) return;

    var zsc_now = zsc_user();
    var zsc_nameEl = zsc_$('#zsc_settings_name');
    var zsc_phoneEl = zsc_$('#zsc_settings_phone');
    var zsc_avatarEl = zsc_$('#zsc_settings_avatar');

    if (zsc_now) {
      if (zsc_nameEl) zsc_nameEl.textContent = zsc_now.zsc_name;
      if (zsc_phoneEl) zsc_phoneEl.textContent = zsc_now.zsc_phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
      if (zsc_avatarEl) zsc_avatarEl.textContent = '已登录';
    } else {
      if (zsc_nameEl) zsc_nameEl.textContent = '未登录';
      if (zsc_phoneEl) zsc_phoneEl.textContent = '未绑定';
      if (zsc_avatarEl) zsc_avatarEl.textContent = '未登录';
    }

    zsc_logout.addEventListener('click', function () {
      localStorage.removeItem(ZSC_USER_KEY);
      console.log('[设置] 已退出登录');
      zsc_tip('已退出登录');
      setTimeout(function () { location.href = 'login.html'; }, 600);
    });

    zsc_$$('.zsc_settings_item').forEach(function (zsc_item) {
      zsc_item.addEventListener('click', function () {
        if (zsc_item.querySelector('.zsc_dark_switch')) {
          zsc_tip('全站默认暗黑模式，已保持开启');
          return;
        }
        if (zsc_item.id) return;
        var zsc_label = zsc_item.textContent.trim().split(/\s+/)[0];
        zsc_tip('演示项目：' + zsc_label + ' 功能待接入');
        console.log('[设置] 点击设置项：', zsc_label);
      });
    });

    console.log('[设置] 当前用户：', zsc_now ? zsc_now.zsc_name : '未登录');
  }

  /* ================= 订单确认页 ================= */
  function zsc_initOrder() {
    var zsc_box = zsc_$('#zsc_order_items');
    if (!zsc_box) return;

    var zsc_empty = zsc_$('#zsc_order_empty');
    var zsc_main = zsc_$('#zsc_order_main');
    var zsc_bar = zsc_$('#zsc_order_bar');
    var zsc_all = zsc_cart();
    var zsc_ids = [];
    try { zsc_ids = JSON.parse(sessionStorage.getItem(ZSC_CHECKOUT_KEY)) || []; } catch (zsc_e) { zsc_ids = []; }
    if (!Array.isArray(zsc_ids)) zsc_ids = [];
    var zsc_items = zsc_ids.length ? zsc_all.filter(function (zsc_item) {
      return zsc_ids.indexOf(zsc_item.zsc_id) > -1;
    }) : zsc_all.slice();

    if (!zsc_items.length) {
      zsc_empty.style.display = 'block';
      zsc_main.style.display = 'none';
      zsc_bar.style.display = 'none';
      console.log('[订单确认] 没有待结算商品');
      return;
    }

    zsc_empty.style.display = 'none';
    var zsc_total = zsc_items.reduce(function (zsc_sum, zsc_item) {
      return zsc_sum + zsc_item.zsc_price * zsc_item.zsc_qty;
    }, 0);
    var zsc_count = zsc_items.reduce(function (zsc_sum, zsc_item) { return zsc_sum + zsc_item.zsc_qty; }, 0);
    zsc_$('#zsc_order_total').textContent = zsc_money(zsc_total);
    zsc_$('#zsc_order_count').textContent = zsc_count;

    var zsc_addrLink = zsc_$('#zsc_order_addr');
    var zsc_addr = zsc_defaultAddress();
    if (zsc_addr) {
      zsc_addrLink.href = 'address.html?from=order';
      zsc_addrLink.innerHTML = '<div class="zsc_checkout_addr_info">' +
        '<div class="zsc_checkout_addr_name">' + zsc_addr.zsc_name + '<span>' + zsc_phoneText(zsc_addr.zsc_phone) + '</span></div>' +
        '<div class="zsc_checkout_addr_line">' + zsc_addr.zsc_region + ' ' + zsc_addr.zsc_detail + '</div>' +
        '</div><span class="zsc_arrow">›</span>';
    } else {
      zsc_addrLink.href = 'address.html?from=order';
      zsc_addrLink.innerHTML = '<div class="zsc_checkout_addr_info">' +
        '<div class="zsc_checkout_addr_name">请选择收货地址</div>' +
        '<div class="zsc_checkout_addr_line">点击新增或选择收货地址</div>' +
        '</div><span class="zsc_arrow">›</span>';
    }

    zsc_box.innerHTML = zsc_items.map(function (zsc_item) {
      return '<div class="zsc_checkout_item">' +
        '<img src="' + zsc_item.zsc_img + '" alt="' + zsc_item.zsc_name + '">' +
        '<div class="zsc_checkout_item_info">' +
        '<div class="zsc_checkout_item_name">' + zsc_item.zsc_name + '</div>' +
        '<div class="zsc_checkout_item_meta"><span>数量 × ' + zsc_item.zsc_qty + '</span>' +
        '<b>' + zsc_moneyText(zsc_item.zsc_price * zsc_item.zsc_qty) + '</b></div>' +
        '</div></div>';
    }).join('');

    var zsc_payName = '在线支付';
    zsc_$$('.zsc_pay_way').forEach(function (zsc_btn) {
      zsc_btn.addEventListener('click', function () {
        zsc_payName = zsc_btn.dataset.pay;
        zsc_$$('.zsc_pay_way').forEach(function (zsc_x) {
          zsc_x.classList.toggle('zsc_active', zsc_x === zsc_btn);
        });
        console.log('[订单确认] 支付方式：', zsc_payName);
      });
    });

    var zsc_submit = zsc_$('#zsc_order_submit');
    zsc_submit.addEventListener('click', function () {
      var zsc_nowAddr = zsc_defaultAddress();
      if (!zsc_nowAddr) {
        zsc_tip('请先添加收货地址');
        setTimeout(function () { location.href = 'address.html?from=order'; }, 500);
        return;
      }

      if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }

      var zsc_orderedIds = zsc_items.map(function (zsc_item) { return zsc_item.zsc_id; });
      var zsc_cartIds = zsc_items.map(function (zsc_item) { return zsc_item.zsc_cart_id; }).filter(Boolean);
      var zsc_payload = {
        userId: zsc_uid(),
        payType: zsc_payName,
        items: zsc_items.map(function (zsc_item) {
          return { productId: zsc_item.zsc_id, qty: zsc_item.zsc_qty };
        })
      };

      zsc_submit.disabled = true;
      window.zsc_api.post('/order/create', zsc_payload).then(function (zsc_data) {
        var zsc_afterOrder = function () {
          sessionStorage.removeItem(ZSC_CHECKOUT_KEY);
          console.log('[订单确认] 下单成功：', zsc_data.zsc_no, '金额：', zsc_data.zsc_total, '收货人：', zsc_nowAddr.zsc_name);
          zsc_tip('下单成功');
          setTimeout(function () { location.href = 'orders.html?placed=1'; }, 700);
        };
        if (window.zsc_removeCartItems && zsc_cartIds.length) {
          window.zsc_removeCartItems(zsc_cartIds).then(zsc_afterOrder).catch(function (zsc_err) {
            console.error('[订单确认] 清理购物车失败：', zsc_err.message);
            zsc_afterOrder();
          });
        } else {
          zsc_saveCart(zsc_cart().filter(function (zsc_item) {
            return zsc_orderedIds.indexOf(zsc_item.zsc_id) === -1;
          }));
          zsc_afterOrder();
        }
      }).catch(function (zsc_err) {
        console.error('[订单确认] 下单失败：', zsc_err.message);
        zsc_tip('下单失败：' + zsc_err.message);
        zsc_submit.disabled = false;
      });
    });

    console.log('[订单确认] 待结算商品：', zsc_items.length, '件，合计：', zsc_total);
  }

  /* ================= 我的订单页 ================= */
  function zsc_initOrders() {
    var zsc_box = zsc_$('#zsc_orders_list');
    if (!zsc_box) return;

    var zsc_tabs = ['全部', '待付款', '待发货', '待收货', '已完成'];
    var zsc_active = zsc_param('status') || '全部';
    if (zsc_tabs.indexOf(zsc_active) === -1) zsc_active = '全部';

    function zsc_renderTabs() {
      zsc_$('#zsc_orders_tabs').innerHTML = zsc_tabs.map(function (zsc_t) {
        return '<button class="zsc_orders_tab' + (zsc_t === zsc_active ? ' zsc_active' : '') + '" type="button" data-tab="' + zsc_t + '">' + zsc_t + '</button>';
      }).join('');
    }

    function zsc_actions(zsc_order) {
      if (zsc_order.zsc_status === '待付款') {
        return '<button type="button" data-act="cancel">取消订单</button>' +
          '<button type="button" class="zsc_primary" data-act="pay">去支付</button>';
      }
      if (zsc_order.zsc_status === '待发货') {
        return '<button type="button" data-act="remind">提醒发货</button>';
      }
      if (zsc_order.zsc_status === '待收货') {
        return '<button type="button" data-act="remind">查看物流</button>' +
          '<button type="button" class="zsc_primary" data-act="receive">确认收货</button>';
      }
      return '<button type="button" class="zsc_primary" data-act="rebuy">再次购买</button>';
    }

    function zsc_renderList() {
      var zsc_list = zsc_orders();
      if (zsc_active !== '全部') {
        zsc_list = zsc_list.filter(function (zsc_order) { return zsc_order.zsc_status === zsc_active; });
      }
      if (!zsc_list.length) {
        zsc_box.innerHTML = '<div class="zsc_empty">暂无相关订单</div>';
      } else {
        zsc_box.innerHTML = zsc_list.map(function (zsc_order) {
          var zsc_imgs = zsc_order.zsc_items.slice(0, 4).map(function (zsc_item) {
            return '<img src="' + zsc_item.zsc_img + '" alt="' + zsc_item.zsc_name + '">';
          }).join('');
          if (zsc_order.zsc_items.length > 4) {
            zsc_imgs += '<span class="zsc_order_goods_more">+' + (zsc_order.zsc_items.length - 4) + '</span>';
          }
          var zsc_qty = zsc_order.zsc_items.reduce(function (zsc_sum, zsc_item) { return zsc_sum + zsc_item.zsc_qty; }, 0);
          return '<article class="zsc_order_card" data-no="' + zsc_order.zsc_no + '">' +
            '<div class="zsc_order_card_head"><span>' + zsc_order.zsc_time + ' · ' + zsc_order.zsc_no + '</span>' +
            '<span class="zsc_order_status">' + zsc_order.zsc_status + '</span></div>' +
            '<div class="zsc_order_goods">' + zsc_imgs + '</div>' +
            '<div class="zsc_order_card_foot"><span>共 ' + zsc_qty + ' 件</span>' +
            '<span>合计 <b>' + zsc_moneyText(zsc_order.zsc_total) + '</b></span></div>' +
            '<div class="zsc_order_actions">' + zsc_actions(zsc_order) + '</div>' +
            '</article>';
        }).join('');
      }
      console.log('[我的订单] 筛选：', zsc_active, '订单数：', zsc_list.length);
    }

    zsc_$('#zsc_orders_tabs').addEventListener('click', function (zsc_e) {
      var zsc_btn = zsc_e.target.closest('.zsc_orders_tab');
      if (!zsc_btn) return;
      zsc_active = zsc_btn.dataset.tab;
      history.replaceState(null, '', zsc_active === '全部' ? 'orders.html' : 'orders.html?status=' + encodeURIComponent(zsc_active));
      zsc_renderTabs();
      zsc_renderList();
    });

    zsc_box.addEventListener('click', function (zsc_e) {
      var zsc_btn = zsc_e.target.closest('button[data-act]');
      if (!zsc_btn) return;
      var zsc_card = zsc_e.target.closest('.zsc_order_card');
      var zsc_no = zsc_card.dataset.no;
      var zsc_act = zsc_btn.dataset.act;
      var zsc_ordersList = zsc_orders();
      var zsc_order = zsc_ordersList.filter(function (zsc_x) { return zsc_x.zsc_no === zsc_no; })[0];
      if (!zsc_order) return;

      if (zsc_act === 'pay' || zsc_act === 'cancel' || zsc_act === 'receive') {
        if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }
        var zsc_newStatus = zsc_act === 'pay' ? '待发货' : '已完成';
        var zsc_request = zsc_act === 'cancel'
          ? window.zsc_api.post('/order/cancel', { orderNo: zsc_no, userId: zsc_uid() })
          : window.zsc_api.post('/order/status', { orderNo: zsc_no, userId: zsc_uid(), status: zsc_newStatus });
        zsc_request.then(function () {
          if (zsc_act === 'cancel') {
            zsc_orderCache = zsc_ordersList.filter(function (zsc_x) { return zsc_x.zsc_no !== zsc_no; });
          } else {
            zsc_order.zsc_status = zsc_newStatus;
          }
          zsc_tip(zsc_act === 'pay' ? '支付成功，等待发货' : (zsc_act === 'receive' ? '已确认收货' : '订单已取消'));
          console.log('[我的订单] 操作成功：', zsc_act, zsc_no);
          zsc_renderTabs();
          zsc_renderList();
        }).catch(function (zsc_err) {
          console.error('[我的订单] 操作失败：', zsc_err.message);
          zsc_tip('操作失败：' + zsc_err.message);
        });
        return;
      } else if (zsc_act === 'remind') {
        zsc_tip(zsc_order.zsc_status === '待收货' ? '物流：商品已到达北京朝阳分拣中心' : '已提醒商家尽快发货');
        return;
      } else if (zsc_act === 'rebuy') {
        zsc_order.zsc_items.forEach(function (zsc_item) {
          if (window.zsc_addToCart) window.zsc_addToCart(zsc_item.zsc_id, zsc_item.zsc_qty);
        });
        zsc_tip('已加入购物车');
        console.log('[我的订单] 再次购买：', zsc_no);
        setTimeout(function () { location.href = 'cart.html'; }, 700);
        return;
      }
      zsc_renderTabs();
      zsc_renderList();
    });

    zsc_renderTabs();
    zsc_renderList();
  }

  /* ================= 收货地址页 ================= */
  function zsc_initAddress() {
    var zsc_box = zsc_$('#zsc_addr_list');
    if (!zsc_box) return;

    var zsc_from = zsc_param('from');
    var zsc_form = zsc_$('#zsc_addr_form');
    var zsc_addBtn = zsc_$('#zsc_addr_add');

    function zsc_render() {
      var zsc_list = zsc_addresses();
      zsc_box.innerHTML = zsc_list.length ? zsc_list.map(function (zsc_a) {
        return '<div class="zsc_addr' + (zsc_a.zsc_default ? ' zsc_active' : '') + '" data-id="' + zsc_a.zsc_id + '">' +
          '<div class="zsc_addr_head">' + zsc_a.zsc_name + '<span>' + zsc_phoneText(zsc_a.zsc_phone) + '</span>' +
          (zsc_a.zsc_default ? '<em class="zsc_addr_default">默认</em>' : '') + '</div>' +
          '<div class="zsc_addr_detail">' + zsc_a.zsc_region + ' ' + zsc_a.zsc_detail + '</div>' +
          '<div class="zsc_addr_actions">' +
          (zsc_a.zsc_default ? '' : '<button type="button" data-act="default">设为默认</button>') +
          '<button type="button" class="zsc_primary" data-act="use">使用该地址</button>' +
          '<button type="button" data-act="del">删除</button>' +
          '</div></div>';
      }).join('') : '<div class="zsc_empty">还没有收货地址，请在下方新增</div>';
      console.log('[收货地址] 共', zsc_list.length, '条');
    }

    zsc_box.addEventListener('click', function (zsc_e) {
      var zsc_btn = zsc_e.target.closest('button[data-act]');
      if (!zsc_btn) return;
      var zsc_card = zsc_e.target.closest('.zsc_addr');
      var zsc_id = Number(zsc_card.dataset.id);
      var zsc_act = zsc_btn.dataset.act;
      var zsc_list = zsc_addresses();
      var zsc_hit = zsc_list.filter(function (zsc_a) { return zsc_a.zsc_id === zsc_id; })[0];
      if (!zsc_hit) return;

      if (zsc_act === 'del') {
        if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }
        window.zsc_api.post('/address/delete', { id: zsc_id, userId: zsc_uid() }).then(function () {
          zsc_tip('地址已删除');
          console.log('[收货地址] 删除地址 ID：', zsc_id);
          return zsc_refreshAddresses();
        }).then(zsc_render).catch(function (zsc_err) {
          console.error('[收货地址] 删除失败：', zsc_err.message);
          zsc_tip('删除失败：' + zsc_err.message);
        });
        return;
      }

      if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }
      window.zsc_api.post('/address/default', { id: zsc_id, userId: zsc_uid() }).then(function () {
        console.log('[收货地址] 选择地址 ID：', zsc_id, zsc_hit.zsc_region);
        zsc_tip(zsc_act === 'default' ? '已设为默认地址' : '已选择该地址');
        return zsc_refreshAddresses();
      }).then(function () {
        if (zsc_act === 'use' && zsc_from === 'order') {
          setTimeout(function () { location.href = 'order.html'; }, 500);
          return;
        }
        zsc_render();
      }).catch(function (zsc_err) {
        console.error('[收货地址] 设置失败：', zsc_err.message);
        zsc_tip('设置失败：' + zsc_err.message);
      });
    });

    if (zsc_addBtn) {
      zsc_addBtn.addEventListener('click', function () {
        zsc_form.style.display = zsc_form.style.display === 'block' ? 'none' : 'block';
      });
    }

    if (zsc_form) {
      zsc_form.addEventListener('submit', function (zsc_e) {
        zsc_e.preventDefault();
        var zsc_name = zsc_$('#zsc_addr_name').value.trim();
        var zsc_phone = zsc_$('#zsc_addr_phone').value.trim();
        var zsc_region = zsc_$('#zsc_addr_region').value.trim();
        var zsc_detail = zsc_$('#zsc_addr_detail').value.trim();

        if (!zsc_name) { zsc_tip('请输入收货人姓名'); return; }
        if (!/^1[3-9]\d{9}$/.test(zsc_phone)) { zsc_tip('请输入正确的手机号'); return; }
        if (!zsc_region) { zsc_tip('请输入省市区'); return; }
        if (!zsc_detail) { zsc_tip('请输入详细地址'); return; }

        if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }
        window.zsc_api.post('/address/add', {
          userId: zsc_uid(),
          name: zsc_name,
          phone: zsc_phone,
          region: zsc_region,
          detail: zsc_detail,
          isDefault: zsc_addresses().length === 0
        }).then(function () {
          zsc_form.reset();
          zsc_form.style.display = 'none';
          zsc_tip('地址已保存');
          console.log('[收货地址] 新增地址：', zsc_name, zsc_region);
          return zsc_refreshAddresses();
        }).then(zsc_render).catch(function (zsc_err) {
          console.error('[收货地址] 保存失败：', zsc_err.message);
          zsc_tip('保存失败：' + zsc_err.message);
        });
      });
    }

    zsc_render();
  }

  /* ================= 启动 ================= */
  function zsc_bootCategory() {
    if (!window.zsc_api) { zsc_initCategory(); return; }
    window.zsc_api.get('/category/list').then(function (zsc_data) {
      window.zsc_categories = zsc_data;
      console.log('[分类] 接口返回', zsc_data.length, '个一级分类');
      zsc_initCategory();
    }).catch(function (zsc_err) {
      console.error('[分类] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_initCategory();
    });
  }

  function zsc_bootList() {
    if (!window.zsc_api) { zsc_initList(); return; }
    window.zsc_api.get('/product/list').then(function (zsc_data) {
      window.zsc_products = zsc_data;
      console.log('[列表] 接口返回', zsc_data.length, '件商品');
      zsc_initList();
    }).catch(function (zsc_err) {
      console.error('[列表] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_initList();
    });
  }

  function zsc_bootDetail() {
    if (!window.zsc_api) { zsc_initDetail(); return; }
    var zsc_id = Number(zsc_param('id')) || 1;
    window.zsc_api.get('/product/detail', { id: zsc_id }).then(function (zsc_data) {
      window.zsc_products = [zsc_data];
      zsc_initDetail();
    }).catch(function (zsc_err) {
      console.error('[详情] 接口加载失败，使用本地数据：', zsc_err.message);
      zsc_initDetail();
    });
  }

  function zsc_escapeHtml(zsc_str) {
    return String(zsc_str == null ? '' : zsc_str).replace(/[&<>"']/g, function (zsc_ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[zsc_ch];
    });
  }

  function zsc_initAiChat() {
    var zsc_box = zsc_$('#zsc_ai_chat');
    var zsc_input = zsc_$('#zsc_ai_input');
    var zsc_sendBtn = zsc_$('#zsc_ai_send');
    if (!zsc_box || !zsc_input || !zsc_sendBtn) return;

    var zsc_history = [{
      role: 'assistant',
      content: '你好，我是京东 AI 导购。可以告诉我预算和使用场景，我会帮你挑商品、比价格。'
    }];
    var zsc_busy = false;

    function zsc_render() {
      var zsc_html = zsc_history.map(function (zsc_msg) {
        var zsc_isUser = zsc_msg.role === 'user';
        return '<div class="zsc_ai_msg ' + (zsc_isUser ? 'zsc_ai_msg_user' : 'zsc_ai_msg_ai') + '">' +
          '<i>' + (zsc_isUser ? '我' : 'AI') + '</i>' +
          '<div class="zsc_ai_bubble">' + zsc_escapeHtml(zsc_msg.content) + '</div></div>';
      }).join('');
      if (zsc_busy) {
        zsc_html += '<div class="zsc_ai_msg zsc_ai_msg_ai"><i>AI</i><div class="zsc_ai_bubble zsc_ai_loading">正在思考…</div></div>';
      }
      zsc_box.innerHTML = zsc_html;
      window.scrollTo(0, document.body.scrollHeight);
    }

    function zsc_ask(zsc_text) {
      zsc_text = String(zsc_text || '').trim();
      if (!zsc_text || zsc_busy) return;
      if (!window.zsc_api) { zsc_tip('后端服务未连接，请先启动 8601 服务'); return; }

      zsc_history.push({ role: 'user', content: zsc_text });
      zsc_busy = true;
      zsc_input.value = '';
      zsc_sendBtn.disabled = true;
      zsc_render();
      console.log('[AI 导购] 提问：', zsc_text);

      window.zsc_api.post('/llm/chat', { messages: zsc_history.slice(-10) }).then(function (zsc_data) {
        zsc_history.push({ role: 'assistant', content: zsc_data.zsc_text || 'AI 暂时没有回复，请换个问法试试。' });
        console.log('[AI 导购] 回复：', zsc_data.zsc_text);
      }).catch(function (zsc_err) {
        console.error('[AI 导购] 调用失败：', zsc_err.message);
        zsc_history.push({ role: 'assistant', content: '抱歉，AI 服务暂时不可用：' + zsc_err.message });
        zsc_tip('AI 回复失败');
      }).then(function () {
        zsc_busy = false;
        zsc_sendBtn.disabled = false;
        zsc_render();
        zsc_input.focus();
      });
    }

    zsc_sendBtn.addEventListener('click', function () { zsc_ask(zsc_input.value); });
    zsc_input.addEventListener('keydown', function (zsc_e) {
      if (zsc_e.key === 'Enter') {
        zsc_e.preventDefault();
        zsc_ask(zsc_input.value);
      }
    });
    zsc_$$('#zsc_ai_chips .zsc_ai_chip').forEach(function (zsc_chip) {
      zsc_chip.addEventListener('click', function () { zsc_ask(zsc_chip.dataset.text); });
    });

    zsc_render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var zsc_page = document.body.dataset.page;
    if (zsc_page === 'category') zsc_bootCategory();
    else if (zsc_page === 'list') zsc_bootList();
    else if (zsc_page === 'detail') zsc_bootDetail();
    else if (zsc_page === 'cart') zsc_loadCart().then(zsc_initCart);
    else if (zsc_page === 'login') zsc_initLogin();
    else if (zsc_page === 'register') zsc_initRegister();
    else if (zsc_page === 'profile') zsc_initProfile();
    else if (zsc_page === 'settings') zsc_initSettings();
    else if (zsc_page === 'order') Promise.all([zsc_loadCart(), zsc_refreshAddresses()]).then(zsc_initOrder);
    else if (zsc_page === 'orders') zsc_refreshOrders().then(zsc_initOrders);
    else if (zsc_page === 'address') zsc_refreshAddresses().then(zsc_initAddress);
    else if (zsc_page === 'ai') zsc_initAiChat();
    zsc_badge();
  });
})();
