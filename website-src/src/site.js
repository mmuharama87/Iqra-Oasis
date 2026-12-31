// Header menu, search, sign-in state, featured slides, QR code and the "put it on your phone" offer.
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},PLAY="__PLAY__";
var standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
var seen=false;try{seen=sessionStorage.getItem("iq-in")}catch(e){}
if(standalone&&!seen&&document.body.dataset.page==="home"){location.replace(PLAY);return}
var nav=$(".nav"),bg=$(".burger");bg.onclick=function(){bg.setAttribute("aria-expanded",nav.classList.toggle("open"))};
$$(".dd>button").forEach(function(b){b.onclick=function(){var o=b.parentNode.classList.toggle("on");b.setAttribute("aria-expanded",o)}});
document.addEventListener("click",function(e){$$(".dd.on").forEach(function(d){if(!d.contains(e.target)){d.classList.remove("on");$("button",d).setAttribute("aria-expanded",false)}});var h=$(".hits");if(!e.target.closest(".find"))h.hidden=true});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){$$(".dd.on").forEach(function(d){d.classList.remove("on")});$(".hits").hidden=true}});
// search
var q=$("#q"),hits=$(".hits"),plain=function(s){return s.normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0652ʿʾ'’]/g,"").toLowerCase()};
q.addEventListener("input",function(){var t=plain(q.value.trim());hits.textContent="";hits.hidden=!t;if(!t)return;
  var r=INDEX.filter(function(x){return plain(x[0]+" "+x[1]+" "+(x[3]||"")).indexOf(t)>=0}).slice(0,12);
  if(!r.length){var p=document.createElement("p");p.textContent="Nothing found. Try a letter, a surah or a game.";hits.appendChild(p)}
  r.forEach(function(x){var a=document.createElement("a"),b=document.createElement("span"),s=document.createElement("small");a.href=PLAY+"#go-"+x[2];b.textContent=x[0];s.textContent=x[1];a.append(b,s);hits.appendChild(a)})});
$(".find").addEventListener("submit",function(e){e.preventDefault();var a=$("a",hits);if(a&&!hits.hidden)a.click()});
// signed in?
window.IQ=fetch("api/auth",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return{invitations:"unknown",signedIn:false}});
IQ.then(function(m){$$(".signin").forEach(function(a){if(m.invitations==="open")a.hidden=true;if(m.signedIn)a.textContent="My account"});if(m.signUp&&!m.signedIn)$$('a.btn[href="'+PLAY+'"]').forEach(function(a){a.href="sign-up.html"})});
// slides
var sl=$$(".slide"),dots=$$(".dots button"),i=0,t;function show(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,k){s.hidden=k!==i});dots.forEach(function(d,k){d.setAttribute("aria-current",k===i)})}
if(sl.length){var stop=function(){clearInterval(t)},hero=$(".hero");dots.forEach(function(d,k){d.onclick=function(){show(k);stop()}});if(!matchMedia("(prefers-reduced-motion:reduce)").matches)t=setInterval(function(){show(i+1)},8000);hero.addEventListener("focusin",stop);hero.addEventListener("pointerenter",stop)}
// QR code for this website's own address
var live=/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname);
$$("[data-site]").forEach(function(e){if(live)e.textContent=location.host});
$$(".qr").forEach(function(e){if(!live||!window.qrcode){e.closest(".scan,.tile").querySelector("[data-qrnote]").textContent="The code appears on the live website.";e.hidden=true;return}var c=qrcode(0,"M");c.addData(location.origin+"/app.html");c.make();e.innerHTML=c.createSvgTag({scalable:true,margin:0});e.setAttribute("role","img");e.setAttribute("aria-label","QR code that opens the phone instructions")});
// phone type and install
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua),kind=ios?"iphone":and?"android":"computer",mine=$("#"+kind);
if(mine&&document.body.dataset.page==="app"){mine.classList.add("mine");var y=document.createElement("p");y.className="yours";y.textContent="Your device";mine.prepend(y)}
var offer=$(".offer"),ask=null,no=false;try{no=Date.now()-(+localStorage.getItem("iq-offer")||0)<30*864e5}catch(e){}
function hide(){offer.hidden=true}
function put(txt,label,fn){if(standalone||no)return;$("span",offer).textContent=txt;var b=$(".btn",offer);b.textContent=label;b.onclick=fn;offer.hidden=false}
$(".x",offer).onclick=function(){hide();no=true;try{localStorage.setItem("iq-offer",Date.now())}catch(e){}};
function install(){if(!ask)return;ask.prompt();ask.userChoice.then(function(){ask=null;hide();$$("[data-install]").forEach(function(b){b.hidden=true})})}
addEventListener("beforeinstallprompt",function(e){e.preventDefault();ask=e;$$("[data-install]").forEach(function(b){b.hidden=false;b.onclick=install});put("Lessons on your home screen, full screen.","Install",install)});
addEventListener("appinstalled",hide);
if(ios&&document.body.dataset.page!=="app")put("Add it to your home screen in four taps.","Show me",function(){location.href="app.html#iphone"});
if(live&&"serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
})();
