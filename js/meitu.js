/*
 * Meitu VIP — Meitu / BeautyPlus / Meipai
 * Chạy kèm all-in-one.module (Shadowrocket)
 * Quét JSON trả về: bật cờ VIP, đẩy hạn dùng về 2099, tắt quảng cáo.
 */

var url = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : (($response && $response.url) || "");
var raw = ($response && typeof $response.body !== "undefined") ? $response.body : null;

if (!raw) {
  $done({});
}

var obj;
if (typeof raw === "object") {
  obj = raw;
} else {
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    $done({});
  }
}

var FAR_STR = "2099-12-31 23:59:59";
var FAR_MS = 4102444799000;
var FAR_SEC = 4102444799;
var VIP_LEVEL = 12;

/* khóa VIP trực tiếp: is_vip, vip_status, svip, member, premium, vip_flag */
var reFlag = /^(is_?)?(svip|vip|member|premium|pro)(_?(user|status|state|flag|valid|active|enabled|on|is_?vip))?$/i;

/* cấp bậc: vip_level, svip_grade, member_rank */
var reLevel = /^(svip|vip|member|premium)_?(level|level_no|grade|rank)$/i;

/* hạn dùng: vip_expire_time, svip_end_time, member_expiry */
var reExpire = /^(svip|vip|member|premium)_?(expire|expiry|expired|end|deadline|valid|due)_?(time|date|ts|timestamp|at|day|stamp|seconds)?$/i;

/* object cha thuộc về VIP: vip_info, svip_data, member_info */
var reVipParent = /^(svip|vip|member|premium)_?(info|data|detail|status|state)?$/i;
var reVipParentLoose = /(svip|vip|member|premium)/i;

/* con của object VIP: status / expire_time / level ... */
var reCtxFlag = /^(status|state|flag|valid|active|enabled|enable|is|is_?vip|is_?valid|is_?active)$/i;
var reCtxExpire = /^(expire|expiry|expired|end|deadline|valid|due)_?(time|date|ts|timestamp|at|day|stamp|seconds)?$/i;
var reCtxLevel = /^(level|level_no|grade|rank|tier)$/i;
var reCtxType = /^(type|vip_type|member_type)$/i;

/* quảng cáo */
var reAdObj = /^(ad|ads|ad_?info|ad_?list|ad_?data|ad_?config|ad_?unit|splash_?ad|banner_?ad|ad_?material)$/i;
var reAdFlag = /^(is_?|has_?|show_?|need_?)?(ad|ads)_?(show|display|enable|enabled|open|switch|flag|status|active)$/i;

var changed = 0;

function setFlag(node, key, v) {
  if (typeof v === "boolean") {
    if (v !== true) { node[key] = true; changed++; }
    return;
  }
  if (typeof v === "number") {
    if (v !== 1) { node[key] = 1; changed++; }
    return;
  }
  if (typeof v === "string") {
    var s = v.trim().toLowerCase();
    if (s === "0") { node[key] = "1"; changed++; }
    else if (s === "false") { node[key] = "true"; changed++; }
  }
}

function setLevel(node, key, v) {
  if (typeof v === "number") {
    if (v < VIP_LEVEL) { node[key] = VIP_LEVEL; changed++; }
    return;
  }
  if (typeof v === "string" && /^\d+$/.test(v.trim())) {
    if (parseInt(v, 10) < VIP_LEVEL) { node[key] = String(VIP_LEVEL); changed++; }
  }
}

function setExpire(node, key, v) {
  if (typeof v === "number") {
    var target = (v > 100000000000 || /_ms$|millis/i.test(key)) ? FAR_MS : FAR_SEC;
    if (v < target) { node[key] = target; changed++; }
    return;
  }
  if (typeof v === "string") {
    var s = v.trim();
    if (!s) { node[key] = FAR_STR; changed++; return; }
    if (/^\d+$/.test(s)) {
      var n = parseInt(s, 10);
      var t = n > 100000000000 ? FAR_MS : FAR_SEC;
      if (n < t) { node[key] = String(t); changed++; }
      return;
    }
    var y = s.match(/^(\d{4})/);
    if (y && parseInt(y[1], 10) < 2099) { node[key] = FAR_STR; changed++; }
  }
}

function walk(node, depth, vipCtx) {
  if (!node || typeof node !== "object" || depth > 14) return;

  if (Array.isArray(node)) {
    for (var i = 0; i < node.length; i++) walk(node[i], depth + 1, vipCtx);
    return;
  }

  var keys = Object.keys(node);
  for (var j = 0; j < keys.length; j++) {
    var k = keys[j];
    var v = node[k];

    var childVip = vipCtx || reVipParent.test(k) || reVipParentLoose.test(k);

    if (v === null || typeof v !== "object") {
      if (reExpire.test(k) || (childVip && reCtxExpire.test(k))) { setExpire(node, k, v); continue; }
      if (reLevel.test(k) || (childVip && reCtxLevel.test(k))) { setLevel(node, k, v); continue; }
      if (reFlag.test(k) || (childVip && reCtxFlag.test(k))) { setFlag(node, k, v); continue; }
      if (childVip && reCtxType.test(k) && typeof v === "number" && v === 0) { node[k] = 1; changed++; continue; }
      if (reAdFlag.test(k)) {
        if (v === true) { node[k] = false; changed++; continue; }
        if (typeof v === "number" && v !== 0) { node[k] = 0; changed++; continue; }
      }
    }

    if (v && typeof v === "object") {
      if (reAdObj.test(k)) {
        if (Array.isArray(v) ? v.length > 0 : Object.keys(v).length > 0) {
          node[k] = Array.isArray(v) ? [] : null;
          changed++;
          continue;
        }
      }
      walk(v, depth + 1, childVip);
    }
  }
}

walk(obj, 0, false);

if (changed > 0) {
  console.log("[Meitu VIP] " + url + " → " + changed + " field");
  $done({ body: JSON.stringify(obj) });
} else {
  $done({});
}
