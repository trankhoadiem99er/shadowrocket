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
    var cleaned=scrub(parsed);
    var text=JSON.stringify(cleaned);
    if(text.length<4){text=JSON.stringify(parsed);}
    $done({body:text});
  }
}
})();