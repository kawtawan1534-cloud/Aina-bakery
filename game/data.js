/* game/data.js — ข้อมูลเกม: เมนู วัตถุดิบ ราคา อัปเกรด (Engine Noname 6.5.1) */
/* ---------- data ---------- */
/* ---------- data (Engine Noname 6.5.1 → web 7.0.0) ---------- */
const ING=[
 {id:'flour',n:'แป้งสาลี',u:'kg',sc:1000,r:.04,max:10,th:.10,st:.5},
 {id:'yeast',n:'ยีสต์',u:'kg',sc:1000,r:.30,max:1,th:.10,st:.1},
 {id:'sugar',n:'น้ำตาล',u:'kg',sc:1000,r:.03,max:3.5,th:.10,st:.5},
 {id:'milk',n:'นมสด',u:'L',sc:1000,r:.06,max:5,th:.15,st:.5},
 {id:'butter',n:'เนยสด',u:'kg',sc:1000,r:.25,max:1.2,th:.15,st:.2},
 {id:'egg',n:'ไข่ไก่',u:'ฟอง',sc:1,r:4.166666666666667,max:30,th:.20,st:30,pack:30},
 {id:'redbean',n:'ถั่วแดงกวน',u:'kg',sc:1000,r:.14,max:2,th:.30,st:.5},
 {id:'cocoa',n:'โกโก้',u:'kg',sc:1000,r:.32,max:0,th:.10,st:.2}];
ING.forEach(i=>i.c=+(i.sc*i.r).toFixed(4));
const MENU=[
 {id:'shokupan',n:'โชกุปัง',p:30,lv:1,g:{flour:80,yeast:3,milk:120,butter:15,sugar:15,egg:.1}},
 {id:'melonpan',n:'เมล่อนปัง',p:38,lv:1,g:{flour:110,yeast:4,milk:100,butter:45,sugar:50,egg:.25}},
 {id:'anpan',n:'อันปัง',p:35,lv:1,g:{flour:70,yeast:3,milk:80,butter:15,redbean:50,sugar:20,egg:.15}},
 {id:'creampan',n:'ครีมปัง',p:38,lv:3,g:{flour:70,yeast:3,milk:180,butter:20,sugar:40,egg:.3}},
 {id:'koronepan',n:'โคโรเนปัง',p:42,lv:5,g:{flour:100,yeast:4,milk:100,butter:30,sugar:30,egg:.2,cocoa:30}}];
MENU.forEach(m=>{m.r={};for(const k in m.g)m.r[k]=k==='egg'?m.g[k]:m.g[k]/1000});
const unitCost=m=>{let c=0;for(const k in m.g)c+=m.g[k]*ING.find(i=>i.id===k).r;return c};
const maxOf=i=>i.id==='cocoa'&&S.lv>=5?1:i.max;
const SK=[{id:'speed',n:'จัดคิวเตาอบ',d:'อบได้เพิ่ม +15 ชิ้น/วัน'},{id:'charm',n:'รอยยิ้มของไอ',d:'ลูกค้าเพิ่ม 10% และชื่อเสียงขึ้นไวขึ้น'},{id:'save',n:'ประหยัดวัตถุดิบ',d:'ใช้วัตถุดิบน้อยลง 8%'},{id:'price',n:'ตั้งราคาเก่ง',d:'ขายได้แพงขึ้น 5%'}];
const UP=[{id:'oven',n:'เตาอบใบที่สอง',d:'อบได้เพิ่ม +20 ชิ้น/วัน',c:2000},{id:'sign',n:'ป้ายหน้าร้านน่ารัก',d:'ลูกค้าเพิ่ม +5 คน/วัน',c:1500},{id:'fridge',n:'ตู้แช่ขนม',d:'ขนมค้างวันลดราคาน้อยลง (−10% / −15% แทน −20% / −25%)',c:2500},{id:'tables',n:'เพิ่มโต๊ะ',d:'โต๊ะนั่งกินเพิ่ม 1 ตัว (2 ที่นั่ง) · เริ่มต้นมี 2 โต๊ะ',c:[1200,2000],max:2}];
const STEPS=['ความจำ','เช็กสต๊อก','ผลิต','ลูกค้า','ขาย','สั่งของ','สรุปวัน'];
const KEY='aina-bakery-v7';
const fresh=()=>({ver:7,day:1,lv:1,exp:0,money:0,rep:0,sp:0,bond:0,stock:{flour:10,yeast:1,sugar:3.5,milk:5,butter:1.2,egg:30,redbean:2,cocoa:0},skills:{speed:0,charm:0,save:0,price:0},up:{oven:0,sign:0,fridge:0,tables:0},
 st1:{},st2:{},prevOrder:{},producedLast:{},soldLast:{},consec:{},made:{},kept:{},step:1,plan:{shokupan:5,melonpan:5,anpan:5},inv:{},cust:null,shopDone:false,remain:{},sale:null,res:null,buy:{},bought:0,last:null,tab:'play',confirm:false,msg:'',view:'3d',
 chat:[],hist:[],today:{},ai:{on:false,used:0,day:1,limit:10},auto:true,dayRun:false,pendingBuy:[],mew:{fat:0,hosp:0},reports:[],incoming:[],nextPlan:null});
let S=fresh();
let HAD_LOCAL=false;try{const s=JSON.parse(localStorage.getItem(KEY));if(s){S=Object.assign(fresh(),s);HAD_LOCAL=true}}catch(e){}
const save=()=>{S.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}try{queueCloud()}catch(e){}};
const $=id=>document.getElementById(id);
const f2=x=>(Math.round(x*100)/100).toFixed(2);
const baht=x=>Math.round(x).toLocaleString('th-TH')+' ฿';
const em=t=>t.replace(/\*(.+?)\*/g,'<em>*$1*</em>');
const unlocked=()=>MENU.filter(m=>m.lv<=S.lv);
const cap=()=>Math.floor((30+S.skills.speed*15+S.up.oven*20)*((S.today&&S.today.capMul)||1));
const useMul=()=>1-.08*S.skills.save;
const price=m=>Math.round(m.p*(1+.05*S.skills.price)*((S.today&&S.today.priceMul)||1));
const expNeed=()=>50*S.lv;
const total=p=>unlocked().reduce((a,m)=>a+(p[m.id]||0),0);
const need=p=>{const o={};ING.forEach(i=>o[i.id]=0);unlocked().forEach(m=>{const q=p[m.id]||0;for(const k in m.r)o[k]+=q*m.r[k]*useMul()});return o};
const enough=p=>{const nd=need(p);return ING.every(i=>(i.id==='egg'?Math.ceil(nd.egg-1e-9):nd[i.id])<=S.stock[i.id]+1e-9)};
const fq=(i,v)=>i.id==='egg'?`${Math.round(v)} ฟอง`:`${f2(v)} ${i.u}`;

