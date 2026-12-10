/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：管理员登录页脚本——登录校验、Token 保存与跳转后台
*/
(function () {
  'use strict';

  var zsc_apiBase = location.protocol === 'file:' ? 'http://localhost:8601/api' : '/api';
  var ZSC_ADMIN_TOKEN = 'zsc_admin_token';

  function zsc_$(zsc_sel) { return document.querySelector(zsc_sel); }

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

  // 已登录则直接进入后台，令牌失效则清除
  var zsc_token = localStorage.getItem(ZSC_ADMIN_TOKEN);
  if (zsc_token) {
    fetch(zsc_apiBase + '/admin/profile', { headers: { Authorization: 'Bearer ' + zsc_token } })
      .then(function (zsc_res) { return zsc_res.json(); })
      .then(function (zsc_json) {
        console.log('[管理员登录] 登录态校验：', zsc_json);
        if (zsc_json.code === 0) {
          location.replace('admin.html');
        } else {
          localStorage.removeItem(ZSC_ADMIN_TOKEN);
        }
      })
      .catch(function (zsc_err) {
        console.error('[管理员登录] 登录态校验失败：', zsc_err.message);
        localStorage.removeItem(ZSC_ADMIN_TOKEN);
      });
  }

  zsc_$('#zsc_admin_login_form').addEventListener('submit', function (zsc_e) {
    zsc_e.preventDefault();
    var zsc_btn = zsc_$('#zsc_admin_login_form button[type="submit"]');
    var zsc_username = zsc_$('#zsc_admin_login_user').value.trim();
    var zsc_password = zsc_$('#zsc_admin_login_pass').value;
    if (!zsc_username || !zsc_password) { zsc_toast('请输入账号和密码'); return; }
    zsc_btn.disabled = true;
    zsc_btn.textContent = '登录中…';
    fetch(zsc_apiBase + '/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: zsc_username, password: zsc_password })
    }).then(function (zsc_res) { return zsc_res.json(); }).then(function (zsc_json) {
      console.log('[管理员登录] 登录结果：', zsc_json);
      if (zsc_json.code !== 0) throw new Error(zsc_json.msg || '登录失败');
      localStorage.setItem(ZSC_ADMIN_TOKEN, zsc_json.data.zsc_token);
      location.replace('admin.html');
    }).catch(function (zsc_err) {
      console.error('[管理员登录] 登录失败：', zsc_err.message);
      zsc_toast(zsc_err.message);
      zsc_btn.disabled = false;
      zsc_btn.textContent = '登录';
    });
  });
})();
