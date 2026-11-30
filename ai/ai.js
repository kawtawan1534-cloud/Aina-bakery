/* ============================================================
   ai/ai.js — ไอ (Aina Aizuki) ผู้จัดการร้าน
   ข้อมูลตัวละคร + รูป 2D + การ์ดเด้งตามอารมณ์ + แท็บ 👩 ไอ
   สมองของไอ (ตัดสินใจ/แชต/เหตุการณ์) อยู่ที่ ai/brain.js
   ============================================================ */
const AI={name:'ไอ',full:'Aina Aizuki',age:20,role:'ผู้จัดการร้าน'};
const IMGS={"face": "ai/images/face.webp", "main": "ai/images/main.webp", "wink": "ai/images/wink.webp", "shy": "ai/images/shy.webp", "work": "ai/images/work.webp"};
/* big portrait from the reference art */
let ptTimer=0;
function portrait(mood){
  const p=$('pt');if(!p)return;const im=$('ptImg');if(im)im.src=IMGS[mood==='bounce'?'wink':mood==='shy'?'shy':mood==='work'?'work':'main'];p.className='';void p.offsetWidth;p.className='show '+(mood||'');clearTimeout(ptTimer);ptTimer=setTimeout(()=>p.className='',3400);
}
const aiTab=()=>`<div class="card figcard"><img class="figimg" id="aiImg" src="${IMGS.main}" alt="ไอ"><div class="figb">${[['main','ยิ้ม'],['wink','ขยิบตา'],['shy','เขิน'],['work','ทำงาน']].map(([k,l])=>`<button class="mini${k==='main'?' on':''}" data-act="aiimg" data-id="${k}">${l}</button>`).join('')}</div><p class="note">${AI.full} (${AI.name}) · ${AI.age} ปี · ${AI.role}</p></div>
  ${R3?`<div class="card figcard"><h2>น้องมิว · พนักงานร้าน</h2><canvas id="aiFig" aria-label="โมเดล 3D ของน้องมิว"></canvas><div class="figb">${[['idle','ยืน'],['walk','เดิน'],['bake','อบขนม'],['wave','โบกมือ'],['wink','ขยิบตา'],['shy','เขิน'],['happy','ดีใจ'],['tired','เหนื่อย']].map(([k,l])=>`<button class="mini${k==='idle'?' on':''}" data-act="fig" data-id="${k}">${l}</button>`).join('')}</div><p class="note" id="figNote">น้องมิว · พนักงานร้าน</p><p class="note">ความเหนื่อย ${S.mew.hosp?`อยู่โรงพยาบาล ${S.mew.hosp} วัน`:S.mew.fat+'%'} · ในร้านกดที่ตัวน้องมิวแล้วจะโบกมือทักค่ะ</p></div>`:''}<div class="card"><h2>ไอ · ผู้จัดการร้าน</h2><p class="note">พนักงาน: น้องมิว (ความเหนื่อย ${S.mew.hosp?'อยู่โรงพยาบาล':S.mew.fat+'%'}) · ได้ 1 แต้มสกิลทุกครั้งที่เลเวลอัป · แต่ละสกิลอัปได้ 3 ขั้น · มีแต้มอยู่ ${S.sp} แต้ม</p>
  ${SK.map(k=>{const l=S.skills[k.id];return `<div class="row"><div class="nm"><h3>${k.n}</h3><small>${k.d}</small><span class="dots">${[0,1,2].map(i=>`<i class="${i<l?'f':''}"></i>`).join('')}</span></div><button data-act="skill" data-id="${k.id}" ${!S.sp||l>=3?'disabled':''}>${l>=3?'เต็มแล้ว':'อัปสกิล'}</button></div>`}).join('')}
  <h3 style="margin-top:18px">เมนูที่ปลดล็อก</h3><p>${MENU.map(m=>m.lv<=S.lv?m.n:`<span class="note">${m.n} (Lv ${m.lv})</span>`).join(' · ')}</p>
  <div class="acts"><button data-act="reset">เริ่มเกมใหม่ทั้งหมด</button></div>
  ${S.confirm?`<div class="confirm">ลบความคืบหน้าทั้งหมดแล้วเริ่มวันที่ 1 ใหม่จริง ๆ ไหมคะ?<div class="acts"><button class="go" data-act="resetok">ใช่ เริ่มใหม่</button><button data-act="resetno">ไม่ดีกว่า</button></div></div>`:''}</div>`;
const upInfo=u=>{const l=S.up[u.id]||0,mx=u.max||1,c=Array.isArray(u.c)?u.c[Math.min(l,u.c.length-1)]:u.c;return{l,mx,c,full:l>=mx}};
const shopTab=()=>`<div class="card"><h2>อัปเกรดร้าน</h2>${UP.map(u=>{const i=upInfo(u);return `<div class="row"><div class="nm"><h3>${u.n}${i.mx>1?` <span class="note">${i.l}/${i.mx}</span>`:''}</h3><small>${u.d}</small></div><button data-act="up" data-id="${u.id}" ${i.full||S.money<i.c?'disabled':''}>${i.full?(i.mx>1?'ครบแล้ว':'มีแล้ว'):baht(i.c)}</button></div>`}).join('')}</div>`;
