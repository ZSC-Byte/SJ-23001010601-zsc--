/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：AI 导购对话与商品 AI 评价总结接口
*/
const zsc_llm = require('../services/zsc_llm');
const zsc_model = require('../models/zsc_models');
const zsc_utils = require('../utils/zsc_utils');

const ZSC_SYSTEM = '你是京东商城的 AI 导购助手。请用简洁友好的中文回答，' +
  '结合站内商品给出具体建议：CyberDog 2 仿生机器狗、昇腾 AI 训练芯片开发套件、6G 毫米波通信基站、' +
  '量子计算原型机、智能电动轿车、固态动力电池、GPU 计算服务器、AI 原生操作系统、低轨卫星通信终端。' +
  '推荐时说明价格和适用场景，不编造不存在的商品，不回答与购物无关的敏感内容。' +
  '回答控制在 200 字以内，不要使用 Markdown 标记。';

const zsc_reviewCache = new Map();

async function zsc_llmStatus(zsc_req, zsc_res) {
  zsc_utils.zsc_ok(zsc_res, {
    zsc_ready: zsc_llm.zsc_isReady(),
    zsc_model: zsc_llm.zsc_modelName(),
    zsc_provider: 'SiliconFlow'
  });
}

async function zsc_llmChat(zsc_req, zsc_res) {
  const zsc_body = zsc_req.body || {};
  const zsc_in = Array.isArray(zsc_body.messages) ? zsc_body.messages : [];
  const zsc_messages = zsc_in
    .filter(function (zsc_m) { return zsc_m && (zsc_m.role === 'user' || zsc_m.role === 'assistant') && zsc_m.content; })
    .slice(-10)
    .map(function (zsc_m) { return { role: zsc_m.role, content: String(zsc_m.content).slice(0, 2000) }; });

  if (!zsc_messages.length || zsc_messages[zsc_messages.length - 1].role !== 'user') {
    zsc_utils.zsc_fail(zsc_res, '请先输入要咨询的问题', 400);
    return;
  }

  try {
    const zsc_result = await zsc_llm.zsc_chat(
      [{ role: 'system', content: ZSC_SYSTEM }].concat(zsc_messages),
      { zsc_temperature: 0.7, zsc_maxTokens: 700 }
    );
    console.log('[AI 导购] 回复长度', zsc_result.zsc_text.length, '模型', zsc_result.zsc_model);
    zsc_utils.zsc_ok(zsc_res, {
      zsc_text: zsc_result.zsc_text,
      zsc_model: zsc_result.zsc_model,
      zsc_usage: zsc_result.zsc_usage
    });
  } catch (zsc_err) {
    console.error('[AI 导购] 调用失败：', zsc_err.message);
    zsc_utils.zsc_fail(zsc_res, zsc_llm.zsc_friendlyError(zsc_err.message), 502);
  }
}

async function zsc_llmReview(zsc_req, zsc_res) {
  const zsc_productId = Number((zsc_req.body || {}).productId);
  if (!zsc_productId) { zsc_utils.zsc_fail(zsc_res, '缺少商品 id', 400); return; }

  if (zsc_reviewCache.has(zsc_productId)) {
    zsc_utils.zsc_ok(zsc_res, { zsc_summary: zsc_reviewCache.get(zsc_productId), zsc_cached: true });
    return;
  }

  const zsc_product = await zsc_model.zsc_getProduct(zsc_productId);
  if (!zsc_product) { zsc_utils.zsc_fail(zsc_res, '商品不存在', 404); return; }

  const zsc_prompt = '请根据以下商品信息，用 60 到 90 个中文字生成一段客观的“AI 全网评”，' +
    '概括优点、适用人群和购买建议，不要使用 Markdown，不要分点。\n' +
    '商品：' + zsc_product.zsc_name + '\n价格：' +
    (zsc_product.zsc_flash ? zsc_product.zsc_flash_price : zsc_product.zsc_price) + ' 元\n' +
    '标签：' + (zsc_product.zsc_tags || '无') + '\n销量：' + zsc_product.zsc_sales;

  try {
    const zsc_result = await zsc_llm.zsc_chat(
      [{ role: 'user', content: zsc_prompt }],
      { zsc_temperature: 0.5, zsc_maxTokens: 220 }
    );
    const zsc_summary = zsc_result.zsc_text.trim();
    if (!zsc_summary) { zsc_utils.zsc_fail(zsc_res, 'AI 未返回内容，请重试', 502); return; }
    zsc_reviewCache.set(zsc_productId, zsc_summary);
    console.log('[AI 评价] 商品', zsc_productId, '生成总结：', zsc_summary.slice(0, 60));
    zsc_utils.zsc_ok(zsc_res, { zsc_summary: zsc_summary, zsc_cached: false, zsc_model: zsc_result.zsc_model });
  } catch (zsc_err) {
    console.error('[AI 评价] 调用失败：', zsc_err.message);
    zsc_utils.zsc_fail(zsc_res, zsc_llm.zsc_friendlyError(zsc_err.message), 502);
  }
}

module.exports = { zsc_llmStatus, zsc_llmChat, zsc_llmReview };
