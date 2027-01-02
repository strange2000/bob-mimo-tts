var DEFAULT_MIMO_ENDPOINT = 'https://api.xiaomimimo.com/v1/chat/completions';
var DEFAULT_LOCAL_ENDPOINT = 'http://127.0.0.1:18765/v1/chat/completions';

function serviceError(type, message, addition) {
  return {
    type: type || 'unknown',
    message: message || '未知错误',
    addition: addition
  };
}

function supportLanguages() {
  return [
    'auto', 'zh-Hans', 'zh-Hant', 'en', 'ja', 'ko', 'fr', 'de', 'es',
    'it', 'pt', 'ru', 'vi', 'th', 'id', 'ms', 'tr', 'hi'
  ];
}

function isLocalHostUrl(url) {
  var m = String(url || '').match(/^https?:\/\/([^\/:?#]+)/i);
  var host = m ? m[1].toLowerCase() : '';
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function appendChatCompletionsPath(url) {
  var trimmed = String(url || '').replace(/\/+$/, '');
  if (/\/v1\/chat\/completions$/i.test(trimmed)) return trimmed;
  if (/\/v1$/i.test(trimmed)) return trimmed + '/chat/completions';
  var m = trimmed.match(/^(https?:\/\/[^\/]+)(\/.*)?$/i);
  if (m && (!m[2] || m[2] === '/')) {
    return m[1] + '/v1/chat/completions';
  }
  return trimmed;
}

function normalizeEndpoint(raw, defaultEndpoint) {
  var endpoint = raw ? String(raw).trim() : '';
  if (!endpoint) return defaultEndpoint;
  var m = endpoint.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/(.*)$/);
  var resolved;
  if (!m) {
    var bareHost = endpoint.split(/[\/:?#]/)[0].toLowerCase();
    var scheme = (bareHost === 'localhost' || bareHost === '127.0.0.1') ? 'http' : 'https';
    resolved = scheme + '://' + endpoint;
  } else {
    var proto = m[1].toLowerCase();
    var rest = m[2];
    if (proto === 'https') {
      resolved = 'https://' + rest;
    } else if (proto === 'http') {
      var host = rest.split(/[\/:?#]/)[0].toLowerCase();
      resolved = (host === 'localhost' || host === '127.0.0.1')
        ? 'http://' + rest
        : 'https://' + rest;
    } else {
      resolved = 'https://' + rest;
    }
  }
  return appendChatCompletionsPath(resolved);
}

// 说明：不实现 pluginTimeoutInterval()，该 API 需要 Bob 1.6.0+。
// Bob 0.10.3 使用默认 60 秒超时，因此下方 $http.request 的 timeout 设为 55 秒（单位：秒）。

function tts(query, completion) {
  var text = query && query.text ? String(query.text) : '';
  if (!text.trim()) {
    completion({ error: serviceError('param', '待合成文本为空') });
    return;
  }

  var mode = ($option.provider && String($option.provider).trim().toLowerCase()) || 'mimo';
  var rawEndpoint = $option.endpoint ? String($option.endpoint).trim() : '';
  var url;
  if (mode === 'local') {
    var useRaw = (rawEndpoint && !/api\.xiaomimimo\.com/i.test(rawEndpoint)) ? rawEndpoint : '';
    url = normalizeEndpoint(useRaw, DEFAULT_LOCAL_ENDPOINT);
  } else if (mode === 'custom') {
    url = normalizeEndpoint(rawEndpoint, DEFAULT_MIMO_ENDPOINT);
  } else {
    url = DEFAULT_MIMO_ENDPOINT;
  }

  var isLocal = isLocalHostUrl(url);
  var apiKey = $option.apiKey ? String($option.apiKey).trim() : '';
  if (!apiKey && !isLocal) {
    completion({ error: serviceError('secretKey', '请先在插件设置中填写 MiMo API Key') });
    return;
  }

  var model = ($option.model && String($option.model).trim()) || 'mimo-v2.5-tts';
  var voice = ($option.voice && String($option.voice).trim()) || 'mimo_default';
  var format = $option.format ? String($option.format).trim() : 'mp3';
  if (format !== 'mp3' && format !== 'wav') format = 'mp3';

  var style = $option.style ? String($option.style).trim() : '';
  var messages = [];
  if (style) {
    messages.push({ role: 'user', content: style });
  }
  messages.push({ role: 'assistant', content: text });

  var requestBody = {
    model: model,
    messages: messages,
    audio: {
      format: format,
      voice: voice
    },
    stream: false
  };

  var headers = {
    'Content-Type': 'application/json'
  };
  if (apiKey) {
    headers['api-key'] = apiKey;
  }
  var queryLang = query && query.lang ? String(query.lang).trim() : '';
  if (isLocal && queryLang && queryLang.toLowerCase() !== 'auto') {
    headers['X-Koe-Lang'] = queryLang;
    requestBody.language = queryLang;
  }

  function netErrorText(err) {
    if (!err) return '未知网络错误';
    // Bob 1.8.0+ 结构：message / debugMessage；0.10.3 及更早：localizedDescription / localizedFailureReason
    return err.message || err.localizedDescription || err.localizedFailureReason ||
      (err.code !== undefined ? ('code ' + err.code) : String(err));
  }

  $http.request({
    method: 'POST',
    url: url,
    header: headers,
    body: requestBody,
    timeout: 55,
    handler: function (resp) {
      try {
        if (resp && resp.error) {
          var hint = isLocal ? '（请确认本地兼容服务如 Koe TTS Panel 已启动）' : '';
          completion({
            error: serviceError('network', '请求 MiMo TTS 失败' + hint + '：' + netErrorText(resp.error), {
              rawData: resp.rawData
            })
          });
          return;
        }

        var response = resp && resp.response ? resp.response : {};
        var status = response.statusCode || response.status || 200;
        var data = resp && resp.data;

        if (status < 200 || status >= 300) {
          var msg = (data && (data.message || (data.error && data.error.message))) || ('HTTP ' + status);
          completion({
            error: serviceError('network', 'MiMo TTS 返回 HTTP ' + status + '：' + msg, {
              rawData: resp && resp.rawData
            })
          });
          return;
        }

        if (!data || !data.choices || !data.choices.length) {
          completion({
            error: serviceError('api', 'MiMo TTS 返回数据中没有 choices', {
              rawData: resp && resp.rawData
            })
          });
          return;
        }

        var choice = data.choices[0];
        var audio = choice && choice.message && choice.message.audio;
        var base64 = audio && audio.data;
        if (!base64 || typeof base64 !== 'string') {
          completion({
            error: serviceError('api', 'MiMo TTS 返回数据中没有音频 base64', {
              rawData: resp && resp.rawData
            })
          });
          return;
        }

        base64 = base64.replace(/^data:audio\/[^;]+;base64,/i, '').replace(/\s+/g, '');
        if (!base64) {
          completion({
            error: serviceError('api', 'MiMo TTS 返回的音频 base64 为空', {
              rawData: resp && resp.rawData
            })
          });
          return;
        }

        // Bob（如 0.10.x）播放 base64 音频按 MP3 解码，若请求 mp3 但旧版服务端仍返回 WAV（RIFF 头），提前给出明确提示
        var returnedFmt = audio && audio.format ? String(audio.format).trim().toLowerCase() : '';
        if (format === 'mp3' && (returnedFmt === 'wav' || base64.indexOf('UklGR') === 0)) {
          var upgradeHint = isLocal
            ? '；请将 Koe TTS Panel 升级至 v0.2.0+（已内置纯 Rust MP3 编码）'
            : '';
          completion({
            error: serviceError('api', '服务端返回了 WAV 而非 MP3，Bob 可能无法播放' + upgradeHint, {
              rawData: resp && resp.rawData
            })
          });
          return;
        }

        completion({
          result: {
            type: 'base64',
            value: base64,
            raw: data
          }
        });
      } catch (e) {
        completion({
          error: serviceError('unknown', '解析 MiMo TTS 结果时出错：' + (e && e.message ? e.message : String(e)), {
            rawData: resp && resp.rawData
          })
        });
      }
    }
  });
}
