/* Fictional game projectiles; no real weapon specification or guidance. */
(function(root){
'use strict';
const TYPES={
 missile:{name:'Training missile',speed:24,boost:12,gravity:3,drag:.018,cost:22,cooldown:1.1,power:2,color:0xffad5c},
 ember:{name:'Ember spell',speed:20,boost:0,gravity:1.2,drag:.035,cost:15,cooldown:.55,power:1,color:0xf875cf},
 frost:{name:'Frost spell',speed:17,boost:0,gravity:0,drag:0,cost:30,cooldown:1.6,power:3,color:0x73eaff}
};
// Swept segment against expanded volumes avoids skipping thin walls at speed.
function intersection(a,b,c,r=.2){
 if(c.active===false)return Infinity;
 if(c.type==='sphere'){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,ox=a.x-c.x,oy=a.y-c.y,oz=a.z-c.z;
  const A=dx*dx+dy*dy+dz*dz,B=2*(ox*dx+oy*dy+oz*dz),C=ox*ox+oy*oy+oz*oz-(c.r+r)**2;
  if(C<=0)return 0;if(A===0)return Infinity;const D=B*B-4*A*C;if(D<0)return Infinity;const t=(-B-Math.sqrt(D))/(2*A);return t>=0&&t<=1?t:Infinity;
 }
 let lo=0,hi=1;for(const [axis,size]of [['x','w'],['y','h'],['z','d']]){const v=b[axis]-a[axis],min=c[axis]-c[size]/2-r,max=c[axis]+c[size]/2+r;if(Math.abs(v)<1e-9){if(a[axis]<min||a[axis]>max)return Infinity;continue;}let t0=(min-a[axis])/v,t1=(max-a[axis])/v;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return Infinity;}return lo;
}
class DroneActionModel{
 constructor(colliders,onImpact=()=>{}){this.colliders=colliders;this.onImpact=onImpact;this.reset();}
 reset(){this.energy=100;this.cooldown=0;this.projectiles=[];this.shots=0;this.hits=0;this.cleared=0;}
 fire(type,drone,pitch=0){
  const t=TYPES[type];if(!t||!drone.armed||drone.crashed)return {ok:false,reason:'Take off first.'};
  if(this.cooldown>0)return {ok:false,reason:'Cooling down…'};
  if(this.energy<t.cost)return {ok:false,reason:'Recharging energy…'};
  if(this.projectiles.length>=24)return {ok:false,reason:'Too many active effects.'};
  const a=Math.max(-35,Math.min(35,pitch))*Math.PI/180,dir={x:-Math.sin(drone.yaw)*Math.cos(a),y:Math.sin(a),z:-Math.cos(drone.yaw)*Math.cos(a)};
  const p={type,x:drone.x,y:drone.y,z:drone.z,vx:drone.vx+dir.x*t.speed,vy:drone.vy+dir.y*t.speed,vz:drone.vz+dir.z*t.speed,dir,age:0,alive:true};
  // Spawn at the nose, but check this short segment as well as future motion.
  const nose={x:p.x+dir.x*1.6,y:p.y+dir.y*1.6,z:p.z+dir.z*1.6};
  this.energy-=t.cost;this.cooldown=t.cooldown;this.shots++;
  if(type==='missile'){drone.vx-=dir.x*.3;drone.vy-=dir.y*.3;drone.vz-=dir.z*.3;}
  this.projectiles.push(p);this.move(p,nose);return {ok:true};
 }
 move(p,next){let best=Infinity,hit=null;for(const c of this.colliders){const t=intersection(p,next,c);if(t<best){best=t;hit=c;}}if(next.y<.2){const t=(p.y-.2)/(p.y-next.y);if(t>=0&&t<best){best=t;hit=null;}}if(best<=1){p.x+=(next.x-p.x)*best;p.y+=(next.y-p.y)*best;p.z+=(next.z-p.z)*best;p.alive=false;
   if(hit?.target&&hit.active!==false){this.hits++;hit.hp=Math.max(0,hit.hp-TYPES[p.type].power);if(hit.hp===0){hit.active=false;this.cleared++;}}this.onImpact(p,hit);
  }else Object.assign(p,next);
 }
 step(dt,wind={x:0,z:0}){this.energy=Math.min(100,this.energy+dt*9);this.cooldown=Math.max(0,this.cooldown-dt);for(const p of this.projectiles){if(!p.alive)continue;const t=TYPES[p.type];p.age+=dt;const boost=p.age<.65?t.boost:0,rx=wind.x-p.vx,rz=wind.z-p.vz;p.vx+=(p.dir.x*boost+rx*t.drag)*dt;p.vy+=(p.dir.y*boost-t.gravity)*dt;p.vz+=(p.dir.z*boost+rz*t.drag)*dt;this.move(p,{x:p.x+p.vx*dt,y:p.y+p.vy*dt,z:p.z+p.vz*dt});if(p.age>7||Math.abs(p.x)>380||p.z< -760||p.z>180)p.alive=false;}this.projectiles=this.projectiles.filter(p=>p.alive);}
}
DroneActionModel.types=TYPES;DroneActionModel.intersection=intersection;
if(typeof module!=='undefined'&&module.exports)module.exports=DroneActionModel;else root.DroneActionModel=DroneActionModel;
})(globalThis);
