// Custom arcade-sim physics: bicycle steering model, mass/inertia-like acceleration, drag, braking,
// handbrake slip, suspension pitch/roll, and SAT (oriented box) collision with push-out.
const Physics={
make(x,z,a){return{x,z,a,v:0,st:0,pitch:0,roll:0,slip:0,yaw:0}},
update(p,c,d,dt){
 const vmax=c.gear>0?d.speed:6,L=d.l*.62;let f=0;
 if(c.gas>0){const t=1-Math.min(1,Math.abs(p.v)/vmax);f=c.gear*c.gas*d.acc*(.25+.75*t);if(p.v*c.gear<0)f*=2.2}
 if(Math.abs(p.v)>.05)f-=Math.sign(p.v)*(.35+.012*p.v*p.v);
 const bk=c.brake*d.brake+c.hand*d.brake*1.2,pv=p.v;p.v+=f*dt;
 if(bk>0){const dv=bk*dt;p.v=Math.abs(p.v)<=dv?0:p.v-Math.sign(p.v)*dv}else if(!c.gas&&Math.abs(p.v)<.12)p.v=0;
 const ms=.65/(1+Math.abs(p.v)*.06)*d.steer;p.st+=(c.steer*ms-p.st)*Math.min(1,dt*9);
 const sl=c.hand&&Math.abs(p.v)>3;p.slip=(sl||(c.brake&&Math.abs(p.v)>10))?1:0;
 p.yaw=-p.v/L*Math.tan(p.st)*(sl?1.7:1);p.a+=p.yaw*dt;
 p.x+=Math.sin(p.a)*p.v*dt;p.z+=Math.cos(p.a)*p.v*dt;
 const ac=(p.v-pv)/dt,k=Math.min(1,dt*5);
 p.pitch+=(Math.max(-.06,Math.min(.06,-ac*.006))-p.pitch)*k;
 p.roll+=(Math.max(-.07,Math.min(.07,p.yaw*Math.abs(p.v)*.006))-p.roll)*k},
sat(A,B){let best=1e9,bn=null;
 for(const b of[A,B]){const c=Math.cos(b.a),s=Math.sin(b.a);b.u=[c,-s];b.f=[s,c]}
 const dx=B.x-A.x,dz=B.z-A.z;
 for(const n of[A.u,A.f,B.u,B.f]){
  const rad=b=>b.hw*Math.abs(b.u[0]*n[0]+b.u[1]*n[1])+b.hl*Math.abs(b.f[0]*n[0]+b.f[1]*n[1]);
  const dist=dx*n[0]+dz*n[1],ov=rad(A)+rad(B)-Math.abs(dist);
  if(ov<=0)return null;if(ov<best){best=ov;bn=dist<0?[-n[0],-n[1]]:n}}
 return{nx:bn[0],nz:bn[1],d:best}},
collide(p,d,o){const r=this.sat({x:p.x,z:p.z,hw:d.w/2,hl:d.l/2,a:p.a},o);if(!r)return 0;
 p.x-=r.nx*r.d;p.z-=r.nz*r.d;const im=Math.abs(p.v);p.v*=-.25;return im},
parked(p,d,S){let all=true;const c=Math.cos(S.a),s=Math.sin(S.a),cu=Math.cos(p.a),su=Math.sin(p.a);
 for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){
  const px=p.x+cu*sx*d.w/2+su*sz*d.l/2,pz=p.z-su*sx*d.w/2+cu*sz*d.l/2,dx=px-S.x,dz=pz-S.z;
  if(Math.abs(dx*c-dz*s)>S.hw||Math.abs(dx*s+dz*c)>S.hl)all=false}
 return{in:all,da:Math.abs(((p.a-S.a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI),off:Math.hypot(p.x-S.x,p.z-S.z)}}
};
