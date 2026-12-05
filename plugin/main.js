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

// 说明：不实现 pluginTimeoutInterval()，该 API 需要 Bob 1.6.0+。
// Bob 0.10.3 使用默认 60 秒超时，因此下方 $http.request 的 timeout 设为 55 秒（单位：秒）。

function tts(query, completion) {
  var text = query && query.text ? String(query.text) : '';
  if (!text.trim()) {
    completion({ error: serviceError('param', '待合成文本为空') });
    return;
  }

  var apiKey = $option.apiKey ? String($option.apiKey).trim() : '';
  if (!apiKey) {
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

  function netErrorText(err) {
    if (!err) return '未知网络错误';
    // Bob 1.8.0+ 结构：message / debugMessage；0.10.3 及更早：localizedDescription / localizedFailureReason
    return err.message || err.localizedDescription || err.localizedFailureReason ||
      (err.code !== undefined ? ('code ' + err.code) : String(err));
  }

  $http.request({
    method: 'POST',
    url: 'https://api.xiaomimimo.com/v1/chat/completions',
    header: {
      'api-key': apiKey,
      'Content-Type': 'application/json'
    },
    body: requestBody,
    timeout: 55,
    handler: function (resp) {
      try {
        if (resp && resp.error) {
          completion({
            error: serviceError('network', '请求 MiMo TTS 失败：' + netErrorText(resp.error), {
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
