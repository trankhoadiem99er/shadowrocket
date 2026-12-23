/*
 * Nicegram 会员校验（本机响应改写）
 * 不联网、不上报，只在本机返回校验通过的结果
 */

(function () {
  var payload = '{"data":{"premiumAccess":true}}';
  var headers = { 'Content-Type': 'application/json' };

  if (typeof $httpClient !== 'undefined') {
    $done({
      response: { status: 200, headers: headers, body: payload }
    });
    return;
  }

  if (typeof $task !== 'undefined') {
    $done({
      status: 'HTTP/1.1 200 OK',
      headers: headers,
      body: payload
    });
    return;
  }

  $done({ status: 200, headers: headers, body: payload });
})();
