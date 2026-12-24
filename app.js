const T=THREE,$=s=>document.querySelector(s),R=(a,b)=>a+Math.random()*(b-a),GOLD=0xd4a843,small=innerWidth<700;
const ren=new T.WebGLRenderer({antialias:!small,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));document.body.prepend(ren.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,200),look=new T.Vector3(0,4,0),pos={x:0,y:7,z:40};
scene.fog=new T.FogExp2(0x030205,.014);
const amb=new T.AmbientLight(0xfff0d0,0);scene.add(amb);
const mat=(c,m=.3,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:c,emissiveIntensity:.06});
const gm=mat(GOLD,.8,.25),black=mat(0x342c48,.4,.4),ivory=mat(0xf6f0df);
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=32)=>new T.CylinderGeometry(a,b,h,n);
// أرضية عاكسة ومنصة
const floor=new T.Reflector(new T.PlaneGeometry(80,60),{color:0x555555,textureWidth:small?512:1024,textureHeight:small?512:1024});floor.rotation.x=-Math.PI/2;scene.add(floor);
const stage=mesh(cyl(9,9.5,1,64),black,0,.5,0);[1,.05].forEach(y=>mesh(new T.TorusGeometry(y>.5?9:9.5,.08,8,80),gm,0,y,0).rotation.x=Math.PI/2);
mesh(box(2,2,1.2),black,-5,2,1);mesh(box(2.3,.15,1.5),gm,-5,3.05,1);
for(const x of[-11,11]){mesh(cyl(.5,.6,11),ivory,x,5.5,-3);for(const y of[.3,11])mesh(cyl(.9,.9,.5),gm,x,y,-3)}
// شاشة LED
const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const tex=new T.CanvasTexture(cv);
function drawScreen(){const c=cv.getContext('2d');c.fillStyle='#0b0803';c.fillRect(0,0,1024,512);c.textAlign='center';c.fillStyle='#e8c56a';c.font='700 66px Cinzel,serif';c.fillText('GRAND GRADUATION',512,160);c.fillText('NIGHT',512,245);c.fillStyle='#f6f0df';c.font='700 80px Amiri,serif';c.fillText('ألف مبروك التخرج',512,365);c.fillText(CONFIG.name||'يا بطل',512,460);tex.needsUpdate=true}
drawScreen();document.fonts.ready.then(drawScreen);
mesh(box(14.4,7.4,.3),gm,0,6,-7.2);const screen=mesh(new T.PlaneGeometry(14,7),new T.MeshBasicMaterial({map:tex,color:0xffffff}),0,6,-7);
// ستائر
const curtains=[-1,1].map(s=>{const g=new T.PlaneGeometry(12,15,60,1),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*5)*.35);g.computeVertexNormals();const m=mesh(g,new T.MeshStandardMaterial({color:0x4a0712,roughness:.7,side:2,emissive:0x1a0205}),s*6,7,10);m.userData.s=s;return m});
// كشافات
const spots=[-9,-3,3,9].map((x,i)=>{const l=new T.SpotLight(0xffd98a,0,50,.28,.6);l.position.set(x,13,4);scene.add(l,l.target);const g=new T.ConeGeometry(2,13,24,1,true);g.translate(0,-6.5,0);const c=mesh(g,new T.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.035,blending:2,depthWrite:false,side:2}),x,13,4);return{l,c,i}});
// قبعات
function makeCap(s,x,y,z){const g=new T.Group();mesh(cyl(.6,.7,.5),black,0,0,0,g);mesh(box(2,.12,2),black,0,.32,0,g).rotation.y=.78;mesh(new T.SphereGeometry(.1),gm,0,.43,0,g);mesh(box(1,.04,.04),gm,.5,.42,0,g);mesh(cyl(.04,.14,.8),gm,1,0,0,g);g.scale.setScalar(s);g.position.set(x,y,z);scene.add(g);return g}
const hero=makeCap(1.5,0,3,3),caps=[...Array(8)].map((_,i)=>makeCap(.5,(i-3.5)*2.8,R(8,11),R(-5,0)));
caps.forEach(c=>c.userData.y=c.position.y);
// هدية
const gift=new T.Group();gift.position.set(5,2,2);scene.add(gift);mesh(box(2,2,2),ivory,0,0,0,gift);mesh(box(2.05,2.05,.3),gm,0,0,0,gift);
const lid=new T.Group();lid.position.set(0,1.15,-1.1);gift.add(lid);mesh(box(2.2,.35,2.2),gm,0,0,1.1,lid);
// جزيئات
function pts(n,size){const g=new T.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);p.fill(-99);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));const o=new T.Points(g,new T.PointsMaterial({size,vertexColors:true,transparent:true,blending:2,depthWrite:false}));o.frustumCulled=false;scene.add(o);return{g,p,c,n,v:[],i:0}}
const fx=pts(small?1800:4000,.18),dust=pts(600,.1),col=new T.Color();
for(let i=0;i<600;i++){dust.p.set([R(-18,18),R(0,15),R(-8,14)],i*3);col.set(GOLD).toArray(dust.c,i*3)}
function emit(x,y,z,color,vx,vy,vz,g){const i=fx.i++%fx.n;fx.p.set([x,y,z],i*3);col.set(color).toArray(fx.c,i*3);fx.v[i]={vx,vy,vz,g,t:R(1.5,4)}}
function burst(x,y,z,color,n=200){for(let i=0;i<n;i++){const d=new T.Vector3(R(-1,1),R(-1,1),R(-1,1)).normalize().multiplyScalar(R(3,7));emit(x,y,z,color,d.x,d.y,d.z,3)}}
let rain=0,party=0,ac,sound=false;
function tone(f,d,type='sine',v=.12,at=0){if(!sound)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
function noise(d,f,v,at=0){if(!sound)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.frequency.value=f;q.type='bandpass';g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+at)}
const applause=()=>{for(let i=0;i<160;i++)noise(.05,R(900,2500),R(.1,.35),R(0,3))};
const chime=()=>[523,659,784,1047].forEach((f,i)=>tone(f,1,'triangle',.12,i*.15));
function fireworks(){for(let i=0;i<7;i++)gsap.delayedCall(i*.35,()=>{burst(R(-9,9),R(7,12),R(-4,3),[GOLD,0xffffff,0xff5577,0x66bbff][i%4]);noise(1,250,1.5)})}
function launch(){gsap.fromTo(hero.position,{x:0,y:3,z:3},{y:11,duration:1,yoyo:true,repeat:1,ease:'power2.out',overwrite:true});gsap.to(hero.rotation,{y:'+=12.56',x:'+=6.28',duration:2});caps.forEach(c=>gsap.fromTo(c.position,{y:1},{y:c.userData.y,duration:R(1,2),overwrite:true}));chime()}
const view=(x,y,z,ly=4)=>{gsap.to(pos,{x,y,z,duration:2,ease:'power3.inOut'});gsap.to(look,{y:ly,duration:2})};
const panel=$('.panel');
function show(html){panel.innerHTML=html+'<button>إغلاق</button>';panel.style.display='grid';panel.querySelector('button:last-child').onclick=()=>{panel.style.display='none';view(0,7,24)}}
function greet(){show(`<h2>${CONFIG.name||'أخي الغالي'}</h2><p>${CONFIG.message.split(' ').map(w=>`<span>${w}</span>`).join(' ')}</p>`);gsap.to('.panel span',{opacity:1,stagger:.12})}
function openGift(){view(5,5,12,3);gsap.to(lid.rotation,{x:-2,duration:1});burst(5,4,2,GOLD);chime();gsap.delayedCall(1.8,()=>{show(`<h2>المفاجأة</h2><p>${CONFIG.gift}</p>`);gsap.to(lid.rotation,{x:0,delay:2})})}
function celebrate(){party=10;view(0,8,23);applause();chime()}
function photo(){comp?comp.render():ren.render(scene,cam);const u=ren.domElement.toDataURL('image/png');show(`<img src="${u}" alt="صورة الحفل"><p><a href="${u}" download="graduation.png">حفظ الصورة</a> أو اضغط عليها مطولًا</p>`)}
const hues=[0xffd98a,0xff5577,0x66bbff,0xbb77ff,0x77ffaa];let hue=0;
function lights(){hue=(hue+1)%5;spots.forEach(s=>{s.l.color.set(hues[hue]);s.c.material.color.set(hues[hue])});tone(440+hue*110,.4)}
const events={'التهنئة':greet,'قبعة التخرج':()=>{view(0,5,14);launch()},'الألعاب النارية':()=>{view(0,7,25,7);fireworks()},'المطر الذهبي':()=>{rain=8;view(0,6,22);chime()},'الاحتفال':celebrate,'الهدية الغامضة':openGift,'أضواء المسرح':()=>{view(0,8,24);lights()},'التقط صورة':photo,'مفاجأة!':()=>{celebrate();fireworks();rain=10;launch()},
'الصوت: متوقف':b=>{sound=!sound;ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();b.textContent='الصوت: '+(sound?'يعمل':'متوقف');chime()}};
for(const k in events){const b=document.createElement('button');b.textContent=k;b.onclick=()=>events[k](b);$('nav').append(b)}
// سحب ولمس ونقر
const ray=new T.Raycaster(),m=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,0,1),-3),hit=new T.Vector3();let drag=false,moved=0;
const aim=e=>{m.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,cam)};
const el=ren.domElement;
el.onpointerdown=e=>{aim(e);moved=0;drag=ray.intersectObject(hero,true).length>0;el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{aim(e);moved+=Math.abs(e.movementX)+Math.abs(e.movementY);if(drag&&ray.ray.intersectPlane(plane,hit))hero.position.copy(hit);if(ray.ray.intersectPlane(plane,hit))emit(hit.x,hit.y,hit.z,GOLD,R(-1,1),R(-1,1),0,2);el.style.cursor=ray.intersectObjects([hero,gift,stage,screen],true).length?'pointer':'default'};
el.onpointercancel=()=>{if(drag){drag=false;gsap.to(hero.position,{x:0,y:3,z:3})}};
el.onpointerup=e=>{aim(e);if(drag){drag=false;if(moved<8)launch();else gsap.to(hero.position,{x:0,y:3,z:3,duration:1.2,ease:'bounce.out'});return}const h=ray.intersectObjects([gift,screen,stage,...curtains],true)[0];if(!h)return;if(h.object.parent===gift||h.object.parent===lid)return openGift();if(h.object===screen)return greet();lights();burst(h.point.x,h.point.y+1,h.point.z,hues[hue],80)};
let comp;function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?75:50;cam.updateProjectionMatrix();comp&&comp.setSize(w,h)}
if(T.UnrealBloomPass){comp=new T.EffectComposer(ren);comp.addPass(new T.RenderPass(scene,cam));comp.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.7,.5,.75))}
addEventListener('resize',size);size();
const clock=new T.Clock();
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
if(rain>0){rain-=dt;for(let i=0;i<10;i++)emit(R(-12,12),14,R(-5,8),i%3?GOLD:0xfff4cc,R(-.5,.5),R(-4,-2),0,.5)}
party-=dt;const fast=party>0?4:1;
for(let i=0;i<fx.n;i++){const v=fx.v[i];if(!v)continue;v.t-=dt;if(v.t<0){fx.p[i*3+1]=-99;fx.v[i]=0;continue}v.vy-=v.g*dt;fx.p[i*3]+=v.vx*dt;fx.p[i*3+1]+=v.vy*dt;fx.p[i*3+2]+=v.vz*dt}
for(let i=0;i<600;i++){const y=i*3+1;dust.p[y]=(dust.p[y]+dt*.3)%15}
for(const o of[fx,dust]){o.g.attributes.position.needsUpdate=o.g.attributes.color.needsUpdate=true}
spots.forEach(({l,c,i})=>{l.target.position.set(Math.sin(t*.6*fast+i*1.7)*7,0,Math.cos(t*.4*fast+i)*3);c.lookAt(l.target.position);c.rotateX(-Math.PI/2)});
curtains.forEach(c=>c.scale.z=1+Math.sin(t*1.5+c.userData.s)*.2);
caps.forEach((c,i)=>{c.rotation.y+=dt*.5;c.rotation.z=Math.sin(t+i)*.2});if(!drag)hero.rotation.y+=dt*.3;
cam.position.set(pos.x+m.x*1.2,pos.y+m.y*.6,pos.z);cam.lookAt(look);comp?comp.render():ren.render(scene,cam)})();
// الافتتاح
spots.forEach((s,i)=>gsap.to(s.l,{intensity:1.6,duration:1,delay:.5+i*.4}));gsap.to(amb,{intensity:.8,duration:3});
curtains.forEach(c=>{gsap.to(c.position,{x:c.userData.s*(Math.tan(cam.fov*Math.PI/360)*14*cam.aspect+1.6),duration:3.5,delay:2,ease:'power2.inOut'});gsap.to(c.scale,{x:.45,duration:3.5,delay:2})});
gsap.to(pos,{y:7,z:24,duration:4,delay:3,ease:'power2.inOut'});gsap.to('h1',{opacity:1,delay:5});gsap.to('#enter',{opacity:1,delay:5.5,onStart:()=>$('#enter').style.pointerEvents='auto'});
$('#enter').onclick=()=>{$('#enter').remove();$('nav').style.display='flex';chime();greet()};