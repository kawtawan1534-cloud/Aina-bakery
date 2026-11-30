/* game/scene2d.js — ฉาก 2D สำรอง + ลูปเกม + ผังร้าน */
/* ---------- scene ---------- */
const cv=$('scene'),g=cv.getContext('2d'),VW=400;let VH=240;
const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight,d=devicePixelRatio||1;cv.width=Math.round(w*d);cv.height=Math.round(h*d);VH=w?VW*h/w:240;g.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);try{layoutVars()}catch(e){}};
const ro=new ResizeObserver(fit);ro.observe(cv);
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const isDark=()=>{const t=document.documentElement.dataset.theme;return t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)};
const ROWY={shokupan:36,melonpan:52,anpan:68,creampan:84,koronepan:100};
const HOME=212,OVEN=310,QX=192,QGAP=34;
const SHIRT=['#a8d8ea','#ffd3b6','#c7ceea','#b5ead7','#ffdac1','#e2b6cf','#f6e58d','#9ad0c2'];
const HAIR=['#3b2a20','#7a4a2a','#c49a6c','#2b2b2b','#a0522d','#5b3a6b','#d9b26a'];
const STYLE=['short','bun','pony','cap'];
const SC={t:0,ai:{x:HOME,tx:HOME,dir:1},cust:[],fx:[],mode:'idle',bake:null,shop:null,speed:1,shelf:{},heat:0,happy:0};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
let sayT=0;const say=t=>{const e=$('say');if(!e)return;e.innerHTML=em(esc(t));e.classList.add('show');clearTimeout(sayT);sayT=setTimeout(()=>e.classList.remove('show'),3200)};
const setAva=()=>{};
const OL='rgba(70,40,34,.75)';

function rr(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function ln(w=1.1,c=OL){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function ell(x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()}
function icon(id,x,y){
  if(id==='shokupan'){rr(x,y+1,9,6,1.5,'#e8c48a');rr(x,y,9,3,1.5,'#b8803e')}
  else if(id==='melonpan'){g.fillStyle='#f2d16b';g.beginPath();g.ellipse(x+4.5,y+4,4.6,3.2,0,0,7);g.fill();g.strokeStyle='#c9a440';g.lineWidth=.6;g.beginPath();g.moveTo(x+2,y+2);g.lineTo(x+7,y+6);g.moveTo(x+7,y+2);g.lineTo(x+2,y+6);g.stroke()}
  else if(id==='anpan'){g.fillStyle='#a8642e';g.beginPath();g.ellipse(x+4.5,y+4,4.6,3.2,0,0,7);g.fill();ell(x+4.5,y+2.6,.9,.9,'#2a1a12')}
  else if(id==='creampan'){g.fillStyle='#f3d6a0';g.beginPath();g.ellipse(x+4.5,y+4,5,2.8,0,0,7);g.fill();g.strokeStyle='#d4a868';g.lineWidth=.6;g.beginPath();g.moveTo(x+2,y+4);g.lineTo(x+7,y+4);g.stroke()}
  else{g.fillStyle='#6b3a24';g.beginPath();g.moveTo(x,y+4);g.lineTo(x+9,y+1);g.lineTo(x+9,y+7);g.closePath();g.fill();ell(x+9,y+4,1.4,2.6,'#f6e2c0')}
}
/* big anime eyes */
function eye(x,y,rx,ry,blink,iris){
  if(blink){g.beginPath();g.moveTo(x-rx,y);g.quadraticCurveTo(x,y+ry*.6,x+rx,y);ln(1.3,'#3a2320');return}
  const gr=g.createLinearGradient(0,y-ry,0,y+ry);gr.addColorStop(0,'#2e1b12');gr.addColorStop(1,iris);
  g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();
  ell(x,y+ry*.15,rx*.45,ry*.45,'#1c100b');
  ell(x-rx*.35,y-ry*.4,rx*.38,rx*.38,'#fff');ell(x+rx*.35,y+ry*.45,rx*.18,rx*.18,'#fff');
  g.beginPath();g.ellipse(x,y-ry*.1,rx*1.15,ry*1.05,0,Math.PI*1.1,Math.PI*1.9);ln(1.5,'#2a1a14');
}
function arm(x,y,ang,sleeve,len=11){
  g.save();g.translate(x,y);g.rotate(ang);rr(-3.6,-2,7.2,len,3.6,sleeve);g.beginPath();g.roundRect(-3.6,-2,7.2,len,3.6);ln(.9);ell(0,len,3,3,'#f8dccb');g.restore();
}
/* chibi Ai: x centre, y feet */
function drawAi(x,y,t,walk,cas){
  const a=SC.ai,dir=a.dir,hop=SC.happy>0?Math.abs(Math.sin(t*7))*4:0,bob=walk?Math.abs(Math.sin(t*11))*2.2:Math.sin(t*2.2)*.7;
  ell(x,y,17,4,'rgba(60,30,20,.18)');
  y-=hop+bob;
  const HR='#33241e',HR2='#4a3329',SK='#fbe3d4',SH=cas?'#eab3ae':'#fbf9f4';
  // back hair
  const hg=g.createLinearGradient(0,y-80,0,y-14);hg.addColorStop(0,HR2);hg.addColorStop(1,HR);
  g.fillStyle=hg;g.beginPath();g.roundRect(x-22,y-78,44,62,[20,20,12,12]);g.fill();ln();
  // legs
  const sw=walk?Math.sin(t*11)*3:0;
  rr(x-8+sw,y-13,6,12,3,'#f6d9c8');rr(x+2-sw,y-13,6,12,3,'#f6d9c8');
  rr(x-9+sw,y-4,8,5,2.5,'#4a3530');rr(x+1-sw,y-4,8,5,2.5,'#4a3530');
  // skirt
  g.fillStyle='#2b2220';g.beginPath();g.moveTo(x-11,y-24);g.lineTo(x+11,y-24);g.lineTo(x+15,y-11);g.quadraticCurveTo(x,y-8,x-15,y-11);g.closePath();g.fill();ln();
  // arms behind torso
  const up=SC.happy>0&&!walk,as=walk?Math.sin(t*11)*.5:Math.sin(t*2.2)*.05;
  const baking=SC.mode==='bake'&&SC.bake.ph==='cook';
  arm(x-12,y-33,up?2.6:baking?-1.2:.35+as,SH);
  arm(x+12,y-33,up?-2.6:baking?-1.9:-.35-as,SH);
  // torso
  g.fillStyle=SH;g.beginPath();g.roundRect(x-12,y-38,24,17,8);g.fill();ln();
  if(cas){g.beginPath();g.moveTo(x-5,y-38);g.lineTo(x,y-32);g.lineTo(x+5,y-38);ln(.9,'#c98f8a')}
  else{g.fillStyle='#f1e3bd';g.beginPath();g.roundRect(x-9,y-36,18,24,[3,3,6,6]);g.fill();ln(.9);
    g.strokeStyle='#3a2a24';g.lineWidth=1;g.beginPath();g.moveTo(x-8,y-36);g.lineTo(x-6,y-40);g.moveTo(x+8,y-36);g.lineTo(x+6,y-40);g.stroke();
    g.fillStyle='#c98a3e';g.beginPath();g.ellipse(x,y-27,4.2,2.4,0,Math.PI,0);g.fill();g.fillStyle='#a86d2a';g.fillRect(x-1.5,y-29.4,1,2.4);g.fillRect(x+1,y-29,1,2);
    rr(x-6,y-19,12,5,1.5,'#e8d6a8')}
  // head
  const hx=x+(walk?dir*1.5:0),hy=y-60;
  const sg=g.createRadialGradient(hx-6,hy-6,4,hx,hy,24);sg.addColorStop(0,'#fff1e8');sg.addColorStop(1,SK);
  g.fillStyle=sg;g.beginPath();g.ellipse(hx,hy,22,21,0,0,7);g.fill();ln();
  // face
  const bl=(t%3.6)<.13,fx=hx+(walk?dir*2:0);
  eye(fx-8,hy+2,4.4,5.6,bl,'#8a5a3a');eye(fx+8,hy+2,4.4,5.6,bl,'#8a5a3a');
  g.beginPath();g.arc(fx-8,hy+2,7.6,0,7);g.moveTo(fx+15.6,hy+2);g.arc(fx+8,hy+2,7.6,0,7);g.moveTo(fx-.4,hy+1);g.quadraticCurveTo(fx,hy-.5,fx+.4,hy+1);ln(1.15,'#24160f');
  if(SC.happy>0||cas){ell(fx-14,hy+10,3.6,1.8,`rgba(240,140,160,${SC.happy>0?.85:.5})`);ell(fx+14,hy+10,3.6,1.8,`rgba(240,140,160,${SC.happy>0?.85:.5})`)}
  if(SC.happy>0){g.fillStyle='#c7606a';g.beginPath();g.moveTo(fx-3,hy+13);g.quadraticCurveTo(fx,hy+18,fx+3,hy+13);g.closePath();g.fill()}
  else{g.beginPath();g.arc(fx,hy+12,2.4,.35,Math.PI-.35);ln(1,'#a8645c')}
  // hair front: bangs with side part + side locks
  g.fillStyle=HR;
  g.beginPath();g.moveTo(hx-23,hy+2);g.quadraticCurveTo(hx-24,hy-22,hx,hy-23);g.quadraticCurveTo(hx+24,hy-22,hx+23,hy+2);
  g.quadraticCurveTo(hx+19,hy-8,hx+14,hy-10);g.quadraticCurveTo(hx+10,hy-4,hx+9,hy-3);g.quadraticCurveTo(hx+6,hy-10,hx+1,hy-13);
  g.quadraticCurveTo(hx-4,hy-6,hx-10,hy-4);g.quadraticCurveTo(hx-11,hy-9,hx-15,hy-9);g.quadraticCurveTo(hx-20,hy-5,hx-23,hy+2);g.fill();ln();
  g.beginPath();g.roundRect(hx-25,hy-6,7,34,[4,4,6,6]);g.roundRect(hx+18,hy-6,7,34,[4,4,6,6]);g.fill();
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.6;g.beginPath();g.arc(hx-2,hy-8,15,Math.PI*1.15,Math.PI*1.45);g.stroke();
  // bandana
  if(!cas){g.fillStyle='#fbf8f1';g.beginPath();g.moveTo(hx-24,hy-7);g.quadraticCurveTo(hx-22,hy-30,hx,hy-31);g.quadraticCurveTo(hx+22,hy-30,hx+24,hy-7);g.quadraticCurveTo(hx,hy-17,hx-24,hy-7);g.fill();ln();
    g.beginPath();g.moveTo(hx+18,hy-20);g.lineTo(hx+31,hy-14);g.lineTo(hx+21,hy-11);g.closePath();g.fill();ln();
    g.strokeStyle='rgba(200,180,160,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(hx-14,hy-20);g.quadraticCurveTo(hx,hy-26,hx+12,hy-19);g.stroke()}
}
function drawCust(c,t){
  const walk=c.x!==c.tx,x=c.x;let y=234;
  ell(x,y,13,3.4,'rgba(60,30,20,.16)');
  y-=walk?Math.abs(Math.sin(c.ph+t*10))*2:Math.sin(c.ph+t*2)*.5;
  const s=walk?Math.sin(c.ph+t*10)*2.6:0,sk=c.skin;
  if(c.style==='pony'){ell(x-c.dir*14,y-40,6,12,c.hair,c.dir*.3)}
  rr(x-6+s,y-10,5,10,2.5,'#4a3b3b');rr(x+1-s,y-10,5,10,2.5,'#4a3b3b');
  g.fillStyle=c.shirt;g.beginPath();g.roundRect(x-10,y-28,20,19,7);g.fill();ln(.9);
  arm(x-10,y-25,.3+(walk?s*.12:0),c.shirt,9);arm(x+10,y-25,-.3-(walk?s*.12:0),c.shirt,9);
  const hx=x+c.dir*1,hy=y-44;
  g.fillStyle=sk;g.beginPath();g.ellipse(hx,hy,17,16,0,0,7);g.fill();ln(.9);
  const bl=((t+c.ph)%4)<.12;
  eye(hx-6+c.dir*1.5,hy+2,3.2,4.2,bl,'#5a3a28');eye(hx+6+c.dir*1.5,hy+2,3.2,4.2,bl,'#5a3a28');
  ell(hx-11,hy+8,2.6,1.3,'rgba(240,140,160,.5)');ell(hx+11,hy+8,2.6,1.3,'rgba(240,140,160,.5)');
  g.fillStyle=c.style==='cap'?c.cap:c.hair;
  g.beginPath();g.moveTo(hx-17,hy);g.quadraticCurveTo(hx-17,hy-18,hx,hy-18);g.quadraticCurveTo(hx+17,hy-18,hx+17,hy);g.quadraticCurveTo(hx+8,hy-9,hx-2,hy-8);g.quadraticCurveTo(hx-10,hy-7,hx-17,hy);g.fill();ln(.9);
  if(c.style==='cap'){rr(hx+(c.dir>0?2:-20),hy-9,18,4,2,c.cap)}
  if(c.style==='bun'){ell(hx,hy-20,6,5,c.hair);g.beginPath();g.ellipse(hx,hy-20,6,5,0,0,7);ln(.8)}
  if(c.bag)icon(c.item,x+c.dir*10-4,y-20);
  if(c.mood){rr(x-10,y-80,20,15,6,'#fff');g.beginPath();g.roundRect(x-10,y-80,20,15,6);ln(.8);g.fillStyle=c.mood==='ok'?'#e2557a':'#7d5f59';g.font='600 11px sans-serif';g.textAlign='center';g.fillText(c.mood==='ok'?'♥':'...',x,y-68.5)}
}
function draw(){
  const D=isDark(),t=SC.t,F=128;g.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);g.fillStyle=D?'#3f2b22':'#dfb892';g.fillRect(0,0,VW,VH);g.translate(0,Math.max(0,(VH-240)/2));
  g.fillStyle=D?'#3a2730':'#f9d9e1';g.fillRect(0,0,VW,F);
  g.fillStyle=D?'#322029':'#f3c6d2';for(let i=0;i<VW;i+=20)g.fillRect(i,0,10,F);
  g.fillStyle=D?'#2c1d24':'#eab7c5';g.fillRect(0,F-8,VW,8);
  for(let i=0;i<7;i++){g.fillStyle=i%2?(D?'#4a3328':'#e9c7a4'):(D?'#3f2b22':'#dfb892');g.fillRect(0,F+i*16,VW,16)}
  // window
  rr(66,20,62,58,5,D?'#1a2340':'#bfe6ff');
  if(D){ell(112,34,5,5,'#fff6c8')}else{const cx=((t*5)%90)+56;g.fillStyle='#fff';g.beginPath();g.arc(cx,44,6,0,7);g.arc(cx+7,42,8,0,7);g.arc(cx+15,45,5,0,7);g.fill()}
  g.fillStyle=D?'#2a1b20':'#fff';g.fillRect(66,20,62,3);g.fillRect(66,75,62,3);g.fillRect(95.5,20,3,58);g.fillRect(66,20,3,58);g.fillRect(125,20,3,58);
  // door
  rr(8,36,42,F-34,4,D?'#5a3b2e':'#b97c58');rr(14,44,30,30,3,D?'#26304c':'#d8f0ff');ell(42,86,2,2,'#f2c14e');
  // sign
  rr(244,6,90,20,6,D?'#5a3b44':'#fff');g.fillStyle=D?'#ffb3c7':'#d23f69';g.font='600 11px Mitr,sans-serif';g.textAlign='center';g.fillText('Aina Bakery',289,20);
  // shelf
  rr(250,30,78,84,4,D?'#4d3328':'#c98d66');
  MENU.forEach(m=>{const y=ROWY[m.id];g.fillStyle=D?'#2e1f1a':'#a96f4d';g.fillRect(253,y+9,72,3);if(m.lv>S.lv)return;const n=SC.shelf[m.id]||0;for(let i=0;i<Math.min(n,6);i++)icon(m.id,254+i*10,y);if(n>6){g.fillStyle='#fff';g.font='600 8px sans-serif';g.textAlign='right';g.fillText('×'+n,325,y+7)}});
  // oven
  rr(334,44,60,140,6,D?'#3b2b2a':'#7a5a50');rr(340,52,48,8,2,D?'#2a1e1d':'#5e443d');
  const h=SC.heat;rr(342,84,44,36,5,`rgb(${60+h*190},${40+h*110},${30+h*20})`);
  if(h>.05)ell(364,102,32,32,`rgba(255,190,90,${h*.35})`);
  rr(338,134,52,6,2,D?'#2a1e1d':'#5e443d');rr(352,0,12,44,2,D?'#2f2322':'#6a4c44');
  for(let i=0;i<3;i++){const p=((t*.5+i/3)%1);g.fillStyle=`rgba(255,255,255,${(1-p)*.5*(.3+h)})`;g.beginPath();g.arc(358+Math.sin(p*6+i)*4,18-p*20,3+p*4,0,7);g.fill()}
  if(SC.mode==='bake'&&SC.bake.ph==='cook'){rr(338,70,52,7,3.5,'#fff');rr(338,70,52*Math.min(1,SC.bake.t/2.4),7,3.5,'#d23f69')}
  // ai behind counter
  drawAi(SC.ai.x,160,t,Math.abs(SC.ai.x-SC.ai.tx)>.5,SC.mode==='idle'&&S.tab==='play'&&(S.step===1||S.step===7));
  // counter
  rr(126,140,168,9,3,D?'#e9d6cb':'#f2e1d3');rr(130,149,160,58,3,D?'#6b4434':'#b87a56');
  g.fillStyle=D?'#5a3a2c':'#a36947';for(let i=138;i<284;i+=28)g.fillRect(i,156,20,44);
  rr(146,124,26,16,3,'#8b8fa3');rr(149,127,20,6,1,'#c9f2d0');
  // customers + fx
  SC.cust.slice().sort((a,b)=>a.x-b.x).forEach(c=>drawCust(c,t));
  SC.fx.forEach(f=>{const k=f.l/f.m;g.globalAlpha=Math.min(1,k*2);
    if(f.k==='txt'){g.fillStyle=f.c;g.font=`600 ${f.s||10}px Mitr,sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.85)';g.strokeText(f.txt,f.x,f.y);g.fillText(f.txt,f.x,f.y)}
    else if(f.k==='spark'){ell(f.x,f.y,1.6+k*1.6,1.6+k*1.6,f.c)}
    else if(f.k==='fly'){const p=1-k,x=f.x0+(f.x1-f.x0)*p,y=f.y0+(f.y1-f.y0)*p-Math.sin(p*Math.PI)*34;icon(f.id,x-4,y-4)}
    g.globalAlpha=1});
}
function burst(x,y,n,c){for(let i=0;i<n;i++){const a=Math.random()*7,v=20+Math.random()*50;SC.fx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:.9,m:.9,c:rnd(c)})}}
function update(dt){
  SC.t+=dt;SC.happy=Math.max(0,SC.happy-dt);
  const a=SC.ai,sd=SC.mode==='shop'?dt*SC.speed:dt;
  if(a.x!==a.tx){const d=a.tx-a.x,st=90*dt;a.dir=Math.sign(d);a.x=Math.abs(d)<st?a.tx:a.x+Math.sign(d)*st}
  SC.heat+=((SC.mode==='bake'&&SC.bake.ph==='cook'?1:0)-SC.heat)*Math.min(1,dt*3);
  if(SC.mode==='bake'){const b=SC.bake;
    if(b.ph==='walk'&&a.x===a.tx){b.ph='cook';b.t=0}
    else if(b.ph==='cook'){b.t+=dt;if(Math.random()<dt*6)burst(364,78,1,['#ffd27f','#ffb347']);if(b.t>2.4){b.ph='back';a.tx=HOME;SC.shelf={...S.inv};burst(288,70,28,['#ffd27f','#ff86a6','#fff']);SC.happy=2;say('อบเสร็จแล้วค่ะ หอมจังเลย 🍞✨');portrait('bounce')}}
    else if(b.ph==='back'&&a.x===a.tx){SC.mode='idle';b.cb()}}
  if(SC.mode==='shop'){const sh=SC.shop;sh.el+=sd;sh.timer-=sd;
    if(sh.next<sh.list.length&&sh.timer<=0){spawn(sh.list[sh.next++]);sh.timer=sh.gap*(.7+Math.random()*.6)}
    sh.q.forEach((c,i)=>{const d=QPOS(i);
      if(c.st==='toQ'){if(c.path.length)c.path[c.path.length-1]=d;else c.st='queue'}
      else if(c.st==='queue'){if(!c.path.length&&(Math.abs(c.wx-d[0])>.05||Math.abs(c.wz-d[1])>.05))c.path=[d];if(i===0&&!c.path.length){c.st='pay';c.w=.9}}});
    SC.cust.forEach(c=>{
      move(c,sd);if(c.moodT>0){c.moodT-=sd;if(c.moodT<=0&&c.mood==='ok')c.mood=''}
      if(c.st==='in'&&!c.path.length){c.st='browse';c.w=1.6+Math.random()*1.2;const av=MENU.filter(m=>SC.shelf[m.id]>0);c.think=av.length?rnd(av).id:(S.hype||'shokupan');c.ang=Math.atan2(.6-c.wx,1.8-c.wz)}
      else if(c.st==='browse'){c.w-=sd;if(c.w<=0){c.think='';const d=decide(sh);
        if(d.walk==='look'){sh.look++;c.st='out';c.path=R_SHELF_OUT();if(Math.random()<.4){c.mood='ok';c.moodT=1}}
        else if(d.walk==='sad'){c.mood='sad';sh.sad++;c.st='out';c.path=R_SHELF_OUT();say('ขอโทษนะคะ ขนมหมดแล้วค่ะ...')}
        else{c.item=d.buys[0].item;c.buys=d.buys;c.pay=d.pay;c.bag='bread';c.st='toQ';sh.q.push(c);c.path=R_TO_Q(sh.q.length-1);if(d.bundle)sh.bundles++}}}
      else if(c.st==='toQ'&&!c.path.length)c.st='queue';
      else if(c.st==='queue'&&!c.path.length)c.ang=Math.PI;
      else if(c.st==='pay'){c.ang=Math.PI;c.w-=sd;if(c.w<=0){sh.q.shift();
        const pcs=c.buys.reduce((a,b)=>a+b.q,0);sh.rev+=c.pay;c.mood='ok';c.moodT=1.2;
        SC.fx.push({k:'txt',txt:'+'+Math.round(c.pay)+'฿'+(pcs>1?` (${pcs} ชิ้น)`:''),x:180,y:120,p3:[-.7,2.1,-1],vy:-25,l:1.1,m:1.1,c:'#d9921a',s:12});
        let seat=-1;if(Math.random()<.45)for(let s=0;s<seatsN();s++)if(!sh.seats[s]){seat=s;break}
        if(seat>=0){sh.seats[seat]=c;c.seat=seat;sh.dine++;c.st='toSeat';c.path=R_TO_SEAT(seatPos(seat))}
        else{sh.take++;c.bag='paper';c.st='out';c.path=R_Q_OUT()}
        live();if(Math.random()<.3)say(rnd(['ขอบคุณค่ะ แวะมาอีกนะคะ 🌼✨',seat>=0?'เชิญนั่งตามสบายเลยนะคะ 🍞✨':'ใส่ถุงให้เรียบร้อยแล้วค่ะ 🌼✨',c.buys.length>1?'ซื้อคู่คุ้มกว่า ขอบคุณค่ะ! 🍞✨':`${MENU.find(m=>m.id===c.item).n}อร่อยนะคะ!`]))}}
      else if(c.st==='toSeat'&&!c.path.length){c.st='eat';c.w=5+Math.random()*3;const t=TABLES[c.seat>>1];c.ang=Math.atan2(t[0]-c.wx,0)}
      else if(c.st==='eat'){c.w-=sd;if(c.w<=0){sh.seats[c.seat]=null;c.bag=null;c.st='out';c.mood='ok';c.moodT=1;c.path=R_SEAT_OUT(seatPos(c.seat))}}
    });
    SC.cust=SC.cust.filter(c=>!(c.st==='out'&&!c.path.length));
    if(sh.next>=sh.list.length&&!SC.cust.length){SC.mode='idle';SC.speed=1;sh.cb()}}
  SC.fx.forEach(f=>{f.l-=f.k==='fly'?sd:dt;if(f.vx){f.x+=f.vx*dt;f.vy+=60*dt}if(f.vy)f.y+=f.vy*dt;if(f.k==='fly'&&f.l<=0&&f.done)f.done.bag=true});
  SC.fx=SC.fx.filter(f=>f.l>0);
}
let last=performance.now();
let hudT=0;
const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);if(now-hudT>250){hudT=now;try{hud()}catch(e){}}if(cv.width){if(R3){try{R3.frame();R3.overlay()}catch(e){console.error(e);logErr(e,'3d-frame');R3=null;setView()}}else draw()}requestAnimationFrame(loop)};
requestAnimationFrame(loop);
function syncShelf(){if(SC.mode!=='idle')return;
  const stale=()=>Object.fromEntries(MENU.map(m=>[m.id,((S.st1||{})[m.id]||0)+((S.st2||{})[m.id]||0)]));
  SC.shelf=S.step===4?(S.shopDone?{...S.remain}:Object.fromEntries(MENU.map(m=>[m.id,(S.inv[m.id]||0)+((S.st1||{})[m.id]||0)+((S.st2||{})[m.id]||0)]))):stale()}

/* ---------- 1.1: cafe floor plan (world units) ---------- */
const DOORP=[-6.7,.6],SPOTS=[[-.5,2.75],[.4,2.75],[1.3,2.75],[2.1,2.75],[-1.15,1.8]];
const TABLES=[[3.4,2.9],[4.9,.9],[4.7,4.4],[1.8,4.5]];
const seatsN=()=>(2+(S.up.tables||0))*2;
const seatPos=i=>{const t=TABLES[i>>1];return[t[0]+(i%2?.95:-.95),t[1]]};
const QPOS=i=>[-.7-i*.9,-.15];
const R_IN=s=>[[-4.5,1.2],[-1.9,2.75],s];
const R_SHELF_OUT=()=>[[-1.9,2.75],[-4.5,1.2],DOORP];
const R_TO_Q=i=>[[-1.9,2.6],[-2.6,.65],QPOS(i)];
const R_Q_OUT=()=>[[-1.2,.65],[-4.5,.8],DOORP];
const R_TO_SEAT=s=>s[1]>4?[[0,.6],[2.45,.6],[2.45,3.7],s]:[[0,.6],[2.45,.6],s];
const R_SEAT_OUT=s=>(s[1]>4?[[2.45,3.7]]:[]).concat([[2.45,.6],[-1.2,.65],[-4.5,.8],DOORP]);
function move(c,sd){
  if(!c.path.length){c.walk=false;c.tx=c.x;return}
  const p=c.path[0],dx=p[0]-c.wx,dz=p[1]-c.wz,d=Math.hypot(dx,dz),st=1.15*sd;
  if(d<=st){c.wx=p[0];c.wz=p[1];c.path.shift()}else{c.wx+=dx/d*st;c.wz+=dz/d*st}
  if(d>.01){c.ang=Math.atan2(dx,dz);c.dir=dx<0?-1:1}
  c.walk=!!c.path.length;c.x=200+c.wx*30;c.tx=c.walk?c.x+c.dir:c.x;
}
function spawn(it){
  const cnt=SPOTS.map((_,i)=>SC.cust.filter(c=>c.spot===i&&(c.st==='in'||c.st==='browse')).length);
  const min=Math.min(...cnt),opts=cnt.map((n,i)=>n===min?i:-1).filter(i=>i>=0),si=rnd(opts),sp=SPOTS[si];
  const target=[sp[0]+(Math.random()-.5)*.3,sp[1]+(Math.random()-.5)*.2];
  SC.cust.push({wx:DOORP[0],wz:DOORP[1],x:0,tx:0,path:R_IN(target),spot:si,st:'in',w:0,item:it.item,type:it.type,think:'',bag:null,seat:-1,
    ph:Math.random()*6,shirt:rnd(SHIRT),hair:rnd(HAIR),cap:rnd(['#e2557a','#4a90c2','#f2b45e','#6bbf8a']),style:rnd(STYLE),skin:rnd(['#f6d5c0','#f1c9a8','#e8b892','#fbe1d0']),dir:1,ang:Math.PI/2,mood:'',moodT:0,walk:true});
}
const clock=()=>{if(S.step!==4)return '';if(SC.mode!=='shop')return S.shopDone?'17:00':'08:00';const m=Math.min(1,SC.shop.el/90)*540+480;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60/15)*15).padStart(2,'0')};
