(function(){
"use strict";
var D=document,B=D.body,$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))},one=function(s){return D.querySelector(s)};
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,fine=matchMedia("(pointer:fine)").matches;

var h=new Date().getHours();one("#greet").textContent=h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";

var rv=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");rv.unobserve(e.target)}})},{threshold:.1});
$(".rv").forEach(function(el){rv.observe(el)});

addEventListener("pointermove",function(e){B.style.setProperty("--gx",e.clientX+"px");B.style.setProperty("--gy",e.clientY+"px")},{passive:true});
$(".card").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-r.left+"px");c.style.setProperty("--my",e.clientY-r.top+"px")})});
$(".elastic").forEach(function(b){var s=1,v=0,t=1,on=0;
  function loop(){v+=(t-s)*.2;v*=.76;s+=v;b.style.transform="scale("+s.toFixed(3)+")";if(Math.abs(v)>.001||Math.abs(t-s)>.001)requestAnimationFrame(loop);else{on=0;b.style.transform=""}}
  function go(x){t=x;if(!on){on=1;requestAnimationFrame(loop)}}
  b.addEventListener("pointerenter",function(){go(1.05)});b.addEventListener("pointerleave",function(){go(1)});
  b.addEventListener("pointerdown",function(){go(.94)});b.addEventListener("pointerup",function(){go(1.05)})});

var cv=one("#fx"),cx=cv.getContext("2d"),W,H,dpr=Math.min(devicePixelRatio||1,1.5),flakes=[],parts=[],lastP=0;
function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
size();addEventListener("resize",size);
function flake(top){return{x:Math.random()*W,y:top?-10:Math.random()*H,r:Math.random()*2.2+.8,vy:Math.random()*.7+.3,ph:Math.random()*6.28,sw:Math.random()*.6+.2,c:Math.random()<.4?"168,216,255":"255,255,255",a:Math.random()*.45+.4}}
for(var i=0;i<(innerWidth<700?40:75);i++)flakes.push(flake(false));
function burst(x,y){if(reduced)return;for(var i=0;i<26;i++){var a=Math.random()*6.28,s=Math.random()*5+1.5;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,l:1,d:.02,r:Math.random()*2.4+1,c:["168,216,255","57,123,255","255,255,255","230,57,70"][i%4],g:.08})}}
if(fine&&!reduced)addEventListener("pointermove",function(e){var n=performance.now();if(n-lastP<45||parts.length>70)return;lastP=n;parts.push({x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*.8,vy:Math.random()*.6+.2,l:1,d:.03,r:Math.random()*1.8+.8,c:Math.random()<.5?"168,216,255":"57,123,255",g:0})},{passive:true});
function draw(t){cx.clearRect(0,0,W,H);
  if(!reduced)for(var i=0;i<flakes.length;i++){var f=flakes[i];f.y+=f.vy;f.x+=Math.sin(t/1400+f.ph)*f.sw;if(f.y>H+10){flakes[i]=flake(true);continue}cx.fillStyle="rgba("+f.c+","+f.a+")";cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
  for(var j=parts.length-1;j>=0;j--){var p=parts[j];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l-=p.d;if(p.l<=0){parts.splice(j,1);continue}cx.fillStyle="rgba("+p.c+","+p.l*.85+")";cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}
  requestAnimationFrame(draw)}
requestAnimationFrame(draw);

var toast=one("#toast"),tt;
function fb(t){var a=D.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0";B.appendChild(a);a.select();try{D.execCommand("copy")}catch(e){}a.remove()}
$("[data-ip]").forEach(function(b){b.addEventListener("click",function(){
  var ip=b.dataset.ip,o=b.dataset.o||b.textContent;b.dataset.o=o;
  var done=function(){b.textContent="Copiado!";b.classList.add("ok");setTimeout(function(){b.textContent=o;b.classList.remove("ok")},1800);toast.classList.add("show");clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove("show")},1900);var r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ip).then(done,function(){fb(ip);done()})}else{fb(ip);done()}})});

(function(){var pill=one("#viewsPill"),el=one("#views"),c=false;try{c=sessionStorage.getItem("mako_v")==="1"}catch(e){}
  fetch("/api/views",{method:c?"GET":"POST",cache:"no-store"}).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(d){
    if(typeof d.views!=="number")return;try{sessionStorage.setItem("mako_v","1")}catch(e){}
    pill.hidden=false;var t0=performance.now(),n=d.views;(function s(t){var p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-p,3))).toLocaleString("pt-BR");if(p<1)requestAnimationFrame(s)})(t0)}).catch(function(){})})();

$("[data-status]").forEach(function(s){var em=s.querySelector("em"),ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},9000);
  fetch("https://api.mcsrvstat.us/"+(s.dataset.status==="bedrock"?"bedrock/3/":"3/")+encodeURIComponent(s.dataset.host),{signal:ctl.signal}).then(function(r){return r.json()}).then(function(d){clearTimeout(to);var on=d&&d.online===true;s.classList.add(on?"on":"off");em.textContent=on?"Online":"Offline agora"}).catch(function(){em.textContent="Status indisponível"})});

})();
