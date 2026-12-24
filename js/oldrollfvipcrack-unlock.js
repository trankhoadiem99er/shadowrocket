(function(){
var ADK="ad ads adv advert adverts advertise advertisement advertisement adinfo adlist addata banner banners splash splashad splash_ad splashscreen popup popups promotion promotions promot marketing sponsor sponsored commercial startupad openad feedad insertad rewardad reward_ad interstitial preroll midroll postroll adsense adunit adunit_id adzone adconfig adswitch adinterval ad_switch ad_source adsource gdt mimo adslot ad_slot adgroup ad_group adrequest ad_request".split(" ");
function norm(k){
  if(typeof k!=="string"||!k){return "";}
  return k.replace(/([a-z0-9])([A-Z])/g,"$1_$2").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
}
function isAdKey(k){
  var s=norm(k);
  if(!s){return false;}
  if(ADK.indexOf(s)>=0){return true;}
  return /(^|_)(ads?|adv|advert|adverts|advertisement|advertisment|advertising|banner|banners|splash|popup|preroll|midroll|postroll)(_|$)/.test(s);
}
function adItem(o){
  if(!o||typeof o!=="object"){return false;}
  var keys=Object.keys(o);
  for(var i=0;i<keys.length;i++){
    var s=norm(keys[i]);
    if(/^(is_?ad|is_advert|is_advertisement|ad_type|adtype|ad_id|adid|ad_source|adsource|adurl|ad_url|is_promotion|is_sponsor|is_sponsored|is_commercial|isad)$/.test(s)){return true;}
  }
  return false;
}
function scrub(v){
  if(v===null||typeof v!=="object"){return v;}
  if(Object.prototype.toString.call(v)==="[object Array]"){
    var out=[];
    for(var i=0;i<v.length;i++){
      var it=v[i];
      if(it&&typeof it==="object"&&adItem(it)){continue;}
      out.push(scrub(it));
    }
    return out;
  }
  var r={};
  for(var k in v){
    if(!Object.prototype.hasOwnProperty.call(v,k)){continue;}
    if(isAdKey(k)){continue;}
    r[k]=scrub(v[k]);
  }
  return r;
}
var body=$response&&$response.body;
if(typeof body!=="string"||!body){$done({});}
else{
  var trimmed=body.replace(/^\uFEFF/,"").trim();
  var parsed=null;
  try{parsed=JSON.parse(trimmed);}catch(e){parsed=null;}
  if(parsed===null){$done({});}
  else{

var VIPK={is_vip:"b",vip:"b",vip_status:"b",is_vip_user:"b",vip_user:"b",isvip:"b",isvipuser:"b",is_svip:"b",svip:"b",is_svip_user:"b",is_premium:"b",premium:"b",ispremium:"b",premium_user:"b",is_pro:"b",is_pro_user:"b",ispro:"b",pro:"b",is_member:"b",member:"b",ismember:"b",is_subscribed:"b",issubscribed:"b",subscribed:"b",is_subscriber:"b",issubscriber:"b",is_forever:"b",forever_vip:"b",lifetime:"b",is_lifetime:"b",is_lifetime_user:"b",vip_level:"n",vip_type:"n",member_level:"n",membership_level:"n",svip_level:"n",premium_level:"n",grade:"n"};
var EXPK=/(^|_)(expire|expires|expiry|expired|expire_time|expire_at|expired_at|end_time|endtime|end_at|valid_until|valid_to|vip_end|vip_end_time|vip_expire|vip_expire_time|vip_expired_at|premium_end_time|expire_date|expire_day|expires_in)($|_)/;
function stamp(old){
  var base=Date.now();
  if(typeof old==="number"&&old>100000000000){return base+315360000000;}
  return Math.floor(base/1000)+315360000;
}
function boost(v){
  if(v===null||typeof v!=="object"){return v;}
  if(Object.prototype.toString.call(v)==="[object Array]"){
    for(var i=0;i<v.length;i++){v[i]=boost(v[i]);}
    return v;
  }
  for(var k in v){
    if(!Object.prototype.hasOwnProperty.call(v,k)){continue;}
    var n=norm(k);
    if(VIPK[n]){
      var cur=v[k];
      if(VIPK[n]==="b"){
        if(typeof cur==="boolean"||cur===null||typeof cur==="undefined"){v[k]=true;}
        else if(typeof cur==="number"){v[k]=cur>0?cur:1;}
        else if(typeof cur==="string"){v[k]=(/^(0|false|null|none|no|off|)$/i.test(cur.trim()))?"1":cur;}
      }else{
        if(typeof cur==="number"){v[k]=cur<9?9:cur;}
        else if(typeof cur==="string"){
          if(/^\d+$/.test(cur.trim())){v[k]=(Number(cur)<9)?9:Number(cur);}
          else if(/^(0|false|null|none|no|off|free|basic|none|)$/i.test(cur.trim())){v[k]="9";}
        }else if(typeof cur==="boolean"){v[k]=true;}
      }
      continue;
    }
    if(EXPK.test(n)&&(typeof v[k]==="number"||typeof v[k]==="string")){
      var raw=v[k];
      var num=typeof raw==="number"?raw:Number(String(raw).trim());
      if(!isNaN(num)&&num>=0&&num<4102444800){v[k]=stamp(num);}
      continue;
    }
    v[k]=boost(v[k]);
  }
  return v;
}

    var cleaned=boost(scrub(parsed));
    var text=JSON.stringify(cleaned);
    if(text.length<4){text=JSON.stringify(parsed);}
    $done({body:text});
  }
}
})();