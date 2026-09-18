(function(root){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const CRATERS=[{x:8,z:-10,r:6,d:1.7},{x:-10,z:-25,r:8,d:2},{x:12,z:-38,r:9,d:2.3},{x:-22,z:-8,r:7,d:2},{x:28,z:-22,r:11,d:3},{x:-29,z:-43,r:10,d:2.6},{x:23,z:9,r:5,d:1.3},{x:-14,z:10,r:4,d:.9},{x:1,z:-48,r:3.8,d:1},{x:-5,z:-8,r:2,d:.5},{x:17,z:-21,r:2.6,d:.7},{x:-21,z:-29,r:3,d:.8}];
function terrainNoise(x,z){const hash=(a,b)=>{let n=Math.imul(a,374761393)^Math.imul(b,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;},ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,s=t=>t*t*t*(t*(t*6-15)+10),a=s(fx),b=s(fz);return (hash(ix,iz)*(1-a)+hash(ix+1,iz)*a)*(1-b)+(hash(ix,iz+1)*(1-a)+hash(ix+1,iz+1)*a)*b;}
for(let i=0;i<34;i++){const x=(i*31.771%124)-62,z=(i*23.313%116)-73;if((x<-5&&z>-40&&z<18)||Math.hypot(x,z-3)<5)continue;CRATERS.push({x,z,r:.8+(i*.719%2.8),d:.18+(i*.311%.65)});}
CRATERS.push({x:115,z:-80,r:33,d:9},{x:-132,z:-92,r:38,d:11},{x:30,z:-165,r:43,d:12});
function terrain(x,z,rough=1){let h=1.7*(terrainNoise(x*.038,z*.038)-.5)+.38*(terrainNoise(x*.18,z*.18)-.5)+.08*(terrainNoise(x*.95,z*.95)-.5);for(const c of CRATERS){const q=Math.hypot(x-c.x,z-c.z)/c.r;if(q>2.3)continue;const a=Math.atan2(z-c.z,x-c.x),rim=1+.045*Math.sin(a*7)+.025*Math.sin(a*11);h+=-c.d*Math.exp(-q*q*2.5)+c.d*.34*Math.exp(-Math.pow((q-rim)*5.5,2));}const edge=Math.max(0,Math.hypot(x,z+15)-75);h+=Math.min(12,edge*.075)*(terrainNoise(x*.016,z*.016)-.35);return h*rough;}
function gradient(x,z,r=1){const d=.08;return {x:(terrain(x+d,z,r)-terrain(x-d,z,r))/(2*d),z:(terrain(x,z+d,r)-terrain(x,z-d,r))/(2*d)};}
class Rover{
 constructor(){this.reset();}
 reset(){Object.assign(this,{x:0,z:3,yaw:0,v:0,time:0,energy:1600,slip:0,power:35,slope:0,traction:0,normal:0,distance:0});}
 step(dt,u,c){const m=160+c.payload,g=1.62,s=Math.sin(this.yaw),co=Math.cos(this.yaw),gr=gradient(this.x,this.z,c.rough);const theta=Math.atan(-gr.x*s-gr.z*co);this.slope=theta;this.normal=m*g*Math.cos(theta);const cap=c.grip*this.normal;const request=this.energy>0?u.drive*c.torque/.3:0;let traction=clamp(request,-cap,cap);let downhill=-m*g*Math.sin(theta),net=traction+downhill;const rr=.035*this.normal;
 if(u.brake){const brake=cap;if(Math.abs(this.v)<.02&&Math.abs(downhill)<brake+rr){this.v=0;net=0;}else net=downhill-Math.sign(this.v||downhill)*(brake+rr);traction=0;}else if(Math.abs(this.v)<.02&&Math.abs(net)<rr){this.v=0;net=0;}else net-=Math.sign(this.v||net)*rr;
 const next=this.v+net/m*dt;if((u.brake||!u.drive)&&this.v*next<0&&Math.abs(downhill)<cap+rr)this.v=0;else this.v=clamp(next,-2.2,4);
 this.yaw+=this.v/1.5*Math.tan(u.steer*.48)*dt;this.x-=Math.sin(this.yaw)*this.v*dt;this.z-=Math.cos(this.yaw)*this.v*dt;this.distance+=Math.abs(this.v)*dt;this.x=clamp(this.x,-40,40);this.z=clamp(this.z,-57,18);this.traction=traction;this.slip=Math.abs(request)>cap?1-cap/Math.abs(request):0;this.power=35+Math.abs(traction*this.v)/.7+Math.abs(request-traction)*Math.abs(this.v)*.35;this.energy=Math.max(0,this.energy-this.power*dt/3600);this.time+=dt;
 }
}
function acceleration(s,c){let x=0,y=-9.81,z=0;let drag=[0,0,0],magnus=[0,0,0];if(c.air){const angle=(c.windDirection??90)*Math.PI/180,wx=Math.sin(angle)*c.wind,wz=Math.cos(angle)*c.wind;const ux=s.vx-wx,uy=s.vy,uz=s.vz-wz,speed=Math.hypot(ux,uy,uz);if(speed>.0001){const q=.5*1.225*speed*speed*Math.PI*.11*.11;const scale=-q*c.drag/.43/speed;drag=[scale*ux,scale*uy,scale*uz];const omega=c.spin*2*Math.PI/60,cl=Math.min(.28,1.1*.11*Math.abs(omega)/speed),horizontal=Math.hypot(ux,uz);if(horizontal>.0001&&omega){const lift=q*cl/.43*Math.sign(omega);magnus=[lift*uz/horizontal,0,-lift*ux/horizontal];}x=drag[0]+magnus[0];y+=drag[1]+magnus[1];z=drag[2]+magnus[2];}}return {x,y,z,drag,magnus};}
// Swept sphere against a conservative, radius-expanded oriented box.
function obstacleHit(a,b,o){const co=Math.cos(o.yaw||0),si=Math.sin(o.yaw||0),local=p=>({x:(p.x-o.x)*co-(p.z-o.z)*si,y:p.y,z:(p.x-o.x)*si+(p.z-o.z)*co}),p=local(a),q=local(b),bounds={x:[-o.width/2-.11,o.width/2+.11],y:[-.11,o.height+.11],z:[-o.depth/2-.11,o.depth/2+.11]};let lo=0,hi=1;for(const axis of ['x','y','z']){const delta=q[axis]-p[axis],[min,max]=bounds[axis];if(Math.abs(delta)<1e-10){if(p[axis]<min||p[axis]>max)return null;}else{let t1=(min-p[axis])/delta,t2=(max-p[axis])/delta;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi)return null;}}return lo;}
class Ball{
 constructor(c){this.config={...c};const a=c.angle*Math.PI/180,heading=c.aim*Math.PI/180;Object.assign(this,{x:c.startX??0,y:.11,z:c.startZ??0,vx:c.speed*Math.cos(a)*Math.sin(heading),vy:c.speed*Math.sin(a),vz:c.speed*Math.cos(a)*Math.cos(heading),time:0,apex:.11,landed:false,blocked:null,goal:null,forces:{drag:[0,0,0],magnus:[0,0,0]}});}
 step(dt){if(this.landed)return;const old={x:this.x,y:this.y,z:this.z,time:this.time};const a=acceleration(this,this.config),mid={vx:this.vx+a.x*dt/2,vy:this.vy+a.y*dt/2,vz:this.vz+a.z*dt/2},b=acceleration(mid,this.config);this.x+=mid.vx*dt;this.y+=mid.vy*dt;this.z+=mid.vz*dt;this.vx+=b.x*dt;this.vy+=b.y*dt;this.vz+=b.z*dt;this.time+=dt;this.apex=Math.max(this.apex,this.y);this.forces=b;
 let stop=1,contact=false,block=null;
 if(this.y<=.11&&this.time>.01){stop=clamp((old.y-.11)/(old.y-this.y),0,1);contact=true;}
 for(const o of this.config.obstacles||[]){const t=obstacleHit(old,this,o);if(t!==null&&t<=stop){stop=t;contact=true;block=o.name||'Defender wall';}}
 if(contact){this.x=old.x+(this.x-old.x)*stop;this.y=old.y+(this.y-old.y)*stop;this.z=old.z+(this.z-old.z)*stop;this.time=old.time+dt*stop;this.landed=true;this.blocked=block;}
 for(const goalZ of this.config.goalPlanes||[this.config.goalZ??25]){const sign=Math.sign(goalZ)||1;if(this.goal===null&&old.z*sign<goalZ*sign&&this.z*sign>=goalZ*sign){const t=(goalZ-old.z)/(this.z-old.z),x=old.x+(this.x-old.x)*t,y=old.y+(this.y-old.y)*t;this.goal={x,y,z:goalZ,scored:Math.abs(x)<=3.66-.11&&y>=.11&&y<=2.44-.11};}}
 }
}
function solveShot(c){const b=new Ball(c),points=[{x:b.x,y:.11,z:b.z,t:0}];let i=0;while(!b.landed&&b.time<15){b.step(1/180);if(++i%3===0||b.landed)points.push({x:b.x,y:b.y,z:b.z,t:b.time});}return {points,range:Math.hypot(b.x-(c.startX??0),b.z-(c.startZ??0)),downrange:b.z,side:b.x-(c.startX??0),landingX:b.x,landingZ:b.z,apex:b.apex-.11,time:b.time,goal:b.goal,blocked:b.blocked};}
const api={Rover,Ball,terrain,gradient,CRATERS,solveShot,acceleration};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WorldPhysics=api;
})(globalThis);
