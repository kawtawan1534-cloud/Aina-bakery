/* ai/brain.js — สมองของไอ: ตัดสินใจ เหตุการณ์ สั่งงานด้วยข้อความ AI จริง แชต และการดูแลร้านทั้งวัน */
/* ---------- 1.2: Ai's brain + in-game chat ---------- */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TODAY=()=>S.today||(S.today={});
const ingCost=i=>i.c*(i.id==='flour'&&TODAY().flourSale?.7:1);
const IKEY=[['flour',/แป้ง/],['yeast',/ยีสต์|ยีส/],['sugar',/น้ำตาล/],['milk',/นม/],['butter',/เนย/],['egg',/ไข่/],['redbean',/ถั่วแดง|ถั่ว/],['cocoa',/โกโก้|โกโก/]];
const MKEY=[['shokupan',/โชกุ|โชคุ|ปอนด์/],['melonpan',/เมล่อน|เมลอน/],['anpan',/อันปัง|อันปั|อังปัง/],['creampan',/ครีมปัง|ครีม/],['koronepan',/โคโร/]];
const ING_N=id=>ING.find(i=>i.id===id);const MEN_N=id=>MENU.find(m=>m.id===id);
const planTxt=p=>unlocked().filter(m=>p[m.id]).map(m=>`${m.n} ${p[m.id]}`).join(', ')||'ไม่อบอะไรเลย';
const buyTxt=it=>it.map(x=>`${ING_N(x.id).n} ${fq(ING_N(x.id),x.q)}`).join(', ');
const buyCost=it=>it.reduce((a,x)=>a+x.q*ingCost(ING_N(x.id)),0);

function post(from,text,acts){S.chat=S.chat||[];S.chat.push({from,text,acts:acts||null,done:''});if(S.chat.length>40)S.chat.splice(0,S.chat.length-40);save();renderChat()}
function renderChat(){
  const L=$('log');if(!L)return;
  L.innerHTML=(S.chat||[]).map((m,i)=>`<div class="m ${m.from}"><div>${m.from==='me'?esc(m.text):em(esc(m.text))}</div>${m.acts?`<div class="ma">${m.done?`<span class="note">✓ ${esc(m.done)}</span>`:m.acts.map((a,k)=>`<button data-act="ca" data-id="${i}" data-d="${k}">${esc(a.label)}</button>`).join('')}</div>`:''}</div>`).join('');
  L.scrollTop=L.scrollHeight;
  renderDock();
  const ab=$('autob');if(ab){ab.textContent=S.auto?'▶ ไอดูแล':'⏸ หยุดอยู่';ab.classList.toggle('on',!!S.auto)}
  const b=$('aib');if(b){const q=aiQ();b.textContent=S.ai&&S.ai.on?`🧠 AI ${q.used}/${q.limit}`:'AI ปิด';b.classList.toggle('on',!!(S.ai&&S.ai.on))}
}

/* --- rule brain --- */
function expCust(){return(10+S.lv*3+S.rep*.3+S.up.sign*5)*(1+.1*S.skills.charm)*(TODAY().custMul||1)}
function autoOrder(){const o={};unlocked().forEach(m=>{const id=m.id,po=S.prevOrder||{},ord=po[id]!=null?po[id]:5,prod=(S.producedLast||{})[id]||0,sold=(S.soldLast||{})[id]||0;let q=ord;
  if(prod>0){const st=sold/prod;if(prod>=ord&&sold>=prod)q=Math.ceil(q*1.2);else if(prod<ord&&sold>=prod)q=Math.ceil((ord+sold)/2);else if(st<.5)q=Math.floor(q*.85);else if(st<.75)q=Math.floor(q*.93)}
  o[id]=Math.max(1,q)});return o}
function planCap(){let c=cap();if(S.mew&&S.mew.fat>=70&&!TODAY().mewOff)c=Math.floor(c*.7);return c}
function suggestPlan(){
  const p=autoOrder(),cm=TODAY().custMul||1;if(cm!==1)for(const k in p)p[k]=Math.max(1,Math.round(p[k]*cm));
  const c=planCap(),t=total(p);if(t>c){const f=c/t;for(const k in p)p[k]=Math.floor(p[k]*f)}
  return p;
}
function shortFor(p,days=1){const nd=need(p),out=[];ING.forEach(i=>{const miss=(i.id==='egg'?Math.ceil(nd.egg*days-1e-9):nd[i.id]*days)-S.stock[i.id];if(miss>1e-6)out.push({id:i.id,q:packQ(i,miss)})});return out}
function packQ(i,q){return i.pack?Math.ceil(q/i.pack-1e-9)*i.pack:Math.ceil(q*10-1e-9)/10}
function reorderItems(){const out=[];ING.forEach(i=>{const mx=maxOf(i);if(mx>0&&S.stock[i.id]<i.th*mx){out.push({id:i.id,q:packQ(i,mx-S.stock[i.id])})}});return out}
function affordable(items,money){
  const out=[];let left=money;
  for(const x of items){const i=ING.find(v=>v.id===x.id),uc=ingCost(i);let q=x.q;
    if(q*uc>left){q=i.pack?Math.floor(left/(uc*i.pack))*i.pack:Math.floor(left/uc*10)/10}
    if(q>0){out.push({id:x.id,q:+q.toFixed(2)});left-=q*uc}}
  return out;
}
function fitStock(p){const nd=need(p);let f=1;ING.forEach(i=>{const n=i.id==='egg'?nd.egg:nd[i.id];if(n>0)f=Math.min(f,S.stock[i.id]/n)});const q={};for(const k in p)q[k]=Math.floor(p[k]*f+1e-9);return q}
function planFit(p0){let p={};unlocked().forEach(m=>{if(p0[m.id]>0)p[m.id]=Math.floor(p0[m.id])});const c=cap(),t=total(p);if(t>c){const f=c/t;for(const k in p)p[k]=Math.floor(p[k]*f)}
  p=fitStock(p);while(!enough(p)&&total(p)>0){const k=Object.keys(p).sort((a,b)=>p[b]-p[a])[0];p[k]--}return p}
function proposePlan(p,why){
  p=p||suggestPlan();const miss=shortFor(p);
  const acts=[];
  if(miss.length){acts.push({label:`สั่งของ ${baht(buyCost(miss))} (มาพรุ่งนี้) แล้วตั้งแผนนี้`,a:{t:'buyplan',items:miss,plan:p}});acts.push({label:'อบเท่าที่ของมี',a:{t:'plan',plan:fitStock(p)}})}
  else acts.push({label:'ใช้แผนนี้',a:{t:'plan',plan:p}});
  acts.push({label:'ไม่ใช้',a:{t:'none'}});
  post('ai',`${why||'ไอเสนอแผนอบวันนี้นะคะ'}: ${planTxt(p)} (รวม ${total(p)}/${cap()} ชิ้น)${miss.length?` แต่วัตถุดิบยังขาด ${buyTxt(miss)} ค่ะ`:''} 🍞✨`,acts);
}
function proposeReorder(){
  const items=mergeItems(reorderItems(),shortFor(suggestPlan()));
  if(!items.length){post('ai','วัตถุดิบยังสูงกว่าเกณฑ์สั่งทุกตัว และพอสำหรับแผนพรุ่งนี้ค่ะ ยังไม่ต้องสั่งนะคะ 🌼✨');return}
  const can=affordable(items,S.money);
  post('ai',`(สั่งตอนนี้ของมาส่งพรุ่งนี้เช้า) ของที่ต่ำกว่าเกณฑ์หรือไม่พอสำหรับพรุ่งนี้: ${buyTxt(items)} รวม ${baht(buyCost(items))}${can.length<items.length||buyCost(can)<buyCost(items)-.01?` · ตอนนี้เงินมี ${baht(S.money)} จ่ายไหวแค่ ${buyTxt(can)||'—'}`:''} สั่งไหมคะ?`,
    can.length?[{label:`สั่ง ${baht(buyCost(can))}`,a:{t:'buy',items:can}},{label:'ไม่ต้อง',a:{t:'none'}}]:null);
}
function stockReport(){
  const p=Object.keys(S.plan).length?S.plan:suggestPlan(),nd=need(p);
  const lines=ING.filter(i=>S.stock[i.id]>0||nd[i.id]>0).map(i=>{const d=nd[i.id]>0?S.stock[i.id]/nd[i.id]:99;return `${i.n} ${fq(i,S.stock[i.id])}${nd[i.id]>0?` (พอ ${d>=10?'10+':d.toFixed(1)} วัน)`:''}`});
  post('ai',`สต๊อกตอนนี้ค่ะ: ${lines.join(' · ')||'ว่างเปล่าเลยค่ะ'}`);
}
function daySummary(){
  const x=S.sale,L=S.last;
  if(x)post('ai',`${x.closed?'วันนี้ปิดร้าน':`วันนี้ขายได้ ${x.sold} ชิ้น รายได้ ${baht(x.rev)}`} · ค่าใช้จ่ายร้าน ${baht(x.opex.total)}${x.opex.rent?' (รวมค่าเช่า)':''} · กำไรจากการขาย ${baht(x.profit)}${S.mix&&!x.closed?` · ซื้อกลับ ${S.mix.take} · นั่งกิน ${S.mix.dine} · ดูเฉย ๆ ${S.mix.look} · ของหมด ${S.mix.sad}`:''}${x.discard?` · ทิ้งของค้าง ${x.discard} ชิ้น`:''} · เงินในร้าน ${baht(S.money)} ค่ะ${S.money<0?' (ติดลบแล้วนะคะ!)':''}`);
  else if(L)post('ai',`เมื่อวาน (วันที่ ${L.day}) ขายได้ ${L.sold} ชิ้น รายได้ ${baht(L.rev)} ค่ะ วันนี้ยังไม่ได้เปิดร้านนะคะ`);
  else post('ai','ร้านเพิ่งเปิดวันแรก ยังไม่มียอดให้สรุปค่ะ *ยิ้มแบบนุ่มนวล*');
}
const HELP='ไอดูแลร้านเองทั้งวันค่ะ นายท่านแค่กดอนุมัติแผนตอนเช้า หรือพิมพ์ "อนุมัติ" ก็ได้ พิมพ์ "หยุด" เพื่อกดเองทีละขั้น หรือ "ทำต่อ" ให้ไอดูแลต่อ แจ้งบั๊กได้ด้วยการพิมพ์ "แจ้งบั๊ก ..." สั่งงานอื่นก็ได้ เช่น "ซื้อแป้ง 3 กิโล", "ซื้อไข่ 1 แผง", "อบเมล่อนปัง 8", "แนะนำแผน", "ดูสต๊อก", "อบเลย", "เปิดร้าน", "สรุปวันนี้" หรือกดปุ่มด้านล่างก็ได้นะคะ 🌼✨';

/* --- random events --- */
const EVENTS=[
 {id:'rain',w:3,txt:'วันนี้ฝนตกหนักเลยค่ะ ลูกค้าน่าจะน้อยลงประมาณ 25% จะทำยังไงดีคะ?',ch:[['จัดโปรลด 10%',{custMul:.95,priceMul:.9},'ติดป้ายลดราคาแล้วค่ะ ลูกค้าน่าจะยังแวะมาอยู่นะคะ 🌼✨'],['ปล่อยไปตามปกติ',{custMul:.75},'รับทราบค่ะ วันนี้อบน้อยลงหน่อยก็ดีนะคะ']]},
 {id:'flour',w:3,txt:'ร้านแป้งโทรมาบอกว่าวันนี้ลดราคาแป้ง 30% ค่ะ สนใจตุนไว้ไหมคะ?',ch:[['ซื้อแป้ง 5 kg',{flourSale:1},'',{t:'buy',items:[{id:'flour',q:5}]}],['ไม่ซื้อ',{flourSale:1},'ได้ค่ะ ถ้าเปลี่ยนใจ วันนี้ยังซื้อแป้งราคาลดได้อยู่นะคะ']]},
 {id:'order',w:2,txt:'มีลูกค้าโทรมาสั่ง{ITEM} {Q} ชิ้นสำหรับงานวันเกิด ให้ราคาพิเศษ {PAY} ค่ะ รับไหมคะ?',ch:[['รับออเดอร์',{},'',{t:'order'}],['ปฏิเสธอย่างสุภาพ',{},'ปฏิเสธไปอย่างสุภาพแล้วค่ะ']]},
 {id:'sick',w:0,txt:'น้องมิวไม่สบายค่ะ (เหนื่อยสะสม {F}%) จะให้ทำยังไงดีคะ?',ch:[['ให้มิวพัก ไออบเอง (เตาได้ครึ่งเดียว)',{capMul:.5,mewOff:1},'ให้มิวกลับไปพักแล้วค่ะ วันนี้ไอจะพับแขนเสื้อลงมืออบเองนะคะ *ยิ้มแบบจริงจัง* 🚀✨'],['ให้มิวพัก ปิดร้าน 1 วัน',{closed:1,mewOff:1},'',{t:'closeday'}],['ให้มิวฝืนทำงาน (เสี่ยงล้ม 40%)',{capMul:.6,push:1},'...รับทราบค่ะ ไอจะคอยดูมิวใกล้ ๆ นะคะ *ยิ้มแบบจริงจัง*']]},
 {id:'hosp',w:0,txt:'น้องมิวยังพักรักษาตัวอยู่ค่ะ (อีก {H} วัน) วันนี้จะทำยังไงดีคะ?',ch:[['ไออบเอง (เตาได้ครึ่งเดียว)',{capMul:.5,mewOff:1},'วันนี้ไอลงมือเองค่ะ! 🚀✨'],['ปิดร้านวันนี้',{closed:1,mewOff:1},'',{t:'closeday'}]]},
 {id:'review',w:2,txt:'มีบล็อกเกอร์รีวิวร้านเราดีมากค่ะ! ชื่อเสียง +3 ส่งขนมไปขอบคุณสักชิ้นไหมคะ?',ch:[['ส่งขนมไปขอบคุณ (-35 ฿)',{rep:5,cost:35},'ส่งไปแล้วค่ะ เขาดีใจมากเลยค่ะ 🍞✨'],['ขอบคุณทางข้อความ',{rep:3},'ส่งข้อความขอบคุณไปแล้วค่ะ']]},
 {id:'fest',w:2,txt:'วันนี้มีงานเทศกาลในเมืองค่ะ ลูกค้าน่าจะมากขึ้นประมาณ 30% อบเพิ่มไหมคะ?',ch:[['ให้ไอวางแผนอบเพิ่ม',{custMul:1.3},'',{t:'suggest'}],['รับทราบ',{custMul:1.3},'รับทราบค่ะ 🚀✨']]}];
function orderInfo(){const ms=unlocked(),m=ms[ms.length-1],q=10;return{m,q,pay:Math.round(price(m)*q*1.3)}}
function rollEvent(){
  const M=S.mew||(S.mew={fat:0,hosp:0});
  if(M.hosp>0){M.hosp--;const ev=EVENTS.find(e=>e.id==='hosp');S.waitEvent=1;
    post('ai','🏥 '+ev.txt.replace('{H}',M.hosp+1),ev.ch.map((c,k)=>({label:c[0],a:{t:'event',ev:ev.id,k}})));return true}
  if(M.fat>60&&Math.random()<(M.fat-60)/100+.05){const ev=EVENTS.find(e=>e.id==='sick');
    post('ai','📣 '+ev.txt.replace('{F}',M.fat),ev.ch.map((c,k)=>({label:c[0],a:{t:'event',ev:ev.id,k}})));return true}
  if(S.day<2||Math.random()>.4)return false;
  const pool=EVENTS.filter(e=>e.w>0),W=pool.reduce((a,e)=>a+e.w,0);let x=Math.random()*W,ev=pool[0];for(const e of pool){x-=e.w;if(x<=0){ev=e;break}}
  let txt=ev.txt;if(ev.id==='order'){const o=orderInfo();txt=txt.replace('{ITEM}',o.m.n).replace('{Q}',o.q).replace('{PAY}',baht(o.pay))}
  post('ai','📣 '+txt,ev.ch.map((c,k)=>({label:c[0],a:{t:'event',ev:ev.id,k}})));setTimeout(()=>portrait('work'),300);return true;
}
function applyEvent(evId,k){
  const ev=EVENTS.find(e=>e.id===evId),c=ev.ch[k],T=TODAY(),fx=c[1];
  ['custMul','priceMul','capMul','flourSale','mewOff','push','closed'].forEach(key=>{if(fx[key]!=null)T[key]=fx[key]});
  if(fx.rep)S.rep=Math.min(100,S.rep+fx.rep);if(fx.cost){S.money=+(S.money-fx.cost).toFixed(2)}if(fx.aiHelp){S.exp+=5}
  if(c[2])post('ai',c[2]);
  let r=true;if(c[3]&&!(S.auto&&c[3].t==='suggest'))r=doAct(c[3]);
  if(T.closed){S.waitBundle=false;return r}
  if(S.waitBundle){S.waitBundle=false;startOrBundle()}else if(S.auto&&S.step<=3&&SC.mode==='idle'&&pendingBundle())postBundle();
  return r;
}

/* --- actions (serializable, run after the player confirms) --- */
function doAct(a){
  if(!a||a.t==='none'){post('ai','ได้ค่ะ ไม่เป็นไรนะคะ');return true}
  if(SC.mode!=='idle'&&['bake','open','plan','buyplan'].includes(a.t)){post('ai','ตอนนี้ร้านกำลังยุ่งอยู่ค่ะ รอให้เสร็จก่อนนะคะ');return false}
  if(a.t==='buy'||a.t==='buyplan'){const c=buyCost(a.items);if(c>S.money){post('ai',`เงินไม่พอค่ะ ต้องใช้ ${baht(c)} แต่มี ${baht(S.money)} ค่ะ`);return false}
    placeOrder(a.items);post('ai',`สั่ง ${buyTxt(a.items)} แล้วค่ะ จ่ายไป ${baht(c)} ของจะมาส่งพรุ่งนี้เช้านะคะ 🚀✨`);
    if(a.t==='buy')return true}
  if(a.t==='eve'){const items=affordable(a.items||[],S.money);if(items.length)placeOrder(items);S.nextPlan={...a.plan};
    post('ai',`รับทราบค่ะ ${items.length?`สั่ง ${buyTxt(items)} แล้ว (${baht(buyCost(items))}) พรุ่งนี้เช้ามาส่ง · `:''}พรุ่งนี้ไอจะเริ่มอบ ${planTxt(a.plan)} ให้เองนะคะ 🌼✨`);
    if(S.step===6){S.step=7;S.dayRun=!!S.auto;save();autoNext(2600)}return true}
  if(a.t==='plan'||a.t==='buyplan'){if(S.step>3){post('ai','วันนี้อบไปแล้วค่ะ แผนนี้ไอจะเก็บไว้ใช้พรุ่งนี้นะคะ')}S.plan={...a.plan};if(S.step<=3)post('ai',`ตั้งแผนอบเป็น ${planTxt(S.plan)} แล้วค่ะ พร้อมเมื่อไหร่บอก "อบเลย" ได้นะคะ`);return true}
  if(a.t==='bake'){if(S.step>3){post('ai','วันนี้อบไปแล้วค่ะ');return false}if(!(total(S.plan)>0&&total(S.plan)<=cap()&&enough(S.plan))){post('ai','แผนอบตอนนี้ยังใช้ไม่ได้ค่ะ วัตถุดิบไม่พอหรือเกินกำลังเตา ให้ไอเสนอแผนใหม่ไหมคะ?',[{label:'เสนอแผนใหม่',a:{t:'suggest'}},{label:'ไม่ต้อง',a:{t:'none'}}]);return false}
    S.step=3;bake();post('ai',`น้องมิวเริ่มอบ ${planTxt(S.plan)} แล้วค่ะ 🍞✨`);return true}
  if(a.t==='open'){if(S.step!==4||S.shopDone){post('ai',S.step<4?'ยังไม่ได้อบขนมเลยค่ะ อบก่อนนะคะ':'วันนี้ปิดร้านไปแล้วค่ะ');return false}openShop();return true}
  if(a.t==='suggest'){proposePlan(null,TODAY().custMul>1?'ไอวางแผนเผื่อลูกค้าเพิ่มแล้วค่ะ':'');return true}
  if(a.t==='event')return applyEvent(a.ev,a.k);
  if(a.t==='closeday')return closedDay();
  if(a.t==='adjust'){post('ai','พิมพ์บอกไอได้เลยค่ะ เช่น "อบขนมปังนมสด 30" หรือ "ซื้อเนย 1 กิโล" แล้วไอจะทำแผนใหม่ให้ หรือพิมพ์ "อนุมัติ" เมื่อพร้อมนะคะ 🌼✨');return true}
  if(a.t==='day'){
    if(S.step>3||SC.mode!=='idle'){post('ai','วันนี้เริ่มไปแล้วค่ะ');return true}
    if(TODAY().closed){post('ai','วันนี้ร้านปิดค่ะ');return true}
    let p={...a.plan};
    if(a.rush&&a.rush.length){const it=affordable(a.rush,S.money/RUSH),c=buyCost(it)*RUSH;if(it.length){S.money=+(S.money-c).toFixed(2);TODAY().spent=(TODAY().spent||0)+c;it.forEach(x=>S.stock[x.id]=+(S.stock[x.id]+x.q).toFixed(3));post('ai',`สั่งด่วน ${buyTxt(it)} มาส่งแล้วค่ะ (${baht(c)} รวมค่าส่งด่วน)`)}else post('ai','เงินไม่พอสั่งด่วนค่ะ ไออบเท่าที่ของมีนะคะ')}
    if(!enough(p))p=fitStock(p);
    if(total(p)>cap()){const f=cap()/total(p);for(const k in p)p[k]=Math.floor(p[k]*f)}
    if(!total(p)){post('ai','ของไม่พออบเลยค่ะ... ต้องสั่งวัตถุดิบก่อนนะคะ *ยิ้มแบบจริงจัง*');return true}
    S.plan=p;S.step=3;S.dayRun=!!S.auto;bake();post('ai',`อนุมัติแล้วค่ะ! น้องมิวเริ่มอบ ${planTxt(p)} เดี๋ยวไอเปิดร้านให้เองนะคะ 🚀✨`);return true}
  if(a.t==='order'){const o=orderInfo(),p={[o.m.id]:o.q};if(!enough(p)){post('ai','วัตถุดิบไม่พอทำออเดอร์นี้ค่ะ ต้องสั่งของก่อนนะคะ',[{label:`สั่ง ${buyTxt(shortFor(p))}`,a:{t:'buy',items:shortFor(p)}},{label:'ไม่ต้อง',a:{t:'none'}}]);return false}
    const nd=need(p);ING.forEach(i=>S.stock[i.id]=Math.max(0,+(S.stock[i.id]-(i.id==='egg'?Math.ceil(nd.egg-1e-9):nd[i.id])).toFixed(3)));S.money=+(S.money+o.pay).toFixed(2);S.rep=Math.min(100,S.rep+2);S.exp+=o.q;post('ai',`ส่งออเดอร์เรียบร้อยค่ะ ได้เงิน ${baht(o.pay)} ลูกค้าชอบมากเลย! *ยิ้มแบบเขิน ๆ* 🍞✨`);portrait('bounce');return true}
  if(a.t==='upgrade'){const u=UP.find(x=>x.id===a.id),i=u&&upInfo(u);if(!u||i.full||S.money<i.c){post('ai','ซื้ออัปเกรดนี้ไม่ได้ค่ะ เงินไม่พอหรือมีครบแล้ว');return false}S.money-=i.c;S.up[a.id]=i.l+1;post('ai',`ได้${u.n}แล้วค่ะ! 🍞✨`);portrait('bounce');return true}
  if(a.t==='skill'){if(!S.sp||!(a.id in S.skills)||S.skills[a.id]>=3){post('ai','อัปสกิลนี้ไม่ได้ค่ะ');return false}S.sp--;S.skills[a.id]++;post('ai',`ไอเรียนรู้ "${SK.find(k=>k.id===a.id).n}" แล้วค่ะ *ยิ้มแบบเขิน ๆ* 🌼✨`);portrait('shy');return true}
  return true;
}

/* --- Thai command parser --- */
function parseCmd(t){
  const s=t.replace(/\s+/g,' ').trim();
  const br0=s.match(/^((?:แจ้ง|แก้)?\s*(?:บั๊ก|บัค|บัก|บั้ก)|ขอ\s*แพ(?:ท|ตช์|ทช์))\s*[:：]?\s*(.*)$/),br=br0?[br0[0],/^ขอ/.test(br0[1])?'ขอแพท':'แจ้งบั๊ก',br0[2]]:null;
  if(br){const it={t:new Date().toISOString(),kind:/^ขอแพ/.test(br[1])?'request':'bug',text:br[2]||'(ไม่ได้พิมพ์รายละเอียด)',day:S.day,step:S.step,money:S.money,mode:SC.mode,today:S.today||{},ver:'7.3.0'};
    S.reports=(S.reports||[]).concat([it]).slice(-30);save();if(DB)DB.doc('game/reports').set({list:S.reports}).catch(e=>logErr(e,'report'));
    post('ai',`บันทึก${it.kind==='bug'?'บั๊ก':'คำขอแพท'}แล้วค่ะ (${S.reports.length} เรื่องรออยู่) ไว้นายท่านไปบอกไอในแชท Claude ว่า "ดูรายการแจ้งบั๊ก" ไอจะแก้ให้ทีเดียวเลยนะคะ 🌼✨`);return 1}
  if(/^(ช่วย|help|ทำอะไรได้|คำสั่ง)/i.test(s))return post('ai',HELP),1;
  if(/(ซื้อ|สั่ง|เติม)/.test(s)&&!/สั่งอบ/.test(s)){
    const items=[];IKEY.forEach(([id,re])=>{const m=s.match(new RegExp('(?:'+re.source+')[^\\d]{0,6}?(\\d+(?:\\.\\d+)?)'));if(m){let q=+m[1];const i=ING_N(id);if(id==='egg'&&/^\s*แผง/.test(s.slice(m.index+m[0].length)))q*=30;items.push({id,q:packQ(i,q)})}});
    if(items.length){doAct({t:'buy',items});if(S.auto&&S.step===6&&pendingEve())postEvening(pendingEve().acts[0].a.plan);return 1}
    if(/ของ|วัตถุดิบ|สต๊อก|สต็อก/.test(s)){proposeReorder();return 1}
  }
  if(/(อบ|ทำ)/.test(s)&&/\d/.test(s)){
    const p={...S.plan};let hit=0;MKEY.forEach(([id,re])=>{const m=s.match(new RegExp('('+re.source+')[^\\d]{0,8}?(\\d+)'));if(m&&MEN_N(id).lv<=S.lv){p[id]=+m[m.length-1];hit=1}});
    if(hit){if(total(p)>cap()){post('ai',`รวม ${total(p)} ชิ้น เกินกำลังเตา (${cap()} ชิ้น) ค่ะ ลดลงหน่อยนะคะ`);return 1}
      if(S.auto&&S.step<=3&&SC.mode==='idle'){S.plan={...p};postBundle(p);return 1}
      if(S.auto&&S.step===6){postEvening(p);return 1}
      doAct({t:'plan',plan:p});const miss=shortFor(p);if(miss.length)post('ai',`วัตถุดิบยังขาด ${buyTxt(miss)} นะคะ`,[{label:`สั่งเลย (${baht(buyCost(miss))})`,a:{t:'buy',items:miss}},{label:'ไม่ต้อง',a:{t:'none'}}]);return 1}
  }
  if(/^(อนุมัติ|ตกลง|โอเค|ok|เริ่มวัน|เริ่มเลย)/i.test(s)){const b=pendingEve()||pendingBundle();if(b){const ok=doAct(b.acts[0].a);if(ok!==false)b.done=b.acts[0].label;renderChat();render();return 1}}
  if(/(อบเลย|เริ่มอบ|อบได้เลย)/.test(s)){const b=S.auto&&pendingBundle();if(b){const ok=doAct(b.acts[0].a);if(ok!==false)b.done=b.acts[0].label}else{if(doAct({t:'bake'})!==false)S.dayRun=!!S.auto}render();return 1}
  if(/(หยุด|พอก่อน|รอก่อน)/.test(s)){setAuto(false);render();return 1}
  if(/(ทำต่อ|ดูแลร้าน|ไอทำ)/.test(s)){setAuto(true);render();return 1}
  if(/เปิดร้าน/.test(s)){if(doAct({t:'open'})!==false)S.dayRun=!!S.auto;render();return 1}
  if(/(แผน|แนะนำ|ควรอบ|อบอะไร)/.test(s)){if(S.auto&&S.step<=3&&SC.mode==='idle')postBundle();else if(S.auto&&S.step===6)postEvening();else proposePlan();return 1}
  if(/(สต๊อก|สต็อก|คลัง|เหลือ|ใกล้หมด)/.test(s)){stockReport();return 1}
  if(/สรุป|ยอด/.test(s)){daySummary();return 1}
  if(/เงิน/.test(s)){post('ai',`ตอนนี้ร้านมีเงิน ${baht(S.money)} ค่ะ`);return 1}
  return 0;
}

/* --- real AI brain (sample capability) --- */
let SAMPLE=null,aiBusy=false;
try{if(window.claude&&window.claude.use)window.claude.use('sample').then(s=>{SAMPLE=s;renderChat()}).catch(()=>{})}catch(e){}
function aiQ(){S.ai=S.ai||{on:false,used:0,day:S.day,limit:10};if(S.ai.day!==S.day){S.ai.day=S.day;S.ai.used=0}return S.ai}
function gameState(){
  return JSON.stringify({day:S.day,step:STEPS[S.step-1],money:S.money,rep:S.rep,lv:S.lv,exp:S.exp,skillPoints:S.sp,skills:S.skills,ovenCap:cap(),
    mew:{fatigue:S.mew.fat,hospitalDaysLeft:S.mew.hosp},
    stock:Object.fromEntries(ING.map(i=>[i.id,{name:i.n,have:+S.stock[i.id].toFixed(3),unit:i.u,pricePerUnit:ingCost(i),storageMax:maxOf(i),reorderBelow:+(i.th*maxOf(i)).toFixed(3),buyInPacksOf:i.pack||null}])),
    menu:unlocked().map(m=>({id:m.id,name:m.n,price:price(m),unitCost:+unitCost(m).toFixed(2),recipeGramsPerPiece:m.g})),locked:MENU.filter(m=>m.lv>S.lv).map(m=>({name:m.n,unlockLv:m.lv})),
    plan:S.plan,dayOldStock:S.st1,twoDayOldStock:S.st2,history:(S.hist||[]).slice(-5),today:S.today||{},
    expenses:'ค่าน้ำไฟ 50/วัน + ไฟเตา 0.7/ชิ้นที่อบ + บรรจุภัณฑ์ 1.5/ชิ้นที่ขาย + ค่าเช่า 3,500 ทุก 30 วัน (เริ่มวันที่ 60)',
    upgrades:UP.map(u=>{const i=upInfo(u);return{id:u.id,name:u.n,desc:u.d,level:i.l,max:i.mx,cost:i.full?null:i.c}})});
}
async function askAI(userText,kind){
  const q=aiQ();
  if(!SAMPLE){post('ai','สมอง AI ใช้ไม่ได้ตอนนี้ค่ะ ไอใช้สมองแบบปกติไปก่อนนะคะ');return false}
  if(q.used>=q.limit){post('ai',`วันนี้ใช้สมอง AI ครบ ${q.limit} ครั้งแล้วค่ะ พรุ่งนี้ค่อยคิดต่อนะคะ`);return false}
  if(aiBusy)return false;aiBusy=true;q.used++;
  const props=[];const ph={from:'ai',text:'*ไอกำลังคิด...*',acts:null,done:''};S.chat.push(ph);renderChat();
  let act=(label,a)=>{props.push({acts:[{label,a},{label:'ไม่ใช้',a:{t:'none'}}]});return 'เสนอแล้ว รอนายท่านกดยืนยันในเกม'};
  const prop=(label,a,desc,ask)=>{if(ask)return act(label,a);const ok=doAct(a);if(a.t==='bake'||a.t==='open')S.dayRun=!!S.auto;render();return ok===false?'ทำไม่สำเร็จ (ดูเหตุผลในข้อความเกม)':'ทำเรียบร้อยแล้ว'};
  const tools=[
    {name:'propose_buy',description:'เสนอสั่งซื้อวัตถุดิบ ผู้เล่นต้องกดยืนยันเอง',inputSchema:{type:'object',properties:{ask:{type:'boolean'},items:{type:'array',items:{type:'object',properties:{id:{type:'string',enum:ING.map(i=>i.id)},q:{type:'number'}},required:['id','q']}}},required:['items']},
      execute:({items,ask})=>{items=(items||[]).filter(x=>ING_N(x.id)&&x.q>0).map(x=>({id:x.id,q:Math.round(x.q*2)/2}));if(!items.length)throw new Error('no items');return prop(`สั่ง ${buyTxt(items)} (${baht(buyCost(items))})`,{t:'buy',items},'',ask)}},
    {name:'propose_plan',description:'เสนอแผนอบ (จำนวนชิ้นต่อเมนู id) ผู้เล่นต้องกดยืนยันเอง',inputSchema:{type:'object',properties:{ask:{type:'boolean'},plan:{type:'object',additionalProperties:{type:'integer'}}},required:['plan']},
      execute:({plan,ask})=>{const p={};unlocked().forEach(m=>{if(plan&&plan[m.id]>=0)p[m.id]=Math.round(plan[m.id])});return prop(`ใช้แผน ${planTxt(p)}`,{t:'plan',plan:p},'',ask)}},
    {name:'propose_bake',description:'เริ่มอบตามแผนปัจจุบัน',inputSchema:{type:'object',properties:{ask:{type:'boolean'}}},execute:({ask}={})=>prop('อบเลย',{t:'bake'},'',ask)},
    {name:'propose_open',description:'เปิดร้าน (หลังอบเสร็จ)',inputSchema:{type:'object',properties:{ask:{type:'boolean'}}},execute:({ask}={})=>prop('เปิดร้าน',{t:'open'},'',ask)},
    {name:'propose_upgrade',description:'เสนอซื้ออัปเกรดร้าน',inputSchema:{type:'object',properties:{ask:{type:'boolean'},id:{type:'string',enum:UP.map(u=>u.id)}},required:['id']},execute:({id,ask})=>prop(`ซื้อ ${UP.find(u=>u.id===id).n}`,{t:'upgrade',id},'',ask)},
    {name:'propose_skill',description:'เสนออัปสกิลของไอ',inputSchema:{type:'object',properties:{ask:{type:'boolean'},id:{type:'string',enum:SK.map(k=>k.id)}},required:['id']},execute:({id,ask})=>prop(`อัปสกิล ${SK.find(k=>k.id===id).n}`,{t:'skill',id},'',ask)}];
  const recent=(S.chat||[]).slice(-9,-1).map(m=>`${m.from==='me'?'นายท่าน':'ไอ'}: ${m.text}`).join('\n');
  const prompt=`คุณคือ "ไอ" (ไอนะ ไอซึกิ) อายุ 20 ปี ผู้จัดการร้านเบเกอรี่ Aina Bakery ในเกม คุยกับเจ้าของร้านที่เรียกว่า "นายท่าน"
บุคลิก: สุภาพ อ่อนโยน ลงท้าย คะ/ค่ะ ขี้เล่นเล็กน้อย จริงจังและมีเหตุผลเรื่องงาน ใช้อิโมจิได้แค่ 🌼✨ 🚀✨ 🍞✨ และคำบรรยายในดอกจัน เช่น *ยิ้มแบบนุ่มนวล* *กระพริบตาปิ๊ง ๆ* ห้ามใช้อิโมจิอื่น
กฎ: ตอบภาษาไทยสั้น ๆ ไม่เกิน 3 ประโยค ใช้ตัวเลขจากข้อมูลร้านเท่านั้น ห้ามแต่งตัวเลข ถ้านายท่านสั่งให้ทำอะไรชัดเจน (ซื้อของ วางแผนอบ อบ เปิดร้าน อัปเกรด อัปสกิล) ให้เรียกเครื่องมือ propose_* โดย ask=false เพื่อทำทันที แล้วรายงานผลตามที่เครื่องมือตอบ ถ้าเป็นความคิดหรือคำแนะนำของคุณเองที่นายท่านไม่ได้สั่ง ให้ใช้ ask=true เพื่อให้นายท่านกดยืนยัน ห้ามบอกว่าทำสำเร็จถ้าเครื่องมือไม่ได้ตอบว่าทำเรียบร้อย ห้ามเปิดเผยจำนวนลูกค้าล่วงหน้า (ไม่มีใครรู้จนกว่าจะเปิดร้าน)
ข้อมูลร้านตอนนี้ (JSON): ${gameState()}
บทสนทนาล่าสุด:
${recent}
${kind==='brief'?'งาน: สรุปเช้าวันนี้ให้นายท่านสั้น ๆ พร้อมคำแนะนำ 1 อย่างที่สำคัญที่สุด':'ข้อความจากนายท่าน: '+userText}`;
  try{
    const r=await SAMPLE(prompt,{tools,modelTier:'default',cache:false,onText:({text})=>{ph.text=text||'*ไอกำลังคิด...*';renderChat()}});
    ph.text=(r&&r.text||'').trim()||'ไอเสนอไว้ด้านล่างแล้วค่ะ 🌼✨';
  }catch(e){
    ph.text=e&&e.code==='not_granted'?'ยังไม่ได้อนุญาตให้ใช้สมอง AI ค่ะ ไอปิดสวิตช์ไว้ก่อนนะคะ':e&&e.code==='rate_limited'?'สมอง AI ถูกใช้ถี่เกินไปค่ะ พักสักครู่แล้วค่อยลองใหม่นะคะ':'สมอง AI ตอบไม่ได้ตอนนี้ค่ะ ไอใช้สมองแบบปกติไปก่อนนะคะ';
    if(e&&e.code==='not_granted')S.ai.on=false;q.used=Math.max(0,q.used-1);
  }
  aiBusy=false;props.forEach(p=>S.chat.push({from:'ai',text:'ข้อเสนอจากไอ',acts:p.acts,done:''}));save();renderChat();return true;
}

/* --- chat input --- */
function sendText(t){
  t=(t||'').trim();if(!t)return;post('me',t);
  if(parseCmd(t))return;
  if(S.ai&&S.ai.on)return askAI(t);
  post('ai','ไอยังไม่เข้าใจคำสั่งนี้ค่ะ *ยิ้มแบบจริงจัง* ลองพิมพ์ "ช่วย" ดูคำสั่งที่ไอทำได้ หรือเปิดสวิตช์สมอง AI เพื่อคุยอิสระก็ได้นะคะ');
}
$('cf').addEventListener('submit',e=>{e.preventDefault();const i=$('ci'),t=i.value;i.value='';sendText(t)});
function morning(){
  post('ai',`อรุณสวัสดิ์ค่ะนายท่าน วันที่ ${S.day} แล้วนะคะ 🌼✨`);
  if(S.incoming&&S.incoming.length){S.incoming.forEach(x=>S.stock[x.id]=+(S.stock[x.id]+x.q).toFixed(3));post('ai',`📦 ของที่สั่งไว้มาส่งแล้วค่ะ: ${buyTxt(S.incoming)}`);S.incoming=[]}
  const ev=rollEvent();
  if(S.ai&&S.ai.on&&SAMPLE&&aiQ().used<aiQ().limit)askAI('', 'brief');
  if(S.auto){if(ev)S.waitBundle=true;else startOrBundle()}
  else proposePlan(null,'ไอเสนอแผนอบวันนี้');
}
const RUSH=1.3;
function placeOrder(items){const c=buyCost(items);S.money=+(S.money-c).toFixed(2);TODAY().spent=(TODAY().spent||0)+c;S.incoming=mergeSum(S.incoming||[],items);save()}
function mergeSum(a,b){const m={};[...(a||[]),...(b||[])].forEach(x=>{m[x.id]=+((m[x.id]||0)+x.q).toFixed(3)});return Object.entries(m).map(([id,q])=>({id,q}))}
function pendingEve(){for(let i=(S.chat||[]).length-1;i>=0;i--){const m=S.chat[i];if(m.acts&&m.acts[0]&&m.acts[0].a.t==='eve')return m.done?null:m}return null}
function tomorrowPlan(){const keep=S.today;S.today={};const p=suggestPlan();S.today=keep;return p}
function postEvening(plan){
  const old=pendingEve();if(old)old.done='แทนที่ด้วยแผนใหม่';
  const p=plan||tomorrowPlan(),want=mergeItems(reorderItems(),shortFor(p)),items=affordable(want,S.money),short=buyCost(items)<buyCost(want)-.01;
  post('ai',`ปิดร้านแล้วค่ะ แผนพรุ่งนี้: ${items.length?`สั่ง ${buyTxt(items)} (${baht(buyCost(items))}) มาส่งพรุ่งนี้เช้า → `:''}อบ ${planTxt(p)} (${total(p)} ชิ้น) → เปิดร้าน${short?` · เงินมี ${baht(S.money)} ไอสั่งเท่าที่จ่ายไหวนะคะ`:''}${S.mew&&S.mew.fat>=70?` · มิวเหนื่อยมาก (${S.mew.fat}%) ไอลดแผนลงแล้วค่ะ`:''} 🌙✨`,
    [{label:'อนุมัติแผนพรุ่งนี้',a:{t:'eve',items,plan:p}},{label:'ไม่สั่งของ',a:{t:'eve',items:[],plan:p}},{label:'ปรับแผน',a:{t:'adjust'}}]);
}
function startOrBundle(){
  if(TODAY().closed)return;
  if(S.nextPlan&&S.auto){const p0={...S.nextPlan},cm=TODAY().custMul||1;S.nextPlan=null;if(cm!==1)for(const k in p0)p0[k]=Math.max(1,Math.round(p0[k]*cm));
    const p=planFit(p0);
    if(!total(p)){postBundle(p0);return}
    post('ai',`เริ่มตามแผนที่อนุมัติไว้เมื่อคืนนะคะ: อบ ${planTxt(p)}${total(p)<total(p0)?` (ของ/เตามีจำกัด ลดจาก ${total(p0)} เหลือ ${total(p)} ชิ้น)`:''} 🚀✨`);
    S.plan={...p0};setTimeout(()=>{if(SC.mode==='idle'&&S.step<=3){doAct({t:'day',plan:p0});save();render()}},1400);return}
  postBundle();
}
/* ---------- 1.3: Ai runs the day; one approval each morning ---------- */
function mergeItems(a,b){const m={};[...(a||[]),...(b||[])].forEach(x=>{m[x.id]=Math.max(m[x.id]||0,x.q)});return Object.entries(m).map(([id,q])=>({id,q}))}
function pendingBundle(){for(let i=(S.chat||[]).length-1;i>=0;i--){const m=S.chat[i];if(m.acts&&m.acts[0]&&m.acts[0].a.t==='day')return m.done?null:m}return null}
function postBundle(plan){
  const old=pendingBundle();if(old)old.done='แทนที่ด้วยแผนใหม่';
  if(TODAY().closed)return;
  const p=plan||suggestPlan(),fit=planFit(p),miss=shortFor(p),rc=buyCost(miss)*RUSH,M=S.mew||{fat:0};
  const acts=[{label:miss.length?'อบเท่าที่ของมี':'อนุมัติทั้งหมด',a:{t:'day',plan:p}}];
  if(miss.length&&rc<=S.money)acts.push({label:`สั่งด่วน ${baht(rc)} แล้วอบเต็มแผน`,a:{t:'day',plan:p,rush:miss}});
  acts.push({label:'ปรับแผน',a:{t:'adjust'}});
  post('ai',`แผนวันนี้ค่ะ: อบ ${planTxt(miss.length?fit:p)} (${total(miss.length?fit:p)}/${cap()} ชิ้น) → เปิดร้าน${miss.length?` · ของไม่พอทำเต็มแผน (ขาด ${buyTxt(miss)}) ของที่สั่งตอนนี้จะมาพรุ่งนี้ ถ้าต้องใช้วันนี้มีส่งด่วนบวก 30% ค่ะ`:''}${M.fat>=70&&!TODAY().mewOff?` · มิวเหนื่อยมาก (${M.fat}%) ไอลดแผนลงค่ะ`:''} 🍞✨`,acts);
}
function reorderNote(){
  const items=mergeItems(reorderItems(),shortFor(suggestPlan()));S.pendingBuy=items;
  post('ai',items.length?`ไอจดไว้แล้วค่ะ พรุ่งนี้ควรสั่ง ${buyTxt(items)} (${baht(buyCost(items))}) จะรวมไว้ในแผนเช้าพรุ่งนี้นะคะ`:'วัตถุดิบยังสูงกว่าเกณฑ์สั่งทุกตัวค่ะ พรุ่งนี้ไม่ต้องสั่งของ 🌼✨');
}
function newDay(){
  const x=S.sale;if(x)S.last={day:S.day,sold:x.sold,rev:x.rev,dis:x.dis,left:x.left};
  S.day++;S.bond++;S.step=1;S.sale=null;S.cust=null;S.shopDone=false;S.mix=null;S.bought=0;S.today={};S.dayRun=false;SC.happy=1.5;
  if(S.bond===7||S.bond===30)portrait('shy');morning();
}
let autoT=0;
function autoNext(delay){
  clearTimeout(autoT);if(!S.auto||!S.dayRun)return;
  const at=S.step,done=S.shopDone;
  autoT=setTimeout(()=>{
    if(!S.auto||!S.dayRun||S.step!==at||S.shopDone!==done||SC.mode!=='idle')return;
    if(at===3){return}
    if(at===4&&!done){openShop();render();return}
    if(at===4&&done){sell();daySummary();
      if(S.sale.lvUp)post('ai',`ไอเลเวลอัปเป็น Lv ${S.lv} แล้วค่ะ! มีแต้มสกิล ${S.sp} แต้ม อยากให้ไอเรียนอะไรคะ?`,SK.filter(k=>S.skills[k.id]<3).map(k=>({label:k.n,a:{t:'skill',id:k.id}})).concat([{label:'ไว้ทีหลัง',a:{t:'none'}}]));
      save();render();autoNext(1800);return}
    if(at===5){S.step=6;postEvening();save();render();return}
    if(at===6){return}
    if(at===7){newDay();save();render();return}
  },delay==null?1200:delay);
}
function setAuto(on){
  S.auto=on;
  if(!on){S.dayRun=false;clearTimeout(autoT);post('ai','หยุดแล้วค่ะ นายท่านกดทีละขั้นเองได้เลยนะคะ ถ้าจะให้ไอดูแลต่อ กดปุ่ม "ไอดูแลร้าน" อีกครั้งค่ะ');return}
  post('ai','ไอดูแลร้านต่อเองนะคะ *ยิ้มแบบนุ่มนวล* 🚀✨');
  if(S.step<=3&&SC.mode==='idle'&&S.step!==4)postBundle();
  else{S.dayRun=true;autoNext(800)}
}

