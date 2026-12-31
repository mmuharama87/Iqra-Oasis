# Builds ../website (what Vercel serves) from this folder. Run: python3 build.py
import re,json,os,shutil,hashlib,glob,html,tempfile
R=os.path.dirname(os.path.abspath(__file__))+'/';OUT=os.path.normpath(R+'../website');SITE=tempfile.mkdtemp()+'/';e=html.escape
os.chdir(R)
# fonts, icons and recordings are kept only once, in ../website
for a,b in(('public/fonts','fonts'),('public/icons','icons'),('protected/audio','audio')):shutil.copytree(OUT+'/'+a,SITE+b)
for f in('index.html','manifest.webmanifest'):shutil.copy('app/'+f,SITE+f)
D=json.load(open('src/data.json'))
def IDX():
 o=[]
 for a,n in D['letters']:o.append([n+' '+a,'Letter','journey'])
 for n,s,_ in D['surahs']:o.append([s,'Surah '+str(n),'quran'])
 o+= [['Prophet '+p,'Story','stories'] for p in D['prophets']]
 o+= [[b,'Book','library'] for b in D['booksx']]+[[a,'Game','arcade'] for a in D['arcade']]+[[a,'Game','funpark'] for a in D['fun']]
 o+= [[x,'Exam','exams'] for x in D['exams']]
 o+= [['Super Muslim','Game','supermuslim'],['Noor Guardians','Game','guardians'],['Learn Wuḍūʾ','Prayer','prayer','wudu ablution washing'],['Learn Ṣalāh','Prayer','prayer','salah prayer pray namaz'],['Prayer times','Prayer','prayer','fajr dhuhr asr maghrib isha'],['Ḥajj','Prayer','hajj','pilgrimage'],['ʿUmrah','Prayer','hajj'],['Talbiyah','Prayer','hajj'],['Ṭawāf Walk','Game','hajj'],['Vowel marks','Lessons','journey','harakat fatha kasra damma'],['First words','Lessons','journey']]
 return o
LEARN=[('Letters and first words','journey'),("Qur'an Garden",'quran'),("Prophets' stories",'stories'),('Book Tent','library'),('Wuḍūʾ and Ṣalāh','prayer'),('Ḥajj and ʿUmrah','hajj'),('Exam Hall','exams')]
GAMES=[('Arcade','arcade'),('Fun Park','funpark'),('Super Muslim','supermuslim'),('Noor Guardians','guardians')]
go=lambda s:f'__PLAY__#go-{s}'
li=lambda xs:''.join(f'<li><a href="{go(s)}">{e(n)}</a></li>' for n,s in xs)
def page(name,title,desc,main,scripts='',robots=''):
 cur=lambda p:' aria-current="page"' if p==name else ''
 return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{e(title)}</title><meta name="description" content="{e(desc)}">{robots}
<meta name="theme-color" content="#0b5f78"><meta name="referrer" content="same-origin"><meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Iqra Island">
<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="site.css"></head><body data-page="{name}">
<header class="nav"><div class="wrap"><a class="logo" href="index.html"><img src="icons/icon-192.png" alt=""><span>Iqra <b>Island</b></span></a>
<nav id="mainnav" aria-label="Main"><ul id="menu"><li class="dd"><button type="button" aria-expanded="false">Learn</button><ul class="sub">{li(LEARN)}</ul></li><li class="dd"><button type="button" aria-expanded="false">Games</button><ul class="sub">{li(GAMES)}</ul></li><li><a href="app.html"{cur('app')}>Get the app</a></li><li><a href="privacy.html"{cur('privacy')}>Privacy</a></li></ul>
<form class="find" role="search"><input id="q" type="search" placeholder="Search letters, surahs, games" aria-label="Search letters, surahs and games" autocomplete="off"><div class="hits" hidden></div></form></nav>
<div class="right"><a class="signin" href="sign-in.html">Sign in</a><a class="btn" href="__PLAY__">Start learning</a><button class="burger" type="button" aria-expanded="false" aria-controls="mainnav">Menu</button></div></div></header>
<main>{main}</main>
<footer class="foot"><div class="wrap g"><div><a class="logo" href="index.html"><img src="icons/icon-192.png" alt=""><span>Iqra <b>Island</b></span></a><p>Arabic reading and Islamic learning for children, explained in simple English with Jamal the camel.</p><p>No ads. Children's names and progress stay on your own device.</p></div>
<div><h4>Learn</h4><ul>{li(LEARN)}</ul></div><div><h4>Games</h4><ul>{li(GAMES)}</ul></div><div><h4>For parents</h4><ul><li><a href="app.html">Get the app</a></li><li><a class="signin" href="sign-in.html">Sign in</a></li></ul></div><div><h4>Legal</h4><ul><li><a href="privacy.html">Privacy policy</a></li></ul></div></div>
<div class="wrap end">© 2026 Iqra Island. Made in Brisbane, Australia.</div></footer>
<aside class="offer" hidden aria-label="Get the app"><img src="icons/icon-192.png" alt=""><div><b>Get the Iqra Island app</b><span></span></div><button class="btn sm" type="button">Install</button><button class="x" type="button" aria-label="Close">×</button></aside>
<script>var INDEX={json.dumps(IDX(),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')};</script><script src="qrcode.js"></script><script src="site.js"></script>{scripts}</body></html>'''
SL=[('Learn to read Arabic','All 28 letters, the vowel marks and first words, one small step at a time on a journey from Makkah to AlUla.',[(D['lessons'],'lessons'),(28,'letters'),(6,'stages')],'journey'),
("Listen in the Qur'an Garden",'Short surahs with every word lit up as it is recited. Slow it down, repeat an āyah, or take turns to memorise.',[(len(D['surahs']),'surahs'),(sum(s[2] for s in D['surahs']),'āyāt')],'quran'),
('Stories and picture books',"The prophets and the companions, told simply. Following Islamic custom, they are never shown in pictures.",[(len(D['prophets']),"prophets' stories"),(D['books'],'books')],'stories'),
('Learn wuḍūʾ and ṣalāh','Every step and every prayer position, with the words to say. Ḥajj and ʿUmrah are here too.',[(10,'wuḍūʾ steps'),(D['prayers'],'daily prayers')],'prayer'),
('Games that teach','Children earn gold dinars by learning, then spend them on games. Parents set the time limit.',[(len(D['arcade']),'arcade games'),(len(D['fun']),'Fun Park games'),(2,'adventures')],'arcade')]
slides=''.join(f'<div class="slide"{" hidden" if i else ""}><div class="eyebrow">Inside Iqra Island</div><{"h2 class=big" if i else "h1"}>{e(t)}</{"h2" if i else "h1"}><p>{e(d)}</p><div class="facts">{"".join(f"<span><b>{n}</b> {e(w)}</span>" for n,w in f)}</div><div class="acts"><a class="btn" href="__PLAY__">Start learning</a><a class="btn line" href="{go(s)}">Open this part</a></div></div>' for i,(t,d,f,s) in enumerate(SL))
dots=''.join(f'<button type="button" aria-label="{e(t)}" aria-current="{"true" if not i else "false"}"><i></i></button>' for i,(t,*_) in enumerate(SL))
svg=lambda p:f'<svg viewBox="0 0 32 32" aria-hidden="true">{p}</svg>'
CH=[('<b class="ar">ب</b>','Letters','journey'),('<b class="ar">بَ</b>','Vowel marks','journey'),(svg('<path d="M16 9c-3-3-7-3-11-3v18c4 0 8 0 11 3 3-3 7-3 11-3V6c-4 0-8 0-11 3zM16 9v18"/>'),"Qur'an",'quran'),(svg('<path d="M16 4l3.4 7.6 8.1.8-6.1 5.5 1.8 8.1L16 21.8 8.8 26l1.8-8.1-6.1-5.5 8.1-.8z"/>'),'Prophets','stories'),(svg('<path d="M6 27V17c0-5 6-6 10-11 4 5 10 6 10 11v10zM13 27v-5a3 3 0 0 1 6 0v5M16 6V3"/>'),'Prayer','prayer'),(svg('<path d="M10 11h12c4 0 6 3 6 8s-4 6-6 3l-2-2h-8l-2 2c-2 3-6 2-6-3s2-8 6-8zM11 14v4M9 16h4M21 15h.1M23 18h.1"/>'),'Games','arcade')]
chips=''.join(f'<a class="chip" href="{go(s)}"><span>{i}</span>{e(n)}</a>' for i,n,s in CH)
CD=[('lesson','Letters and words',f"{D['lessons']} lessons",'28 letters','See it, hear it, trace it, use it in a word.','journey'),('surah',"Qur'an Garden",f"{len(D['surahs'])} surahs",'Word by word','Follow each word as it is recited.','quran'),('stories',"Prophets' stories",f"{len(D['prophets'])} stories",'With quizzes','True stories in simple English.','stories'),('library','Book Tent',f"{D['books']} books",'Read to me','Tap any Arabic word to hear it.','library'),('salah','Wuḍūʾ and ṣalāh','Step by step','5 prayers','Each position and what to say.','prayer'),('funpark','Fun Park',f"{len(D['fun'])} games",'Earn to play','Puzzles, building and obstacle runs.','funpark')]
cards=''.join(f'<article class="card"><a class="pic" href="{go(s)}" tabindex="-1" aria-hidden="true"><img src="img/{p}.jpg" alt="" loading="lazy" width="720" height="480"><span><i style="font-style:normal">{e(a)}</i><i style="font-style:normal">{e(b)}</i></span></a><div><h3>{e(t)}</h3><p>{e(d)}</p><a class="btn line sm" href="{go(s)}">Open</a></div></article>' for p,t,a,b,d,s in CD)
home=f'''<section class="hero" aria-label="What's inside"><div class="wrap"><div>{slides}<div class="dots">{dots}</div></div><div class="stack" aria-hidden="true"><img class="a" src="img/salah.jpg" alt=""><img class="b" src="img/journey.jpg" alt=""><img class="c" src="img/surah.jpg" alt=""></div></div></section>
<section class="topics"><div class="wrap"><div><h2>Learn to read Arabic, step by step</h2><p>For children who don't speak Arabic yet, from age 3 to the teens. Lessons adjust to each child's age.</p></div><div class="chips">{chips}</div></div></section>
<section class="row"><div class="wrap"><div class="rowh"><h2>Lessons and games</h2><a href="__PLAY__">Open the app →</a></div><div class="cards">{cards}</div></div></section>
<section class="feat"><div class="wrap"><div class="tile"><h3>Short lessons</h3><p>One letter or idea at a time, with pictures and sound.</p></div><div class="tile"><h3>Learning comes first</h3><p>Children earn dinars by learning and spend them on games.</p></div><div class="tile"><h3>Parents in charge</h3><p>Weekly reports, game time limits and a passcode only you know.</p></div><a class="tile" href="app.html"><div><h3>On your phone</h3><p data-qrnote>Scan the code with your phone camera, or tap here.</p></div><div class="qr"></div></a></div></section>'''
share='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>'
app=f'''<section class="head"><div class="wrap"><div class="t"><img src="icons/icon-192.png" alt=""><div><h1>Get the Iqra Island app</h1><p>Lessons on your home screen. No app store needed.</p></div></div><div class="scan"><div class="qr"></div><div><h3>On a computer? Scan this</h3><p data-qrnote>Point your phone camera at the code. This page opens on your phone, then follow the steps below.</p></div></div></div></section>
<div class="wrap body"><div class="steps">
<section id="iphone"><h2>iPhone and iPad</h2><ol><li>Open <b data-site>this website</b> in <b>Safari</b>.</li><li>Tap <b>Share</b> {share} (the square with an arrow). If you can't see it, tap <b>⋯</b> first.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Iqra Island appears with your other apps.</li></ol></section>
<section id="android"><h2>Android</h2><p><button class="btn" type="button" data-install hidden>Install now</button></p><ol><li>Open <b data-site>this website</b> in <b>Chrome</b>.</li><li>Tap <b>Install</b> if Chrome offers it, or tap the <b>⋮</b> menu.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Iqra Island appears in your app list.</li></ol></section>
<section id="computer"><h2>Computer</h2><ol><li>Open <b data-site>this website</b> in <b>Chrome</b> or <b>Edge</b>.</li><li>Click the <b>install</b> icon at the right of the address bar.</li><li>Click <b>Install</b>. Iqra Island opens in its own window.</li></ol></section></div>
<h2>Good to know</h2><ul class="ticks"><li><b>Add it before you add your children.</b> On an iPhone the app keeps its own progress, separate from Safari.</li><li><b>Opened from WhatsApp or Facebook?</b> Open the link in Safari or Chrome first, or the option won't be there.</li><li><b>Works offline</b> once the app has been opened with an internet connection.</li><li><b>Progress stays on that device.</b> It doesn't move to another phone or tablet.</li></ul></div>'''
sign='''<section class="head"><div class="wrap"><div><h1 id="h">Sign in</h1><p id="sub">Use your parent account.</p></div></div></section><div class="wrap body"><div class="panel">
<form id="in"><label>Email<input id="em" type="email" autocomplete="username" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label><label class="show"><input type="checkbox" id="sh">Show password</label><button class="btn">Sign in</button><p class="msg" id="m1" role="status"></p></form>
<p id="help" class="soft" style="margin:6px 0 0">Forgot your password? Ask Iqra Island for a new one.</p>
<a class="btn line gap" id="new" href="sign-up.html" hidden>New here? Create a free account</a><div id="me" hidden><a class="btn" href="__PLAY__">Start learning</a><a class="btn line gap" id="adm" href="admin.html" hidden>Manage families</a>
<form id="chg" class="gap"><h2 style="margin-top:26px">Change your password</h2><label>New password, at least 10 characters<input id="np" type="password" minlength="10" maxlength="100" autocomplete="new-password" required></label><button class="btn line">Save password</button><p class="msg" id="m2" role="status"></p></form><button class="btn line gap" id="out" type="button">Sign out</button></div></div></div>'''
signjs='''<script>(function(){var $=function(i){return document.getElementById(i)};
function post(b){return fetch("api/auth",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json()}).catch(function(){return{error:"Couldn't reach the website. Check your internet and try again."}})}
function say(e,t,ok){e.textContent=t;e.className="msg "+(ok?"ok":"no")}
$("sh").onchange=function(){$("pw").type=this.checked?"text":"password"};
IQ.then(function(m){if(m.invitations==="unknown"){say($("m1"),"This is a preview. Sign-in works on the live website.");$("in").querySelector("button").disabled=true}else if(m.invitations!=="on"){say($("m1"),"Sign-in isn't switched on yet.");$("in").querySelector("button").disabled=true}
$("new").hidden=!(m.signUp||m.invitations==="unknown")||m.signedIn;
if(m.signedIn){$("h").textContent="My account";$("sub").textContent="Signed in as "+m.email;$("in").hidden=$("help").hidden=$("new").hidden=true;$("me").hidden=false;if(m.admin){$("adm").hidden=false;$("chg").hidden=true}}});
$("in").onsubmit=function(e){e.preventDefault();var b=this.querySelector("button");b.disabled=true;say($("m1"),"Signing in…",1);post({action:"signin",email:$("em").value,password:$("pw").value}).then(function(j){b.disabled=false;if(j.error){say($("m1"),j.error);return}location.href=j.admin?"admin.html":"__PLAY__"})};
$("chg").onsubmit=function(e){e.preventDefault();post({action:"password",password:$("np").value}).then(function(j){if(j.error){say($("m2"),j.error);return}$("np").value="";say($("m2"),"Password saved. Other devices need to sign in again.",1)})};
$("out").onclick=function(){post({action:"signout"}).then(function(j){if(j.error){say($("m2"),j.error);return}if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage("forget-app");location.href="index.html"})};
})();</script>'''
signup='''<section class="head"><div class="wrap"><div><h1>Create a parent account</h1><p>Free. For parents and guardians, not for children.</p></div></div></section><div class="wrap body"><div class="panel">
<form id="up"><label>Your first name<input id="nm" type="text" maxlength="80" autocomplete="given-name" required></label><label>Email<input id="em" type="email" autocomplete="username" required></label><label>Password, at least 10 characters<input id="pw" type="password" minlength="10" maxlength="100" autocomplete="new-password" required></label><label class="show"><input type="checkbox" id="sh">Show password</label>
<div style="position:absolute;left:-9999px" aria-hidden="true"><label>Website<input id="ws" type="text" tabindex="-1" autocomplete="off"></label></div>
<label class="show"><input type="checkbox" id="ad" required>I am a parent or guardian, aged 18 or over</label><button class="btn">Create account</button><p class="msg" id="m1" role="status"></p></form>
<p class="soft" style="margin:6px 0 0">We keep your name and email so you can sign in. Your children's names and progress stay on your device. <a href="privacy.html">Privacy policy</a></p>
<a class="btn line gap" href="sign-in.html">I already have an account</a></div></div>'''
signupjs='''<script>(function(){var $=function(i){return document.getElementById(i)},b=$("up").querySelector("button");
function say(t,ok){$("m1").textContent=t;$("m1").className="msg "+(ok?"ok":"no")}
$("sh").onchange=function(){$("pw").type=this.checked?"text":"password"};
IQ.then(function(m){if(m.signedIn){location.replace("sign-in.html");return}if(m.signUp)return;b.disabled=true;say(m.invitations==="unknown"?"This is a preview, or you're offline. Sign-up works on the live website.":m.invitations==="on"?"New accounts are closed. Ask for an invitation.":"Accounts aren't switched on yet.")});
$("up").onsubmit=function(e){e.preventDefault();b.disabled=true;say("Creating your account…",1);
fetch("api/auth",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"signup",name:$("nm").value,email:$("em").value,password:$("pw").value,adult:$("ad").checked,website:$("ws").value})}).then(function(r){return r.json()}).catch(function(){return{error:"Couldn't reach the website. Check your internet and try again."}}).then(function(j){b.disabled=false;if(j.error){say(j.error);return}location.href="__PLAY__"})};
})();</script>'''
admin='''<section class="head"><div class="wrap"><div><h1>Families</h1><p id="who">Checking who you are…</p></div></div></section><div class="wrap body" id="box" hidden>
<h2>Invite a family</h2><form class="inv" id="inv"><label>Parent's email<input id="e" type="email" required autocomplete="off"></label><label>Parent's first name<input id="n" type="text" maxlength="80" autocomplete="off"></label><button class="btn">Create invitation</button></form><p class="msg" id="m" role="status"></p>
<section class="made" id="made" hidden><h2>Send this to them now</h2><p class="soft">The password is shown only once. If you lose it, make a new one from the list.</p><pre id="txt"></pre><div class="acts"><button class="btn" id="cp" type="button">Copy message</button><a class="btn line" id="wa" target="_blank" rel="noopener">Send by WhatsApp</a><a class="btn line" id="ml">Send by email</a></div></section>
<h2 style="margin-top:20px">All families</h2><div class="scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>How</th><th>Last sign-in</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>'''
adminjs='''<script>(function(){var $=function(i){return document.getElementById(i)};
function api(b){return fetch("api/admin",b?{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}:{cache:"no-store"}).then(function(r){return r.json().then(function(j){j.status=r.status;return j})}).catch(function(){return{error:"Couldn't reach the website. Try again."}})}
function say(t,ok){$("m").textContent=t;$("m").className="msg "+(ok?"ok":"no")}
function day(s){return s?new Date(s).toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"}):"Not yet"}
function made(j){var t="Assalamu alaykum"+(j.name?" "+j.name:"")+",\\n\\nYou're invited to Iqra Island, where children learn to read Arabic and the Qur'an.\\n\\nSign in: "+location.origin+"/sign-in.html\\nEmail: "+j.email+"\\nPassword: "+j.password+"\\n\\nYou can change the password after you sign in.\\nTo put it on your phone: "+location.origin+"/app.html";$("txt").textContent=t;$("wa").href="https://wa.me/?text="+encodeURIComponent(t);$("ml").href="mailto:"+encodeURIComponent(j.email)+"?subject="+encodeURIComponent("Your invitation to Iqra Island")+"&body="+encodeURIComponent(t);$("made").hidden=false;$("cp").textContent="Copy message";$("made").scrollIntoView({block:"center"})}
$("cp").onclick=function(){navigator.clipboard.writeText($("txt").textContent).then(function(){$("cp").textContent="Copied"},function(){getSelection().selectAllChildren($("txt"));say("Press and hold the message to copy it.")})};
function btn(l,f){var b=document.createElement("button");b.type="button";b.className="btn line sm";b.textContent=l;b.onclick=function(){f(b)};return b}
function act(a,email){return api({action:a,email:email}).then(function(j){if(j.error)say(j.error);else{if(j.password)made(j);say("Done.",1)}load()})}
function load(){return api().then(function(j){if(j.status===403){location.replace("sign-in.html");return}if(j.error){$("who").textContent=j.error;return}$("who").textContent="Only you can see this page.";$("box").hidden=false;var tb=$("tb");tb.textContent="";
if(!j.families.length){var r=tb.insertRow(),c=r.insertCell();c.colSpan=7;c.textContent="No one yet. New families will show here."}
j.families.forEach(function(f){var r=tb.insertRow();[f.name||"",f.email,day(f.invited_at),f.source==="invited"?"Invited":"Signed up",day(f.last_sign_in),f.paused?"Paused":"Active"].forEach(function(t){r.insertCell().textContent=t});var c=r.insertCell();c.append(btn("New password",function(){act("newpassword",f.email)}),btn(f.paused?"Resume":"Pause",function(){act(f.paused?"resume":"pause",f.email)}),btn("Remove",function(b){if(b.dataset.s)act("remove",f.email);else{b.dataset.s=1;b.textContent="Tap again to remove"}}))})})}
$("inv").onsubmit=function(e){e.preventDefault();var b=this.querySelector("button");b.disabled=true;api({action:"invite",email:$("e").value,name:$("n").value}).then(function(j){b.disabled=false;if(j.error){say(j.error);return}say("Invitation created. Nothing has been sent yet.",1);$("e").value=$("n").value="";made(j);load()})};load();})();</script>'''
priv='''<section class="head"><div class="wrap"><div><h1>Privacy policy</h1><p>Last updated: 31 December 2026</p></div></div></section><div class="wrap body text" style="margin-left:0">
<p>Iqra Island is an Arabic-reading and Islamic-learning website for children, made by an independent developer in Brisbane, Australia.</p>
<h2>In short</h2><ul><li>There are no ads, analytics, tracking cookies or purchases.</li><li>Children's names, progress and settings stay in the browser on your device. We never receive them.</li><li>If you have an account, we keep a parent's name and email so you can sign in. We never ask for a child's details.</li><li>There is no chat and no way for anyone to contact your child.</li></ul>
<h2>What is saved on your device</h2><ul><li>the first name or nickname you type for each child, the avatar and the age group</li><li>lessons, scores, dinars and daily activity, used for the parent report</li><li>settings, including the parent passcode</li><li>a copy of the site's own files, so it works offline</li></ul><p>A nickname works just as well as a real name. Anyone who uses the same browser on the same device may be able to see this information.</p>
<h2>Parent accounts</h2><p>Accounts are for parents and guardians, not children. For each one we keep the parent's name and email address, the password in a scrambled form that we cannot read, whether they signed up or were invited, the date, and the last sign-in. To stop people guessing passwords, and to stop robots making accounts, we also record wrong sign-in attempts (email and internet address) and the internet address used to sign up. We clear these regularly. One cookie keeps you signed in for up to 90 days. It is not used to follow you.</p><p>This information is stored with Supabase, a database company, and is used only for signing in.</p>
<h2>How to delete it</h2><p>Remove a child under Grown-ups, Learners. To delete everything on the device, clear this site's data in your browser settings. We have no copy, so deleted progress can't be restored. To delete your account, ask us using the contact below.</p>
<h2>The speaking voice</h2><p>Letters, words and instructions are read aloud by your browser's speech feature. The site chooses a voice built into your device when there is one. If there isn't, some browsers use an online voice, which sends the text being read to the browser's voice provider (for example, Google in Chrome). That text is lesson content only. The site never sends your child's name to be spoken.</p><p>To stop most speech, switch off "Read instructions aloud" under Grown-ups, Settings. Qur'an recitations are recordings stored on this site. The site does not use the microphone or camera.</p>
<h2>The company that hosts the site</h2><p>The site is delivered by Vercel. Like any hosting company, it handles technical details such as your internet address and browser type in order to send you the pages and keep the service secure. We don't use those details to identify or follow anyone.</p>
<h2>Parent report</h2><p>"Copy report" puts a summary on your device's clipboard, including the child's name. It goes nowhere unless you paste it somewhere.</p>
<h2>Changes</h2><p>If this policy changes, the new version will appear here with a new date.</p><h2>Contact</h2><p>Privacy questions: [contact email to be added]</p></div>'''
DESC="Children learn to read Arabic and the Qur'an through short lessons, stories and games. No ads, no tracking."
nr='<meta name="robots" content="noindex">'
P={'index.html':page('home','Iqra Island: Arabic for kids',DESC,home),'app.html':page('app','Get the app | Iqra Island','How to put Iqra Island on an iPhone, iPad, Android phone or computer.',app),'sign-in.html':page('signin','Sign in | Iqra Island','Sign in with your Iqra Island invitation.',sign,signjs,nr),'sign-up.html':page('signup','Create a parent account | Iqra Island','Create a free Iqra Island account for your family.',signup,signupjs),'admin.html':page('admin','Families | Iqra Island','For the owner of Iqra Island.',admin,adminjs,nr),'privacy.html':page('privacy','Privacy policy | Iqra Island','What Iqra Island stores, where, and what it never does.',priv)}
# ---- the app itself
s=open(SITE+'index.html').read()
def rep(a,b,n=1):
 global s
 assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep('go(kid()?"hub":"profiles");\n','''// Links from the website open one part of the app, for example play#go-quran.
function goWanted(){const m=/^#go-(journey|quran|stories|library|prayer|hajj|exams|arcade|funpark|supermuslim|guardians)$/.exec(location.hash);if(!m||!kid())return;try{history.replaceState(null,"",location.pathname)}catch(e){}go(m[1])}
try{sessionStorage.setItem("iq-in","1")}catch(e){}
go(kid()&&!/^#go-/.test(location.hash)?"hub":kid()&&DB.kids.length===1?"hub":"profiles");if(DB.kids.length===1)goWanted();
addEventListener("hashchange",goWanted);
''')
rep('save();SFX.good();go("hub")});','save();SFX.good();go("hub");goWanted()});')
rep('m.close();SFX.fanfare();go("hub");','m.close();SFX.fanfare();go("hub");goWanted();')
rep('<a href="privacy.html" style="color:var(--ink-soft);display:inline-block;padding:12px">Privacy</a>','<a href="index.html" style="color:var(--ink-soft);display:inline-block;padding:12px">Home page</a><a href="app.html" style="color:var(--ink-soft);display:inline-block;padding:12px">Put it on your phone</a><a href="privacy.html" style="color:var(--ink-soft);display:inline-block;padding:12px">Privacy</a>')
rep('<a href="privacy.html" style="color:var(--sea-deep);display:inline-block;padding:8px 0">Read the privacy policy</a>','<a href="app.html" style="color:var(--sea-deep);display:inline-block;padding:10px 24px 10px 0">Put it on your phone</a><a href="privacy.html" style="color:var(--sea-deep);display:inline-block;padding:10px 0">Read the privacy policy</a>')
rep('$("[data-forgot]",m.el).onclick=()=>{m.close();','$("[data-forgot]",m.el).onclick=async()=>{m.close();const acc=await account();if(acc.invitations==="on"){resetByAccount(acc,then);return}')
rep('let ptab="reports",pkid=null;','''// With parent accounts on, only the account password can reset the 4-number passcode.
async function account(){if(isNative())return{};try{const r=await fetch("/api/auth",{cache:"no-store"});if(r.ok)return await r.json()}catch(e){}let on=false;try{on=localStorage.getItem("iq-acc")==="1"}catch(e){}return on?{invitations:"on",offline:true}:{}}
account().then(a=>{try{if(a.invitations==="on")localStorage.setItem("iq-acc","1");else if(a.invitations)localStorage.removeItem("iq-acc")}catch(e){}});
function resetByAccount(acc,then){
  if(acc.offline){toast("Connect to the internet to reset the passcode.");return}
  if(!acc.signedIn){toast("Sign in to your parent account first.");setTimeout(()=>{location.href="sign-in.html"},1400);return}
  const q=modal(`<h3>Reset the passcode</h3><p style="font-weight:700">Type the password of your parent account.<br><small>${esc(acc.email)}</small></p><input class="txt" id="pgx" type="password" autocomplete="current-password" aria-label="Account password" style="margin:0 auto;text-align:center"><p data-m style="font-weight:800;color:var(--bad);min-height:1.4em"></p><div class="row center"><button class="btn ghost small" data-x>Cancel</button><button class="btn small" data-ok>Check</button></div>`);
  $("[data-x]",q.el).onclick=()=>q.close();
  $("[data-ok]",q.el).onclick=async()=>{const b=$("[data-ok]",q.el),say=t=>{$("[data-m]",q.el).textContent=t};b.disabled=true;let j;try{j=await(await fetch("/api/auth",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"check",password:$("#pgx").value})})).json()}catch(e){j={error:"Couldn't reach the website. Try again."}}b.disabled=false;if(j.error){SFX.bad();say(j.error);return}q.close();S().pin=null;save();setPin(then)};
}
let ptab="reports",pkid=null;''')
rep('Choose 4 numbers that only grown-ups know.','Choose 4 numbers to keep children out of this area.')
rep('Put it on your phone</a><a href="privacy.html" style="color:var(--sea-deep)','Put it on your phone</a><a href="sign-in.html" style="color:var(--sea-deep);display:inline-block;padding:10px 24px 10px 0">Parent account</a><a href="privacy.html" style="color:var(--sea-deep)')
s=s.replace('No ads, no accounts, no data collection.','No ads, no tracking.')
rep('navigator.serviceWorker.register("sw.js").catch(function () {});','navigator.serviceWorker.register("sw.js").catch(function () {}); navigator.serviceWorker.ready.then(function (r) { if (r.active) r.active.postMessage("save-app"); });')
MAN=json.load(open(SITE+'manifest.webmanifest'));MAN['description']=DESC;MAN['id']='./'
def build(out,play,live):
 shutil.rmtree(out,ignore_errors=True);pub=out+('/public/' if live else '/');os.makedirs(pub+'img')
 for d in('fonts','icons'):shutil.copytree(SITE+d,pub+d)
 for f in glob.glob('src/img/*.jpg'):shutil.copy(f,pub+'img/')
 for f in('site.css','qrcode.js'):shutil.copy('src/'+f,pub+f)
 w=lambda p,t:open(p,'w').write(t.replace('__PLAY__',play))
 w(pub+'site.js',open('src/site.js').read())
 for n,t in P.items():w(pub+n,t if live or n!='index.html' else t.replace('</title>','</title><meta name="claude:search" content="Iqra Island website preview: a home page, phone install steps, invitation sign-in and the children\'s Arabic reading app with lessons, Quran recitation, stories and games. Teal and sand colours with Jamal the camel.">',1))
 m=dict(MAN,start_url=play);json.dump(m,open(pub+'manifest.webmanifest','w'),indent=1)
 priv=out+'/protected/' if live else pub;os.makedirs(priv,exist_ok=True)
 open(priv+'play.html','w').write(s);shutil.copytree(SITE+'audio',priv+'audio')
 if live:
  fs=sorted(os.path.relpath(f,pub) for f in glob.glob(pub+'**/*',recursive=True) if os.path.isfile(f))
  core=['./']+[f for f in fs if 'LICENSE' not in f and f not in('index.html','admin.html')]
  au=['audio/'+os.path.basename(f) for f in sorted(glob.glob(priv+'audio/*.mp3'))]
  v=hashlib.sha256(b''.join(open(pub+f,'rb').read() for f in fs)+s.encode()).hexdigest()[:12]
  open(pub+'sw.js','w').write(open('src/sw.js').read().replace('__VERSION__',v).replace('__CORE__',json.dumps(core)).replace('__AUDIO__',json.dumps(au)))
  for f in('api','supabase'):shutil.copytree(f,out+'/'+f)
  shutil.copy('package.json',out);shutil.copy('src/SETUP.txt',out)
  H=[('X-Content-Type-Options','nosniff'),('X-Frame-Options','DENY'),('Referrer-Policy','same-origin'),('Permissions-Policy','camera=(), microphone=(), geolocation=()')]
  json.dump({'framework':None,'buildCommand':None,'installCommand':None,'outputDirectory':'public','regions':['syd1'],'functions':{'api/play.js':{'includeFiles':'protected/**','maxDuration':15}},'rewrites':[{'source':'/play','destination':'/api/play'},{'source':'/audio/:f','destination':'/api/play?f=:f'}],'headers':[{'source':'/(.*)','headers':[{'key':a,'value':b} for a,b in H]},{'source':'/sw.js','headers':[{'key':'Cache-Control','value':'no-cache'}]}]},open(out+'/vercel.json','w'),indent=2)
build(OUT,'play',True)
