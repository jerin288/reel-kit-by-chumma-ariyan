// Shims so the host's canvas puppet runs inside this SVG renderer (no VO: mouth flaps while headline words appear)
const TAU=Math.PI*2, D2R=Math.PI/180, ASSETS=[], IMG={};
function fillRR(K,x,y,w,h,r,fill){K.beginPath();K.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));K.fillStyle=fill;K.fill();}
const E={outBack:x=>{const c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)},outCubic:x=>1-Math.pow(1-x,3)};
function noise1(x){return Math.sin(x*1.7)*.6+Math.sin(x*3.1+1.3)*.4;}
function envAt(t){return 0;}
function visAt(t){
  const e=(window.PH||[]).find(([a,b])=>t>=a&&t<b); if(!e) return {mouth:0};
  const [a,b,lines]=e; const n=lines.join(' ').split(' ').length; const span=Math.min(b-a-.3,Math.max(.6,(b-a)*.65));
  if(t>a+span+.1) return {mouth:0};
  return {mouth:Math.max(0,Math.sin((t-a)*17))*.85};
}
// brand/logo.png (path from BRAND.logo). render.py waits for kjImgOK, so a missing logo must not block it.
(function(){const im=new Image(); const ok=()=>{window.kjImgOK=true;}; im.onload=()=>{IMG.kjLogo=im; ok();}; im.onerror=ok;
  im.src=(window.BRAND_DIR||'../../brand/')+((window.BRAND||{}).logo||'logo.png');})();
