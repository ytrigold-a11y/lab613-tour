
const $=x=>document.querySelector(x),nav=$('nav'),box=$('#box'),slider=$('#range')
let index=0,mode=2,player=null,is3=false,engine=null,drag=null
const pad=i=>String(i+1).padStart(2,'0')
views.forEach((v,i)=>{let t=document.createElement('button');t.innerHTML='<em>'+pad(i)+'</em>'+v[1];t.onclick=()=>{stop();jump(i)};nav.append(t)})
function split(n){n=Math.max(0,Math.min(100,n));slider.value=n;$('#bar').style.left=n+'%';$('#bar').style.setProperty('--handle',Math.max(24-n*box.clientWidth/100,Math.min(1.5,(100-n)*box.clientWidth/100-24))+'px');$('#over').style.clipPath='inset(0 '+(100-n)+'% 0 0)';slider.setAttribute('aria-valuetext','改造后 '+Math.round(n)+'%');if(mode===2){$('#newtag').hidden=n*box.clientWidth/100<108;$('#oldtag').hidden=(100-n)*box.clientWidth/100<108}}
function show(m,live=false,reset=false){
mode=m;is3=live
if(live){
try{engine=engine||openLab();engine.draw(reset)}catch(e){console.warn(e);is3=false;$('#free').disabled=true;$('#free').textContent='浏览器未开启 WebGL'}}
box.className=is3?'live':mode===3?'pair':mode===2?'compare':''
document.querySelectorAll('[data-v]').forEach(t=>t.classList.toggle('sel',Number(t.dataset.v)===mode))
$('#free').classList.toggle('sel',is3);$('#free').textContent=is3?'退出自由视角':$('#free').disabled?'未开启 WebGL':'自由视角'
slider.hidden=mode!==2
$('#bar').hidden=mode!==2
$('#oldtag').hidden=mode===1;$('#newtag').hidden=mode===0
box.style.cursor=is3?'grab':mode===2?'ew-resize':'default'
split(mode===1?100:0)
$('#hint').textContent=is3?'拖动转向，滚轮缩放。室内视角可用 W A S D 移动，切换改造前后保留相机位置。':mode===2?'从左向右拖动，画面由改造前变为改造后。向左拖动可还原。':'左右方向键切换机位。按 F 全屏，按空格开始或暂停漫游。'
}
function jump(i){index=(i+views.length)%views.length;let v=views[index]; $('#count').textContent=pad(index)+' / 12　'+v[1];$('h1').textContent=v[2];$('#b').textContent=v[3];$('#a').textContent=v[4];$('#r').textContent=v[5];$('#oldimg').src=v[6];$('#newimg').src=v[7];Array.from(nav.children).forEach((t,k)=>t.classList.toggle('sel',k===index));if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=nav.children[index].offsetLeft-10;if(location.protocol!=='file:')history.replaceState(null,'','#'+v[0]);show(mode,is3,true)}
function stop(){clearInterval(player);player=null;$('#go').textContent='自动漫游'}
function tick(){if(player){stop();return}show(0);$('#go').textContent='暂停漫游';player=setInterval(()=>{if(mode===0)show(1);else{mode=0;jump(index+1)}},3800)}
$('#go').onclick=tick;$('#prev').onclick=()=>{stop();jump(index-1)};$('#next').onclick=()=>{stop();jump(index+1)};$('#home').onclick=()=>{stop();show(is3?mode:2,is3,true)}
$('#free').onclick=()=>{stop();show(mode<2?mode:1,!is3,true)}
document.querySelectorAll('[data-v]').forEach(t=>t.onclick=()=>{stop();const m=Number(t.dataset.v);show(m,m<2&&is3)})
slider.oninput=()=>split(+slider.value)
if(!document.fullscreenEnabled)$('#full').hidden=true;const screenMode=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.()
$('#full').onclick=screenMode
function move(e){if(!drag)return;let r=box.getBoundingClientRect();if(mode===2)split(e.clientX<=r.left+6?0:e.clientX>=r.right-6?100:(e.clientX-r.left)*100/r.width);if(is3)engine.spin(e.clientX-drag.x,e.clientY-drag.y);drag={x:e.clientX,y:e.clientY}}
box.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};box.setPointerCapture(e.pointerId);move(e)}
box.onpointermove=move;box.onpointerup=box.onpointercancel=()=>drag=null
box.onwheel=e=>{if(is3){e.preventDefault();engine.zoom(Math.sign(e.deltaY))}}
window.onresize=()=>{if(is3)engine.draw(false);else if(mode===2)split(+slider.value)}
window.onkeydown=e=>{if(e.target===slider&&e.key.startsWith('Arrow'))return;const key=e.key.toLowerCase();if(key==='arrowleft')$('#prev').click();if(key==='arrowright')$('#next').click();if(key==='f')screenMode();if(key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();tick()}if(key==='1'||key==='2'){stop();show(+key-1,is3)}if(is3&&['w','s','a','d'].includes(key))engine.walk(key)}
function openLab(){
const T=THREE,cv=document.querySelector('canvas'),d=document.querySelector('section'),scene=new T.Scene()
const render=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})
render.setPixelRatio(Math.min(1.5,devicePixelRatio));render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
let W=1760,H=1260
const hem=new T.HemisphereLight(0xfafbff,0xe7e9e8,1.84),sun=new T.DirectionalLight(0xfff4e4,1.66),sky=new T.DirectionalLight(0xc5dcff,.88)
sun.position.set(-1,15,10);sun.target.position.set(6,0,4);sky.position.set(8,8,-5)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.012;sun.shadow.bias=-.00017
Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:38});sun.shadow.camera.updateProjectionMatrix()
scene.add(hem,sun,sun.target,sky)
const env=Lab.environment(scene),sets=[Lab.scheme(scene,false),Lab.scheme(scene,true)]
const ortho=new T.OrthographicCamera(-10,10,7,-7,.05,120),eye=new T.PerspectiveCamera(70,1,.03,80)

let x,z,yaw,pitch,height,zoom,cam,iso,near
function draw(reset){
 let plan=sets[mode],name=views[index][0];W=box.clientWidth;H=box.clientHeight
 sets.forEach((s,i)=>s.root.visible=i===mode)
 render.setSize(W,H);iso=name==='total'||name==='west';near=name==='west'
 env.ceiling.visible=!iso;plan.items[36].scale.y=plan.items[33].scale.y=plan.items[35].scale.y=iso?.18:1
 if(reset){
 zoom=1
 if(iso){yaw=near?-.85:.21;pitch=near?1.13:1.013}
 else{let [a,b,u,v,l,f,h]=VIEWS.find(v=>v[0]===name)[2]
 x=a;z=b;height=h;pitch=l;yaw=Math.atan2(x-u,z-v);eye.fov=f}
 }
 env.walls.forEach(w=>w.o.visible=!iso)
 if(iso){
 cam=ortho
 let t=near?[9.8,.74,6.32]:[6.2,1.25,4.5],s=zoom*(near?Math.min(W/9.42,H/8.22):Math.min(W/15.35,H/12.7))
 Object.assign(cam,{left:-W/2/s,right:W/2/s,top:H*.51/s,bottom:-H*.49/s})
 let c=Math.cos(pitch)*38;cam.position.set(t[0]+c*Math.sin(yaw),t[1]+38*Math.sin(pitch),t[2]+c*Math.cos(yaw));cam.lookAt(...t)
 }else{cam=eye;eye.zoom=zoom;eye.aspect=W/H;eye.position.set(x,height,z);eye.rotation.set(pitch,yaw,0,'YXZ')}
 cam.updateProjectionMatrix();render.render(scene,cam)
}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
return {draw,spin(a,b){yaw-=a*.006;pitch=clamp(pitch+b*.005,iso?.12:-1.44,1.53);draw()},zoom(d){zoom=clamp(zoom*Math.exp(-d*.11),.56,3.6);draw()},walk(k){if(iso)return;let f=k==='w'?1:k==='s'?-1:0,q=k==='d'?1:k==='a'?-1:0
 x=clamp(x+.12*(Math.cos(yaw)*q-Math.sin(yaw)*f),.1,12.3)
 z=clamp(z+.12*(-Math.sin(yaw)*q-Math.cos(yaw)*f),.1,8.9)
 draw()}}
}
jump(Math.max(0,views.findIndex(v=>v[0]===location.hash.slice(1))))
