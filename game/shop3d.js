/* game/shop3d.js — ฉากร้าน 3D (Three.js r128): ร้าน ลูกค้า ขนม กล้อง */
/* ---------- 3D scene (Three.js r128) ---------- */
const WX=x=>(x-200)/32;
let R3=null;
function init3D(){
  if(typeof THREE==='undefined')return null;
  const T=THREE,el=$('gl');
  const rd=new T.WebGLRenderer({canvas:el,antialias:true});
  rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene();
  const gm=new T.DataTexture(new Uint8Array([120,195,255]),3,1,T.LuminanceFormat);gm.minFilter=T.NearestFilter;gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
  const OLM=new T.MeshBasicMaterial({color:0x3a2320,side:T.BackSide});
  const M=(c,extra)=>new T.MeshToonMaterial(Object.assign({color:c,gradientMap:gm},extra||{}));
  const mesh=(geo,mat,x,y,z,ol,par)=>{const m=new T.Mesh(geo,typeof mat==='number'?M(mat):mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;
    if(ol!==false){const o=new T.Mesh(geo,OLM);o.scale.setScalar(1.06);m.add(o)}if(par!==null)(par||sc).add(m);return m};
  const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
  const V=(x,y,z)=>new T.Vector3(x,y,z);

  /* lights */
  const hemi=new T.HemisphereLight(0xfff4ee,0xc9a07a,.8);sc.add(hemi);
  const sun=new T.DirectionalLight(0xfff0dd,.7);sun.position.set(6,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});sun.shadow.camera.updateProjectionMatrix();sc.add(sun);
  const ovenL=new T.PointLight(0xffa040,0,7);ovenL.position.set(4.3,1.3,-2.6);sc.add(ovenL);

  /* room: isometric cafe, back wall z=-4.5, left wall x=-6 */
  const floorT=tex(256,256,(x,w)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ecd0b0':'#e5c6a3';x.fillRect(0,i*32,w,32)}x.fillStyle='rgba(0,0,0,.04)';for(let i=0;i<8;i++)x.fillRect((i*67)%w,i*32,2,32)});
  floorT.wrapS=floorT.wrapT=T.RepeatWrapping;floorT.repeat.set(3,3);
  const floor=new T.Mesh(new T.PlaneGeometry(12,10),M(0xffffff,{map:floorT}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,.5);floor.receiveShadow=true;sc.add(floor);
  mesh(new T.BoxGeometry(12.2,.25,10.2),0xb98d68,0,-.13,.5,false);
  const wallT=tex(64,64,(x,w,h)=>{x.fillStyle='#f9d9e1';x.fillRect(0,0,w,h);x.fillStyle='#f3c6d2';x.fillRect(0,0,w/2,h)});
  wallT.wrapS=wallT.wrapT=T.RepeatWrapping;wallT.repeat.set(18,1);
  const wallM=M(0xffffff,{map:wallT});
  const bw=new T.Mesh(new T.BoxGeometry(12,4,.2),wallM);bw.position.set(0,2,-4.6);bw.receiveShadow=true;sc.add(bw);
  const lw=new T.Mesh(new T.BoxGeometry(.2,4,10),wallM);lw.position.set(-6.1,2,.5);lw.receiveShadow=true;sc.add(lw);
  mesh(new T.BoxGeometry(12,.35,.1),0xeab7c5,0,.17,-4.45,false);mesh(new T.BoxGeometry(.1,.35,10),0xeab7c5,-5.95,.17,.5,false);
  mesh(new T.BoxGeometry(12.2,.15,.3),0xd99aaa,0,4.05,-4.6,false);mesh(new T.BoxGeometry(.3,.15,10.2),0xd99aaa,-6.1,4.05,.5,false);
  // door on the left wall, in line with the queue
  mesh(new T.BoxGeometry(.14,2.5,1.4),0xb97c58,-5.95,1.25,0);
  mesh(new T.BoxGeometry(.05,.85,.95),new T.MeshBasicMaterial({color:0xd8f0ff}),-5.86,1.9,0,false);
  mesh(new T.SphereGeometry(.08,10,8),0xf2c14e,-5.84,1.2,.5,false);
  // windows
  mesh(new T.BoxGeometry(2.4,1.7,.1),0xffffff,-3.2,2.4,-4.48,false);
  const sky=mesh(new T.BoxGeometry(2.1,1.4,.06),new T.MeshBasicMaterial({color:0xbfe6ff}),-3.2,2.4,-4.42,false);
  mesh(new T.BoxGeometry(.1,1.45,.1),0xffffff,-3.2,2.4,-4.38,false);
  mesh(new T.BoxGeometry(.1,1.7,2.4),0xffffff,-6,2.4,3.2,false);
  const sky2=mesh(new T.BoxGeometry(.06,1.4,2.1),new T.MeshBasicMaterial({color:0xbfe6ff}),-5.94,2.4,3.2,false);
  // sign
  const signT=tex(512,128,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(4,4,w-8,h-8,40);x.fill();x.fillStyle='#d23f69';x.font='600 64px Mitr,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Aina Bakery',w/2,h/2+4)});
  mesh(new T.PlaneGeometry(2.8,.7),new T.MeshBasicMaterial({map:signT,transparent:true}),.8,3.3,-4.48,false);
  // display shelf on the back wall
  mesh(new T.BoxGeometry(3.1,2.4,.55),0xc98d66,.8,1.2,-4.22);
  const ROW={milk:.42,cro:.92,cheese:1.42,choc:1.92};
  for(const k in ROW)mesh(new T.BoxGeometry(3,.06,.6),0xa96f4d,.8,ROW[k],-4.0,false);
  // oven
  mesh(new T.BoxGeometry(1.6,2.4,1.3),0x7a5a50,4.4,1.2,-3.75);
  mesh(new T.BoxGeometry(1.4,.18,.08),0x5e443d,4.4,2.05,-3.08,false);
  const ovenWin=mesh(new T.BoxGeometry(1.0,.75,.06),M(0x3b2a20,{emissive:0xff8a30,emissiveIntensity:0}),4.4,1.15,-3.08,false);
  mesh(new T.CylinderGeometry(.2,.2,2.6,12),0x6a4c44,4.4,3.6,-4.05);
  const steam=[0,1,2].map(()=>mesh(new T.SphereGeometry(.18,10,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4}),4.4,5,-4.05,false));
  // counter
  mesh(new T.BoxGeometry(5,1.05,.9),0xb87a56,1.2,.525,-1.2);
  mesh(new T.BoxGeometry(5.2,.1,1.05),0xf2e1d3,1.2,1.1,-1.2);
  for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.78,.72,.04),0xa36947,-.8+i*1.0,.52,-.73,false);
  mesh(new T.BoxGeometry(.55,.35,.4),0x8b8fa3,-.7,1.33,-1.2);
  mesh(new T.BoxGeometry(.4,.14,.04),new T.MeshBasicMaterial({color:0xc9f2d0}),-.7,1.4,-.99,false);
  const dome=mesh(new T.SphereGeometry(.32,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}),2.6,1.15,-1.2,false);
  mesh(new T.CylinderGeometry(.24,.24,.14,16),0xf7dc7a,2.6,1.22,-1.2,false);
  // cafe tables, chairs, plants
  const table=(x,z)=>{mesh(new T.CylinderGeometry(.6,.6,.08,20),0xfff4ee,x,.95,z);mesh(new T.CylinderGeometry(.07,.07,.9,8),0x8a6a5a,x,.47,z,false);mesh(new T.CylinderGeometry(.3,.3,.05,14),0x8a6a5a,x,.03,z,false);
    [[-.95,0],[.95,0]].forEach(([dx,dz])=>{mesh(new T.CylinderGeometry(.28,.28,.08,16),0xf4a6b8,x+dx,.55,z+dz);mesh(new T.CylinderGeometry(.05,.05,.53,8),0x8a6a5a,x+dx,.27,z+dz,false);const b=mesh(new T.BoxGeometry(.08,.55,.5),0xf4a6b8,x+dx*1.25,.86,z+dz);});
    mesh(new T.CylinderGeometry(.08,.07,.14,12),0xffffff,x+.15,1.06,z-.25,false);};
  const tabG=new T.Group();sc.add(tabG);let tabN=-1;
  function syncTables(){const n=2+(S.up.tables||0);if(n===tabN)return;tabN=n;while(tabG.children.length)tabG.remove(tabG.children[0]);
    TABLES.slice(0,n).forEach(([x,z])=>{const before=sc.children.length;table(x,z);sc.children.slice(before).forEach(o=>tabG.add(o))})}
  const plant=(x,z)=>{mesh(new T.CylinderGeometry(.28,.22,.5,12),0xc98d66,x,.25,z);mesh(new T.SphereGeometry(.45,14,10),0x7fbf8a,x,.85,z);mesh(new T.SphereGeometry(.3,12,8),0x6aa878,x+.2,1.15,z-.1)};
  plant(-5.4,-4);plant(5.5,-4.1);plant(-5.4,4.8);
  mesh(new T.BoxGeometry(2.8,.8,1.0),0xc98d66,.6,.4,1.8);mesh(new T.BoxGeometry(2.95,.06,1.12),0xf2e1d3,.6,.83,1.8,false);
  mesh(new T.BoxGeometry(2.4,.32,.46),0xb57a55,.6,1.02,1.8);mesh(new T.BoxGeometry(2.5,.05,.56),0xf2e1d3,.6,1.2,1.8,false);
  const tagT=tex(256,64,(x,w,h)=>{x.fillStyle='#d23f69';x.beginPath();x.roundRect(2,2,w-4,h-4,18);x.fill();x.fillStyle='#fff';x.font='600 34px Mitr,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ขนมอบใหม่',w/2,h/2+2)});
  mesh(new T.PlaneGeometry(1.9,.47),new T.MeshBasicMaterial({map:tagT,transparent:true}),.6,.42,2.31,false);
  [-.3,.3,.9,1.5].forEach((x,i)=>{mesh(new T.CylinderGeometry(.16,.16,.34,12),0xf6f1e6,x,1.62,-4.0);mesh(new T.CylinderGeometry(.17,.17,.06,12),[0xe2557a,0x9ad0c2,0xf2b45e,0xc7ceea][i],x,1.82,-4.0,false)});
  const rug=new T.Mesh(new T.PlaneGeometry(5,1.6),M(0xf7d3dc));rug.rotation.x=-Math.PI/2;rug.position.set(-2.4,.01,-.15);rug.receiveShadow=true;sc.add(rug);

  /* bread */
  const BREAD={
    shokupan:p=>{const m=mesh(new T.BoxGeometry(.24,.17,.17),0xe8c48a,0,0,0,true,p);mesh(new T.BoxGeometry(.25,.05,.18),0xb8803e,0,.1,0,false,m);return m},
    melonpan:p=>{const m=mesh(new T.SphereGeometry(.13,14,10),0xf2d16b,0,0,0,true,p);m.scale.set(1,.62,1);return m},
    anpan:p=>{const m=mesh(new T.SphereGeometry(.12,14,10),0xa8642e,0,0,0,true,p);m.scale.set(1,.55,1);mesh(new T.SphereGeometry(.025,6,4),0x2a1a12,0,.12,0,false,m);return m},
    creampan:p=>{const m=mesh(new T.SphereGeometry(.12,14,10),0xf3d6a0,0,0,0,true,p);m.scale.set(1.35,.55,.9);return m},
    koronepan:p=>{const m=mesh(new T.ConeGeometry(.08,.3,10),0x6b3a24,0,0,0,true,p);m.rotation.z=Math.PI/2;mesh(new T.SphereGeometry(.06,8,6),0xf6e2c0,0,-.15,0,false,m);return m}};
  const shelfG=new T.Group();sc.add(shelfG);let shelfSig='';
  function syncBread(){
    const sig=JSON.stringify(SC.shelf)+S.lv;if(sig===shelfSig)return;shelfSig=sig;
    while(shelfG.children.length)shelfG.remove(shelfG.children[0]);
    MENU.forEach(m=>{const r=ISL[m.id],n=Math.min(r[3],SC.shelf[m.id]||0);for(let i=0;i<n;i++){const b=BREAD[m.id](shelfG);b.position.set(r[2]+i*.3,r[0],r[1]);b.scale.multiplyScalar(1.3)}});
  }
  const ISL={shokupan:[.93,2.15,-.65,4],anpan:[.93,2.15,.75,4],melonpan:[.93,1.45,-.65,8],creampan:[1.3,1.95,-.45,7],koronepan:[1.3,1.65,-.45,7]};

  /* faces drawn as anime textures (7.1) */
  function faceTex(kind,iris,glasses){return tex(256,256,x=>{
    const E=[[84,152],[172,152]];x.lineCap='round';x.lineJoin='round';
    const closed=(a,b,up)=>{x.strokeStyle='#2a1c22';x.lineWidth=7;x.beginPath();if(up){x.moveTo(a-24,b+8);x.quadraticCurveTo(a,b-16,a+24,b+8)}else{x.moveTo(a-24,b);x.quadraticCurveTo(a,b+13,a+24,b)}x.stroke()};
    const open=(a,b)=>{
      x.fillStyle='#fff';x.beginPath();x.ellipse(a,b+2,24,30,0,0,7);x.fill();
      const gr=x.createLinearGradient(0,b-30,0,b+30);gr.addColorStop(0,'#1c1420');gr.addColorStop(.55,iris);gr.addColorStop(1,'#d9d0e6');
      x.fillStyle=gr;x.beginPath();x.ellipse(a,b+3,20,27,0,0,7);x.fill();
      x.fillStyle='#120c14';x.beginPath();x.ellipse(a,b+5,9,13,0,0,7);x.fill();
      x.fillStyle='#fff';x.beginPath();x.ellipse(a-8,b-10,8,10,-.3,0,7);x.fill();x.beginPath();x.arc(a+9,b+15,4,0,7);x.fill();
      x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(a+4,b+12,10,6,0,0,7);x.fill();
      x.strokeStyle='#1e141c';x.lineWidth=8;x.beginPath();x.moveTo(a-27,b-6);x.quadraticCurveTo(a-6,b-36,a+26,b-18);x.lineTo(a+31,b-11);x.stroke();
      x.lineWidth=3;x.beginPath();x.moveTo(a-14,b+31);x.quadraticCurveTo(a,b+34,a+14,b+30);x.stroke();
    };
    if(kind==='blink'||kind==='shy')E.forEach(([a,b])=>closed(a,b,false));
    else if(kind==='happy')E.forEach(([a,b])=>closed(a,b,true));
    else if(kind==='wink'){open(E[0][0],E[0][1]);closed(E[1][0],E[1][1],true)}
    else E.forEach(([a,b])=>open(a,b));
    if(kind==='sad'){x.strokeStyle='#2a1c22';x.lineWidth=5;x.beginPath();x.moveTo(60,104);x.lineTo(98,114);x.moveTo(196,104);x.lineTo(158,114);x.stroke()}
    const bl=kind==='shy'||kind==='happy'||kind==='wink'?.9:.45;
    [[48,206],[208,206]].forEach(([a,b])=>{const g2=x.createRadialGradient(a,b,2,a,b,26);g2.addColorStop(0,`rgba(245,130,160,${bl})`);g2.addColorStop(1,'rgba(245,130,160,0)');x.fillStyle=g2;x.beginPath();x.ellipse(a,b,28,14,0,0,7);x.fill();
      if(bl>.5){x.strokeStyle='rgba(220,90,120,.7)';x.lineWidth=3;for(let k=-1;k<=1;k++){x.beginPath();x.moveTo(a+k*9-4,b+6);x.lineTo(a+k*9+4,b-6);x.stroke()}}});
    if(kind==='happy'||kind==='wink'||kind==='talk'){x.fillStyle='#b8505e';x.beginPath();x.moveTo(112,206);x.quadraticCurveTo(128,236,144,206);x.closePath();x.fill();x.fillStyle='#f08a98';x.beginPath();x.ellipse(128,222,7,4,0,0,7);x.fill()}
    else if(kind==='sad'){x.strokeStyle='#8a4a50';x.lineWidth=4;x.beginPath();x.arc(128,216,10,Math.PI+.4,-.4);x.stroke()}
    else{x.strokeStyle='#9a5a5e';x.lineWidth=4;x.beginPath();x.arc(128,202,11,.3,Math.PI-.3);x.stroke()}
    if(glasses){x.strokeStyle='#3b3440';x.lineWidth=3.5;E.forEach(([a,b])=>{x.beginPath();x.roundRect(a-36,b-24,72,50,12);x.stroke()});
      x.lineWidth=3;x.beginPath();x.moveTo(120,146);x.quadraticCurveTo(128,140,136,146);x.stroke();x.beginPath();x.moveTo(12,140);x.lineTo(48,142);x.moveTo(244,140);x.lineTo(208,142);x.stroke();
      x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=4;E.forEach(([a,b])=>{x.beginPath();x.moveTo(a+14,b-18);x.lineTo(a+26,b-6);x.stroke()})}
  })}
  const KINDS=['idle','blink','happy','sad','talk'];
  const CF={};KINDS.forEach(k=>{CF[k]=faceTex(k,'#6a4632',false)});
  const AIF={};KINDS.concat(['wink','shy']).forEach(k=>{AIF[k]=faceTex(k,'#7b6e8c',true)});
  const AIF_SET=AIF;
  const faceGeo=new T.SphereGeometry(.627,28,18,Math.PI/2-.88,1.76,Math.PI/2-.62,1.34);

  /* chibi builder 7.1: tapered hair strands, layered outfit, angel-ring hair highlight */
  const strandGeo={};
  function strandG(r,h){const k=r+'_'+h;if(!strandGeo[k]){const g=new T.ConeGeometry(r,h,8,1,false);g.rotateX(Math.PI);g.translate(0,-h/2,0);strandGeo[k]=g}return strandGeo[k]}
  function strand(par,mat,ang,y,rad,r,h,tilt,flat,ol){
    const p=new T.Group();p.rotation.y=ang;par.add(p);
    const m=mesh(strandG(r,h),mat,0,y,rad,ol!==false,p);m.scale.z=flat||.42;m.rotation.x=-(tilt||0);return m;
  }
  function person(o){
    /* 7.2: real proportions, ~2.1 units tall (head 1/6.5 of height) */
    const G=new T.Group(),B=new T.Group();G.add(B);(o.scene||sc).add(G);
    const legC=o.legs||o.skin,shoeC=o.shoes||0x3a2e34,pantC=o.pants;
    const leg=side=>{const p=new T.Group();p.position.set(side*.095,.95,0);B.add(p);
      mesh(new T.CylinderGeometry(.078,.062,.46,12),pantC||legC,0,-.23,0,true,p);
      const k=new T.Group();k.position.y=-.46;p.add(k);
      mesh(new T.CylinderGeometry(.06,.045,.44,12),pantC||legC,0,-.22,0,true,k);
      const sh=mesh(new T.SphereGeometry(.07,12,8),shoeC,0,-.46,.04,true,k);sh.scale.set(1,.6,1.7);return[p,k]};
    const [lL,kL]=leg(-1),[lR,kR]=leg(1);
    mesh(new T.CylinderGeometry(.17,.19,.2,18),pantC||o.skirt,0,.98,0,true,B);
    if(!pantC)mesh(new T.CylinderGeometry(.18,.3,.36,20),o.skirt,0,.8,0,true,B);
    const torso=mesh(new T.CylinderGeometry(.165,.19,.58,18),o.shirt,0,1.36,0,true,B);torso.scale.z=.8;
    mesh(new T.CylinderGeometry(.045,.05,.12,10),o.skin,0,1.69,0,false,B);
    [-1,1].forEach(s=>{const c=mesh(new T.ConeGeometry(.05,.1,3),o.collar||o.shirt,s*.045,1.63,.13,true,B);c.rotation.set(-.5,0,s*2.4)});
    if(o.bow){[-1,1].forEach(s=>{const w=mesh(new T.ConeGeometry(.045,.1,4),o.bow,s*.05,1.6,.16,true,B);w.rotation.z=s*Math.PI/2;w.scale.z=.45})}
    if(o.apron){const ap=mesh(new T.BoxGeometry(.34,.62,.04),o.apron,0,1.08,.17,true,B);ap.rotation.x=-.06}
    const arm=side=>{const p=new T.Group();p.position.set(side*.215,1.6,0);B.add(p);
      mesh(new T.CylinderGeometry(.058,.052,.34,10),o.sleeve||o.shirt,0,-.17,0,true,p);
      if(o.cuff)mesh(new T.CylinderGeometry(.055,.055,.04,10),o.cuff,0,-.34,0,false,p);
      mesh(new T.CylinderGeometry(.045,.04,.3,10),o.skin,0,-.5,0,true,p);
      mesh(new T.SphereGeometry(.05,10,8),o.skin,0,-.67,0,true,p);return p};
    const aL=arm(-1),aR=arm(1);
    const hp=chibiHead(o,B);hp.H.position.y=1.92;hp.H.scale.setScalar(.34);
    return Object.assign({G,B,lL,lR,kL,kR,aL,aR,torso,real:true,cur:'idle'},hp);
  }
  function chibiHead(o,B){
    const H=new T.Group();B.add(H);
    const head=mesh(new T.SphereGeometry(.62,32,22),o.skin,0,0,0,true,H);head.scale.set(1,.97,.96);
    const face=mesh(faceGeo,new T.MeshBasicMaterial({map:o.faces.idle,alphaTest:.1}),0,0,0,false,H);face.castShadow=false;
    const hairM=M(o.hair);
    const cap=mesh(new T.SphereGeometry(.67,30,18,0,Math.PI*2,0,1.12),hairM,0,.02,-.03,true,H);cap.rotation.x=-.12;
    mesh(new T.SphereGeometry(.665,26,18,Math.PI/2+1.05,Math.PI*2-2.1,Math.PI*.25,Math.PI*.6),hairM,0,-.02,-.05,false,H);
    const nb=o.lite?6:9;for(let i=0;i<nb;i++){const t=i/(nb-1),ang=-1.0+t*2.0,len=.36+(i%2?.05:0)-Math.abs(t-.5)*.08;strand(H,hairM,ang,.34,.6,.12,len,-.28,.4,!o.lite)}
    const parts={face,H,hairM};
    if(o.long){const bh=new T.Group();bh.position.set(0,.1,-.12);H.add(bh);parts.backHair=bh;
      const nback=o.lite?5:11;for(let i=0;i<nback;i++){const t=i/(nback-1),ang=Math.PI*(.55+t*.9);strand(bh,hairM,ang,0,.55,.17,1.5,.12,.5,!o.lite)}
      [-1,1].forEach(s=>strand(H,hairM,s*1.18,.05,.6,.1,1.0,-.08,.45))}
    const ring=new T.Mesh(new T.TorusGeometry(.6,.016,6,40,Math.PI*1.05),new T.MeshBasicMaterial({color:o.ring||0xb8acc8,transparent:true,opacity:.55}));
    ring.position.set(0,.33,.02);ring.rotation.set(Math.PI/2-.32,0,-.08);H.add(ring);
    if(o.style==='bun')mesh(new T.SphereGeometry(.22,14,10),hairM,0,.68,-.12,true,H);
    else if(o.style==='pony'){const p=mesh(strandG(.2,.8),hairM,0,.25,-.62,true,H);p.scale.set(1,1.5,.7);p.rotation.x=.35}
    else if(o.style==='cap'){mesh(new T.SphereGeometry(.71,26,10,0,Math.PI*2,0,1.0),o.cap,0,.03,0,true,H);mesh(new T.BoxGeometry(.72,.05,.46),o.cap,0,.37,.6,true,H)}
    return parts;
  }
  function chibi(o){
    const G=new T.Group(),B=new T.Group();G.add(B);(o.scene||sc).add(G);
    const legC=o.legs||o.skin,shoeC=o.shoes||0x3a2e34;
    const legG=new T.CylinderGeometry(.075,.07,.34,12),shoeG=new T.SphereGeometry(.1,12,8);
    const lL=mesh(legG,legC,-.12,.17,0,true,B),lR=mesh(legG,legC,.12,.17,0,true,B);
    [lL,lR].forEach(l=>{const sh=mesh(shoeG,shoeC,0,-.15,.035,true,l);sh.scale.set(1,.62,1.35)});
    // skirt / shorts with a high waistband
    const sk=mesh(new T.CylinderGeometry(.27,.5,.36,22),o.skirt,0,.43,0,true,B);
    if(o.ai){mesh(new T.CylinderGeometry(.285,.29,.2,22),o.skirt,0,.66,0,true,B);
      [[-.09,.62],[.09,.62],[-.09,.7],[.09,.7]].forEach(([bx,by])=>mesh(new T.SphereGeometry(.024,8,6),0x8a7a6a,bx,by,.285,false,B))}
    // torso + neck + collar
    const torso=mesh(new T.CylinderGeometry(.25,.31,.46,20),o.shirt,0,.86,0,true,B);
    mesh(new T.CylinderGeometry(.07,.08,.12,10),o.skin,0,1.12,0,false,B);
    [-1,1].forEach(s=>{const c=mesh(new T.ConeGeometry(.08,.16,3),o.collar||o.shirt,s*.07,1.06,.2,true,B);c.rotation.set(-.5,0,s*2.4)});
    if(o.bow){[-1,1].forEach(s=>{const w=mesh(new T.ConeGeometry(.07,.15,4),o.bow,s*.08,1.03,.25,true,B);w.rotation.z=s*Math.PI/2;w.scale.z=.45});
      mesh(new T.SphereGeometry(.035,8,6),o.bow,0,1.03,.27,false,B);
      [-1,1].forEach(s=>{const t=mesh(new T.ConeGeometry(.04,.16,4),o.bow,s*.04,.95,.26,false,B);t.rotation.z=s*.35;t.scale.z=.4})}
    if(o.brooch)[0,1,2,3,4].forEach(k=>{const a=k/5*Math.PI*2;mesh(new T.SphereGeometry(.018,6,4),o.brooch,Math.cos(a)*.025,1.03+Math.sin(a)*.025,.3,false,B)});
    if(o.apron){const ap=mesh(new T.BoxGeometry(.42,.48,.05),o.apron,0,.74,.28,true,B);ap.rotation.x=-.08}
    // arms: long sleeve + cuff + hand
    const arm=side=>{const p=new T.Group();p.position.set(side*.33,1.0,0);B.add(p);
      mesh(new T.CylinderGeometry(.085,.1,.38,12),o.sleeve||o.shirt,0,-.19,0,true,p);
      if(o.cuff)mesh(new T.CylinderGeometry(.1,.1,.05,12),o.cuff,0,-.37,0,false,p);
      mesh(new T.SphereGeometry(.075,10,8),o.skin,0,-.43,0,true,p);return p};
    const aL=arm(-1),aR=arm(1);
    // head
    const H=new T.Group();H.position.y=1.62;B.add(H);
    const head=mesh(new T.SphereGeometry(.62,32,22),o.skin,0,0,0,true,H);head.scale.set(1,.97,.96);
    const face=mesh(faceGeo,new T.MeshBasicMaterial({map:o.faces.idle,alphaTest:.1}),0,0,0,false,H);face.castShadow=false;
    const hairM=M(o.hair);
    const cap=mesh(new T.SphereGeometry(.67,30,18,0,Math.PI*2,0,1.12),hairM,0,.02,-.03,true,H);cap.rotation.x=-.12;
    const backV=mesh(new T.SphereGeometry(.665,26,18,Math.PI/2+1.05,Math.PI*2-2.1,Math.PI*.25,Math.PI*.6),hairM,0,-.02,-.05,false,H);
    // heavy bangs
    const nb=o.lite?6:9;for(let i=0;i<nb;i++){const t=i/(nb-1),ang=-1.0+t*2.0,len=(o.ai?.44:.36)+(i%2?.05:0)-Math.abs(t-.5)*.08;strand(H,hairM,ang,.34,.6,.12,len,-.28,.4,!o.lite)}
    const parts={G,B,lL,lR,aL,aR,torso,face,H,cur:'idle',hairM};
    if(o.long){const bh=new T.Group();bh.position.set(0,.1,-.12);H.add(bh);parts.backHair=bh;
      const nback=o.lite?5:11;for(let i=0;i<nback;i++){const t=i/(nback-1),ang=Math.PI*(.55+t*.9);strand(bh,hairM,ang,0,.55,.17,o.ai?1.55:1.0,.12,.5,!o.lite)}
      [-1,1].forEach(s=>strand(H,hairM,s*1.18,.05,.6,.1,o.ai?1.05:.7,-.08,.45))}
    // hair highlight ring
    const ring=new T.Mesh(new T.TorusGeometry(.6,.016,6,40,Math.PI*1.05),new T.MeshBasicMaterial({color:o.ring||0xb8acc8,transparent:true,opacity:.55}));
    ring.position.set(0,.33,.02);ring.rotation.set(Math.PI/2-.32,0,-.08);H.add(ring);
    if(o.clip){const c=new T.Group();c.position.set(.38,.42,.38);H.add(c);for(let k=0;k<5;k++){const a=k/5*Math.PI*2;mesh(new T.SphereGeometry(.045,8,6),0xf4a6c4,Math.cos(a)*.05,Math.sin(a)*.05,0,false,c)}mesh(new T.SphereGeometry(.03,8,6),0xffe3ef,0,0,.02,false,c)}
    if(o.style==='bun')mesh(new T.SphereGeometry(.22,14,10),hairM,0,.68,-.12,true,H);
    else if(o.style==='pony'){const p=mesh(strandG(.2,.8),hairM,0,.25,-.62,true,H);p.scale.set(1,1,.7);p.rotation.x=.35}
    else if(o.style==='cap'){mesh(new T.SphereGeometry(.71,26,10,0,Math.PI*2,0,1.0),o.cap,0,.03,0,true,H);mesh(new T.BoxGeometry(.72,.05,.46),o.cap,0,.37,.6,true,H)}
    return parts;
  }
  const AI_LOOK={ai:true,long:true,clip:true,skin:0xfbe6db,hair:0x2b2433,shirt:0xd9cfeb,sleeve:0xd9cfeb,collar:0xe8e0f4,cuff:0xe8e0f4,skirt:0x221d26,legs:0x2a2430,shoes:0x1c171e,bow:0x1d181f,brooch:0xf2a7c3,ring:0x8c80a3,faces:AIF};
  const MEW_LOOK=Object.assign({faces:CF},MEW.look);
  const STAFF=person(MEW_LOOK);
  const mewShadow=new T.Mesh(new T.CircleGeometry(.36,24),new T.MeshBasicMaterial({color:0x5a3a3a,transparent:true,opacity:.22,depthWrite:false}));mewShadow.rotation.x=-Math.PI/2;sc.add(mewShadow);
  let MEWV=null,mewYaw=.35,mewWave=0,lastFT=0;
  const cMap=new Map();
  const hexc=s=>parseInt(s.slice(1),16);
  /* 2D sim coordinates -> cafe floor */
  const CX=x=>1.0-(QX-x)/QGAP;
  const SXp=x=>{const k=(x-HOME)/(OVEN-HOME);return V(-.2+k*3.8,0,-2.2-k*.35)};

  /* isometric camera + drag to turn */
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  let yaw=0,drag=null,lastSz='';const TV=new T.Vector3(),CORN=[];[-6.2,6.1].forEach(x=>[0,4.4].forEach(y=>[-4.7,5.6].forEach(z=>CORN.push(new T.Vector3(x,y,z)))));
  const ov=$('scene');
  let tap=null;ov.addEventListener('pointerdown',e=>{drag=e.clientX;tap={x:e.clientX,y:e.clientY}});
  ov.addEventListener('pointerup',e=>{if(!tap||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)return;tap=null;if(S.today&&S.today.mewOff)return;
    const r=ov.getBoundingClientRect(),ex=(e.clientX-r.left)/r.width*VW,ey=(e.clientY-r.top)/r.height*VH,sp=SXp(SC.ai.x);
    const top=proj(sp.clone().add(V(0,2.1,0))),bot=proj(sp);
    if(Math.abs(ex-(top.x+bot.x)/2)<24&&ey>top.y-10&&ey<bot.y+8){mewWave=2.4;SC.happy=Math.max(SC.happy,0);say('น้องมิวโบกมือทักนายท่านค่ะ *ยิ้มแบบนุ่มนวล* 🌼✨')}});
  addEventListener('pointermove',e=>{if(drag===null)return;yaw=Math.max(-.45,Math.min(.45,yaw-(e.clientX-drag)*.005));drag=e.clientX});
  addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);

  function pose(P,t,walk,face,happy,bake,ph){
    const sw=walk?Math.sin(t*11+ph):0;
    P.B.position.y=walk?Math.abs(sw)*.08:Math.sin(t*2.2+ph)*.015;
    let d=face-P.G.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.G.rotation.y+=d*.15;
    if(P.real){P.B.position.y*=.35;P.lL.rotation.x=sw*.5;P.lR.rotation.x=-sw*.5;P.kL.rotation.x=walk?Math.max(0,-sw)*.7:0;P.kR.rotation.x=walk?Math.max(0,sw)*.7:0}
    else{P.lL.position.z=sw*.09;P.lR.position.z=-sw*.09}
    if(happy){P.aL.rotation.set(0,0,-2.5);P.aR.rotation.set(0,0,2.5);P.B.position.y+=Math.abs(Math.sin(t*7))*.15}
    else if(bake){P.aL.rotation.set(-1.3,0,-.2);P.aR.rotation.set(-1.3,0,.2)}
    else{const az=P.real?.08:.25,ax=P.real?.4:.6;P.aL.rotation.set(sw*ax,0,-az);P.aR.rotation.set(-sw*ax,0,az)}
    if(P.backHair)P.backHair.rotation.x=(walk?.14+Math.abs(sw)*.06:.04+Math.sin(t*1.7+ph)*.025);
  }
  function setFace(P,faces,k){if(P.cur!==k){P.cur=k;P.face.material.map=faces[k];P.face.material.needsUpdate=true}}

  function frame(){
    const t=SC.t,D=isDark();
    const w=el.clientWidth,h=el.clientHeight,sz=w+'x'+h;
    if(sz!==lastSz&&w){lastSz=sz;rd.setPixelRatio(Math.min(devicePixelRatio||1,2));rd.setSize(w,h,false);
}
    sc.background=new T.Color(D?0x1c1315:0xfbe4ea);hemi.intensity=D?.45:.8;sun.intensity=D?.35:.7;
    sky.material.color.setHex(D?0x1a2340:0xbfe6ff);sky2.material.color.setHex(D?0x1a2340:0xbfe6ff);
    const a0=Math.PI/4+yaw,R=24;cam.position.set(.2+Math.sin(a0)*R,17,.4+Math.cos(a0)*R);cam.lookAt(.2,1,.4);cam.updateMatrixWorld();
    if(w&&h){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;CORN.forEach(c=>{TV.copy(c).applyMatrix4(cam.matrixWorldInverse);x0=Math.min(x0,TV.x);x1=Math.max(x1,TV.x);y0=Math.min(y0,TV.y);y1=Math.max(y1,TV.y)});
      const asp=w/h,cx=(x0+x1)/2,cy=(y0+y1)/2;let hw=(x1-x0)/2*1.03,hh=(y1-y0)/2*1.05;if(hw/hh>asp)hh=hw/asp;else hw=hh*asp;
      cam.left=cx-hw;cam.right=cx+hw;cam.top=cy+hh;cam.bottom=cy-hh;cam.updateProjectionMatrix()}
    ovenWin.material.emissiveIntensity=SC.heat*1.4;ovenL.intensity=SC.heat*2.2;
    steam.forEach((s,i)=>{const p=(t*.4+i/3)%1;s.position.set(4.4+Math.sin(p*6+i)*.2,4.9+p*1.4,-4.05);s.scale.setScalar(.6+p*1.2);s.material.opacity=(1-p)*.35*(.4+SC.heat)});
    syncBread();
    // staff (moves where the sim moves Ai)
    const a=SC.ai,walk=Math.abs(a.x-a.tx)>.5,sp=SXp(a.x);
    const mewOn=!(S.today&&S.today.mewOff),cook=SC.mode==='bake'&&SC.bake.ph==='cook',faceA=walk?(a.dir>0?2.1:-1.0):(cook?Math.PI*.85:mewWave>0?.6:.35);
    const dtF=Math.max(0,Math.min(.1,t-lastFT));lastFT=t;mewWave=Math.max(0,mewWave-dtF);
    mewShadow.position.set(sp.x,.02,sp.z);mewShadow.visible=mewOn;
    if(MEWV){STAFF.G.visible=false;const root=MEWV.gltf.scene;if(root.parent!==sc)sc.add(root);root.visible=mewOn;
      const tired=S.mew&&S.mew.fat>=MEW.tiredAt,m=walk?'walk':cook?'bake':mewWave>0?'wave':SC.happy>0?'happy':tired?'tired':'idle';
      vrmPose(MEWV,walk&&tired?t*.75:t,m);const bob=root.position.y,k=MEW.height/MEWV.h;
      let d=faceA-mewYaw;d=Math.atan2(Math.sin(d),Math.cos(d));mewYaw+=d*.15;
      root.scale.setScalar(k);root.rotation.set(0,mewYaw+Math.PI,0);root.position.set(sp.x,sp.y+bob*k,sp.z)}
    else{STAFF.G.position.copy(sp);STAFF.G.visible=mewOn;
      pose(STAFF,t,walk,faceA,(SC.happy>0||mewWave>0)&&!walk,cook,0);
      setFace(STAFF,CF,(t%3.4)<.12?'blink':SC.happy>0||mewWave>0?'happy':SC.mode==='bake'?'talk':'idle')}
    // customers
    const live=new Set(SC.cust);
    for(const [c,P] of cMap)if(!live.has(c)){sc.remove(P.G);if(P.plate)sc.remove(P.plate);cMap.delete(c)}
    syncTables();
    SC.cust.forEach(c=>{let P=cMap.get(c);
      if(!P){const pt=c.ph<2.6;P=person({skin:hexc(c.skin),hair:hexc(c.hair),shirt:hexc(c.shirt),sleeve:hexc(c.shirt),skirt:[0x4a3b3b,0x6b5a7a,0x3b4a6b][(c.ph*3|0)%3],pants:pt?[0x3b4a6b,0x4a3b3b,0x5a5a62][(c.ph*5|0)%3]:0,lite:true,legs:hexc(c.skin),cap:hexc(c.cap),style:c.style,long:c.style!=='pony'&&c.ph>3.5,faces:CF});P.sc=.9+((c.ph*7)%1)*.14;P.G.scale.setScalar(P.sc);cMap.set(c,P)}
      const sit=c.st==='eat';P.G.position.set(c.wx,sit?.62-.95*P.sc:0,c.wz);
      pose(P,t,c.walk,c.ang,false,false,c.ph);
      if(sit){P.lL.rotation.x=P.lR.rotation.x=-1.5;P.kL.rotation.x=P.kR.rotation.x=1.5;P.aL.rotation.set(-1.0+Math.sin(t*4+c.ph)*.2,0,-.1);P.B.position.y=0}
      const kind=c.st==='eat'?'':c.bag||'';
      if(P.bk!==kind){if(P.bag){P.aR.remove(P.bag);P.bag=null}P.bk=kind;
        if(kind==='bread'){P.bag=BREAD[c.item](P.aR);P.bag.position.set(0,-.72,.1)}
        else if(kind==='paper'){P.bag=mesh(new T.BoxGeometry(.22,.28,.14),0xc9a27a,0,-.8,.04,true,P.aR);mesh(new T.BoxGeometry(.27,.06,.17),0xe2557a,0,.1,0,false,P.bag)}}
      if(sit&&!P.plate){const tb=TABLES[c.seat>>1];P.plate=new T.Group();sc.add(P.plate);mesh(new T.CylinderGeometry(.2,.2,.03,16),0xffffff,0,0,0,false,P.plate);const b=BREAD[c.item](P.plate);b.position.y=.08;P.plate.position.set(tb[0]+(c.seat%2?.32:-.32),1.0,tb[1])}
      if(!sit&&P.plate){sc.remove(P.plate);P.plate=null}
      setFace(P,CF,((t+c.ph)%4)<.12?'blink':c.mood==='sad'?'sad':sit||c.mood==='ok'?'happy':'idle')});
    rd.render(sc,cam);
  }
  const proj=v=>{const p=v.clone().project(cam);return{x:(p.x+1)/2*VW,y:(1-p.y)/2*VH}};
  function at(f){
    if(f.y0===undefined)f.y0=f.y;const up=(f.y0-f.y)/40;
    const b=f.p3?V(f.p3[0],f.p3[1],f.p3[2]):f.x>=330?V(4.4,2.8,-3.4):SXp(f.x).add(V(0,2.5,0));
    b.y+=up;return proj(b);
  }
  function overlay(){
    const t=SC.t;g.clearRect(0,0,VW,VH);
    SC.cust.forEach(c=>{const P=cMap.get(c);if(!P)return;const show=c.think||c.mood||(c.st==='eat'&&(t+c.ph)%3<1);if(!show)return;
      const p=proj(P.G.position.clone().add(V(0,(P.sc||1)*2.25+(c.st==='eat'?.4:0),0)));
      rr(p.x-10,p.y-15,20,15,6,'#fff');g.beginPath();g.roundRect(p.x-10,p.y-15,20,15,6);ln(.8);
      if(c.think&&!c.mood)icon(c.think,p.x-4.5,p.y-11.5);
      else{g.fillStyle=c.mood==='sad'?'#7d5f59':'#e2557a';g.font='600 11px sans-serif';g.textAlign='center';g.fillText(c.mood==='sad'?'...':c.mood==='ok'?'♥':'♪',p.x,p.y-3.5)}});

    if(SC.mode==='bake'&&SC.bake.ph==='cook'){const p=proj(V(4.4,2.75,-3.1));rr(p.x-26,p.y-4,52,7,3.5,'#fff');rr(p.x-26,p.y-4,52*Math.min(1,SC.bake.t/2.4),7,3.5,'#d23f69')}
    SC.fx.forEach(f=>{const k=f.l/f.m;g.globalAlpha=Math.min(1,k*2);
      {const p=at(f);
        if(f.k==='txt'){g.fillStyle=f.c;g.font=`600 ${f.s||10}px Mitr,sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.85)';g.strokeText(f.txt,p.x,p.y);g.fillText(f.txt,p.x,p.y)}
        else ell(p.x,p.y,1.6+k*1.6,1.6+k*1.6,f.c)}
      g.globalAlpha=1});
  }
  /* Mew's VRM code lives in mew/mew.js */
  const vrmLoad=mewLoad,vrmExpr=mewExpr,vrmPose=mewPose;
  let FIG=null,figLast=performance.now();
  function figStop(){if(FIG){try{FIG.r.dispose();FIG.r.forceContextLoss()}catch(e){}FIG=null}}
  function figStart(cvF){figStop();if(!cvF)return;try{
    const r=new T.WebGLRenderer({canvas:cvF,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
    const s2=new T.Scene();s2.add(new T.HemisphereLight(0xfff4f8,0xb8a6cc,.95));const dl=new T.DirectionalLight(0xffffff,.55);dl.position.set(2,4,5);s2.add(dl);
    const fl=new T.Mesh(new T.CircleGeometry(1.05,40),new T.MeshBasicMaterial({color:0xe7dcf2,transparent:true,opacity:.85}));fl.rotation.x=-Math.PI/2;s2.add(fl);
    const cam2=new T.PerspectiveCamera(24,1,.1,50);
    const F0={r,s:s2,cam:cam2,P:null,V:null,cv:cvF,mode:'idle',t:0,sz:'',fl};FIG=F0;
    const note=$('figNote');if(note)note.textContent='กำลังโหลดโมเดลน้องมิว...';
    vrmLoad().then(Mv=>{if(FIG!==F0)return;F0.V=Mv;F0.h=Mv.h;fl.scale.setScalar(Mv.h*.32);
      if(note)note.textContent=MEW.name+' · '+MEW.role+' · '+MEW.credit}).catch(e=>{if(FIG!==F0)return;logErr(e,'vrm');
      F0.P=person(Object.assign({},MEW_LOOK,{scene:s2}));if(note)note.textContent='โหลดโมเดล VRM ไม่ได้ ไอใช้โมเดลสำรองของน้องมิวไปก่อนนะคะ'});
  }catch(e){FIG=null}}
  function figMode(m){if(FIG){FIG.mode=m;FIG.t=0}}
  function figFrame(){
    const now=performance.now(),dt=Math.min(.05,(now-figLast)/1000);figLast=now;
    if(!FIG)return;if(!FIG.cv.isConnected){figStop();return}if(FIG.cv.offsetParent===null)return;
    const w=FIG.cv.clientWidth,h=FIG.cv.clientHeight,sz=w+'x'+h;if(!w||!h)return;
    if(sz!==FIG.sz){FIG.sz=sz;FIG.r.setSize(w,h,false);FIG.cam.aspect=w/h;FIG.cam.updateProjectionMatrix()}
    FIG.t+=dt;const P=FIG.P,m=FIG.mode,t=FIG.t;
    if(FIG.V){const h=FIG.h,d=h*.5/Math.tan(12*Math.PI/180);FIG.cam.position.set(0,h*.6,d);FIG.cam.lookAt(0,h*.5,0);
      const root=FIG.V.gltf.scene;if(root.parent!==FIG.s)FIG.s.add(root);root.visible=true;root.scale.setScalar(1);root.position.set(0,0,0);
      root.rotation.set(0,Math.PI+(m==='walk'?Math.sin(t*.7)*.9:Math.sin(t*.45)*.5),0);vrmPose(FIG.V,t,m);FIG.r.render(FIG.s,FIG.cam);return}
    if(!P){FIG.r.render(FIG.s,FIG.cam);return}
    FIG.cam.position.set(0,1.2,6.2);FIG.cam.lookAt(0,1.05,0);
    pose(P,t,m==='walk',0,m==='happy',false,0);
    P.G.rotation.y=m==='walk'?Math.sin(t*.7)*.9:Math.sin(t*.45)*.55;
    if(m==='cheek'){P.aR.rotation.set(-.35,0,2.55);P.H.rotation.z=-.12}else if(m==='shy'){P.aL.rotation.set(-1.0,0,.55);P.aR.rotation.set(-1.0,0,-.55);P.H.rotation.z=.08}else P.H.rotation.z=0;
    const blink=(t%3.2)>3.05;
    setFace(P,CF,m==='happy'||m==='wave'||m==='wink'||m==='shy'?'happy':m==='tired'?'sad':blink?'blink':m==='talk'?((t*6|0)%2?'talk':'idle'):'idle');
    FIG.r.render(FIG.s,FIG.cam);
  }
  vrmLoad().then(Mv=>{MEWV=Mv}).catch(e=>logErr(e,'vrm-shop'));
  return{frame:()=>{frame();figFrame()},overlay,figStart,figMode,figStop};
}
try{R3=init3D()}catch(e){console.error(e);R3=null}
