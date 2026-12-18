'use strict';
const NAMES=['','','','承重墙','小桌 1','恒温柜 2','恒温柜 1','烘箱架 1','通风橱 1','通风橱 2','小桌 4','小桌 3','小桌 2','烘箱架 2','冰箱','小长台 1','大长台','双面手套箱','气瓶柜 A','气瓶柜 B','水槽','衣柜','药品柜','杂物柜','小长台 2','测试防爆柜','高低温箱','生化箱','蓝电架','通风橱 3','烘箱架 3','小长台 3','VMP-3e 电化学工作站','窗侧凸墙','电箱（3 组）','左下墙垛'];
const AREAS=[
 ['电池测试','#458fd7',[4,5,6,12,13,25,26,28,31,32]],
 ['电池组装','#64bf4f',[17,18,19]],
 ['材料合成','#ef753c',[7,8,9,14,20,24]],
 ['极片制备','#c658bd',[16,29,30]],
 ['极片裁切','#77828e',[15,27]],
 ['储物','#e4aa79',[10,11,21,22,23]]
]
function areaOf(i,isNew){
 if(isNew&&[10,11,13,19,24].includes(i))return ({10:2,11:2,13:3,19:5,24:4})[i]
 if(!isNew&&[5,6,10,11,12,13,15,22,23,24,27,30,31].includes(i))return ({5:0,6:0,10:2,11:2,12:2,13:2,15:4,22:2,23:2,24:5,27:5,30:3,31:3})[i]
 return AREAS.findIndex(v=>v[2].includes(i))
}
const IDS=NAMES.map((n,i)=>i).slice(4,32);
const Lab=(()=>{
const T=THREE,pi=Math.PI,rad=pi/2,geoCache={},matCache={},v=new T.Vector3(),mat4=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),norm=new T.Matrix3(),vec=new T.Vector3(),clr=new T.Color()
const W=0xf1f3ef,OFF=0xdbe2e2,AL=0xa9bbc2,CH=0x8096a2,D=0x273542,BK=0x1d2732,S=0x496477,C=0x2378ad,AZ=0x2f91c4,NV=0x283654,GL=0x578294,GR=0x18bc9d,R=0xe45345,Y=0xe6ae47
const mBasic=(key,fn)=>matCache[key]||(matCache[key]=fn())
const solids=()=>mBasic('base',()=>new T.MeshPhongMaterial({vertexColors:true,shininess:27,specular:0x20282d}))
const mirror=()=>mBasic('mirror',()=>new T.MeshPhongMaterial({vertexColors:true,shininess:68,specular:0x869caa}))
const glass=()=>mBasic('glass',()=>new T.MeshPhongMaterial({vertexColors:true,shininess:65,specular:0xd2eaff,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide}))
const glow=()=>mBasic('glow',()=>new T.MeshBasicMaterial({vertexColors:true}))
const raw=(key,fn)=>geoCache[key]||(geoCache[key]=fn().toNonIndexed())
const cube=raw('cube',()=>new T.BoxGeometry())
const cy=raw('cyl',()=>new T.CylinderGeometry(.5,.5,1,20))
const disk=raw('disc',()=>new T.CylinderGeometry(.5,.5,1,36))
function addGeom(group,g,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 // Bake each instrument into a handful of static meshes for responsive orbiting.
 const chunk=group.parts.get(mat)||{points:[],ns:[],colors:[]}
 group.parts.set(mat,chunk)
 q.setFromEuler(new T.Euler(rx,ry,rz))
 mat4.compose(v.set(x,y,z),q,sc.set(w,h,d));norm.getNormalMatrix(mat4)
 const a=g.attributes.position,n=g.attributes.normal
 clr.set(color)
 for(let j=0;j<a.count;j++){
   vec.fromBufferAttribute(a,j).applyMatrix4(mat4);chunk.points.push(vec.x,vec.y,vec.z)
   vec.fromBufferAttribute(n,j).applyNormalMatrix(norm);chunk.ns.push(vec.x,vec.y,vec.z)
   chunk.colors.push(clr.r,clr.g,clr.b)
 }
}
function canvasMap(w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 paint(cv.getContext('2d'),w,h);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const aoTex=canvasMap(160,160,(c,w,h)=>{
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let a=Math.pow(Math.max(0,1-Math.pow(Math.abs(x-80)/80,5)),2)*Math.pow(Math.max(0,1-Math.pow(Math.abs(y-80)/80,5)),2)
  c.fillStyle='rgba(26,44,63,'+a+')';c.fillRect(x,y,1,1)
 }
})
function shade(group,x,y,z,w,d,opacity=.33){
 const mat=mBasic('ao'+opacity,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:aoTex,opacity}))
 const mesh=new T.Mesh(geoCache.plane||(geoCache.plane=new T.PlaneGeometry()),mat)
 mesh.rotation.x=-rad;mesh.position.set(x,y,z);mesh.scale.set(w,d,1);group.add(mesh);mesh.renderOrder=1;mesh.raycast=()=>{}
}
function build(parent,x=0,y=0,z=0,ry=0){
 const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;o.parts=new Map;parent.add(o)
 const b=(x,y,z,w,h,d,c=W,mat=solids(),r=0)=>addGeom(o,cube,mat,c,x,y,z,w,h,d,0,r)
 const cyl=(x,y,z,r,h,c,axis='y',metal=false)=>addGeom(o,r>.085?disk:cy,metal?mirror():solids(),c,x,y,z,r*2,h,r*2,axis==='z'?rad:0,0,axis==='x'?rad:0)
 const ring=(x,y,z,r,t,c=AL,rx=0,ry=0)=>{const key='ring'+(t/r).toFixed(3);addGeom(o,raw(key,()=>new T.TorusGeometry(1,t/r,8,36)),mirror(),c,x,y,z,r,r,r,rx,ry)}
 const tube=(pts,r,col,mat=mirror())=>{
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),16,r,8,false).toNonIndexed()
 addGeom(o,g,mat,col,0,0,0,1,1,1);g.dispose()
 }
 function finish(shadows=true){
  for(const [m,c] of o.parts){
   const geo=new T.BufferGeometry()
   for(const [n,a] of [['position',c.points],['normal',c.ns],['color',c.colors]])geo.setAttribute(n,new T.Float32BufferAttribute(a,3))
   geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,m)
   mesh.castShadow=shadows&&!m.transparent&&m!==glow();mesh.receiveShadow=!m.transparent; o.add(mesh)
  }o.parts=null;return o
 }
 return {o,b,cyl,ring,tube,finish}
}
function environment(scene){
 const inner=new T.Group(); scene.add(inner)
 const {o,b,cyl,finish}=build(inner)
 b(6.2,-.148,4.5,12.74,.28,9.34,0xc3cfda)
 b(6.2,-.3,4.5,12.67,.05,9.27,0x919fad)
 const floorMap=canvasMap(512,512,(c,w,h)=>{
  let seed=211;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  c.fillStyle='#e3e2dd';c.fillRect(0,0,w,h)
  for(let i=0;i<26000;i++){c.fillStyle=rand()>.6?'#888b8c38':'#ffffff77';let s=.25+rand()*1.4;c.fillRect(rand()*w,rand()*h,s,s)}
 })
 floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(6.2,4.5)
 const floor=new T.Mesh(new T.PlaneGeometry(12.42,9.02),new T.MeshPhongMaterial({map:floorMap,shininess:5,specular:0x12191f}))
 floor.position.set(6.2,0,4.5);floor.rotation.x=-rad;floor.receiveShadow=true;inner.add(floor)
 for(let x of [1.2,4.7,8.2,11.7])b(x,.0004,4.5,.012,.001,9,0xb7babe)
 for(let z of [3,6])b(6.2,.0006,z,12.4,.001,.012,0xbdc2c2)
 shade(inner,6.2,-.353,4.5,17.45,13.25,.16); shade(inner,6.23,-.339,4.51,15.2,11.5,.34)
 for(let i=0;i<3;i++){
  let [x,,w]=PLAN.doors[i];b(x+w/2,.006,0,w,.022,.31,0x98adbb,mirror())
 }
 finish(false)
 const walls=[]
 // Local +Z is the inside face of each wall.
 for(const [side,x,z,ang,len] of [['door',6.2,0,0,12.4],['window',6.2,9,pi,12.4],['east',12.4,4.5,-rad,9],['west',0,4.5,rad,9]]){
  const {o,b,cyl,finish}=build(inner,x,0,z,ang),top=3.42
  const wall=(a,bx,from,to)=>{if(bx-a>0)b((a+bx)/2-len/2,(from+to)/2,-.079,bx-a,to-from,.16,0xf0f2f4)}
  function base(a,bx){b((a+bx)/2-len/2,.06,.008,bx-a,.12,.026,D)}
  function window(a,bx,baseY,high,panels,exterior=false){
   const h=high-baseY,u=(bx-a)/panels
   b((a+bx)/2-len/2,baseY,-.01,bx-a+.06,.06,.23,AL)
   for(let i=0;i<panels;i++){
    let k=a+(i+.5)*u-len/2
    b(k,baseY+h/2,-.108,u-.018,h,.025,exterior?0x9cbccd:0x93a7b6)
    b(k,baseY+h*.5,-.086,u-.07,h-.09,.017,0xd2e9ed,glass())
    b(k,baseY+h*.72,-.041,u,.053,.088,S)
    b(k,baseY+h*.72+.035,-.025,u,.018,.06,AL)
    b(k,baseY+h*.85,-.078,u-.06,h*.24,.011,0xc3dce8)
    for(const j of [-1,1])b(k+j*(u/2-.013),baseY+h/2,-.042,.03,h,.10,S)
    b(k,high-.02,-.04,u,.05,.10,S);b(k,baseY+.034,-.044,u,.058,.116,S)
    b(k+u*.37,baseY+h*.41,.016,.022,.16,.04,OFF)
   }
  }
  if(side==='door'){
    for(const [a,bx] of [[0,1.8],[2.7,5.8],[7.5,10.2],[11.9,12.4]]){
     base(a,bx)
     if(bx-a>2){wall(a,a+.18,0,top);wall(bx-.18,bx,0,top);wall(a+.18,bx-.18,0,.14);wall(a+.18,bx-.18,2.44,top);window(a+.18,bx-.18,.14,2.44,2)}
     else wall(a,bx,0,top)
    }
    for(const [x,,w] of PLAN.doors){
     let t=x-len/2;wall(x,x+w,2.45,top)
     for(const j of [0,w])b(t+j,1.22,-.045,.065,2.44,.23,0xd1d8da)
     b(t+w/2,2.43,-.04,w+.08,.068,.23,W)
     b(t+w/2,2.65,.018,.36,.123,.031,0x107a5a)
     b(t+w/2,2.65,.039,.24,.024,.01,0xc4ffcf,glow())
     // Recessed neutral corridor backdrop, not an inferred door swing.
     b(t+w/2,1.215,-.172,w,2.43,.015,0x43576a)
     b(t+w/2,.31,-.154,w,.62,.018,0x84919c)
     b(t+w/2,2.13,-.15,w*.61,.048,.01,0xe9f8ff,glow())
    }
  }else if(side==='window'){
    base(0,len);wall(0,len,0,.8);wall(0,len,2.98,top)
    for(let j=0;j<4;j++){
      let u=j*3.1;wall(u,u+.23,.8,2.98);window(u+.23,u+3.05,.8,2.98,2,true);wall(u+3.05,u+3.1,.8,2.98)
    }
  }else{
    wall(-.15,len+.15,0,top);base(0,len)
    if(side==='east'){
      for(let r=0;r<3;r++)cyl(-1.4,2.32+.065*r,.04,.019,4.5,CH,'x',true)
      for(let u=0;u<5;u++)b(-3.53+u,2.38,.058,.04,.24,.045,AL)
      for(let r=0;r<3;r++)cyl(.4+r*.09,1.67,.05,.017,1.27,CH,'y',true)
    }
  }
  b(0,top+.015,-.08,len+.035,.03,.18,0xa4b6c5)
  finish(false);walls.push({side,o})
 }
 const {o:p,b:pb,finish:pf}=build(inner)
 pb(.6,1.70,2,1.2,3.40,4,0xe4e8e9);pb(.6,3.41,2,1.2,.03,4,AL)
 pb(1.20,.06,2,.03,.12,4,D);pb(.6,.06,4,1.2,.12,.024,D)
 pf(false)
 const roof=build(inner),rb=roof.b
 rb(6.2,3.48,4.5,12.5,.12,9.1,W)
 for(const z of [1.1,4.55,8.24]){
  rb(6.18,3.05,z,12.1,.34,.55,AL,mirror())
  for(let j=.6;j<12.3;j+=1.45)rb(j,3.05,z,.023,.36,.58,CH)
 }
 for(let x of [.6,6.18,11.75])rb(x,3.06,4.48,.4,.4,8.34,AL,mirror())
 for(let x of [2.55,5.28,8.06,10.52]){
  for(let z of [2.30,6.62]){
   rb(x,2.81,z,.165,.066,3.37,AL);rb(x,2.769,z,.156,.025,3.35,0xfaffff,glow())
   for(let j of [-1,1])rb(x,3.12,z+j*1.42,.018,.58,.018,S)
  }
 }
 for(let x of [2.05,6.8,10.05]){
  rb(x,3.24,3.5,.94,.21,.94,W)
  for(let u=-.27;u<.29;u+=.035)rb(x+u,3.13,3.5,.018,.02,.61,CH)
 }
 for(let x of [1.4,4.55,7.7,10.7])roof.cyl(x,3.31,4.50,.022,8.98,0xb64c46,'z')
 const ceiling=roof.finish(false)
 return {walls,ceiling,core:p}
}


function unit(group,id,proposal){
 const [x,z,w,d]=PLAN[proposal?'new':'old'][id]
 const dir=proposal?({4:1,5:1,6:1,7:2,8:1,9:2,10:1,11:2,12:1,13:2,14:1,15:-1,16:1,17:0,18:-1,19:0,20:1,21:2,22:0,23:2,24:-1,25:-1,26:-1,27:-1,28:-1,29:2,30:-1,31:2}[id]):({4:1,5:2,6:1,7:0,8:1,9:2,10:2,11:0,12:2,13:2,14:2,15:-1,16:1,17:0,18:-1,19:-1,20:-1,21:2,22:2,23:2,24:0,25:-1,26:-1,27:0,28:0,29:2,30:2,31:2}[id])
 const {o,b,cyl,ring,tube,finish}=build(group,x+w/2,0,z+d/2,dir*rad)
 const a=Math.abs(dir)===1?d:w,l=Math.abs(dir)===1?w:d,f=l/2
 let height=1
 shade(o,0,.008,0,a+.58,l+.55,.24);shade(o,0,.009,0,a+.22,l+.25,.4)
 function slits(x,y,z,width,count=4,step=.027,col=CH){for(let j=0;j<count;j++)b(x,y+j*step,z,width,.009,.008,col)}
 function lamp(x,y,z,s=1){b(x,y,z,.115*s,.06*s,.018,D);b(x,y,z+.012,.074*s,.026*s,.008,0x48e3d0,glow())}
 function door(x,y,z,w,h,lever=1){
  b(x,y,z,w,h,.027,W);b(x+lever*w*.35,y+h*.28,z+.033,.021,Math.min(.18,h*.29),.034,CH,mirror())
  for(let j of [-1,1])b(x-lever*w*.45,y+h*.33*j,z+.016,.015,.046,.016,AL)
 }
 function baseCab(ww,ll,hh=.83,count=2,drawers=false){
  b(0,.066,0,ww*.92,.12,ll*.85,CH);b(0,.11+(hh-.11)/2,-.017,ww-.02,hh-.11,ll-.04,0x9cabb0)
  let u=(ww-.044)/count
  for(let k=0;k<count;k++){
   const x=(k-(count-1)/2)*u
   if(drawers&&k%3===1)for(let j=0;j<3;j++){
    let H=(hh-.13)/3;b(x,.118+(j+.5)*H,ll/2-.02,u-.014,H-.014,.04,W);b(x,.113+(j+.80)*H,ll/2+.011,u*.46,.024,.02,CH,mirror())
   }
   else door(x,(hh+.11)/2,ll/2-.014,u-.014,hh-.132,k%2?-1:1)
  }
  b(0,hh/2+.04,0,ww,hh-.10,ll-.11,OFF)
 }
 function bottle(x,y,z,c,s=1){
  cyl(x,y+.088*s,z,.049*s,.17*s,c);cyl(x,y+.184*s,z,.029*s,.036*s,c);cyl(x,y+.21*s,z,.035*s,.021*s,C);b(x,y+.088*s,z+.048*s,.062*s,.069*s,.003,W)
 }
 function press(x,y,z){
   b(x,y+.043,z,.365,.086,.31,C);b(x,y+.085,z,.30,.034,.24,AL,mirror())
   b(x,y+.244,z-.125,.364,.40,.08,C);b(x,y+.398,z,.36,.13,.305,C)
   cyl(x,y+.277,z,.074,.119,AL,'y',true);cyl(x,y+.554,z-.018,.105,.19,CH,'y',true)
   for(let j of [-1,1])b(x+j*.10,y+.40,z+.157,.093,.066,.01,D)
   cyl(x,y+.405,z+.175,.02,.031,R,'z')
 }
 function instrument(x,y,z,type=0){
   if(type===0){
    b(x,y+.105,z,.34,.21,.28,0x466e83);b(x,y+.22,z,.33,.025,.27,AL,mirror());lamp(x+.04,y+.106,z+.15,.76)
    cyl(x-.09,y+.10,z+.152,.043,.03,OFF,'z')
    for(let j of [-1,1])cyl(x+j*.115,y+.336,z,.012,.238,CH,'y',true)
    b(x,y+.451,z,.32,.035,.18,OFF);cyl(x,y+.314,z,.047,.166,CH,'y',true)
   }else if(type===1){
    b(x,y+.058,z,.38,.116,.32,OFF);b(x,y+.127,z,.362,.022,.297,D);lamp(x,y+.058,z+.166,.93)
    for(const j of [-1,1])for(const k of [-1,1])b(x+j*.167,y+.266,z+k*.133,.014,.27,.014,CH)
    b(x,y+.403,z,.36,.024,.298,W);b(x,y+.27,z,.331,.26,.262,GL,glass());cyl(x,y+.157,z,.086,.019,AL,'y',true)
   }else{
    b(x,y+.145,z,.36,.29,.30,OFF);b(x,y+.135,z+.146,.31,.235,.022,0x405668)
    b(x,y+.18,z+.16,.205,.074,.01,0x96c2da);b(x,y+.082,z+.165,.09,.02,.013,GR);b(x,y+.306,z,.31,.027,.255,D)
   }
 }
 if(id===17){
  height=2.10
  const cx=.30,span=2.47,dp=1.20
  for(let j of [-1,0,1])for(let k of [-1,1]){
   b(cx+j*1.16,.477,k*.55,.058,.86,.06,W);cyl(cx+j*1.16,.034,k*.55,.057,.061,D);cyl(cx+j*1.16,.086,k*.55,.029,.066,CH,'y',true)
  }
  b(cx,.20,0,span,.06,dp,OFF);b(cx,.86,0,span,.10,dp,AL,mirror());b(cx-.63,.54,0,1.1,.62,1.045,OFF)
  for(let j of [-1,1]){b(cx-.63,.538,j*.525,1.08,.57,.032,W);b(cx-.61,.706,j*.56,.15,.034,.04,CH,mirror())}
  b(cx+.59,.42,.01,.74,.34,.76,NV);slits(cx+.44,.38,.395,.33);b(cx+.59,.42,-.38,.63,.26,.02,S);b(cx+.6,.43,.398,.17,.073,.018,C)
  for(let j of [-1,0,1])b(cx+j*1.19,1.416,0,.056,1.056,dp,W)
  b(cx,1.977,0,span,.174,dp+.065,W);b(cx,1.846,0,span,.033,dp-.14,CH)
  for(const j of [-1,1]){
   let xx=cx+j*.59
   b(xx,1.61,0,.9,.048,.36,CH);b(xx,1.69,0,.67,.13,.27,0x2f6099);b(xx,1.05,0,.63,.26,.28,S);b(xx,1.06,.148,.53,.15,.01,D)
   for(let side of [-1,1]){
    b(xx,1.39,side*.594,1.115,.988,.017,GL,glass());b(xx,.92,side*.61,1.177,.09,.048,W);b(xx-.29,1.98,side*.637,.251,.045,.011,C)
    for(let n of [-1,1]){
     const port=xx+n*.283;cyl(port,1.333,side*.649,.174,.136,AL,'z',true);cyl(port,1.333,side*.720,.147,.008,0x1b2b34,'z')
     for(let t=0;t<3;t++)ring(port,1.333,side*(.714-.031*t),.168,.013,0xe2ecec)
     for(let t=0;t<5;t++)cyl(port+(t-2)*.109,.924,side*.636,.009,.012,S,'z')
    }
   }
  }
  cyl(-1.187,1.354,0,.307,.689,AL,'x',true)
  for(let i of [-.91,-1.42,-1.50])ring(i,1.354,0,.313,.027,OFF,0,rad)
  cyl(-1.525,1.354,0,.32,.05,CH,'x',true);cyl(-1.564,1.354,0,.053,.048,D,'x')
  for(let t=0;t<6;t++)addGeom(o,cy,mirror(),AL,-1.58,1.354+Math.cos(pi*t/3)*.13,Math.sin(pi*t/3)*.13,.024,.26,.024,pi*t/3)
  cyl(-1.27,1.726,0,.022,.171,CH);cyl(-1.27,1.843,0,.064,.042,W,'z')
  for(let k of [-1,1])tube([[-1.04,1.31,.24*k],[-1.23,1,.49*k],[-1.12,.51,.44*k],[-.71,.48,.31*k]],.016,D,solids())

 }else if([8,9,29].includes(id)){
  height=2.36
  baseCab(a,l,.826,3);b(0,.845,0,a,.049,l,BK)
  b(0,1.47,-f+.046,a-.015,1.21,.08,0xd5dfdf);b(0,1.028,-f+.103,a-.141,.28,.02,0xc5d1d5)
  for(let k of [-1,1]){
   b(k*(a/2-.048),1.494,0,.094,1.243,l,W)
   b(k*(a/2-.091),1.45,f-.111,.019,1.135,.046,CH)
   for(let j=0;j<4;j++)cyl(k*(a/2-.052),1.11+j*.085,f+.004,.019,.021,j===3?GR:D,'z')
  }
  b(0,2.148,0,a,.384,l,W);b(0,2.318,0,a+.018,.05,l+.014,OFF)
  for(let t=-7;t<=7;t++)b(.04*t,2.144,f+.003,.014,.064,.003,CH)
  b(0,1.772,f-.062,a-.17,.43,.019,0x88abba,glass());b(0,1.548,f-.06,a-.118,.037,.056,S,mirror())
  b(0,1.939,.058,a-.17,.015,.09,0xf4fdff,glow());b(a*.4,2.15,f+.013,.126,.093,.012,0xfac349)
  lamp(a/2-.05,1.779,f+.012,.76);cyl(0,2.453,-.14,.157,.21,AL,'y',true)
  if(id===29){
   b(0,.969,0,1.22,.19,.53,0x326895);b(0,1.071,0,1.15,.044,.43,AL)
   b(.22,1.152,.014,.25,.142,.443,W);b(.22,1.156,.235,.207,.096,.012,D)
   for(let j of [-1,1])cyl(0,1.134,j*.17,.019,1.1,CH,'x',true)
   cyl(.47,.973,.283,.042,.04,R,'z')
  }else{
   for(let j=0;j<3;j++){b(.24+j*.15-.09,.926,.08,.132,.098,.272,OFF);cyl(.15+j*.15,.988,.08,.053,.021,D)}
   bottle(-.45,.871,.013,0x92603c);bottle(-.31,.871,.016,W,.8)
  }
 }else if([5,6].includes(id)){
  height=2.17
  b(0,1.094,-.056,a,2.106,l-.122,W);b(0,.072,0,a-.086,.125,l-.07,CH)
  b(0,1.042,f-.063,a-.058,1.738,.075,0x2b4454)
  for(let j=0;j<9;j++){
    let y=.26+j*.168;b(0,y,f-.014,a-.084,.018,.084,0x9ab4b9,mirror())
    for(let r=0;r<9;r++)b((r-4)*.118,y+.051,f-.003,.084,.045,.028,r%3?0x678994:0xbbc7c7)
  }
  for(let k of [-1,1]){
    b(k*a*.244,1.023,f+.018,a*.456,1.69,.023,0x689aab,glass())
    b(k*.041,1.032,f+.049,.025,.458,.068,D)
    b(k*.586,1.739,f+.038,.058,.083,.009,W)
  }
  for(let i of [-1,0,1])b(i*(a*.5-.028),1.01,f+.015,.05,1.76,.054,C)
  b(0,2.007,f-.018,a,.302,.087,C);b(0,2.00,f+.033,a-.112,.188,.017,0xe4edf0)
  lamp(.035,1.998,f+.044,1.08);b(-.36,2.015,f+.051,.172,.036,.01,AZ)
  b(0,.128,f,a,.153,.097,C);slits(0,.087,f+.05,a-.12,3,.022,0x245579)
 }else if([25,26].includes(id)){
  const high=id===26,H=height=high?1.97:1.88
  b(0,H/2+.03,-.05,a-.03,H-.083,l-.12,0x505c70)
  b(0,H*.51,f-.061,a,H-.074,.123,high?0x545d86:0x344267)
  b(0,H*.63,f+.013,a*.76,H*.58,.039,0x1c2533);b(0,H*.728,f+.036,a*.525,H*.24,.02,0x496270)
  for(let j=0;j<6;j++)b(0,H*.641+j*.061,f+.048,a*.492,.010,.01,0x94a7ad)
  for(let k=-3;k<=3;k++)b(k*.041,H*.729,f+.052,.008,.382,.014,CH)
  b(0,H*.73,f+.063,a*.552,H*.25,.015,0x35607a,glass())
  if(high){
   b(0,1.815,f+.06,.269,.145,.04,0xbdbcb4);b(0,1.815,f+.085,.221,.111,.014,0x465966)
   b(0,1.136,f+.054,.314,.064,.015,0x9cabba)
   for(let k=-2;k<=2;k++)b(k*.057,1.195,f+.062,.052,.068,.011,0x3974b0)
  }else{b(-.045,H*.46,f+.08,.307,.232,.096,BK);b(-.047,H*.46,f+.131,.247,.174,.01,0x7e9db7)}
  b(a*.404,H*.54,f+.071,.031,.24,.062,AL,mirror());b(.20,H*.933,f+.02,.111,.077,.018,Y)
  b(-a*.254,H*.94,f+.019,.18,.034,.015,0xf28254);b(0,.341,f+.015,a*.857,.47,.029,D)
  slits(0,.187,f+.034,a*.767,12,.024,0x415269)
  for(let k of [-1,1])b(k*a*.4,.052,0,.08,.104,l-.184,D)
 }else if([18,19,21,22,23].includes(id)){
  const gas=id===18||id===19,ward=id===21||(proposal&&id===23),H=height=ward?1.88:1.965,count=a>1.43?4:a>.72?2:1
  b(0,H/2,-.025,a-.017,H,l-.053,OFF);b(0,H*.49,f-.024,a-.024,H-.075,.03,CH);b(0,H-.045,0,a,.096,l,W)
  for(let j=0;j<count;j++){
   let k=(j-(count-1)*.5)*(a-.036)/count,ww=(a-.036)/count,side=j%2?-1:1
   door(k,(H-.049)/2,f-.011,ww-.011,H-.13,side)
   if(!ward){
    b(k,gas?1.48:1.39,f+.006,ww*.68,gas?.33:.81,.018,gas?D:S)
    b(k,gas?1.48:1.39,f+.019,ww*.59,gas?.275:.746,.014,gas?0x56666a:0x849da5)
    if(!gas){for(let t of [1.22,1.49])b(k,t,f+.031,ww*.61,.018,.012,AL);b(k,.913,f+.004,ww,.017,.018,CH)}
   }else slits(k,1.57,f+.019,ww*.56)
   if(gas){lamp(k,1.87,f+.025,.75);b(k+side*ww*.33,1.127,f+.047,.024,.17,.053,D)}
  }
 }else if([7,13,30].includes(id)){
  const reserve=false; height=2.07
  const cols=a>1.7?3:a>1?2:1,unit=(a-.06)/cols
  for(let sx of [-1,1])for(let sz of [-1,1])b(sx*(a/2-.017),1.036,sz*(f-.019),.038,2.07,.039,OFF)
  for(let i=0;i<4;i++)b(0,.083+.645*i,0,a,.043,l,OFF)
  for(let j=0;j<cols;j++)for(let k=0;k<(reserve?0:3);k++){
     slits(unit*(j-(cols-1)*.5),.32+k*.645,-f+.043,unit*.55,7,.02,0x87959b)

   const xx=unit*(j-(cols-1)*.5),yy=.386+k*.645,ww=unit-.04
   b(xx,yy,0,ww,.551,l-.091,0xd2d9d8);b(xx+.032,yy,f-.027,ww-.085,.49,.036,W)
   b(xx+.061,yy+.02,f-.006,ww*.49,.264,.02,D);b(xx+.061,yy+.02,f+.006,ww*.384,.191,.012,0x475458)
   b(xx-ww*.373,yy+.01,f+.015,.041,.261,.053,0x006455);lamp(xx-ww*.32,yy+.177,f+.013,.67)
   b(xx+ww*.30,yy+.201,f+.008,.081,.054,.008,R)
  }
 }else if(id===28){
  height=1.72
  for(let k of [-1,1])for(let j of [-1,1])b(k*(a/2-.017),.868,j*(f-.017),.028,1.7,.03,0x535e65)
  for(let j=0;j<10;j++){
   let y=.118+j*.157;b(0,y,0,a,.025,l,AL);b(0,y+.061,0,a-.055,.069,l*.88,j%2?D:0x455362)
   for(let n=0;n<5;n++)b((n-2)*.086,y+.06,f-.009,.04,.021,.03,n%2?GR:OFF)
  }
  b(0,1.60,0,.49,.194,l,NV);lamp(0,1.60,f+.006)

 }else if([15,16,24,31].includes(id)){
  const middle=id===16,short=id===24,long=id===15||middle,H=height=long?1.73:1.32
  const n=Math.round(a/.51)
  baseCab(a,l,.84,n,true);b(0,.863,0,a,.055,l,BK)
  if(middle){
   for(let k=0;k<n;k++){
    let u=a/n,xx=(k-(n-1)/2)*u
    b(xx,.473,-f+.02,u-.017,.708,.044,W)
    b(xx,.682,-f-.008,u*.41,.02,.03,CH,mirror());b(xx,.607,-f-.004,u-.017,.011,.014,AL)
   }
  }
  if(long){
   const Z=middle?0:-f+.194
   for(const u of [-.482,0,.482]){b(a*u,1.297,Z,.053,.875,.072,OFF);slits(a*u,1.0,Z+.039,.032,7,.078,S)}
   for(const h of [1.423,1.705]){
    b(0,h,Z,a-.052,.024,.387,0x94babc,glass());b(0,h,Z+.19,a-.052,.018,.013,0x6b9795)
    for(let j of [-1,1])cyl(0,h+.067,Z+j*.179,.009,a-.075,AL,'x',true)
   }
   for(const u of [-.383,.33]){
    b(a*u,1.79,Z,.397,.133,.249,0x2859a4);b(a*u,1.853,Z,.414,.018,.263,0x4680c1)
    for(let k=0;k<9;k++)b(a*u-.157+k*.04,1.792,Z+.126,.023,.062,.005,0x244c89)
   }
   press(-a*.38,.893,f-.223);instrument(.13*a,.893,f-.208,1);instrument(.34*a,.893,f-.213,0)
   instrument(-.168*a,.893,f-.218,2)
   for(let j=0;j<3;j++)bottle(-.04*a+j*.117,.894,f-.275,j===0?0xac6a38:W,.85)
   if(middle)for(let i=0;i<4;i++)instrument(-1.43+i*.917,.894,-.452,i%3)
  }else if(!proposal&&id===31){height=.90
  }else if(proposal&&id===31){
   height=1.39
   // Workstation and computer occupy the accessible end of the window-side bench.
   const P=.98
   b(P,.908,-.119,.232,.033,.188,D);b(P,1.088,-.133,.047,.36,.046,D)
   b(P,1.216,-.114,.503,.302,.042,BK);b(P,1.216,-.088,.478,.276,.013,0xb8daf6,glow())
   b(P,.902,.158,.365,.021,.143,D);b(P-.27,.901,.155,.07,.021,.106,S)
   for(let j=-2;j<=2;j++)b(P,.916,.156+j*.028,.342,.004,.012,CH)
   const graphic=canvasMap(780,438,(c,w,h)=>{
     c.fillStyle='#ebf2fa';c.fillRect(0,0,w,h);c.fillStyle='#113565';c.fillRect(0,0,w,64);c.fillStyle='#fff';c.font='bold 30px Microsoft YaHei';c.fillText('613   /   蓝电与 EC-Lab',19,44);c.font='22px Microsoft YaHei';c.fillText('界面示意',649,43)
     for(let j of [0,1]){
       let x=14+j*385;c.fillStyle='#fff';c.fillRect(x,80,365,341);c.fillStyle='#1c4164';c.font='bold 26px Microsoft YaHei';c.fillText(j?'EC-Lab   阻抗':'蓝电   充放电',x+20,123)
       c.fillStyle='#dce7f2';for(let k=0;k<7;k++){c.fillRect(x+32+k*49,160,2,224);c.fillRect(x+32,160+k*37,302,2)}
       c.lineWidth=6;c.strokeStyle=j?'#2462d8':'#00897c';c.beginPath()
       if(!j){c.moveTo(x+32,331);c.lineTo(x+85,313);c.lineTo(x+130,216);c.lineTo(x+261,213);c.lineTo(x+324,330)}
       else {c.moveTo(x+45,376);c.bezierCurveTo(x+46,191,x+210,190,x+232,343);c.lineTo(x+330,233)}c.stroke()
     }
   })
   const screen=new T.Mesh(new T.PlaneGeometry(.471,.27),new T.MeshBasicMaterial({map:graphic}))
   screen.position.set(P,1.216,-.079);o.add(screen)
   // Dark unit in the photograph. Chassis dimensions not provided.
   b(-.06,1.026,-.085,.17,.27,.40,0x242932);b(-.06,1.073,.119,.104,.069,.008,0x415d69)
   slits(-.06,.929,.117,.127,6,.016,D)
   for(let i=0;i<2;i++)b(-.92+i*.4,.895,-.125,.348,.008,.38,0x647284)
  }else{
   instrument(-a*.296,.89,.074,1);instrument(.277*a,.893,.027,2)
   for(let i=0;i<3;i++)bottle(-.137+i*.137,.894,-.145,i%2?0xa36946:W)
  }
 }else if([4,10,11,12].includes(id)){
  b(0,.768,0,a,.047,l,proposal||id===4?BK:0x684938)
  for(let k of [-1,1]){
   for(let j of [-1,1])b(k*(a/2-.041),.385,j*(f-.044),.046,.747,.046,W)
   b(k*(a/2-.041),.157,0,.04,.034,l-.06,OFF)
  }
  b(0,.318,-f+.04,a-.07,.041,.048,OFF)
  if(id===4){height=1.24;for(let j of (proposal?[-1,1]:[0])){
     const P=.284*j,sz=.503
     b(P,.803,-.137,.196,.023,.139,D);b(P,.935,-.15,.044,.322,.033,D)
     b(P,1.076,-.131,sz,.302,.043,BK);b(P,1.077,-.107,sz-.029,.271,.007,0x95c9ef,glow())
     b(P,1.078,-.098,sz-.055,.232,.008,0xe1eaf6,glow());slits(P,1.012,-.093,sz-.11,5,.032,0x5885a7)
     b(P-.055,.804,.124,.342,.022,.134,D);b(P+.168,.802,.13,.064,.02,.108,S)
     b(j*.45,.235,-.029,.137,.438,.357,D);lamp(j*.45,.38,.154,.71)
    }
  }else if(proposal&&id===10){
   height=1.452
   press(-.201,.796,.012);instrument(.198,.796,.013,1)
   b(.198,.793,.013,.39,.006,.342,0x7d8d94)
  }else if(proposal&&id===11){
   height=1.32
   b(.131,.803,-.091,.214,.017,.125,D);b(.131,.937,-.099,.039,.251,.05,D)
   b(.131,1.122,-.071,.440,.265,.037,BK)
   const screen=canvasMap(540,320,(ctx,w,h)=>{
    ctx.fillStyle='#edf6fa';ctx.fillRect(0,0,w,h);ctx.fillStyle='#164864';ctx.fillRect(0,0,w,48)
    ctx.fillStyle='#fff';ctx.font='bold 26px Microsoft YaHei';ctx.fillText('蓝电通道    /    示意',14,34)
    for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#eaf0f6':'#ccdee3';ctx.fillRect(0,49+i*33,w,32);ctx.fillStyle='#275274';ctx.font='20px Arial';ctx.fillText('CH  0'+(i+1),15,74+i*33);ctx.fillStyle='#2d9079';ctx.fillRect(151,60+i*33,175+i*20,9)}
   })
   const q=new T.Mesh(new T.PlaneGeometry(.412,.235),new T.MeshBasicMaterial({map:screen}));q.position.set(.131,1.122,-.048);o.add(q)
   b(.125,.804,.122,.33,.019,.12,D);b(.33,.81,.116,.058,.029,.09,S)
   for(let j=0;j<3;j++){const y=.838+j*.094;b(-.24,y,-.04,.257,.089,.291,NV);b(-.24,y,.108,.235,.071,.012,D)
    for(let i=0;i<4;i++){b(-.325+i*.054,y+.012,.115,.028,.01,.012,GR);b(-.325+i*.054,y-.013,.115,.021,.015,.012,AL)}}
   b(.16,.25,-.045,.17,.42,.314,D);b(.16,.38,.116,.12,.025,.009,CH)
  }else if(!proposal){
    height=1.149;instrument(0,.793,0,id===12?2:1)
  }else{height=.792;if(id===12)b(0,.797,0,a*.75,.008,l*.72,0x91bff1)}
 }else if(id===20){
   baseCab(a,l);height=1.32
   b(0,.857,0,a,.052,l,BK);b(.08,.886,.018,.69,.013,.44,CH,mirror());b(.08,.896,.018,.638,.009,.394,0x14222c)
   tube([[.12,.88,-.273],[.12,1.228,-.261],[.12,1.284,-.154],[.12,1.252,-.038],[.12,1.15,-.031]],.023,AL)
   cyl(.28,.934,-.27,.032,.111,AL,'y',true);bottle(-.413,.883,.04,W)
 }else if(id===14){
   height=1.82;b(0,.924,-.03,a,1.766,l-.06,0x928b82,mirror())
   for(let [yy,hh] of [[.331,.544],[1.213,1.19]]){
    b(0,yy,f-.029,a,hh,.057,0xae9f94,mirror());b(-a*.4,yy,.303,.019,hh*.395,.023,AL,mirror())
   }
   b(-.117,1.646,f+.004,.112,.06,.011,W)
 }else{
   height=1.008;b(0,.509,0,a,.966,l,OFF);b(0,.506,f,.406,.87,.04,W);lamp(0,.865,f+.028);slits(0,.11,f+.027,.334,7,.019)
 }

 if ([5,6,7,8,9,13,18,19,21,22,23,25,26,28,29,30].includes(id)){
   const ovens=[7,13,30].includes(id),gas=id===18||id===19,st=[21,22,23].includes(id),cold=[5,6].includes(id),hood=[8,9,29].includes(id)
   const ac=id===25||id===26
   const ww=Math.min(a*.72,hood?.6:ovens?.45:.5),yy=ac?.591:ovens?2.015:gas?1.755:st?height-.073:cold?1.997:hood?2.17:1.665
   const tag=canvasMap(512,96,(ctx,w,h)=>{
    ctx.fillStyle=gas?'#135c63':ovens?'#734937':cold?'#1e5480':'#244352'
    ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffffff';ctx.textAlign='center'
    ctx.font='bold 65px Microsoft YaHei, sans-serif'
    ctx.fillText(id===25?'防爆柜':(!proposal&&id===23?'药品柜 1':!proposal&&id===22?'药品柜 2':NAMES[id]),w/2,72,w-18)
   })
   const nameplate=new T.Mesh(new T.PlaneGeometry(ww,ww*96/512),new T.MeshBasicMaterial({map:tag}))
   nameplate.position.set(0,yy,f+(ac?.083:cold?.076:hood?.05:.044));o.add(nameplate)
   if(ovens){const back=nameplate.clone();back.rotation.y=pi;back.position.z=-f-.004;o.add(back)}
 }
 o.userData={id,height,dir,span:[w,d],world:[x+w/2,z+d/2]}
 return finish()
}
// The panel wall and window return are present in both layouts.

function fixedUnits(root,isNew){
 const items={}
 const [xx,zz,ww,dd]=(isNew?PLAN.proposedBuiltins:PLAN.builtins)[33]
 const wall=build(root,xx+ww/2,0,zz+dd/2,Math.PI),w=wall.b
 w(0,1.7,0,ww,3.4,dd,0xe2e6e8);w(0,3.41,0,ww,.03,dd,AL)
 w(0,.06,dd/2,.8*ww,.12,.012,D)
 wall.o.userData={id:33,height:3.425,dir:2,world:[xx+ww/2,zz+dd/2]}
 items[33]=wall.finish(false)
 const doorPillar=build(root,8.65,0,.3,0)
 doorPillar.b(0,1.7,0,.8,3.4,.6,0xe2e6e8)
 doorPillar.b(0,3.41,0,.8,.03,.60,AL)
 doorPillar.b(0,.06,.30,.80,.12,.012,D)
 items[36]=doorPillar.finish(false)
 {
   const m=build(root,.20,0,8.60,pi)
   m.b(0,1.70,0,.40,3.4,.60,0xdde3e7);m.b(0,3.41,0,.4,.03,.60,AL)
   m.o.userData={id:35,height:3.425,dir:2,world:[.20,8.60]}
   items[35]=m.finish(false)
 }
 const panel=build(root,1.2,0,1.69,rad),p=panel.b
 for(const [i,z,w,h] of [[0,.74,.69,.92],[1,1.56,.68,.77],[2,2.606,.61,.73]]){
   const x=1.69-z,y=1.64
   p(x,y,.11,w,h,.21,0xb3bdc3);p(x,y,.219,w-.026,h-.026,.018,0xd5dada)
   p(x+w*.418,y,.234,.023,.093,.027,CH,mirror())
   if(i===2){
    for(let k=0;k<4;k++)panel.cyl(x+(k%2-.5)*.113,y+.211-.1*Math.floor(k/2),.243,.023,.022,[GR,R,R,GR][k],'z')
    for(let k=-2;k<=2;k++)panel.cyl(x+k*.062,2.69,.031,.013,1.38,CH,'y',true)
    panel.cyl(x-.187,.65,.024,.012,1.25,CH,'y',true)
   }else{
    p(x,y+.1,.233,.144,.123,.011,0xf9bd37);p(x,y+.121,.241,.024,.048,.007,D);p(x,y+.073,.241,.024,.017,.007,D)
   }
   p(x,y-h*.425,.232,.125,.032,.008,S)
 }
 panel.o.userData={id:34,height:2.1,base:1.18,dir:1,world:[1.325,1.69]}
 items[34]=panel.finish(false)
 // The hatch is a clear working area, not a physical barrier.
 const [x,z,width,depth]=PLAN.clear
 const tex=canvasMap(330,590,(c,W,H)=>{
   c.fillStyle='#fff1c3';c.fillRect(0,0,W,H);c.strokeStyle='#edb749';c.lineWidth=8
   for(let k=-W;k<H;k+=50){c.beginPath();c.moveTo(0,k);c.lineTo(W,k+W);c.stroke()}
   c.strokeStyle='#a96b0b';c.lineWidth=9;c.setLineDash([28,12]);c.strokeRect(0,0,W,H)
   if(isNew){c.save();c.translate(W/2,H/2);c.rotate(-Math.PI/2);c.fillStyle='#fcf1c5';c.fillRect(-145,-32,290,64);c.fillStyle='#5f3400';c.font='bold 38px Microsoft YaHei';c.textAlign='center';c.fillText('电箱前留空',0,13);c.restore()}
 })
 if(!isNew){
   const pipes=build(root,.09,0,4.95,rad)
   for(const x of [-.092,0,.092]){
    pipes.cyl(x,.395,0,.026,.79,x<0?CH:AL,'y',true)
    pipes.cyl(x,.785,.045,.025,.12,AL,'z')
    pipes.b(x,.78,.12,.066,.049,.042,x===0?C:R)
   }
   pipes.finish()
 }
 const hatch=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:isNew?.57:0,depthWrite:false}))
 hatch.position.set(x+width/2,.022,z+depth/2);hatch.rotation.x=-rad;hatch.renderOrder=3;root.add(hatch)
 if(isNew){
   const ts=build(root,10.73,.891,8.58,pi),b=ts.b,blue=0x108acf
   for(let x of [-.17,.17])for(let z of [-.18,.18])ts.cyl(x,.007,z,.017,.014,BK)
   b(0,.147,0,.448,.243,.455,blue)
   b(0,.147,0,.426,.266,.455,blue)
   for(let x of [-.212,.212])for(let y of [.026,.268])ts.cyl(x,y,0,.012,.455,blue,'z')
   b(.008,.143,.228,.384,.194,.002,0x044979)
   for(let i=0;i<17;i++){
    let u=-.171+i*.0223
    b(u,.144,.229,.0219,.188,.0025,0x0968a6)
    ts.cyl(u,.232,.231,.002,.003,AL,'z',true)
    if(i>0&&i<=8){
     b(u,.188,.232,.012,.027,.005,AL);b(u,.188,.236,.009,.022,.004,BK)
     for(let j=-1;j<=1;j++)ts.cyl(u,.188+j*.006,.239,.001,.003,Y,'z')
     b(u,.109,.251,.016,.039,.044,0xe3d9b7)
     b(u,.109,.273,.013,.022,.017,D)
     ts.tube([[u,.109,.28],[u,.099,.303],[u+.008,.05,.338],[u+.069,.023,.347],[u+.149,.018,.331-i*.009],[.207+i*.005,.031,.254],[.235+i*.004,.033,.13],[.232+i*.004,.041,-.04]],.0049,0x293647)
    }
    if(!i){
     b(u,.143,.24,.016,.019,.019,0x192433)
     b(u,.155,.244,.006,.004,.009,GR,glow())
    }
   }
   // Data cable from the VMP-3e front port towards the common PC.
   ts.tube([[-.171,.143,.249],[-.171,.138,.27],[-.19,.062,.282],[-.242,.023,.247],[-.254,.016,.03],[-.268,.019,-.244],[-.187,.015,-.285],[.32,.007,-.295],[.664,.014,-.198],[.674,.033,-.133]],.0046,0x128b9e)
   const tag=canvasMap(660,112,(c,w,h)=>{c.fillStyle='#fff';c.font='bold 100px Arial';c.fillText('VMP-3e',0,91)})
   const logo=new T.Mesh(new T.PlaneGeometry(.119,.020),new T.MeshBasicMaterial({transparent:true,map:tag,depthWrite:false}))
   logo.position.set(-.15,.257,.229);ts.o.add(logo)
   ts.o.userData={id:32,height:1.171,base:.891,dir:2,world:[10.73,8.58]}
   items[32]=ts.finish()
   // Schematic cable paths along the right row. Penetration location to be surveyed.
   const lines=build(root)
   for(let i=0;i<2;i++){
    lines.tube([[11.91,1.29,6.57],[11.91,1.29,6.51],[11.91,1.31,6.44],[11.93,1.30,6.33],[12.025,1.28-i*.034,6.21],[12.08,1.28-i*.034,6.21]],.006,i?0x303843:0xf67a39)
   }
   lines.finish(false)
 }
 return items
}
function stools(group,isNew){
 const positions=isNew?[[3.48,6.43],[6.47,6.65],[4.11,1.39],[9.82,6.28],[10.15,7.87],[9.28,3.47]]:[[4.11,1.39],[3.37,6.37],[6.47,6.65],[9.28,3.47],[3.56,2.68]]
 for(let [x,z] of positions){
  const {o,b,cyl,ring,finish}=build(group,x,0,z);shade(o,0,.009,0,.66,.65,.29)
  cyl(0,.042,0,.227,.047,AL,'y',true);cyl(0,.352,0,.033,.621,CH,'y',true);ring(0,.26,0,.172,.012,AL,rad)
  cyl(0,.684,0,.193,.083,BK);cyl(0,.728,0,.183,.022,D);finish()
 }
}
function scheme(scene,isNew){
 const root=new T.Group();scene.add(root);const items=fixedUnits(root,isNew)
 for(let i of IDS)items[i]=unit(root,i,isNew)
 stools(root,isNew)
 const zones=new T.Group;root.add(zones);zones.visible=false
 // Floors represent work areas; they never replace physical partitions.
 const patches=isNew?[
  [0,8.80,4.23,3.60,4.77],[1,7.45,.54,4.95,3.31],[2,0,5.36,4.53,3.64],[3,6.03,5.00,2.77,4],[4,3.53,.30,2.03,3.65],[5,1.2,3.00,1.91,1.33]
 ]:[[0,2.5,1.4,1.02,2.65],[0,1.2,3.3,1.3,.7],[0,9.35,5.64,3.05,2.18],[0,10.65,5.23,1.75,.41],[1,7.93,.62,4.47,3.62],[2,0,4,4.33,5],[3,6.81,7.83,5.59,1.17],[3,8.8,7.5,.8,.33],[4,4.56,.27,1.42,3.96],[4,4.82,4.8,1.99,4.2],[5,8.01,4.26,2.64,1.55],[2,10.65,4.27,.81,.79]]
 for(const [i,x,z,w,d] of patches){
   let a=new T.Mesh(new T.PlaneGeometry(w,d),mBasic('patch'+i,()=>new T.MeshBasicMaterial({color:AREAS[i][1],transparent:true,depthWrite:false,opacity:.41})))
   a.rotation.x=-rad;a.position.set(x+w/2,.013,z+d/2);zones.add(a)
 }
 return {root,items,zones}
}
return {environment,scheme}
})()




