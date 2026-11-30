/* game/ui.js — หน้าจอ/แท็บต่าง ๆ + บันทึกแพท */
/* ---------- ui ---------- */
function stockTable(p){
  const nd=need(p);
  return `<table><thead><tr><th>วัตถุดิบ</th><th class="n">ต้องใช้</th><th class="n">มี</th><th>สถานะ</th></tr></thead><tbody>${ING.map(i=>{
    const h=S.stock[i.id],n=i.id==='egg'?Math.ceil(nd.egg-1e-9):nd[i.id];if(!n&&!h)return '';
    const st=n>h+1e-9?'<span class="bad">ไม่พอ</span>':h===0?'<span class="warn">หมด</span>':h<i.th*maxOf(i)?'<span class="warn">ต่ำกว่าเกณฑ์สั่ง</span>':'<span class="ok">พอ</span>';
    return `<tr><td>${i.n}</td><td class="n">${fq(i,n)}</td><td class="n">${fq(i,h)}</td><td>${st}</td></tr>`}).join('')}</tbody></table>`;
}
function aiLine(){
  const s=S.sale;if(!s)return '';
  if(s.lvUp)return `*ยิ้มแบบเขิน ๆ* ไอเลเวลอัปแล้วค่ะนายท่าน! ได้แต้มสกิลเพิ่ม ${s.lvUp} แต้ม${s.unlock.length?` แล้วยังทำ${s.unlock.join(', ')}ได้แล้วด้วยค่ะ`:''} 🚀✨`;
  if(!s.sold)return 'วันนี้ยังขายไม่ได้เลยค่ะ... *ยิ้มแบบจริงจัง* พรุ่งนี้เราลองใหม่ด้วยกันนะคะ 🌼✨';
  if(!s.dis&&!s.left)return 'พอดีเป๊ะเลยค่ะ ไม่มีของเหลือ ไม่มีลูกค้าผิดหวังสักคน *กระพริบตาปิ๊ง ๆ* วันนี้ไอเก่งไหมคะ 🍞✨';
  if(s.dis>s.sold*.3)return 'มีลูกค้ากลับบ้านมือเปล่าหลายคนเลยค่ะ... *ยิ้มแบบจริงจัง* พรุ่งนี้ไออยากลองอบเพิ่มอีกหน่อยนะคะ';
  if(s.left>s.sold*.3)return 'ของเหลือเยอะไปหน่อยค่ะ เสียดายจัง พรุ่งนี้ลองอบน้อยลงนิดนึงดีไหมคะ 🌼✨';
  return 'ขอบคุณที่ช่วยกันดูร้านวันนี้นะคะนายท่าน *ยิ้มแบบนุ่มนวล* 🌼✨';
}
function speech(){
  if(S.msg)return S.msg;
  if(S.tab==='ai')return S.sp?`ไอมีแต้มสกิล ${S.sp} แต้มค่ะ อยากให้ไอเก่งเรื่องไหนคะ *กระพริบตาปิ๊ง ๆ*`:'ไอจะตั้งใจฝึกให้เก่งขึ้นอีกนะคะ 🌼✨';
  if(S.tab==='notes')return 'แพท 7.0.0 มาแล้วค่ะ! ร้านเราใช้ระบบของ Engine Noname เต็มตัวแล้วนะคะ *กระพริบตาปิ๊ง ๆ* 🍞✨';
  if(S.tab==='shop')return 'ถ้ามีเงินเก็บพอ ไออยากได้ตู้แช่เค้กจังเลยค่ะ... *ยิ้มแบบเขิน ๆ*';
  switch(S.step){
    case 1:return S.day===1?'สวัสดีค่ะนายท่าน วันแรกของร้านเรา เงินในร้าน 0 ฿ แต่คลังวัตถุดิบเต็มแล้ว ขายให้ได้เงินก่อนของหมดนะคะ 🍞✨':S.bond===7?'ครบหนึ่งสัปดาห์แล้วนะคะที่เราดูร้านด้วยกัน... *ยิ้มแบบเขิน ๆ* 🌼✨':S.bond===30?'หนึ่งเดือนแล้วค่ะนายท่าน ขอบคุณที่อยู่ด้วยกันมาตลอดนะคะ *ยิ้มแบบนุ่มนวล* 🌼✨':`เช้าวันที่ ${S.day} แล้วค่ะ ไอสรุปเมื่อวานไว้ให้แล้วนะคะ`;
    case 2:return 'มาดูของในคลังกันก่อนนะคะ 🚀✨';
    case 3:return 'วันนี้จะอบอะไรเท่าไหร่ดีคะ ไอเองก็ยังไม่รู้ว่าลูกค้าจะมากี่คน...';
    case 4:return S.shopDone?'ปิดร้านแล้วค่ะ เหนื่อยแต่สนุกนะคะ *ยิ้มแบบนุ่มนวล*':'ขนมพร้อมแล้วค่ะ เปิดประตูร้านได้เลยนะคะ 🍞✨';
    case 5:return 'มานับเงินกันค่ะ *กระพริบตาปิ๊ง ๆ*';
    case 6:return 'อะไรใกล้หมด สั่งเติมไว้ก่อนนะคะ ของจะมาส่งพรุ่งนี้เช้าค่ะ';
    default:return aiLine();
  }
}
const stats=()=>`<div class="st"><span>วัน</span><b>${S.day}</b></div>
  <div class="st"><span>เลเวลไอ</span><b>Lv ${S.lv}</b><div class="bar"><i style="width:${Math.min(100,S.exp/expNeed()*100)}%"></i></div><span>${S.exp}/${expNeed()} EXP</span></div>
  <div class="st"><span>เงินในร้าน</span><b>${baht(S.money)}</b></div>
  <div class="st"><span>ชื่อเสียง</span><b>${S.rep}/100</b><div class="bar"><i style="width:${S.rep}%"></i></div></div>`;
const btnNext=(t,act='next',dis=false)=>`<div class="acts"><button class="go" data-act="${act}" ${dis?'disabled':''}>${t}</button></div>`;
function live(){const e=$('live');if(!e||!SC.shop)return;const s=SC.shop;e.textContent=`เวลา          ${clock()} น.\nขายได้        ${s.sold} ชิ้น  รายได้ ${baht(s.rev)}\nซื้อกลับบ้าน   ${s.take} คน\nนั่งกินในร้าน  ${s.dine} คน\nแวะดูเฉย ๆ    ${s.look} คน\nผิดหวัง        ${s.sad} คน`}

function step(){
  const s=S.step;
  if(s===1){const L=S.last;
    return `<h2>[1] ความจำ</h2>${L?`<pre>เมื่อวาน (วันที่ ${L.day})
ขายได้       ${L.sold} ชิ้น
รายได้       ${baht(L.rev)}
ลูกค้าผิดหวัง  ${L.dis} คน
ของเหลือ      ${L.left} ชิ้น</pre>`:'<p>ยังไม่มีบันทึกของเมื่อวานค่ะ เพราะร้านเพิ่งเปิดวันแรก</p>'}
    <pre>สถานะไอ  Lv ${S.lv} · EXP ${S.exp}/${expNeed()} · แต้มสกิล ${S.sp}
ร้าน      เงิน ${baht(S.money)} · ชื่อเสียง ${S.rep} · อบได้สูงสุด ${cap()} ชิ้น/วัน
ความสนิท  ${S.bond} วัน</pre>${btnNext('ไปเช็กสต๊อก')}`}
  if(s===2){const k=MENU.filter(m=>(S.st1[m.id]||0)+(S.st2[m.id]||0)>0),st=STALE();
    return `<h2>[2] เช็กสต๊อก</h2><p class="note">"ต้องใช้" คิดจากแผนการอบล่าสุด ปรับได้ในขั้นต่อไปค่ะ</p>${stockTable(S.plan)}
    ${k.length?`<pre>ขนมค้างวันบนชั้น\n${k.map(m=>`${m.n}  ค้าง 1 วัน ${S.st1[m.id]||0} ชิ้น (−${Math.round((1-st.s1)*100)}%) · ค้าง 2 วัน ${S.st2[m.id]||0} ชิ้น (−${Math.round((1-st.s2)*100)}%)`).join('\n')}</pre>`:''}${btnNext('ไปวางแผนการผลิต')}`}
  if(s===3){
    if(SC.mode==='bake')return `<h2>[3] ผลิต</h2><p>น้องมิวกำลังอบอยู่ค่ะ รอแป๊บนึงนะคะ... 🍞✨</p>`;
    const t=total(S.plan),ok=t>0&&t<=cap()&&enough(S.plan);
    return `<h2>[3] ผลิต</h2>${MENU.map(m=>m.lv>S.lv?`<div class="row lock"><div class="nm">${m.n}<small>ปลดล็อกที่ Lv ${m.lv}</small></div></div>`:
    `<div class="row"><div class="nm">${m.n}<small>ขายชิ้นละ ${price(m)} ฿</small></div>
     <div class="qty"><button data-act="plan" data-id="${m.id}" data-d="-5" aria-label="ลด 5">−5</button><button data-act="plan" data-id="${m.id}" data-d="-1" aria-label="ลด 1">−</button><output>${S.plan[m.id]||0}</output><button data-act="plan" data-id="${m.id}" data-d="1" aria-label="เพิ่ม 1">+</button><button data-act="plan" data-id="${m.id}" data-d="5" aria-label="เพิ่ม 5">+5</button></div></div>`).join('')}
    <pre>รวม ${t} / ${cap()} ชิ้น${t>cap()?'  ← เกินกำลังเตาค่ะ':''}</pre>${stockTable(S.plan)}${btnNext('อบเลย!','bake',!ok)}`}
  if(s===4){
    if(SC.mode==='shop')return `<h2>[4] ลูกค้า</h2><pre id="live"></pre><div class="acts">${[1,2,4].map(v=>`<button data-act="speed" data-d="${v}" class="${SC.speed===v?'on':''}">×${v}</button>`).join('')}<button data-act="speed" data-d="40">ข้ามไปตอนปิดร้าน</button></div>`;
    if(!S.shopDone)return `<h2>[4] ลูกค้า</h2><p>ขนมขึ้นชั้นครบแล้วค่ะ พร้อมเปิดร้านเมื่อไหร่กดได้เลยนะคะ</p>${btnNext('เปิดร้าน!','open')}`;
    const c=S.cust,mx=S.mix||{};
    return `<h2>[4] ลูกค้า</h2><pre>คนในละแวก ${c.N} คน × โอกาสแวะ ${Math.round(c.p*100)}% → มาวันนี้ ${c.n} คน
ซื้อกลับบ้าน ${mx.take||0} · นั่งกิน ${mx.dine||0} · ดูแล้วไม่ซื้อ ${mx.look||0} · ของหมด ${mx.sad||0}${S.res&&S.res.bundles?`\nโปรซื้อคู่ ${S.res.bundles} ครั้ง`:''}${S.hype?`\nเมนูฮิตวันนี้ ${MENU.find(m=>m.id===S.hype).n}`:''}</pre>${btnNext('ไปดูยอดขาย','sell')}`}
  if(s===5){const x=S.sale,o=x.opex;
    return `<h2>[5] ขาย${x.closed?' (ปิดร้าน)':''}</h2>${x.rows.length?`<table><thead><tr><th>เมนู</th><th class="n">อบ</th><th class="n">ขาย (ใหม่/ค้าง)</th><th class="n">เหลือ</th></tr></thead><tbody>${x.rows.map(r=>`<tr><td>${r.n}</td><td class="n">${r.made}</td><td class="n">${r.sold} (${r.f}/${r.s1+r.s2})</td><td class="n">${r.fL+r.s1L}</td></tr>`).join('')}</tbody></table>`:''}
    <pre>รายได้          +${baht(x.rev)}${x.bundles?`  (ซื้อคู่ ${x.bundles})`:''}
ค่าน้ำไฟ          −${baht(o.base)}
ไฟเตาอบ          −${baht(o.oven)}
บรรจุภัณฑ์        −${baht(o.pack)}${o.rent?`\nค่าเช่า           −${baht(o.rent)}`:''}
กำไรจากการขาย   ${x.profit>=0?'+':''}${baht(x.profit)}
ซื้อวัตถุดิบวันนี้  −${baht(x.spent)}
ต้นทุนขนมที่อบ    ${baht(x.cogs)}${x.discard?`\nทิ้งของค้าง 3 วัน  ${x.discard} ชิ้น (มูลค่า ${baht(x.waste)})`:''}
EXP +${x.exp} · ชื่อเสียง +${x.repUp} −${x.repDown}${x.lvUp?`\nเลเวลอัป! Lv ${S.lv} (+${x.lvUp} แต้มสกิล)`:''}</pre>${btnNext('ไปสั่งวัตถุดิบ')}`}
  if(s===6){const cost=ING.reduce((a,i)=>a+(S.buy[i.id]||0)*ingCost(i),0);
    return `<h2>[6] สั่งวัตถุดิบ</h2><p class="note">สั่งหลังปิดร้าน ของมาส่งพรุ่งนี้เช้า${S.incoming&&S.incoming.length?` · สั่งไว้แล้ว: ${esc(buyTxt(S.incoming))}`:''}</p>${ING.map(i=>`<div class="row"><div class="nm">${i.n}<small>มี ${fq(i,S.stock[i.id])} / เก็บได้ ${fq(i,maxOf(i))} · ${i.pack?`${baht(ingCost(i)*i.pack)}/แผง`:`${f2(ingCost(i))} ฿/${i.u}`}${ingCost(i)<i.c?' (ลดราคา)':''}</small></div>
     <div class="qty"><button data-act="buy" data-id="${i.id}" data-d="${-i.st}" aria-label="ลด">−</button><output>${fq(i,S.buy[i.id]||0)}</output><button data-act="buy" data-id="${i.id}" data-d="${i.st}" aria-label="เพิ่ม">+</button></div></div>`).join('')}
    <pre>ค่าวัตถุดิบ ${baht(cost)} / เงินในร้าน ${baht(S.money)}${cost>S.money?'  ← เงินไม่พอค่ะ':''}</pre>
    <div class="acts"><button class="go" data-act="order" ${!cost||cost>S.money?'disabled':''}>สั่งซื้อ ${baht(cost)}</button><button data-act="next">${S.bought?'ไปสรุปวัน':'ข้าม ไปสรุปวัน'}</button></div>`}
  const x=S.sale;
  return `<h2>[7] สรุปวันที่ ${S.day}</h2><table><tbody>
   <tr><td>เลเวลไอ</td><td class="n">Lv ${S.lv} (${S.exp}/${expNeed()})</td></tr>
   <tr><td>แต้มสกิลคงเหลือ</td><td class="n">${S.sp}</td></tr>
   <tr><td>เงินในร้าน</td><td class="n">${baht(S.money)}</td></tr>
   <tr><td>ชื่อเสียง</td><td class="n">${S.rep}/100</td></tr>
   <tr><td>ขายได้วันนี้</td><td class="n">${x.sold} ชิ้น</td></tr>
   <tr><td>กำไรจากการขายวันนี้</td><td class="n">${baht(x.profit)}</td></tr>
   <tr><td>ความเหนื่อยของมิว</td><td class="n">${S.mew.hosp?`โรงพยาบาล ${S.mew.hosp} วัน`:S.mew.fat+'%'}</td></tr>
   <tr><td>อบได้สูงสุด</td><td class="n">${cap()} ชิ้น/วัน</td></tr>
   <tr><td>ความสนิทกับนายท่าน</td><td class="n">${S.bond+1} วัน</td></tr></tbody></table>${btnNext('จบวัน เริ่มวันใหม่','newday')}`;
}
const NOTES=[
 {v:'7.3.0',t:'แยกไฟล์ เกม · ไอ · มิว',i:['โค้ดแยกเป็นไฟล์: game/ (ระบบร้าน ฉาก หน้าจอ เซฟ) · ai/ (ไอ รูป สมอง) · mew/ (น้องมิว โมเดล ท่าทาง)','หน้าเกมเรียกไฟล์ทั้งหมดมาประกอบเองตอนเปิด','เก็บโปรเจกต์ไว้ใน GitHub: kawtawan1534-cloud/Aina-bakery','รูปไอแยกเป็นไฟล์ภาพใน ai/images/','การเล่นและข้อมูลเซฟเหมือนเดิมทุกอย่าง']},
 {v:'7.2.0',t:'น้องมิว VRM ในร้าน + คนสัดส่วนจริง',i:['น้องมิวในร้านใช้โมเดล VRM (โดย Kawtawan) เดินไปเตา อบขนม ยืนหน้าร้าน','สีหน้าน้องมิวเปลี่ยนตามสถานะ: ดีใจตอนอบเสร็จ · เหนื่อยเกิน 60% หน้าเศร้า ก้มหน้า เดินช้าลง · วันที่พักหรืออยู่โรงพยาบาลจะไม่อยู่ในร้าน','กดที่ตัวน้องมิวในร้าน น้องมิวจะโบกมือทัก','ลูกค้าเปลี่ยนเป็นสัดส่วนคนจริง ส่วนสูงต่างกัน ใส่กางเกงหรือกระโปรง นั่งกินที่โต๊ะแบบงอเข่า','เคาน์เตอร์ โต๊ะ เก้าอี้ ปรับความสูงให้เข้ากับคนสัดส่วนจริง','แท็บ 👩 ไอ: รูปไอ 2D จากชีท (ยิ้ม/ขยิบตา/เขิน/ทำงาน) + การ์ดโมเดล 3D น้องมิวพร้อมปุ่มท่าทาง 8 แบบ']},
 {v:'7.1.1',t:'โมเดล VRM ของไอ',i:['แท็บ 👩 ไอ ใช้โมเดล VRM "Aina Aizuki" ของนายท่าน (โดย Kawtawan) แทนโมเดลที่ปั้นด้วยโค้ด','ท่าทาง: ยืนหายใจ เดิน คุย (ขยับปาก) โบกมือ ขยิบตา เขิน ดีใจ เศร้า และกะพริบตาเอง','ถ้าโหลด VRM ไม่ได้ จะใช้โมเดลสำรองให้อัตโนมัติ']},
 {v:'7.1.0',t:'โฉมใหม่ของไอ + ตัวละคร 3D ใหม่',i:['ไอลุคใหม่ตามชีท Aina Aizuki: ผมดำยาวหน้าม้า แว่นกรอบบาง กิ๊บซากุระ เสื้อเชิ้ตม่วงอ่อนโบว์ดำ กระโปรงเอวสูง','รูปหน้าไอในกล่องแชทและการ์ดที่เด้งขึ้นเปลี่ยนตามอารมณ์: ขยิบตาตอนดีใจ · ยิ้มหลับตาตอนเขิน · ถือแท็บเล็ตตอนมีเหตุการณ์','โมเดล 3D ของไอ (แท็บ 👩 ไอ) หมุนดูรอบตัว สั่งท่าได้: ยืน เดิน คุย ขยิบตา เขิน ดีใจ แตะแก้ม','ปั้นตัวละครใหม่ทั้งหมด: ผมเป็นปอยเรียว หน้าม้าหนา ผมยาวแกว่งตามจังหวะเดิน วงแสงบนผม หน้าอนิเมะใหม่ (ตาโต ขนตา แก้มแดงมีเส้น) แสงเงาแบบการ์ตูนพร้อมเส้นขอบ','น้องมิวและลูกค้าใช้โมเดลใหม่ มีสีหน้าดีใจ ผิดหวัง นั่งกินอร่อย และพูดตอนอบ']},
 {v:'7.0.2',t:'จอเดียวจบ',i:['ทั้งเกมอยู่ในจอเดียว ไม่ต้องเลื่อนหน้า: แถบข้อมูลบน · ฉากร้าน · ข้อความล่าสุดของไอพร้อมปุ่ม · ช่องพิมพ์ · เมนูล่าง','แชทย้อนหลัง สต๊อก ผู้จัดการไอ อัปเกรด บันทึกแพท และโหมดเล่นเองทีละขั้น อยู่ในแผ่นที่เด้งขึ้นจากเมนูล่าง','กล้องจัดเฟรมให้เห็นทั้งห้องอัตโนมัติทุกขนาดจอ · ตัวละครและขนมใหญ่ขึ้น · เคาน์เตอร์เตี้ยลงเห็นน้องมิว','บนฉากเตือนเฉพาะของใกล้หมด · คำพูดของไอขึ้นเป็นบับเบิลบนฉากชั่วครู่','แก้บั๊กค้าง "รอตัดสินใจเหตุการณ์" ทั้งที่ไม่มีเหตุการณ์']},
 {v:'7.0.1',t:'สั่งของหลังปิดร้าน',i:['แก้บั๊ก: สั่งของตอนเช้าแล้วได้ของทันที — ตอนนี้ของที่สั่งจะมาส่งเช้าวันถัดไป','อนุมัติแผนวันละครั้งย้ายไปตอนปิดร้าน: สั่งของ + แผนอบพรุ่งนี้ แล้วเช้าไอเริ่มอบให้เองเลย','ถ้าเช้าวันไหนของไม่พอ: อบเท่าที่มี หรือสั่งด่วน (+30%) ได้ของทันที','พิมพ์ "แก้บัค ..." หรือ "บั๊ก ..." ก็บันทึกเป็นการแจ้งบั๊กแล้ว (เดิมรับแค่ "แจ้งบั๊ก")']},
 {v:'7.0.0',t:'รวม Engine Noname',i:['ย้ายระบบจาก Engine Noname 6.5.1 มาทั้งหมด: เมนูญี่ปุ่น 5 อย่าง (โชกุปัง เมล่อนปัง อันปัง · ครีมปัง Lv 3 · โคโรเนปัง Lv 5) สูตรระดับกรัม วัตถุดิบ 8 อย่าง ไข่ซื้อทีละแผง','เริ่มร้านใหม่: เงิน 0 ฿ คลังวัตถุดิบเต็ม ค่าเช่าจ่ายล่วงหน้า 2 เดือน (เริ่มเก็บ 3,500 ฿ วันที่ 60 แล้วทุก 30 วัน)','ลูกค้ามาจากคนในละแวก 30 คน (โอกาสแวะ 35% เพิ่มตามชื่อเสียง/สกิล/ป้าย) · 5% ดูแล้วไม่ซื้อ · เลือกเมนูตามราคา · เมนูฮิตประจำวัน · เมนูที่ขายไม่หมดติดกันจะดึงดูดน้อยลง · ซื้อ 1–3 ชิ้น','ขนมค้างวันลด 20% / 25% วันที่ 3 ทิ้ง · โปรซื้อคู่ (ใหม่ + ค้าง) ลดเพิ่ม 10%','ค่าน้ำไฟ 50/วัน · ไฟเตา 0.7/ชิ้นที่อบ · บรรจุภัณฑ์ 1.5/ชิ้นที่ขาย','แผนอบของไอใช้สูตรปรับยอดอัตโนมัติของ Engine Noname (ขายหมดเพิ่ม 20% · เหลือเยอะลด) · สั่งของตามเกณฑ์แยกวัตถุดิบ และสั่งเท่าที่เงินจ่ายไหว','ค่าความเหนื่อยของมิว: ยิ่งอบเยอะยิ่งเหนื่อย เหนื่อยเกิน 60% เสี่ยงป่วย · เหตุการณ์ป่วยแบบใหม่ 3 ทาง: ไออบเอง / ปิดร้าน / ฝืนทำ (เสี่ยงล้ม 40% → โรงพยาบาล 3 วัน 800 ฿)','พิมพ์ "แจ้งบั๊ก ..." หรือ "ขอแพท ..." ในแชทเกม เพื่อเก็บเรื่องไว้ให้ไอในแชท Claude แก้','ตู้แช่ขนม (อัปเกรด) เปลี่ยนเป็นลดราคาขนมค้างวันน้อยลง']},
 {v:'1.5',t:'เซฟขึ้นระบบ',i:['เกมเซฟขึ้นระบบของ Claude ด้วย เปลี่ยนเครื่องหรือล้างเบราว์เซอร์แล้วร้านไม่หาย','บันทึกสรุปทุกวัน (ยอดขาย ลูกค้า สต๊อก เหตุการณ์) ให้ไอในแชทเปิดดูได้','สมุดบันทึกบั๊ก: ถ้าเกมผิดพลาด ระบบจะจดไว้ให้ไอตรวจ']},
 {v:'1.4',t:'แถบข้อมูลบนจอ',i:['เงินในร้าน (เด้งเขียวตอนได้ แดงตอนจ่าย), วันที่ เวลา และสิ่งที่ไอกำลังทำ อยู่มุมซ้ายบน','เลเวลกับหลอด EXP ชื่อเสียง และแต้มสกิลที่ยังไม่ใช้ อยู่มุมขวาบน','แถบล่าง: วัตถุดิบพร้อมจำนวนวันที่ใช้ได้ (แดงเมื่อไม่ถึง 1 วัน) ตอนเปิดร้านเปลี่ยนเป็นยอดสด','ป้ายเหตุการณ์ของวันนี้','เอากล่องตัวเลขด้านบนออก หน้าจอสั้นลง']},
 {v:'1.3',t:'ไอดูแลร้านเอง',i:['ไอเดินวันเองทุกขั้น ตั้งแต่อบ เปิดร้าน สรุปยอด เตรียมของ ไปจนจบวัน','ทุกเช้าไอส่งแผนวันนี้ชุดเดียว (สั่งของ + อบ + เปิดร้าน) กดอนุมัติครั้งเดียวจบ','ของที่ต้องสั่งสำหรับพรุ่งนี้ ไอจดไว้แล้วรวมในแผนเช้าวันถัดไป','สิ่งที่พิมพ์สั่งเองทำทันที ไม่ต้องกดยืนยันซ้ำ','ปุ่ม "ไอดูแลร้าน" เปิด/หยุดได้ หรือพิมพ์ "หยุด" / "ทำต่อ"','สมอง AI ลงมือทำตามที่สั่งได้ทันที ส่วนไอเดียของ AI เองยังรอกดยืนยัน']},
 {v:'1.2',t:'สมองของไอ',i:['แชทกับไอในเกม พิมพ์สั่งงานภาษาไทยหรือกดปุ่มลัดได้','ทุกคำสั่งที่ใช้เงินหรือเปลี่ยนแผน ไอจะทวนแล้วให้กดยืนยันก่อน','ไอเสนอแผนอบทุกเช้าจากยอดขายย้อนหลัง และเตือนเมื่อวัตถุดิบไม่พอ 2 วัน','เหตุการณ์สุ่ม 6 แบบพร้อมตัวเลือก: ฝนตก แป้งลดราคา ออเดอร์วันเกิด มิวไม่สบาย รีวิวดี เทศกาล','สวิตช์สมอง AI: คุยอิสระและให้ไอคิดวิเคราะห์ วันละ 10 ครั้ง (ใช้ usage)']},
 {v:'1.1',t:'ชั้นวางขนมและลูกค้า 3 แบบ',i:['ชั้นวางขนมกลางร้าน ลูกค้าเดินเลือกและหยิบขนมเอง มีไอคอนบอกว่ากำลังเล็งชิ้นไหน','ลูกค้า 3 แบบ: ซื้อกลับบ้าน (ถือถุงออก), นั่งกินในร้าน, แวะดูเฉย ๆ','ต่อคิวจ่ายเงินที่เคาน์เตอร์ก่อนออกจากร้าน','ลูกค้าเดินช้าลง มีนาฬิกา 08:00–17:00 (ประมาณ 90 วินาทีที่ ×1)','อัปเกรดใหม่: เพิ่มโต๊ะ (สูงสุด 4 โต๊ะ)','สรุปยอดแยกประเภทลูกค้าในขั้นขาย','เพิ่มหน้าบันทึกแพท']},
 {v:'1.0',t:'เปิดร้าน',i:['ระบบวันละ 7 ขั้นตอน ความจำ → สรุปวัน','ไอเป็นผู้จัดการร้าน รูปขึ้นข้างข้อความตลอด','ร้าน 3D มุมมองแบบเกมคาเฟ่ มีน้องมิวเป็นพนักงาน','เลเวล สกิล 4 อย่าง อัปเกรดร้าน 3 อย่าง และเซฟอัตโนมัติ']}];
const notesTab=()=>`<div class="card"><h2>บันทึกแพท</h2>${NOTES.map(n=>`<h3 style="margin-top:14px">v${n.v} · ${n.t}</h3><ul>${n.i.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}</div>`;

function setView(){$('view').classList.toggle('is3d',!!R3)}
const TITLES={chat:'💬 แชทกับไอ',play:'🏪 ร้านวันนี้',stock:'📦 สต๊อก',ai:'👩 ผู้จัดการไอ',shop:'⬆ อัปเกรดร้าน',notes:'📜 บันทึกแพท'};
function layoutVars(){const r=document.documentElement.style;r.setProperty('--toph',$('topbar').offsetHeight+'px');r.setProperty('--navh',$('bnav').offsetHeight+'px')}
function stockPanel(){
  const p=total(S.plan)?S.plan:suggestPlan(),nd=need(p),st=STALE();
  const shelf=MENU.filter(m=>m.lv<=S.lv||(S.st1[m.id]||0)+(S.st2[m.id]||0));
  return `<div class="card"><h2>วัตถุดิบ</h2><table class="stack"><thead><tr><th>วัตถุดิบ</th><th class="n">มี</th><th class="n">เก็บได้</th><th class="n">สั่งเมื่อต่ำกว่า</th><th class="n">พอใช้</th></tr></thead><tbody>${ING.filter(i=>maxOf(i)>0||S.stock[i.id]>0).map(i=>{const n=i.id==='egg'?nd.egg:nd[i.id],d=n>0?S.stock[i.id]/n:null,low=S.stock[i.id]<i.th*maxOf(i)||(d!==null&&d<1);
    return `<tr${low?' class="bad"':''}><td>${i.n}</td><td class="n">${fq(i,S.stock[i.id])}</td><td class="n">${fq(i,maxOf(i))}</td><td class="n">${fq(i,i.th*maxOf(i))}</td><td class="n">${d===null?'—':d>=9.95?'10+ วัน':d.toFixed(1)+' วัน'}</td></tr>`}).join('')}</tbody></table>
    ${S.incoming&&S.incoming.length?`<p>📦 สั่งไว้แล้ว มาส่งพรุ่งนี้เช้า: ${esc(buyTxt(S.incoming))}</p>`:''}<p class="note">"พอใช้" คิดจากแผนอบ ${esc(planTxt(p))}</p>
    <div class="acts"><button data-act="chip" data-id="สั่งของ">ให้ไอเช็กของที่ควรสั่ง</button></div></div>
  <div class="card"><h2>ขนมบนชั้น</h2><table><thead><tr><th>เมนู</th><th class="n">ราคา</th><th class="n">ค้าง 1 วัน</th><th class="n">ค้าง 2 วัน</th></tr></thead><tbody>${shelf.map(m=>`<tr><td>${m.n}</td><td class="n">${price(m)} ฿</td><td class="n">${S.st1[m.id]||0} (−${Math.round((1-st.s1)*100)}%)</td><td class="n">${S.st2[m.id]||0} (−${Math.round((1-st.s2)*100)}%)</td></tr>`).join('')}</tbody></table><p class="note">ต้นทุนต่อชิ้น: ${shelf.map(m=>`${m.n} ${f2(unitCost(m))} ฿`).join(' · ')}</p></div>`;
}
function playPanel(){
  const head=`<ol class="track">${STEPS.map((t,i)=>`<li class="${i+1===S.step?'now':i+1<S.step?'done':''}">${i+1<S.step?'✓ ':''}${t}</li>`).join('')}</ol>`;
  if(S.auto&&!(S.step===4&&SC.mode==='shop'))return head+`<div class="card"><p>ไอกำลังดูแลร้านเองอยู่ค่ะ ขั้นตอนเหล่านี้ไม่ต้องกดนะคะ ถ้าอยากเล่นเองทีละขั้น กด "หยุด" ก่อนค่ะ</p>${S.sale&&S.step>=5?`<pre>${esc(`ขายได้ ${S.sale.sold} ชิ้น · รายได้ ${baht(S.sale.rev)}\nค่าใช้จ่ายร้าน ${baht(S.sale.opex.total)} · กำไรจากการขาย ${baht(S.sale.profit)}`)}</pre>`:''}<div class="acts"><button data-act="autotoggle">⏸ หยุด แล้วเล่นเอง</button></div></div>`;
  return head+`<section class="card">${step()}</section>`;
}
function renderDock(){
  const C=S.chat||[];let pi=-1;for(let i=C.length-1;i>=0;i--){if(C[i].acts&&!C[i].done){pi=i;break}}
  const li=C.length-1,i=pi>=0?pi:li,m=C[i],L=$('last');if(!L)return;
  if(!m){L.innerHTML='';return}
  L.innerHTML=`<span class="tx">${m.from==='me'?'คุณ: '+esc(m.text):em(esc(m.text))}</span>${m.acts&&!m.done?`<div class="ma">${m.acts.map((a,k)=>`<button data-act="ca" data-id="${i}" data-d="${k}">${esc(a.label)}</button>`).join('')}</div>`:''}${pi>=0&&pi<li?`<span class="more">มีข้อความใหม่ ${li-pi} ข้อความ · แตะเพื่อเปิดแชท</span>`:''}`;
}
function render(){
  setView();syncShelf();
  if(S.tab&&!S.sheetInit){S.sheetInit=1}
  document.querySelectorAll('[data-act=sheet]').forEach(b=>{if(b.closest('.bnav'))b.classList.toggle('on',b.dataset.id===S.sheet)});
  const sh=$('sheet');sh.classList.toggle('open',!!S.sheet);$('shTitle').textContent=TITLES[S.sheet]||'';
  ['chat','play','stock','ai','shop','notes'].forEach(k=>$('p_'+k).hidden=S.sheet!==k);
  if(S.sheet==='play')$('main').innerHTML=playPanel();
  else if(S.sheet==='stock')$('p_stock').innerHTML=stockPanel();
  else if(S.sheet==='ai'){$('p_ai').innerHTML=aiTab();if(R3&&R3.figStart)R3.figStart($('aiFig'))}
  else if(S.sheet==='shop')$('p_shop').innerHTML=shopTab();
  else if(S.sheet==='notes')$('p_notes').innerHTML=notesTab();
  renderDock();live();
}

