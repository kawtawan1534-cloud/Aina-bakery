/* game/save.js — เซฟคลาวด์ บันทึกรายวัน บันทึกบั๊ก + เริ่มเกม (ต้องโหลดเป็นไฟล์สุดท้าย) */
/* ---------- 1.5: cloud save, daily log, bug log ---------- */
let cloudReady=false;
let DB=null,cloudT=0,cloudBusy=false,cloudAgain=false,errList=null,errT=0;
function queueCloud(){if(!DB||!cloudReady)return;clearTimeout(cloudT);cloudT=setTimeout(cloudSave,2500)}
async function cloudSave(){
  if(!DB)return;if(cloudBusy){cloudAgain=true;return}cloudBusy=true;
  try{await DB.doc('game/state').set({json:JSON.stringify(S),savedAt:S.savedAt||Date.now(),day:S.day,step:S.step,money:S.money,lv:S.lv,rep:S.rep,ver:'7.3.0'})}
  catch(e){if(e&&e.code==='unavailable'){setTimeout(queueCloud,4000)}else if(e&&e.code!=='revoked')logErr(e,'cloud-save')}
  cloudBusy=false;if(cloudAgain){cloudAgain=false;queueCloud()}
}
function logDay(){
  if(!DB||!S.sale)return;const x=S.sale;
  DB.doc('days/d'+S.day).set({day:S.day,at:new Date().toISOString(),ver:'7.3.0',money:S.money,rep:S.rep,lv:S.lv,exp:S.exp,
    customers:S.cust||null,sold:x.sold,rev:x.rev,opex:x.opex,profit:x.profit,spentOnStock:x.spent,cogs:x.cogs,eggWaste:x.eggWaste,
    disappointed:x.dis,lookOnly:x.look,bundles:x.bundles,leftover:x.left,discarded:x.discard,discardWaste:x.waste,levelUp:x.lvUp,closed:x.closed,
    mix:S.mix||null,plan:S.plan,hype:S.hype||null,rows:x.rows,dayOld:S.st1,twoDayOld:S.st2,mew:S.mew,today:S.today||{},stock:S.stock,auto:!!S.auto}).catch(e=>logErr(e,'day-log'));
}
function logErr(e,where){
  try{const it={t:new Date().toISOString(),where:where||'',msg:String(e&&(e.message||e.code)||e).slice(0,300),stack:String(e&&e.stack||'').slice(0,600),day:S.day,step:S.step,mode:SC.mode,ver:'7.3.0'};
    console.warn('[aina]',it);errList=(errList||[]).concat([it]).slice(-20);
    if(DB){clearTimeout(errT);errT=setTimeout(()=>DB.doc('game/errors').set({list:errList}).catch(()=>{}),1500)}}catch(_){}
}
addEventListener('error',ev=>logErr(ev.error||ev.message,'window'));
addEventListener('unhandledrejection',ev=>logErr(ev.reason,'promise'));
try{if(window.claude&&window.claude.use)window.claude.use('db').then(async d=>{
  if(!d)return;DB=d;
  try{const er=await DB.doc('game/errors').get();if(er.exists){const v=er.data();if(v&&Array.isArray(v.list))errList=v.list.concat(errList||[]).slice(-20)}}catch(_){}
  try{const snap=await DB.doc('game/state').get();const c=snap.exists?snap.data():null;
    if(c&&c.json&&String(c.ver||'').startsWith('7')&&(!HAD_LOCAL||(c.savedAt||0)>(S.savedAt||0)+1000)&&SC.mode==='idle'){
      clearTimeout(autoT);S=Object.assign(fresh(),JSON.parse(c.json));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}
      render();renderChat();post('ai',`ไอโหลดร้านจากที่เซฟไว้ล่าสุดแล้วค่ะ (วันที่ ${S.day}) 🌼✨`);
      if(S.auto){if(S.dayRun)autoNext(800);else if(S.step<=3&&!pendingBundle()&&!S.waitBundle)postBundle()}
    }
    cloudReady=true;cloudSave();
  }catch(e){logErr(e,'cloud-load');cloudReady=true}
}).catch(()=>{})}catch(e){}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act,id=b.dataset.id,d=+b.dataset.d;
  if(a==='speed'){SC.speed=d;render();return}
  if(a==='pt'){$('pt').className='';return}
  if(a==='aiimg'){const im=$('aiImg');if(im&&IMGS[id])im.src=IMGS[id];document.querySelectorAll('[data-act=aiimg]').forEach(x=>x.classList.toggle('on',x.dataset.id===id));return}
  if(a==='fig'){if(R3&&R3.figMode)R3.figMode(id);document.querySelectorAll('[data-act=fig]').forEach(x=>x.classList.toggle('on',x.dataset.id===id));return}
  if(a==='sheet'){S.sheet=S.sheet===id||!id?'':id;S.confirm=false;save();render();if(S.sheet==='chat'){const L=$('log');if(L)L.scrollIntoView({block:'end'})}return}
  if(a==='chip'){if(S.sheet&&S.sheet!=='chat')S.sheet='chat';if(id==='แนะนำแผน'&&S.auto&&S.step<=3&&SC.mode==='idle'){post('me',id);postBundle()}else sendText(id);render();return}
  if(a==='autotoggle'){setAuto(!S.auto);save();render();return}
  if(a==='aitoggle'){const q=aiQ();q.on=!q.on;if(q.on&&!SAMPLE)post('ai','สมอง AI ยังเชื่อมต่อไม่ได้ในหน้านี้ค่ะ ไอเปิดสวิตช์ไว้ให้ ถ้าเชื่อมได้เมื่อไหร่จะใช้ทันทีนะคะ');else post('ai',q.on?`เปิดสมอง AI แล้วค่ะ วันนี้คิดได้อีก ${q.limit-q.used} ครั้ง ถ้ามีหน้าต่างขออนุญาต กดอนุญาตได้เลยนะคะ 🚀✨`:'ปิดสมอง AI แล้วค่ะ ไอใช้สมองแบบปกตินะคะ 🌼✨');save();return}
  if(a==='ca'){const m=S.chat[+id];if(!m||m.done||!m.acts)return;const act=m.acts[d];if(!act)return;const ok=doAct(act.a);if(ok!==false){m.done=act.label}save();render();return}
  S.msg='';
  if(a==='tab'){S.sheet=id;S.confirm=false}
  else if(a==='next'){S.step++;if(S.step===6)(S.auto?reorderNote:proposeReorder)()}
  else if(a==='plan'){S.plan[id]=Math.max(0,(S.plan[id]||0)+d)}
  else if(a==='bake'){bake()}
  else if(a==='open'){openShop()}
  else if(a==='sell'){sell();daySummary()}
  else if(a==='buy'){S.buy[id]=Math.max(0,+((S.buy[id]||0)+d).toFixed(2))}
  else if(a==='order'){const c=ING.reduce((x,i)=>x+(S.buy[i.id]||0)*ingCost(i),0);if(c&&c<=S.money){placeOrder(ING.filter(i=>S.buy[i.id]>0).map(i=>({id:i.id,q:S.buy[i.id]})));S.buy={};S.bought=1;S.msg='สั่งเรียบร้อยแล้วค่ะ ของจะมาส่งพรุ่งนี้เช้านะคะ 🚀✨';burst(30,110,14,['#ffd27f','#fff'])}}
  else if(a==='newday'){newDay()}
  else if(a==='skill'){if(S.sp&&S.skills[id]<3){S.sp--;S.skills[id]++;S.msg=`ไอเรียนรู้ "${SK.find(k=>k.id===id).n}" แล้วค่ะ *ยิ้มแบบเขิน ๆ* 🌼✨`;SC.happy=2;portrait('shy');burst(SC.ai.x,110,24,['#ff86a6','#fff'])}}
  else if(a==='up'){const u=UP.find(x=>x.id===id),i=upInfo(u);if(!i.full&&S.money>=i.c){S.money-=i.c;S.up[id]=i.l+1;S.msg=`ได้${u.n}แล้วค่ะ! ร้านเราดูดีขึ้นเยอะเลย 🍞✨`;burst(200,100,40,['#ffd27f','#ff86a6','#a8d8ea']);portrait('bounce')}}
  else if(a==='reset'){S.confirm=true}
  else if(a==='resetno'){S.confirm=false}
  else if(a==='resetok'){S=fresh();clearTimeout(autoT);setTimeout(()=>{post('ai','เริ่มร้านใหม่แล้วค่ะ! *ยิ้มแบบนุ่มนวล*');postBundle()},0);SC.cust=[];SC.fx=[];SC.mode='idle';SC.ai.x=SC.ai.tx=HOME}
  save();render();
});
if(S.step===3&&S.cust&&S.inv&&Object.keys(S.inv).length)S.step=4; // resumed after reload mid-bake
if(S.waitBundle&&!(S.chat||[]).some(m=>m.acts&&!m.done&&m.acts[0]&&m.acts[0].a.t==='event'))S.waitBundle=false;
S.sheet='';try{$('ava').src=IMGS.face}catch(e){}
if(!S.chat||!S.chat.length){post('ai','สวัสดีค่ะนายท่าน ไอเป็นผู้จัดการร้านนะคะ สั่งงานไอได้ทั้งพิมพ์และกดปุ่มเลยค่ะ ทุกเช้าไอจะส่งแผนวันนี้มาให้ กดอนุมัติครั้งเดียว แล้วไอดูแลร้านต่อเองจนจบวันค่ะ 🌼✨');S.auto?postBundle():proposePlan(null,'วันแรกไอเสนอแผนอบแบบนี้ค่ะ')}else{renderChat();if(S.auto){if(S.dayRun)setTimeout(()=>autoNext(800),0);else if(S.step<=3&&!pendingBundle()&&!S.waitBundle)postBundle();else if(S.step<=3&&pendingBundle()&&pendingBundle().acts[0].a.items)postBundle(pendingBundle().acts[0].a.plan);else if(S.step===6&&!pendingEve())postEvening()}}
window.__dbg={get SC(){return SC},get S(){return S},clock,sendText,doAct,EVENTS,applyEvent};
render();
if(S.day===1&&S.step===1)setTimeout(()=>portrait('bounce'),700);
