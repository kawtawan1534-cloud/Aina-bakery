/* game/hud.js — แถบข้อมูลบนจอ */
/* ---------- 1.4: on-screen HUD ---------- */
const SHORT={flour:'แป้ง',yeast:'ยีสต์',sugar:'น้ำตาล',milk:'นม',butter:'เนย',egg:'ไข่',redbean:'ถั่วแดง',cocoa:'โกโก้'};
let hudMoney=null,hudFlashT=0;
function hudStatus(){
  if(SC.mode==='bake')return 'น้องมิวกำลังอบ';
  if(SC.mode==='shop')return 'เปิดร้านอยู่';
  if(S.waitBundle)return 'รอตัดสินใจเหตุการณ์';
  if(S.auto&&S.step<=3&&pendingBundle())return 'รออนุมัติแผน';
  if(S.auto&&S.step===6&&pendingEve())return 'รออนุมัติแผนพรุ่งนี้';
  const base=['ตอนเช้า','เช็กสต๊อก','วางแผนอบ',S.shopDone?'ปิดร้านแล้ว':'พร้อมเปิดร้าน','สรุปยอดขาย','เตรียมของ','สรุปวัน'][S.step-1];
  return S.auto?base:base+' · กดเอง';
}
function hudEvents(){const T=S.today||{},o=[];
  if(T.closed)o.push('🔒 ปิดร้านวันนี้');
  if(T.mewOff)o.push(S.mew&&S.mew.hosp>0?'🏥 มิวอยู่ รพ. ไออบเอง':'🛌 มิวพัก ไออบเอง');
  if(T.push)o.push('😣 มิวฝืนทำงาน');
  if(T.custMul&&T.custMul<1)o.push(T.priceMul?'☔ ฝน · โปร −10%':'☔ ฝนตก ลูกค้าน้อยลง');
  if(T.custMul&&T.custMul>1)o.push('🎉 เทศกาล ลูกค้ามากขึ้น');
  if(T.flourSale)o.push('🏷 แป้งลด 30%');
  if(S.incoming&&S.incoming.length)o.push('📦 ของมาส่งพรุ่งนี้เช้า');
  if(S.hype&&S.step>=3&&S.step<=4)o.push('🔥 ฮิต: '+MENU.find(m=>m.id===S.hype).n);
  return o}
function hud(){
  const set=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t};
  const m=$('hMoney');if(hudMoney!==null&&S.money!==hudMoney){m.classList.remove('up','down');m.classList.add(S.money>hudMoney?'up':'down');hudFlashT=performance.now()}
  if(performance.now()-hudFlashT>700)m.classList.remove('up','down');hudMoney=S.money;
  set('hMoney','💰 '+baht(S.money));m.classList.toggle('neg',S.money<0);
  const Mw=S.mew||{fat:0,hosp:0},mw=$('hMew');set('hMew',Mw.hosp?`🏥 มิว รพ. ${Mw.hosp} วัน`:`มิว ${Mw.fat}%`);mw.classList.toggle('lo',Mw.fat>=70||Mw.hosp>0);
  const ck=clock();set('hDay',`วัน ${S.day}${ck?' · '+ck:''}`);
  set('hStat',hudStatus());
  set('hLv','Lv '+S.lv);$('hExp').style.width=Math.min(100,S.exp/expNeed()*100)+'%';
  set('hRep','⭐ '+S.rep);
  const sp=$('hSp');sp.hidden=!S.sp;if(S.sp)set('hSp',`✨ ${S.sp}`);
  const ev=hudEvents().join('|');const E=$('hEv');if(E.dataset.k!==ev){E.dataset.k=ev;E.innerHTML=ev?ev.split('|').map(x=>`<span>${esc(x)}</span>`).join(''):''}
  let bot;
  if(SC.mode==='shop'&&SC.shop){const h=SC.shop;bot=[['ขาย '+h.sold+' ชิ้น'],[baht(h.rev)],['คู่ '+h.bundles],['🛍 '+h.take],['☕ '+h.dine],['👀 '+h.look],['😢 '+h.sad,h.sad>0]]}
  else{const p=total(S.plan)?S.plan:suggestPlan(),nd=need(p);
    bot=ING.filter(i=>nd[i.id]>0||S.stock[i.id]>0).map(i=>{const d=nd[i.id]>0?S.stock[i.id]/nd[i.id]:null;return[`${SHORT[i.id]} ${i.id==='egg'?Math.round(S.stock[i.id]):f2(S.stock[i.id]).replace(/\.00$/,'')}${i.id==='egg'?'ฟ':i.u}${d!==null?` · ${d>=9.95?'10+':d.toFixed(1)}ว`:''}`,d!==null&&d<1||S.stock[i.id]<i.th*maxOf(i)]})}
  if(!(SC.mode==='shop'&&SC.shop))bot=bot.filter(x=>x[1]).map(x=>['⚠ '+x[0],1]);
  const key=bot.map(x=>x[0]+(x[1]?'!':'')).join('|');const B=$('hBot');
  if(B.dataset.k!==key){B.dataset.k=key;B.innerHTML=bot.map(x=>`<div${x[1]?' class="lo"':''}>${esc(x[0])}</div>`).join('')}
}
