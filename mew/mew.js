/* ============================================================
   mew/mew.js — น้องมิว (พนักงานร้าน)
   ตั้งค่า + โหลดโมเดล VRM + ท่าทาง/สีหน้า
   แก้เรื่องน้องมิวที่ไฟล์นี้ไฟล์เดียว ไม่กระทบระบบร้าน
   ============================================================ */
const MEW={
  name:'น้องมิว',role:'พนักงานร้าน',
  vrm:'/_blob/0393dd9f02de74527166187bf8a6cdb1', // ไฟล์โมเดลเก็บเป็น asset ของ artifact (ไม่อยู่ใน repo — ดู mew/README.md)
  credit:'โมเดล VRM โดย Kawtawan',
  height:2.05,     // ความสูงในฉากร้าน (หน่วยฉาก ~ คนจริง)
  tiredAt:60,      // ความเหนื่อย % ที่เริ่มหน้าเศร้า เดินช้า
  look:{skin:0xf6d5c0,hair:0x6b4430,shirt:0xfbf9f4,collar:0xffffff,cuff:0xf4b6c8,skirt:0x3b4a6b,legs:0xf3dccd,shoes:0x6b4a3e,style:'cap',cap:0xe2557a,apron:0xf6e7c8,bow:0xe2557a,ring:0xc89a7a}      // สีตัวสำรอง (ใช้ตอนโหลด VRM ไม่ได้)
};
let MEW_VRMP=null,MEW_GM=null;
function mewLoad(){
  const T=THREE;if(!MEW_GM){MEW_GM=new T.DataTexture(new Uint8Array([170,225,255]),3,1,T.LuminanceFormat);MEW_GM.minFilter=MEW_GM.magFilter=T.NearestFilter;MEW_GM.needsUpdate=true}
  if(!MEW_VRMP)MEW_VRMP=fetch(MEW.vrm).then(r=>{if(!r.ok)throw new Error('mew.vrm '+r.status);return r.arrayBuffer()}).then(buf=>new Promise((res,rej)=>{
    if(!T.GLTFLoader)return rej(new Error('no GLTFLoader'));
    new T.GLTFLoader().parse(buf,'',async g=>{try{
      const P=g.parser,V=P.json.extensions&&P.json.extensions.VRM;if(!V)throw new Error('not VRM');
      const bones={};for(const b of V.humanoid.humanBones)bones[b.bone]=await P.getDependency('node',b.node);
      const meshes=[];for(let i=0;i<P.json.meshes.length;i++)meshes[i]=await P.getDependency('mesh',i);
      const groups={};for(const gr of V.blendShapeMaster.blendShapeGroups){const k=(gr.presetName&&gr.presetName!=='unknown'?gr.presetName:gr.name).toLowerCase();groups[k]=gr.binds||[]}
      g.scene.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;o.castShadow=false;
        const cv=m=>{if(!m)return m;if(m.map)m.map.encoding=T.LinearEncoding;
          const n=new T.MeshToonMaterial({color:m.color,map:m.map||null,gradientMap:MEW_GM,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,depthWrite:m.depthWrite});
          n.skinning=!!o.isSkinnedMesh;n.morphTargets=!!(o.geometry.morphAttributes&&o.geometry.morphAttributes.position);n.morphNormals=!!(o.geometry.morphAttributes&&o.geometry.morphAttributes.normal);return n};
        o.material=Array.isArray(o.material)?o.material.map(cv):cv(o.material)});
      g.scene.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(g.scene);
      res({gltf:g,bones,meshes,groups,h:Math.max(.5,bb.max.y-bb.min.y)})}catch(e){rej(e)}},rej)})).catch(e=>{MEW_VRMP=null;throw e});
  return MEW_VRMP;
}
function mewExpr(Mv,w){
  const set=(k,x)=>{(Mv.groups[k]||[]).forEach(b=>{const m=Mv.meshes[b.mesh];if(!m)return;m.traverse(o=>{if(o.morphTargetInfluences&&b.index<o.morphTargetInfluences.length)o.morphTargetInfluences[b.index]=Math.max(o.morphTargetInfluences[b.index]*(x>0?1:0),x*b.weight/100)})})};
  ['blink','blink_l','blink_r','joy','fun','sorrow','a','o','angry'].forEach(k=>set(k,0));
  for(const k in w)if(w[k]>0)set(k,w[k]);
}
function mewPose(Mv,t,m){
  const B=Mv.bones,R=(n,x,y,z)=>{if(B[n])B[n].rotation.set(x||0,y||0,z||0)};
  const walk=m==='walk',sw=walk?Math.sin(t*6.5):0,br=Math.sin(t*1.8)*.025;
  R('leftUpperArm',walk?sw*.45:0,0,m==='happy'?-.9+Math.sin(t*8)*.08:1.32+br);
  R('rightUpperArm',walk?-sw*.45:0,0,m==='happy'?.9-Math.sin(t*8)*.08:m==='wave'?.55:-1.32-br);
  R('rightLowerArm',0,0,m==='wave'?.9+Math.sin(t*7)*.35:0);R('leftLowerArm',0,0,0);
  R('leftUpperLeg',walk?sw*.42:0,0,0);R('rightUpperLeg',walk?-sw*.42:0,0,0);
  R('leftLowerLeg',walk?-Math.max(0,-sw)*.55:0,0,0);R('rightLowerLeg',walk?-Math.max(0,sw)*.55:0,0,0);
  R('spine',br*.6,0,walk?sw*.04:0);R('neck',0,0,0);
  R('head',m==='shy'?.12:m==='tired'?.3:m==='bake'?.18:br*.5,m==='talk'?Math.sin(t*1.3)*.08:0,m==='shy'?.14:m==='wink'?-.1:Math.sin(t*.9)*.03);
  if(m==='bake'){R('leftUpperArm',0,-1.0,.55);R('rightUpperArm',0,1.0,-.55);R('leftLowerArm',0,-.45-Math.sin(t*5)*.08,0);R('rightLowerArm',0,.45+Math.sin(t*5+1)*.08,0)}
  if(m==='tired'){R('spine',.12,0,0);R('leftUpperArm',0,0,1.4);R('rightUpperArm',0,0,-1.4)}
  const root=Mv.gltf.scene;root.position.y=(walk?Math.abs(sw)*.025:0)+(m==='happy'?Math.abs(Math.sin(t*8))*.05:0);
  const blink=(t%3.4)>3.25;
  mewExpr(Mv,m==='happy'||m==='wave'?{joy:m==='wave'?.7:1}:m==='shy'?{fun:1}:m==='wink'?{blink_r:1,joy:.35}:m==='sad'||m==='tired'?{sorrow:m==='tired'?.7:1,blink:m==='tired'&&blink?1:0}:m==='bake'?{fun:.4}:m==='talk'?{a:Math.abs(Math.sin(t*9))*.8,blink:blink?1:0}:{blink:blink?1:0});
}

