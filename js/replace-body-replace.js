(function(){
function dec(s){try{return decodeURIComponent(s);}catch(e){return s;}}
var arg="";
try{arg=(typeof $argument!=="undefined"&&$argument)?String($argument):"";}catch(e){arg="";}
var body=($response&&typeof $response.body!=="undefined")?$response.body:null;
if(body===null||typeof body==="undefined"){$done({});}
else{
  var src=String(body);
  var t=dec(arg).trim();
  var out=src;
  if(t){
    var cut=t.indexOf("->");
    if(cut>0){
      var left=t.slice(0,cut);
      var right=t.slice(cut+2);
      try{
        out=src.replace(new RegExp(left,"g"),right);
      }catch(e){
        if(src.indexOf(left)>=0){out=src.split(left).join(right);}
      }
    }
  }
  $done({body:out});
}
})();