/* game/logic.js — ระบบร้าน: ผลิต ขาย ค่าใช้จ่าย จบวัน */
/* ---------- game logic ---------- */
function bake(){
  if(SC.mode!=='idle')return;
  const p=planFit(S.plan);if(!total(p))return;
  const nd=need(p),eggUse=Math.ceil(nd.egg-1e-9);
  ING.forEach(i=>{const use=i.id==='egg'?eggUse:nd[i.id];S.stock[i.id]=Math.max(0,+(S.stock[i.id]-use).toFixed(4))});
  S.eggWaste=+((eggUse-nd.egg)*ING.find(i=>i.id==='egg').r).toFixed(2);
  S.made={...p};S.inv={...p};
  const N=30+5*S.up.sign+2*(S.lv-1),pp=Math.min(.8,(.35+S.rep*.0015)*(1+.1*S.skills.charm)*(TODAY().custMul||1));
  let n=0;for(let i=0;i<N;i++)if(Math.random()<pp)n++;n=Math.max(1,n);
  const prod=unlocked().filter(m=>p[m.id]>0);S.hype=prod.length?rnd(prod).id:null;
  S.appeal={};MENU.forEach(m=>S.appeal[m.id]=Math.max(.6,1-.03*((S.consec||{})[m.id]||0)));
  S.cust={n,N,p:+pp.toFixed(3)};S.shopDone=false;S.res=null;save();
  SC.shelf={};SC.mode='bake';SC.ai.tx=OVEN;say(TODAY().mewOff?'ไอลงมืออบเองวันนี้ค่ะ! *ยิ้มแบบจริงจัง* 🚀✨':'น้องมิวไปอบขนมให้แล้วค่ะ 🚀✨');
  SC.bake={ph:'walk',t:0,cb:()=>{S.step=4;save();render();autoNext(1200)}};
}
function openShop(){
  if(SC.mode!=='idle')return;
  const list=[];for(let i=0;i<S.cust.n;i++)list.push({});
  const f={...S.inv},s1={...(S.st1||{})},s2={...(S.st2||{})};
  SC.shelf={};MENU.forEach(m=>SC.shelf[m.id]=(f[m.id]||0)+(s1[m.id]||0)+(s2[m.id]||0));
  SC.ai.tx=HOME;SC.speed=RM.matches?4:1;SC.mode='shop';SC.cust=[];say(S.hype?`เปิดร้านแล้วค่ะ! วันนี้${MENU.find(m=>m.id===S.hype).n}กำลังฮิตนะคะ 🍞✨`:'เปิดร้านแล้วค่ะ! ยินดีต้อนรับค่ะ 🍞✨');
  SC.shop={list,next:0,timer:.3,gap:Math.min(6,Math.max(1.3,62/Math.max(1,list.length))),el:0,q:[],seats:[],f,s1,s2,soldBy:{},sold:0,sad:0,rev:0,take:0,dine:0,look:0,bundles:0,
    cb:()=>{const sh=SC.shop;S.shopDone=true;S.remain={...SC.shelf};S.mix={take:sh.take,dine:sh.dine,look:sh.look,sad:sh.sad};
      S.res={soldBy:sh.soldBy,sold:sh.sold,rev:+sh.rev.toFixed(2),look:sh.look,sad:sh.sad,bundles:sh.bundles,take:sh.take,dine:sh.dine};save();render();autoNext(900)}};
}
function sell(){
  const R=S.res||{soldBy:{},sold:0,rev:0,look:0,sad:0,bundles:0},T=TODAY(),fr=S.up.fridge;
  const rows=[];let left=0,discard=0,waste=0,produced=0;const nst1={},nst2={},soldLast={},consec={...(S.consec||{})};
  MENU.forEach(m=>{const id=m.id,sb=R.soldBy[id]||{f:0,s1:0,s2:0},made=(S.made||{})[id]||0,o1=(S.st1||{})[id]||0,o2=(S.st2||{})[id]||0;
    const fL=Math.max(0,made-sb.f),s1L=Math.max(0,o1-sb.s1),s2L=Math.max(0,o2-sb.s2),sold=sb.f+sb.s1+sb.s2;
    nst1[id]=fL;nst2[id]=s1L;discard+=s2L;waste+=s2L*unitCost(m);produced+=made;soldLast[id]=sold;
    consec[id]=made>0&&sold<made?(consec[id]||0)+1:0;
    if(made||o1||o2)rows.push({id,n:m.n,made,f:sb.f,s1:sb.s1,s2:sb.s2,sold,pr:price(m),fL,s1L,s2L});left+=fL+s1L});
  const rent=S.day%30===0&&S.day>=60?3500:0,oven=+(produced*.7).toFixed(2),pack=+(R.sold*1.5).toFixed(2),opex=+(50+oven+pack+rent).toFixed(2);
  S.money=+(S.money+R.rev-opex).toFixed(2);
  S.st1=nst1;S.st2=nst2;S.consec=consec;S.prevOrder={...S.plan};S.producedLast={...(S.made||{})};S.soldLast=soldLast;
  const sold=R.sold,exp=sold*2,repUp=Math.floor(sold/5+S.skills.charm*sold/10),repDown=Math.floor(R.sad/2)+(T.closed?1:0);
  S.rep=Math.max(0,Math.min(100,S.rep+repUp-repDown));S.exp+=exp;
  const lv0=S.lv;let lvUp=0;while(S.exp>=expNeed()){S.exp-=expNeed();S.lv++;S.sp++;lvUp++}
  const unlock=MENU.filter(m=>m.lv>lv0&&m.lv<=S.lv).map(m=>m.n);
  const cogs=+(MENU.reduce((a,m)=>a+((S.made||{})[m.id]||0)*unitCost(m),0)+(S.eggWaste||0)).toFixed(2);
  // Mew's fatigue
  const M=S.mew||(S.mew={fat:0,hosp:0});let mewNote='';
  if(T.closed)M.fat=Math.max(0,M.fat-60);
  else if(T.mewOff)M.fat=Math.max(0,M.fat-40);
  else{const base=30+S.skills.speed*15+S.up.oven*20;M.fat=Math.max(0,Math.min(100,Math.round(M.fat+30*produced/base-12+(T.push?10:0))));
    if(T.push&&Math.random()<.4){M.hosp=3;M.fat=30;S.money=+(S.money-800).toFixed(2);S.rep=Math.max(0,S.rep-3);mewNote='collapse'}}
  S.sale={rows,rev:R.rev,sold,dis:R.sad,look:R.look,bundles:R.bundles,left,discard,waste:+waste.toFixed(2),cogs,eggWaste:S.eggWaste||0,
    opex:{base:50,oven,pack,rent,total:opex},spent:+(T.spent||0).toFixed(2),profit:+(R.rev-opex).toFixed(2),exp,repUp,repDown,lvUp,unlock,closed:!!T.closed,mewNote};
  S.hist=(S.hist||[]).concat([{day:S.day,sold,customers:S.cust?S.cust.n:0,rev:R.rev}]).slice(-7);try{logDay()}catch(e){}S.inv={};S.made=S.made||{};S.step=5;
  if(mewNote==='collapse')post('ai','*ตกใจ* น้องมิวล้มระหว่างปิดร้านค่ะ! ต้องเข้าโรงพยาบาล 3 วัน ค่ารักษา 800 ฿ และคนเริ่มพูดกันว่าร้านใช้งานพนักงานหนัก (ชื่อเสียง −3)... ไอขอโทษนะคะ ไอน่าจะห้ามไว้');
  SC.fx.push({k:'txt',txt:'+'+exp+' EXP',x:SC.ai.x,y:80,vy:-12,l:1.6,m:1.6,c:'#d23f69',s:13});
  if(lvUp){SC.happy=4;portrait('bounce');burst(SC.ai.x,110,60,['#ffd27f','#ff86a6','#a8d8ea','#fff']);SC.fx.push({k:'txt',txt:'LEVEL UP!',x:SC.ai.x,y:60,vy:-10,l:2.4,m:2.4,c:'#d23f69',s:22})}
  else if(!R.sad&&sold){SC.happy=2;if(!left)portrait('shy')}
}

/* ---------- 7.0: engine sales decision per customer (SalesLayer 6.5.1) ---------- */
const STALE=()=>S.up.fridge?{f:1,s1:.9,s2:.85}:{f:1,s1:.8,s2:.75};
const POOLW={f:1,s1:.5,s2:.2};
function effP(x){return price(MENU.find(m=>m.id===x.item))*STALE()[x.pool]}
function pickW(pools){
  const w=pools.map(x=>{let v=1/Math.pow(effP(x),1.5);if(x.item===S.hype)v*=1.5;v*=(S.appeal&&S.appeal[x.item])||1;return v*POOLW[x.pool]});
  let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pools.length;i++){r-=w[i];if(r<=0)return pools[i]}return pools[pools.length-1];
}
function takeFrom(sh,x,q){sh[x.pool][x.item]-=q;const sb=sh.soldBy[x.item]||(sh.soldBy[x.item]={f:0,s1:0,s2:0});sb[x.pool]+=q;sh.sold+=q;
  SC.shelf[x.item]=(sh.f[x.item]||0)+(sh.s1[x.item]||0)+(sh.s2[x.item]||0)}
function decide(sh){
  if(Math.random()<.05)return{walk:'look'};
  const pools=[];MENU.forEach(m=>{const id=m.id;if((sh.f[id]||0)>0)pools.push({item:id,pool:'f'});if((sh.s1[id]||0)>0)pools.push({item:id,pool:'s1'});if((sh.s2[id]||0)>0)pools.push({item:id,pool:'s2'})});
  if(!pools.length)return{walk:'sad'};
  const fp=pools.filter(x=>x.pool==='f'),sp=pools.filter(x=>x.pool!=='f');
  if(fp.length&&sp.length&&Math.random()<.2){const a=pickW(fp),b=pickW(sp);takeFrom(sh,a,1);takeFrom(sh,b,1);
    return{buys:[{...a,q:1},{...b,q:1}],pay:+((effP(a)+effP(b))*.9).toFixed(2),bundle:1}}
  const c=pickW(pools),r=Math.random(),want=r<.7?1:r<.9?2:3,q=Math.min(want,sh[c.pool][c.item]);takeFrom(sh,c,q);
  return{buys:[{...c,q}],pay:+(q*effP(c)).toFixed(2)};
}
function closedDay(){
  if(S.step>3||SC.mode!=='idle')return false;
  S.made={};S.inv={};S.eggWaste=0;S.cust={n:0,N:0,p:0};S.res={soldBy:{},sold:0,rev:0,look:0,sad:0,bundles:0,take:0,dine:0};S.mix={take:0,dine:0,look:0,sad:0};
  S.shopDone=true;S.step=4;sell();post('ai','วันนี้ปิดร้านพักค่ะ ขนมค้างในตู้ยังเก็บไว้ขายพรุ่งนี้ได้นะคะ แต่ค่าน้ำไฟพื้นฐานยังต้องจ่ายอยู่ค่ะ *ยิ้มแบบนุ่มนวล*');
  daySummary();S.dayRun=!!S.auto;save();render();autoNext(1800);return true;
}
