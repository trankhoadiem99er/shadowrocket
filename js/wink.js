/*
 * Wink 会员状态（本机响应改写）
 * 不联网、不上报、不写入任何账号标识；只改写本机收到的响应
 */

var DISPLAY_NAME = 'Wink会员';
var FUTURE_TIME = 4070908800000;

(function () {
  if (typeof $response === 'undefined' || !$response || !$response.body) {
    $done({});
    return;
  }

  var json;
  try {
    json = JSON.parse($response.body);
  } catch (e) {
    $done({});
    return;
  }

  if (!json || typeof json !== 'object') {
    $done({});
    return;
  }

  var src = (json.data && typeof json.data === 'object') ? json.data : {};
  var data = {};
  for (var k in src) {
    if (Object.prototype.hasOwnProperty.call(src, k)) {
      data[k] = src[k];
    }
  }

  data.is_vip = true;
  data.use_vip = true;
  data.vip_status = 1;
  data.have_valid_contract = true;
  data.account_type = 1;
  data.active_sub_type = 2;
  data.sub_type = 2;
  data.sub_type_name = '续期';
  data.derive_type = 1;
  data.derive_type_name = '普通会员';
  data.limit_type = 0;
  data.valid_time = FUTURE_TIME;
  data.expire_time = FUTURE_TIME;
  data.invalid_time = '';
  data.trial_period_invalid_time = '';
  data.current_order_invalid_time = '';
  data.active_promotion_status_list = [];
  data.ad_list = [];
  data.ads = [];
  data.membership = {
    id: 4,
    display_name: DISPLAY_NAME,
    level: 1,
    level_name: 'VIP'
  };

  json.data = data;
  if (typeof json.code === 'undefined') {
    json.code = 0;
  }
  if (typeof json.message === 'undefined') {
    json.message = 'ok';
  }

  $done({ body: JSON.stringify(json) });
})();
