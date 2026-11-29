import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const cv=document.getElementById('gl');
const mobile=matchMedia('(max-width:820px)').matches;
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(38,1,.1,100);
// env for metal
const pm=new THREE.PMREMGenerator(R);
const env=new THREE.Scene();env.background=new THREE.Color(0x111111);
[[5,4,5,0xfff1c0,60],[-6,2,3,0xffb800,40],[0,-5,-4,0x886600,20],[0,6,-6,0xffffff,30]].forEach(([x,y,z,c,s])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s/5,s/8),new THREE.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);m.material.color.multiplyScalar(4);env.add(m)});
S.environment=pm.fromScene(env,.04).texture;
const gold=new THREE.MeshStandardMaterial({color:0xf5b800,metalness:1,roughness:.22});
const dark=new THREE.MeshStandardMaterial({color:0x151515,metalness:.9,roughness:.35});
const steel=new THREE.MeshStandardMaterial({color:0xcfcfcf,metalness:1,roughness:.18});
const G=new THREE.Group();S.add(G);
const rod=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,5,48),steel);rod.rotation.z=Math.PI/2;G.add(rod);
// knurl grip
const grip=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.8,48),dark);grip.rotation.z=Math.PI/2;G.add(grip);
for(const s of[-1,1]){
  [[.0,1.0,.28,gold],[.34,.8,.22,dark],[.6,.62,.2,gold]].forEach(([o,r,w,m])=>{
    const p=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,64),m);p.rotation.z=Math.PI/2;p.position.x=s*(1.25+o+.3);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.03,16,64),steel);rim.rotation.y=Math.PI/2;rim.position.x=p.position.x+s*w/2;
    G.add(p,rim);});
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.2,32),steel);cap.rotation.z=Math.PI/2;cap.position.x=s*2.5;G.add(cap);
}
G.rotation.set(.35,-.5,-.25);
// sparks
const N=mobile?260:600,pos=new Float32Array(N*3),vel=[];
for(let i=0;i<N;i++){pos.set([(Math.random()-.5)*14,(Math.random()-.5)*9,(Math.random()-.5)*8],i*3);vel.push(.004+Math.random()*.012)}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffc933,size:.035,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));S.add(pts);
const l1=new THREE.PointLight(0xffb800,40,20);l1.position.set(-3,2,4);S.add(l1);
const l2=new THREE.DirectionalLight(0xffffff,1.6);l2.position.set(4,5,5);S.add(l2);
function size(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;
  if(mobile||w<821){cam.position.set(0,0,13.5);G.position.set(0,0,0);G.scale.setScalar(.85)}
  else{cam.position.set(0,0,11);G.position.set(-3.1,0,0);G.scale.setScalar(1)} // RTL: text on right, dumbbell on left
  cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
// interaction
let tx=0,ty=0,rx=0,ry=0,drag=false,lx=0,ly=0,spin=0,vsp=0.004,scrollY=0;
cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
addEventListener('pointerup',()=>{drag=false;cv.style.cursor='grab'});
addEventListener('pointermove',e=>{
  const w=innerWidth,h=innerHeight;tx=(e.clientX/w-.5);ty=(e.clientY/h-.5);
  if(drag){vsp=(e.clientX-lx)*.01;spin+=(e.clientX-lx)*.01;ry+=(e.clientY-ly)*.006;lx=e.clientX;ly=e.clientY}});
addEventListener('scroll',()=>scrollY=Math.min(scrollY0(),1),{passive:true});
function scrollY0(){return window.scrollY/innerHeight}
cv.addEventListener('dblclick',()=>{vsp=.25});
const clock=new THREE.Clock();let vis=true;
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
function loop(){
  requestAnimationFrame(loop);if(!vis)return;
  const t=clock.getElapsedTime();
  vsp+=(.004-vsp)*.04;spin+=vsp;
  G.rotation.y=-.5+spin+tx*.8;
  G.rotation.x+=((.35+ty*.6+ry)-G.rotation.x)*.08;
  G.rotation.z=-.25+Math.sin(t*.8)*.05+scrollY*.8;
  G.position.y=Math.sin(t*1.2)*.12-scrollY*1.2;
  const a=pg.attributes.position;for(let i=0;i<N;i++){let y=a.getY(i)+vel[i];if(y>4.6)y=-4.6;a.setY(i,y)}a.needsUpdate=true;
  pts.rotation.y=t*.02+tx*.1;
  R.render(S,cam);
}
loop();
// UI: reveal, counters, cursor, tilt
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%3)*80+'ms';io.observe(el)});
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const b=e.target,n=+b.dataset.n,t0=performance.now();
  (function f(t){const p=Math.min((t-t0)/1400,1);b.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0);co.unobserve(b)}),{threshold:.6});
document.querySelectorAll('[data-n]').forEach(b=>co.observe(b));
const cur=document.querySelector('.cursor');
addEventListener('pointermove',e=>{cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px'});
document.querySelectorAll('a,button,.card,.coach,.br li,.offer').forEach(el=>{el.addEventListener('pointerenter',()=>cur.classList.add('big'));el.addEventListener('pointerleave',()=>cur.classList.remove('big'))});
document.querySelectorAll('.card').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
  c.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*8}deg)`}));
document.querySelectorAll('.card').forEach(c=>c.addEventListener('pointerleave',()=>c.style.transform=''));
document.getElementById('f').addEventListener('submit',e=>{e.preventDefault();document.getElementById('ok').hidden=false;e.target.reset()});
