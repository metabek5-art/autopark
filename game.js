const Game=(()=>{
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,400),clock=new THREE.Clock();
const In={gas:0,brake:0,hand:0,steer:0,ks:0,held:0,gear:1,keys:{},orbit:0,drag:0};
const H={t:0,hits:0,fines:0,hold:0,cd:0,lv:0,acc:0,sk:0};
const PAL=['#e63946','#457b9d','#f4a261','#2a9d8f','#ffffff','#222222','#8d99ae','#ffd166'];
let S={mode:'menu',paused:false},obs=[],car=null,P=null,show=null,slot=null,slotMat=null,camMode=0,tex=null,E={};
const api={In};
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o||{}));
const rnd=a=>a[Math.random()*a.length|0];
const fmt=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
function apply(){const hi=Store.d.gfx==='high';R.setPixelRatio(hi?Math.min(devicePixelRatio,2):1);R.shadowMap.enabled=hi;R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',apply);

/* ---------- AUDIO (all synthesized, no files needed) ---------- */
const Au={c:null,
init(){if(this.c){this.c.resume();return}try{const c=this.c=new(window.AudioContext||window.webkitAudioContext)();
 const o=c.createOscillator(),f=c.createBiquadFilter();this.g=c.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=500;this.g.gain.value=0;
 o.connect(f);f.connect(this.g);this.g.connect(c.destination);o.start();this.o=o;
 this.nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 let n=0;setInterval(()=>{const m=Store.d.mus*(Store.d.sfx?1:0);if(m>0){const b=[110,165,131,196][n%4]*(n%8<4?1:1.25);n++;this.tone(b,.6,'sine',.07*m)}},500)}catch(e){}},
vol(){return Store.d.sfx?Store.d.vol:0},
tone(f,d,t,v,sl){if(!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),n=c.currentTime;o.type=t||'square';o.frequency.setValueAtTime(f,n);
 if(sl)o.frequency.exponentialRampToValueAtTime(sl,n+d);g.gain.setValueAtTime(Math.max(v,.0002),n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(c.destination);o.start();o.stop(n+d)},
sfx(f,d,t,v,sl){this.tone(f,d,t,(v||.2)*this.vol(),sl)},
noise(d,v,fq){if(!this.c)return;const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime;s.buffer=this.nb;b.type='bandpass';b.frequency.value=fq;
 g.gain.setValueAtTime(Math.max(v*this.vol(),.0002),n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b);b.connect(g);g.connect(c.destination);s.start();s.stop(n+d)},
engine(v,gas,on){if(!this.o)return;const t=this.c.currentTime;this.o.frequency.setTargetAtTime(38+Math.abs(v)*5+gas*16,t,.06);this.g.gain.setTargetAtTime(on?this.vol()*(.05+gas*.07):0,t,.08)},
click(){this.sfx(700,.06,'square',.15)},horn(){this.sfx(420,.4,'sawtooth',.25);this.sfx(520,.4,'sawtooth',.2)},
crash(){this.noise(.35,.9,300);this.sfx(90,.3,'sawtooth',.4,40)},skid(){this.noise(.2,.35,2200)},brake(){this.sfx(1500,.15,'triangle',.06)},
win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.sfx(f,.25,'triangle',.3),i*130))},fail(){this.sfx(300,.6,'sawtooth',.3,100)}};
api.Au=Au;

/* ---------- 3D BUILDERS ---------- */
function asphalt(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#383b40';g.fillRect(0,0,256,256);
 for(let i=0;i<5000;i++){const v=35+Math.random()*45|0;g.fillStyle=`rgb(${v},${v},${v+4})`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
function buildCar(d,color,pl){const g=new THREE.Group(),body=new THREE.Group(),pm=M(color,{metalness:.65,roughness:.28}),gl=M(0x0d141c,{metalness:.9,roughness:.08});
 const mk=(w,h,l,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);o.position.set(x,y,z);o.castShadow=true;body.add(o);return o};
 mk(d.w,.55,d.l,pm,0,.55,0);mk(d.w*.9,d.h,d.l*.5,gl,0,.825+d.h/2,-d.l*.05);mk(d.w*.96,.12,d.l*.97,M(0x15181c),0,.3,0);
 const hl=M(0xfff6d5,{emissive:0xfff6d5,emissiveIntensity:1.5});[-1,1].forEach(s=>mk(.4,.14,.06,hl,s*d.w*.35,.62,d.l/2));
 const tl=M(0xaa0000,{emissive:0xff0000,emissiveIntensity:.4});[-1,1].forEach(s=>mk(.4,.14,.06,tl,s*d.w*.35,.62,-d.l/2));
 g.add(body);g.userData={body,wheels:[],tail:tl,spots:[]};
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sz])=>{const piv=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.26,18).rotateZ(Math.PI/2),M(0x111111,{roughness:.9}));
  m.castShadow=true;piv.add(m);piv.position.set(sx*(d.w/2-.1),.34,sz*d.l*.32);g.add(piv);g.userData.wheels.push({piv,m,front:sz>0})});
 if(pl)[-1,1].forEach(s=>{const sp=new THREE.SpotLight(0xfff1cc,0,45,.6,.5,1),tg=new THREE.Object3D();sp.position.set(s*d.w*.35,.7,d.l/2);tg.position.set(s*d.w*.35,0,d.l/2+10);body.add(sp,tg);sp.target=tg;g.userData.spots.push(sp)});
 return g}
function clear(){scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});while(scene.children.length)scene.remove(scene.children[0]);show=null;car=null}
function lights(n){scene.add(new THREE.HemisphereLight(n?0x334466:0xbfd8ff,0x222222,n?.4:.9));
 const d=new THREE.DirectionalLight(n?0x6677aa:0xfff2dd,n?.45:1.1);d.position.set(30,50,20);d.castShadow=true;const s=d.shadow;s.mapSize.set(2048,2048);
 Object.assign(s.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:150});s.camera.updateProjectionMatrix();scene.add(d);
 scene.background=new THREE.Color(n?0x05070e:0x8ec5ee);scene.fog=new THREE.Fog(scene.background,n?35:90,n?95:220)}
function tree(x,z){box(.3,1.6,.3,M(0x5b3a1e),x,.8,z);const c=new THREE.Mesh(new THREE.ConeGeometry(1.4,3.6,10),M(0x2f7d32));c.position.set(x,3.4,z);c.castShadow=true;scene.add(c)}
function lamp(x,z,n){box(.2,6,.2,M(0x333a42),x,3,z);const h=new THREE.Mesh(new THREE.SphereGeometry(.35,12,8),M(0xffeeaa,{emissive:0xffdd88,emissiveIntensity:n?2:.3}));h.position.set(x,6.1,z);scene.add(h);
 if(n){const l=new THREE.PointLight(0xffd9a0,1.4,34);l.position.set(x,5.8,z);scene.add(l)}obs.push({x,z,hw:.15,hl:.15,a:0})}
function signal(x,z){box(.2,5,.2,M(0x222222),x,2.5,z);box(.5,1.5,.4,M(0x111111),x,5.2,z);
 [[0xff2200,5.6],[0xffcc00,5.2],[0x00dd44,4.8]].forEach(([c,y])=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),M(c,{emissive:c,emissiveIntensity:1.2}));s.position.set(x,y,z+.22);scene.add(s)})}
function decor(L,n){const W=L.w,D=L.d;
 for(let k=0;k<26;k++){const sd=k%4,t=Math.random(),h=8+Math.random()*22,w=6+Math.random()*6;
  const x=sd<2?(t-.5)*(W+60):(sd==2?-1:1)*(W/2+9+Math.random()*10),z=sd<2?(sd?1:-1)*(D/2+9+Math.random()*10):(t-.5)*(D+40);
  box(w,h,w,M(rnd([0x6c7a89,0x8d99ae,0x5c677d,0x7d8597,0x4a5568]),{emissive:n?0x2a2208:0,emissiveIntensity:.6}),x,h/2,z)}
 for(let k=0;k<16;k++){const a=k/16*6.283;tree(Math.cos(a)*(W/2+4),Math.sin(a)*(D/2+4))}}
function mkSlot(L,d){const sw=d.w+L.m,sl=d.l+L.m*1.2;slot={x:L.slot[0],z:L.slot[1],a:L.slot[2],hw:sw/2+.12,hl:sl/2+.12,sw,sl};
 slotMat=new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:.35});const g=new THREE.Group(),f=new THREE.Mesh(new THREE.PlaneGeometry(sw,sl),slotMat);
 f.rotation.x=-Math.PI/2;f.position.y=.03;g.add(f);const w=new THREE.MeshBasicMaterial({color:0xffffff}),y=new THREE.MeshBasicMaterial({color:0xffd166});
 [[0,sl/2,sw,.14,y],[0,-sl/2,sw,.12,w],[sw/2,0,.12,sl,w],[-sw/2,0,.12,sl,w]].forEach(([x,z,a,b,m])=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,.04,b),m);o.position.set(x,.04,z);g.add(o)});
 g.position.set(slot.x,0,slot.z);g.rotation.y=slot.a;scene.add(g)}
function build(i){clear();const L=LEVELS[i],n=!!L.night,d=CARS[Store.d.car],W=L.w,D=L.d;lights(n);
 tex=tex||asphalt();tex.repeat.set(W/5,D/5);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M(0xffffff,{map:tex,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
 const og=new THREE.Mesh(new THREE.PlaneGeometry(500,500),M(n?0x0e1412:0x3f6b3c));og.rotation.x=-Math.PI/2;og.position.y=-.03;scene.add(og);
 obs=[];const wall=(x,z,w,dd)=>{const p=w<2&&dd<2,h=p?3.2:1.3;box(w,h,dd,M(p?0x9aa0a6:0xb8bcc2),x,h/2,z);obs.push({x,z,hw:w/2,hl:dd/2,a:0})};
 [[0,-D/2-.5,W+2,1],[0,D/2+.5,W+2,1],[-W/2-.5,0,1,D],[W/2+.5,0,1,D]].forEach(a=>wall(...a));L.walls.forEach(a=>wall(...a));
 L.cones.forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.3,.75,14),M(0xff6a00));c.position.set(x,.375,z);c.castShadow=true;scene.add(c);obs.push({x,z,hw:.3,hl:.3,a:0})});
 L.cars.forEach(([x,z,a])=>{const cd=CARS[rnd(['sedan','hatch','suv'])],c=buildCar(cd,rnd(PAL));c.position.set(x,0,z);c.rotation.y=a;scene.add(c);obs.push({x,z,hw:cd.w/2,hl:cd.l/2,a})});
 decor(L,n);[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>lamp(a*(W/2-2),b*(D/2-2),n));signal(W/2-2,0);
 obs.forEach(o=>o.r=Math.max(o.hw,o.hl)+4);mkSlot(L,d);
 car=buildCar(d,Store.d.color,true);scene.add(car);car.userData.spots.forEach(s=>s.intensity=n?4:0);
 P=Physics.make(L.start[0],L.start[1],L.start[2])}

/* ---------- MODES ---------- */
function showroom(key){S.mode='show';S.paused=false;clear();lights(false);scene.background=new THREE.Color(0x0b1020);scene.fog=new THREE.Fog(0x0b1020,20,60);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(7,48),M(0x151b2e,{metalness:.8,roughness:.25}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
 show=buildCar(CARS[key],Store.d.color);scene.add(show);cam.position.set(6,2.6,7);cam.lookAt(0,.8,0);cam.fov=45;cam.updateProjectionMatrix()}
function setGear(g){In.gear=g;$('#gD').classList.toggle('dn',g>0);$('#gR').classList.toggle('dn',g<0)}
function start(i){H.lv=i;build(i);Object.assign(H,{t:LEVELS[i].t,hits:0,fines:0,hold:0,cd:0,sk:0});S.mode='play';S.paused=false;setGear(1);camMode=0;
 In.steer=In.ks=In.orbit=0;cam.fov=60;cam.updateProjectionMatrix();E={};['hlv','htime','hhit','spd','sbar','arrow','dist','ind','itxt','wheel','flash'].forEach(k=>E[k]=$('#'+k));
 camUpdate(1,true);Au.init()}
function setPause(b){if(S.mode!=='play')return;S.paused=b;api.onPause&&api.onPause(b)}
function finish(win,why){if(S.mode!=='play')return;S.mode='end';const L=LEVELS[H.lv],r={win,i:H.lv,why,time:Math.round(L.t-H.t),hits:H.hits,fines:H.fines};
 if(win){r.stars=1+(H.hits<=2?1:0)+(H.hits===0&&H.t/L.t>.35?1:0);r.acc=H.acc;r.gain=Math.max(20,Math.round((60+H.lv*40)*(.5+r.stars*.25)-H.fines));
  const d=Store.d;d.money+=r.gain;d.stars[H.lv]=Math.max(d.stars[H.lv]||0,r.stars);d.unlocked=Math.min(10,Math.max(d.unlocked,H.lv+2));Store.save();Au.win()}else Au.fail();
 Au.engine(0,0,false);api.onEnd&&api.onEnd(r)}

/* ---------- FRAME ---------- */
const tp=new THREE.Vector3(),tl=new THREE.Vector3();
function camUpdate(dt,snap){const sa=Math.sin(P.a),ca=Math.cos(P.a),d=CARS[Store.d.car];
 if(camMode===0){const a=P.a+In.orbit;tp.set(P.x-Math.sin(a)*7.5,3.6,P.z-Math.cos(a)*7.5);tl.set(P.x,1,P.z);snap?cam.position.copy(tp):cam.position.lerp(tp,Math.min(1,dt*4*Store.d.cams))}
 else if(camMode===1){cam.position.set(P.x+sa*.25,1.2,P.z+ca*.25);tl.set(P.x+sa*12,1.1,P.z+ca*12)}
 else{cam.position.set(P.x-sa*(d.l/2+.3),1.15,P.z-ca*(d.l/2+.3));tl.set(P.x-sa*15,.7,P.z-ca*15)}
 cam.lookAt(tl);const fv=60+Math.min(Math.abs(P.v),20)*.5;if(Math.abs(cam.fov-fv)>.1){cam.fov+=(fv-cam.fov)*.1;cam.updateProjectionMatrix()}
 if(!In.drag)In.orbit*=1-Math.min(1,dt*1.5)}
function step(dt){const d=CARS[Store.d.car],k=In.keys,L=LEVELS[H.lv];
 const gas=Math.max(In.gas,k.w||k.arrowup?1:0),br=Math.max(In.brake,k.s||k.arrowdown?1:0),hd=(In.hand||k[' '])?1:0;
 In.ks+=(((k.d||k.arrowright)?1:0)-((k.a||k.arrowleft)?1:0)-In.ks)*Math.min(1,dt*6);if(!In.held)In.steer*=1-Math.min(1,dt*7);
 const st=Math.max(-1,Math.min(1,(In.steer+In.ks)*Store.d.sens));
 Physics.update(P,{gas,brake:br,hand:hd,steer:st,gear:In.gear},d,dt);H.cd-=dt;
 for(const o of obs){if(Math.abs(o.x-P.x)>o.r+3||Math.abs(o.z-P.z)>o.r+3)continue;const im=Physics.collide(P,d,o);
  if(im>1.2&&H.cd<=0){H.hits++;H.fines+=L.fine;H.cd=.6;Au.crash();E.flash.classList.add('on');setTimeout(()=>E.flash.classList.remove('on'),220)}}
 // visuals
 car.position.set(P.x,0,P.z);car.rotation.y=P.a;const u=car.userData;u.body.rotation.x=P.pitch;u.body.rotation.z=P.roll;
 u.wheels.forEach(w=>{w.m.rotation.x+=P.v*dt/.34;if(w.front)w.piv.rotation.y=-P.st});u.tail.emissiveIntensity=(br||hd)?2.5:.4;
 // sound
 Au.engine(P.v,gas,true);H.sk-=dt;if(H.sk<=0&&P.slip&&Math.abs(P.v)>3){Au.skid();H.sk=.2}
 // parking
 const pk=Physics.parked(P,d,slot),tol=.34-.012*H.lv,al=pk.da>(L.rev?0:0)&&true;let da=pk.da;if(!L.rev)da=Math.min(da,Math.PI-da);
 const good=pk.in&&da<tol;
 if(good&&Math.abs(P.v)<.35)H.hold+=dt;else H.hold=0;
 slotMat.color.setHex(good?0x27e36b:pk.in?0xffd166:0xff3355);
 H.t-=dt;if(H.hold>.9){H.acc=Math.max(0,Math.min(100,Math.round(100-pk.off*22-da*60)));finish(true)}else if(H.t<=0)finish(false,'TIME IS UP');
 // hud
 const dx=slot.x-P.x,dz=slot.z-P.z;E.hlv.textContent='LEVEL '+(H.lv+1);E.htime.textContent='⏱ '+fmt(H.t);E.htime.className=H.t<15?'low':'';
 E.hhit.textContent='💥 '+H.hits+'  💸 '+H.fines;E.spd.textContent=Math.round(Math.abs(P.v)*3.6);E.sbar.style.width=Math.min(100,Math.abs(P.v)/d.speed*100)+'%';
 E.arrow.style.transform=`rotate(${-(Math.atan2(dx,dz)-P.a)}rad)`;E.dist.textContent=Math.round(Math.hypot(dx,dz))+' m';
 E.ind.className=good?'ok':pk.in?'mid':'';E.itxt.textContent=good?'HOLD STILL…':pk.in?'ALIGN THE CAR':(L.rev?'REVERSE IN · NOSE OUT':'PARK HERE');
 E.wheel.style.transform=`rotate(${(In.steer+In.ks)*110}deg)`;camUpdate(dt)}
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);
 if(S.mode==='play'&&!S.paused)step(dt);else{if(S.mode==='show'&&show)show.rotation.y+=dt*.6;Au.engine(0,0,false)}R.render(scene,cam)}

/* ---------- INPUT ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();In.keys[k]=1;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;
 if(k==='c')api.camToggle();else if(k==='escape')setPause(!S.paused);else if(k==='r')setGear(-In.gear);else if(k==='h')Au.horn()});
addEventListener('keyup',e=>{In.keys[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{In.keys={}});document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
const cv=$('#c');cv.addEventListener('pointerdown',()=>{In.drag=1});addEventListener('pointerup',()=>{In.drag=0});
cv.addEventListener('pointermove',e=>{if(In.drag&&camMode===0)In.orbit=Math.max(-3,Math.min(3,In.orbit-e.movementX*.006*Store.d.cams))});
addEventListener('pointerdown',()=>Au.init(),{once:true});

Object.assign(api,{start,showroom,apply,setGear,pause:setPause,retry:()=>start(H.lv),cur:()=>H.lv,onEnd:null,onPause:null,
 camToggle(){camMode=(camMode+1)%3;In.orbit=0},horn(){Au.horn()}});
apply();showroom(Store.d.car);frame();
return api})();
