var G=[
{n:"Break and Steal an Egg",r:"Senior Moderator & In-Game Moderator",p:"1M+ peak CCU",d:"ilgames"},
{n:"Ride a Pet",r:"Senior Moderator",p:"1M+ peak CCU",d:"qRzxvrDxZ"},
{n:"Drag an Egg",r:"Server Developer",p:"20k+ peak CCU",d:"CpaupMMVP"},
{n:"Find the Anomaly",r:"Moderator & Question Helper Manager (QHM)",p:"20k+ peak CCU",d:"findtheanomaly"},
{n:"Headliners",r:"Trial Moderator (former)",p:"800+ peak CCU",d:"5PDPuKFwq",old:1},
{n:"Escape Tsunami For Brainrot",r:"Senior Moderator (former)",p:"1M+ peak CCU",d:"escape-tsunami-for-brainrots-1457898509377343500",old:1},
{n:"Ascension Hero",r:"Moderator",p:"2.5k+ peak CCU",d:"ascensionhero",si:1},
{n:"Blade Run",r:"Moderator",p:"In development",d:"bladerun",si:1},
{n:"Spear and Hatch",r:"Community Manager",p:"20k+ peak CCU",d:"MbSCjVWDq"}
];

var grid=document.getElementById("grid");
var entered=false;

grid.innerHTML=G.map(function(g){
return '<div class="card game'+(g.old?' old':'')+'">'+
'<div class="icon">'+g.n.charAt(0)+'</div>'+
'<div class="info">'+
'<h3>'+g.n+'</h3>'+
'<span class="role">'+g.r+'</span>'+
'<div class="peak">'+g.p+'</div>'+
'<div class="mem"></div><div class="live"></div>'+
'<div class="links">'+
'<a class="pill" href="https://discord.gg/'+g.d+'" target="_blank" rel="noopener">Join Discord</a>'+
'<a class="pill b" data-play hidden target="_blank" rel="noopener">Play on Roblox</a>'+
'<button class="pill tg" type="button" aria-expanded="false">Details</button>'+
'</div></div>'+
'<div class="det"><div><div class="dg">'+
'<div><b data-k="v">—</b><span>Total visits</span></div>'+
'<div><b data-k="f">—</b><span>Favorites</span></div>'+
'<div><b data-k="pl">—</b><span>Playing now</span></div>'+
'<div><b data-k="m">—</b><span>Discord members</span></div>'+
'<div><b data-k="o">—</b><span>Online now</span></div>'+
'<div><b>'+g.p+'</b><span>Peak CCU</span></div>'+
'</div></div></div></div>';
}).join("");

var cards=[].slice.call(grid.children);
/* highest role first, former roles last */
[8,2,0,1,3,6,7,4,5].forEach(function(i){grid.appendChild(cards[i])});

function fmt(v){
if(v<100000)return v.toLocaleString();
try{return new Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:1}).format(v)}
catch(e){return v.toLocaleString()}
}

function countTo(e,v){
var t0=null;
function f(t){
if(!t0)t0=t;
var p=Math.min((t-t0)/1200,1);
var q=1-Math.pow(1-p,3);
e.textContent=fmt(Math.round(v*q));
if(p<1)requestAnimationFrame(f);
}
requestAnimationFrame(f);
}

function setT(id,v){
if(v===null||v===undefined)return;
var e=document.getElementById(id);
e.dataset.to=v;
if(entered)countTo(e,v);
}

function dk(c,k,v){
var e=c.querySelector('[data-k="'+k+'"]');
if(e)e.textContent=v;
}

function applyG(l){
if(l.length===10)l.splice(4,1); /* drops an old entry if the API still sends 10 */
var sp=0,sv=0,sf=0;
l.forEach(function(g,i){
var c=cards[i];
if(!c||!g)return;
if(g.icon)c.querySelector(".icon").innerHTML='<img alt="" src="'+g.icon+'">';
if(typeof g.playing==="number"){
c.querySelector(".live").textContent=g.playing.toLocaleString()+" playing now";
dk(c,"pl",g.playing.toLocaleString());
sp+=g.playing;
}
if(typeof g.visits==="number"){dk(c,"v",fmt(g.visits));sv+=g.visits}
if(typeof g.favs==="number"){dk(c,"f",fmt(g.favs));sf+=g.favs}
if(g.url){
var p=c.querySelector("[data-play]");
p.href=g.url;p.hidden=false;
}
});
setT("tp",sp);setT("tv",sv);setT("tf",sf);
}

function applyS(l){
if(l.length===10)l.splice(4,1); /* drops an old entry if the API still sends 10 */
var sm=0,so=0;
l.forEach(function(s,i){
var c=cards[i];
if(!c||!s)return;
if(G[i]&&G[i].si&&s.icon)c.querySelector(".icon").innerHTML='<img alt="" src="'+s.icon+'">';
if(typeof s.members!=="number")return;
sm+=s.members;so+=s.online||0;
c.querySelector(".mem").textContent=s.members.toLocaleString()+" members"+(s.online?" · "+s.online.toLocaleString()+" online":"");
dk(c,"m",s.members.toLocaleString());
dk(c,"o",(s.online||0).toLocaleString());
});
setT("tm",sm);setT("to",so);
}

fetch("/api/games")
.then(function(r){if(!r.ok)throw Error("Games API error");return r.json()})
.then(function(l){if(!Array.isArray(l))throw Error("Invalid games data");applyG(l)})
.catch(function(e){console.error(e)});

fetch("/api/servers")
.then(function(r){if(!r.ok)throw Error("Servers API error");return r.json()})
.then(function(l){if(!Array.isArray(l))throw Error("Invalid server data");applyS(l)})
.catch(function(e){console.error(e)});

fetch("/api/feedbacks")
.then(function(r){return r.ok?r.json():[]})
.then(function(l){
if(!Array.isArray(l)||!l.length)return;
var revs=document.getElementById("revs");
revs.replaceChildren.apply(revs,l.map(function(v){
var d=document.createElement("div");
var q=document.createElement("q");
var s=document.createElement("small");
d.className="card";
q.textContent=v.text;
s.textContent=v.name;
var p=new Image(32,32);
p.alt="";p.src=v.avatar;
p.style.cssText="border-radius:50%;vertical-align:middle;margin-right:8px";
var a=document.createElement("a");
a.href="https://discord.com/users/"+v.id;
a.rel="noopener";
a.appendChild(p);
d.append(q,a,s);
return d;
}));
}).catch(function(e){console.error(e)});

/* MUSIC */
var ac=null,tm=null;
var mu=document.getElementById("mu");
var au=new Audio("kiravale-medieval-music-593694.mp3");
var mode="";
au.loop=true;
au.volume=.6;

function synth(){
try{
ac=new (window.AudioContext||window.webkitAudioContext)();
var out=ac.createGain();
out.gain.value=.05;
out.connect(ac.destination);
var ch=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];
var n=0;
tm=setInterval(function(){
var c=ch[Math.floor(n/6)%4];
var f=c[n%3]*(n%6>2?2:1);
n++;
var o=ac.createOscillator();
var g=ac.createGain();
var t=ac.currentTime;
o.type="triangle";
o.frequency.value=f;
g.gain.setValueAtTime(.0001,t);
g.gain.exponentialRampToValueAtTime(.6,t+.03);
g.gain.exponentialRampToValueAtTime(.0001,t+.9);
o.connect(g);g.connect(out);
o.start();o.stop(t+1);
},320);
}catch(e){mu.hidden=true}
}

function music(){
au.play().then(function(){
mode="file";
mu.textContent="♪ music on";
}).catch(function(){
mode="synth";
synth();
});
}

mu.addEventListener("click",function(){
if(mode==="file"){
if(au.paused){au.play();mu.textContent="♪ music on"}
else{au.pause();mu.textContent="♪ music off"}
return;
}
if(!ac)return;
if(ac.state==="running"){ac.suspend();mu.textContent="♪ music off"}
else{ac.resume();mu.textContent="♪ music on"}
});

/* ENTRY: counters and music */
var entry=document.getElementById("enter");

function enterPortfolio(){
if(entered)return;
entered=true;
document.querySelectorAll(".num").forEach(function(e){
var v=Number(e.dataset.to);
if(v)countTo(e,v);
});
music();
}

entry.addEventListener("click",enterPortfolio);
entry.addEventListener("keydown",function(e){
if(e.key==="Enter"||e.key===" "){e.preventDefault();enterPortfolio()}
});

/* SERVER DETAILS */
grid.addEventListener("click",function(e){
var b=e.target.closest(".tg");
if(!b)return;
var c=b.closest(".card");
var o=c.classList.toggle("open");
b.setAttribute("aria-expanded",o);
b.textContent=o?"Hide details":"Details";
});

var xa=document.getElementById("xa");
xa.addEventListener("click",function(){
var all=xa.dataset.o!=="1";
xa.dataset.o=all?"1":"";
xa.textContent=all?"Collapse all":"Expand all";
cards.forEach(function(c){
c.classList.toggle("open",all);
var b=c.querySelector(".tg");
b.textContent=all?"Hide details":"Details";
b.setAttribute("aria-expanded",all);
});
});

/* TABS */
var tabs=document.getElementById("tabs");

function showTab(id,scroll){
if(!["servers","skills","reviews","contact"].includes(id))return;
document.querySelectorAll(".pane").forEach(function(p){p.classList.toggle("on",p.id===id)});
tabs.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.t===id)});
if(scroll)tabs.scrollIntoView({behavior:"smooth",block:"start"});
}

tabs.addEventListener("click",function(e){
var b=e.target.closest("button");
if(!b)return;
showTab(b.dataset.t,true);
try{history.replaceState(null,"","#"+b.dataset.t)}catch(x){}
});

window.addEventListener("hashchange",function(){showTab(location.hash.slice(1),true)});
if(location.hash)showTab(location.hash.slice(1),false);

/* DISCORD AVATAR */
fetch("https://api.lanyard.rest/v1/users/986492656257482843")
.then(function(r){return r.json()})
.then(function(j){
if(!j.success)return;
var u=j.data.discord_user;
if(!u||!u.avatar)return;
var src="https://cdn.discordapp.com/avatars/"+u.id+"/"+u.avatar+"."+(u.avatar.indexOf("a_")===0?"gif":"png")+"?size=256";
document.querySelectorAll(".hav").forEach(function(h){
h.textContent="";
var i=new Image();
i.alt="";
i.src=src;
i.style.cssText="width:100%;height:100%;border-radius:50%;object-fit:cover";
h.appendChild(i);
});
}).catch(function(e){console.error(e)});

/* BLACK AND WHITE BUTTERFLIES */
(function(){
var st=document.createElement("style");
st.textContent=".fly{position:fixed;top:100%;z-index:20;pointer-events:none;animation:fly linear infinite}.fly svg{display:block;width:100%;animation:flap .45s ease-in-out infinite alternate}@keyframes fly{25%{transform:translate(40px,-30vh) rotate(15deg)}50%{transform:translate(-30px,-60vh) rotate(-12deg)}75%{transform:translate(35px,-90vh) rotate(10deg)}100%{transform:translate(0,-125vh)}}@keyframes flap{to{transform:scaleX(.3)}}.decor{display:none}@media(prefers-reduced-motion:reduce){.fly{display:none}}";
document.head.appendChild(st);
function art(dark,id){
var edge=dark?"#e8edff":"#8f9cc4";
var half='<path d="M50 40C58 18 78 2 95 5C101 10 94 28 86 36C78 45 62 45 50 43Z"/><path d="M50 43C66 42 82 48 82 60C83 72 72 82 66 74C63 84 53 68 50 49Z"/>';
var veins='<path d="M51 40Q70 24 92 8M51 41Q74 30 93 18M52 42Q70 38 86 35M51 44Q66 52 79 61M51 46Q60 60 67 72" fill="none" stroke="'+edge+'" stroke-width=".6" opacity=".6"/>';
var side='<g fill="url(#'+id+')" stroke="'+edge+'" stroke-width="1">'+half+'</g>'+veins;
return '<svg viewBox="0 0 100 84"><defs><radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="50" cy="42" r="52"><stop offset="0" stop-color="'+(dark?"#2b3048":"#ffffff")+'"/><stop offset=".6" stop-color="'+(dark?"#0b0d16":"#dfe6ff")+'"/><stop offset="1" stop-color="'+(dark?"#000000":"#8e9dd0")+'"/></radialGradient></defs>'+side+'<g transform="matrix(-1 0 0 1 100 0)">'+side+'</g><path d="M50 32V62M50 33Q46 20 40 17M50 33Q54 20 60 17" fill="none" stroke="'+edge+'" stroke-width="1.8" stroke-linecap="round"/></svg>';
}
for(var i=0;i<10;i++){
var b=document.createElement("div");
b.className="fly";
b.setAttribute("aria-hidden","true");
b.innerHTML=art(i%2,"wg"+i);
b.style.filter="drop-shadow(0 0 6px rgba(180,198,255,.7))";
b.style.left=(i*10+3)+"%";
b.style.width=(26+i*7%24)+"px";
b.style.animationDuration=(13+i*3%11)+"s";
b.style.animationDelay="-"+(i*4.3%17)+"s";
document.body.appendChild(b);
}
/* one butterfly crosses from the left and shatters mid-screen */
function add(css){var d=document.createElement("div");d.setAttribute("aria-hidden","true");d.style.cssText="position:fixed;pointer-events:none;z-index:25;"+css;document.body.appendChild(d);return d}
function done(d,anim){anim.onfinish=function(){d.remove()}}
function burst(){
var x=innerWidth/2,y=innerHeight*.4,at="left:"+x+"px;top:"+y+"px;";
var f=add(at+"width:40px;height:40px;margin:-20px;border-radius:50%;background:radial-gradient(#fff,#b4c6ff88 40%,transparent 70%)");
done(f,f.animate([{transform:"scale(.3)",opacity:1},{transform:"scale(9)",opacity:0}],{duration:900,easing:"ease-out",fill:"forwards"}));
for(var i=0;i<34;i++){
var n=8+Math.random()*16,r=80+Math.random()*190,q=Math.random()*6.28;
var p=add(at+"width:"+n+"px;height:"+n+"px;background:"+(i%3?"#eef2ff":"#8ea2e6")+";clip-path:polygon(50% 0,100% 80%,10% 100%);");
var w=add("");w.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:25;filter:drop-shadow(0 0 7px #b4c6ff)";w.appendChild(p);
done(w,p.animate([{transform:"translate(0,0) rotate(0deg)",opacity:1},{transform:"translate("+Math.cos(q)*r+"px,"+(Math.sin(q)*r+60)+"px) rotate("+(Math.random()*720-360)+"deg) scale(.2)",opacity:0}],{duration:1100+Math.random()*700,easing:"cubic-bezier(.15,.7,.4,1)",fill:"forwards"}));
}
}
function cross(){
if(document.hidden||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var b=add("left:0;top:40vh;width:90px;margin:-38px 0 0 -45px;filter:drop-shadow(0 0 14px #b4c6ff)");
b.innerHTML=art(0,"wgx");
b.firstChild.style.cssText="display:block;width:100%";
b.firstChild.animate([{transform:"scaleX(1)"},{transform:"scaleX(.35)"}],{duration:260,iterations:Infinity,direction:"alternate"});
var fl=b.animate([{transform:"translate(-60px,60px) rotate(70deg)"},{transform:"translate("+innerWidth*.25+"px,-40px) rotate(95deg)"},{transform:"translate("+innerWidth*.5+"px,0) rotate(0deg) scale(1.7)"}],{duration:3200,easing:"ease-in-out",fill:"forwards"});
fl.onfinish=function(){b.remove();burst()};
}
document.getElementById("enter").addEventListener("click",function(){setTimeout(cross,900)});
setInterval(cross,14000);
})();
/* END OF SCRIPT */
