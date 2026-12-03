(()=>{
let gKey=Store.d.car;const keys=Object.keys(CARS);
const scr=id=>{$$('.scr').forEach(e=>e.classList.remove('on'));if(id)$('#'+id).classList.add('on')};
const ovOff=()=>$$('.ov').forEach(e=>e.classList.remove('on'));
function stat(){const d=Store.d,st=Object.values(d.stars).reduce((a,b)=>a+b,0);$('#stat').innerHTML=`💰 ${d.money} &nbsp; 🏁 ${d.unlocked}/10 &nbsp; ⭐ ${st}/30`;$('#snd').textContent=d.sfx?'SOUND ON':'SOUND OFF'}
function lvGrid(){$('#lvgrid').innerHTML=LEVELS.map((l,i)=>{const lk=i>=Store.d.unlocked,s=Store.d.stars[i]||0;
 return`<button data-lv="${i}" ${lk?'disabled':''}>${lk?'🔒':i+1}<br><small>${'★'.repeat(s)}${'☆'.repeat(3-s)}</small></button>`}).join('')}
function gRef(){const c=CARS[gKey],d=Store.d,own=d.cars.includes(gKey);
 $('#ginfo').innerHTML=`<h3>${c.n}</h3><div>💰 ${d.money}</div>`+[['SPEED',c.speed/24],['ACCELERATION',c.acc/10],['BRAKE',c.brake/18],['HANDLING',c.steer/1.2]].map(([n,v])=>`<div>${n}<div class="bar2"><i style="width:${Math.min(100,v*100)}%"></i></div></div>`).join('')+`<p>${own?'OWNED':'PRICE: '+c.price}</p>`;
 $('#colors').innerHTML=COLORS.map(x=>`<span class="sw" data-c="${x}" style="background:${x}"></span>`).join('');
 const b=$('#gbuy');b.textContent=own?(d.car===gKey?'SELECTED':'SELECT'):'BUY '+c.price;b.disabled=own?d.car===gKey:d.money<c.price}
function sRef(){const d=Store.d;$('#s_gfx').value=d.gfx;$('#s_vol').value=d.vol;$('#s_mus').value=d.mus;$('#s_sens').value=d.sens;$('#s_cam').value=d.cams}
function go(n){ovOff();if(n==='play'){return start(Math.min(Store.d.unlocked,10)-1)}Game.showroom(n==='garage'?gKey:Store.d.car);scr(n);({menu:stat,levels:lvGrid,garage:gRef,settings:sRef}[n]||(()=>{}))()}
function start(i){ovOff();scr('hud');Game.start(i)}
Game.onPause=b=>$('#pause').classList.toggle('on',b);
Game.onEnd=r=>{$('#result').classList.add('on');$('#result').innerHTML=r.win?
 `<h2>LEVEL COMPLETED</h2><div class="stars">${'★'.repeat(r.stars)}${'☆'.repeat(3-r.stars)}</div><p>⏱ ${r.time}s · 💥 ${r.hits} · 💸 -${r.fines} · 🎯 ${r.acc}% · 💰 +${r.gain}</p><button data-act="${r.i<9?'next':'menu'}">${r.i<9?'NEXT LEVEL':'FINISH'}</button><button data-act="retry">RETRY</button><button data-act="menu">MAIN MENU</button>`:
 `<h2 class="bad">FAILED</h2><p>${r.why}</p><button data-act="retry">RETRY</button><button data-act="menu">MAIN MENU</button>`};
document.addEventListener('click',e=>{const t=e.target.closest('button,.sw');if(!t||t.disabled)return;Game.Au.click();const d=Store.d;
 if(t.dataset.go)go(t.dataset.go);
 else if(t.dataset.lv!==undefined)start(+t.dataset.lv);
 else if(t.dataset.act){const a=t.dataset.act;if(a==='resume')Game.pause(false);else if(a==='retry')start(Game.cur());else if(a==='next')start(Game.cur()+1);else go('menu')}
 else if(t.dataset.c){d.color=t.dataset.c;Store.save();Game.showroom(gKey)}
 else if(t.id==='gp'||t.id==='gn'){gKey=keys[(keys.indexOf(gKey)+(t.id==='gn'?1:keys.length-1))%keys.length];Game.showroom(gKey);gRef()}
 else if(t.id==='gbuy'){if(d.cars.includes(gKey))d.car=gKey;else if(d.money>=CARS[gKey].price){d.money-=CARS[gKey].price;d.cars.push(gKey);d.car=gKey}Store.save();gRef()}
 else if(t.id==='snd'){d.sfx=d.sfx?0:1;Store.save();stat()}
 else if(t.id==='reset'){if(confirm('Reset all progress?'))Store.reset()}
 else if(t.id==='cam')Game.camToggle();else if(t.id==='pbtn')Game.pause(true);
 else if(t.id==='gD')Game.setGear(1);else if(t.id==='gR')Game.setGear(-1)});
[['s_gfx','gfx',0],['s_vol','vol',1],['s_mus','mus',1],['s_sens','sens',1],['s_cam','cams',1]].forEach(([id,k,n])=>$('#'+id).addEventListener('input',e=>{Store.d[k]=n?+e.target.value:e.target.value;Store.save();Game.apply()}));
const hold=(sel,fn)=>{const e=$(sel),on=v=>ev=>{ev.preventDefault();fn(v);e.classList.toggle('dn',!!v)};e.addEventListener('pointerdown',on(1));['pointerup','pointercancel','pointerleave'].forEach(t=>e.addEventListener(t,on(0)))};
hold('#gas',v=>Game.In.gas=v);hold('#brk',v=>Game.In.brake=v);hold('#hand',v=>Game.In.hand=v);hold('#horn',v=>v&&Game.horn());
const w=$('#wheel');let a0=0,s0=0;const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);Game.In.held=1;a0=ang(e);s0=Game.In.steer});
w.addEventListener('pointermove',e=>{if(!Game.In.held)return;let d=ang(e)-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;Game.In.steer=Math.max(-1,Math.min(1,s0+d/1.4))});
['pointerup','pointercancel'].forEach(t=>w.addEventListener(t,()=>{Game.In.held=0}));
document.addEventListener('contextmenu',e=>e.preventDefault());
stat();
})();
