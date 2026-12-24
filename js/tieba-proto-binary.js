(function(){
var b=($response&&typeof $response.body!=="undefined")?$response.body:null;
if(b===null||typeof b==="undefined"){$done({});}
else{$done({body:b});}
})();