/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  说明：硅基流动 LLM 服务封装——OpenAI 兼容 chat/completions，Key 仅从环境变量读取
*/
const zsc_https = require('https');

const zsc_config = {
  zsc_key: process.env.SILICONFLOW_API_KEY || '',
  zsc_baseUrl: process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1',
  zsc_model: process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash'
};

function zsc_maskKey(zsc_key) {
  if (!zsc_key) return '(未配置)';
  if (zsc_key.length <= 10) return zsc_key.slice(0, 4) + '...';
  return zsc_key.slice(0, 4) + '...' + zsc_key.slice(-4);
}

function zsc_requestChat(zsc_payload) {
  return new Promise((zsc_resolve, zsc_reject) => {
    if (!zsc_config.zsc_key) { zsc_reject(new Error('SILICONFLOW_API_KEY 未配置')); return; }
    const zsc_url = new URL(zsc_config.zsc_baseUrl + '/chat/completions');
    const zsc_body = JSON.stringify(zsc_payload);

    console.log('[LLM请求] model=' + zsc_payload.model + ' key=' + zsc_maskKey(zsc_config.zsc_key));
    console.log('[LLM请求] messages=' + JSON.stringify(zsc_payload.messages).slice(0, 2000));

    const zsc_req = zsc_https.request({
      method: 'POST',
      hostname: zsc_url.hostname,
      port: 443,
      path: zsc_url.pathname,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(zsc_body),
        'Authorization': 'Bearer ' + zsc_config.zsc_key
      },
      timeout: Number(process.env.AI_TIMEOUT) || 120000
    }, (zsc_res) => {
      let zsc_data = '';
      zsc_res.on('data', (zsc_chunk) => { zsc_data += zsc_chunk; });
      zsc_res.on('end', () => {
        console.log('[LLM响应] status=' + zsc_res.statusCode + ' body=' + zsc_data.slice(0, 2000));
        try {
          const zsc_json = JSON.parse(zsc_data || '{}');
          if (zsc_res.statusCode >= 200 && zsc_res.statusCode < 300) {
            zsc_resolve(zsc_json);
          } else {
            const zsc_msg = (zsc_json.error && zsc_json.error.message) || zsc_json.message || ('HTTP ' + zsc_res.statusCode);
            zsc_reject(new Error('HTTP ' + zsc_res.statusCode + ': ' + zsc_msg));
          }
        } catch (zsc_e) {
          zsc_reject(new Error('响应解析失败：' + zsc_data.slice(0, 200)));
        }
      });
    });

    zsc_req.on('timeout', () => { zsc_req.destroy(); zsc_reject(new Error('timeout')); });
    zsc_req.on('error', (zsc_err) => { zsc_reject(new Error(zsc_err.message)); });
    zsc_req.write(zsc_body);
    zsc_req.end();
  });
}

async function zsc_chat(zsc_messages, zsc_opts) {
  zsc_opts = zsc_opts || {};
  const zsc_payload = {
    model: zsc_opts.zsc_model || zsc_config.zsc_model,
    messages: zsc_messages,
    stream: false
  };
  if (typeof zsc_opts.zsc_temperature === 'number') zsc_payload.temperature = zsc_opts.zsc_temperature;
  if (typeof zsc_opts.zsc_maxTokens === 'number') zsc_payload.max_tokens = zsc_opts.zsc_maxTokens;

  const zsc_raw = await zsc_requestChat(zsc_payload);
  const zsc_choice = (zsc_raw.choices && zsc_raw.choices[0]) || {};
  const zsc_message = zsc_choice.message || {};
  return {
    zsc_text: zsc_message.content || zsc_message.reasoning_content || '',
    zsc_model: zsc_raw.model || zsc_payload.model,
    zsc_usage: zsc_raw.usage || null
  };
}

function zsc_friendlyError(zsc_msg) {
  if (/401|Unauthorized|invalid.*key|Token is invalid|model_not_found|does not exist/i.test(zsc_msg)) {
    return 'API Key 或模型配置无效，请检查 backend/.env';
  }
  if (/ENOTFOUND|ECONNREFUSED|network/i.test(zsc_msg)) return '网络无法连接 AI 服务，请检查网络';
  if (/timeout/i.test(zsc_msg)) return 'AI 服务响应超时，请稍后重试';
  return 'AI 服务暂时不可用：' + zsc_msg;
}

function zsc_isReady() {
  return Boolean(zsc_config.zsc_key);
}

function zsc_modelName() {
  return zsc_config.zsc_model;
}

module.exports = { zsc_chat, zsc_friendlyError, zsc_isReady, zsc_modelName };
