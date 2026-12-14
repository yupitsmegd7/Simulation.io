(function(root){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
class FlightModel{
 constructor(){this.reset();}
 reset(){Object.assign(this,{x:0,y:.6,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,roll:0,targetAlt:3,holdX:0,holdZ:0,ix:0,iz:0,battery:100,armed:false,landing:false,crashed:false,time:0,windX:0,windZ:0});this.motors=[0,0,0,0];}
 takeoff(){if(this.crashed||this.battery<=0)return false;this.armed=true;this.landing=false;this.targetAlt=Math.max(3.6,this.y);this.holdX=this.x;this.holdZ=this.z;return true;}
 land(){if(this.armed){this.landing=true;this.targetAlt=.6;}}
 crash(){this.crashed=true;this.armed=false;this.landing=false;this.vx=this.vy=this.vz=0;this.motors.fill(0);}
 step(dt,input,cfg){
  this.time+=dt;let strength=cfg.wind*(cfg.gusts?1+.3*Math.sin(this.time*1.9)+.18*Math.sin(this.time*4.1):1);let angle=cfg.direction*Math.PI/180;this.windX=Math.sin(angle)*strength;this.windZ=-Math.cos(angle)*strength;
  if(!this.armed){this.motors.fill(0);return {landed:false};}
  const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw);this.yaw+=input.yaw*dt*1.05;
  if(input.climb){this.landing=false;this.targetAlt=clamp(this.targetAlt+input.climb*dt*(cfg.cruise?7:2.8),.6,140.6);}
  const move=!!(input.forward||input.right);let lx=input.right*(cfg.cruise?13:5),lz=-input.forward*(cfg.cruise?13:5);let ax=cy*lx+sy*lz,az=-sy*lx+cy*lz;
  if(cfg.hold){if(move){this.holdX=this.x;this.holdZ=this.z;this.ix=this.iz=0;ax-=this.vx*1.3;az-=this.vz*1.3;}else{this.ix=clamp(this.ix+(this.holdX-this.x)*dt,-4,4);this.iz=clamp(this.iz+(this.holdZ-this.z)*dt,-4,4);ax+=(this.holdX-this.x)*1.5-this.vx*2.2+this.ix*.45;az+=(this.holdZ-this.z)*1.5-this.vz*2.2+this.iz*.45;}}else{this.holdX=this.x;this.holdZ=this.z;this.ix=this.iz=0;}
  const length=Math.hypot(ax,az);if(length>7){ax*=7/length;az*=7/length;}
  const desiredPitch=Math.atan2(sy*ax+cy*az,9.81),desiredRoll=-Math.atan2(cy*ax-sy*az,9.81);const dp=(desiredPitch-this.pitch)*5,dr=(desiredRoll-this.roll)*5;this.pitch+=dp*dt;this.roll+=dr*dt;
  const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch),cr=Math.cos(this.roll),sr=Math.sin(this.roll);const nx=cy*(-sr)+sy*sp*cr,ny=cp*cr,nz=sy*sr+cy*sp*cr;
  const vertical=clamp((this.targetAlt-this.y)*2.6-this.vy*2.8,-4,5);const lift=clamp((9.81+vertical)/Math.max(.4,ny),0,21);
  const rx=this.windX-this.vx,rz=this.windZ-this.vz,airspeed=Math.hypot(rx,rz);const dragX=.025*airspeed*rx,dragZ=.025*airspeed*rz;
  this.vx+=(nx*lift+dragX)*dt;this.vz+=(nz*lift+dragZ)*dt;this.vy+=(ny*lift-9.81)*dt;
  this.vx=clamp(this.vx,-22,22);this.vz=clamp(this.vz,-22,22);this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;
  let base=lift/24,pt=dp*.024,rt=dr*.024,yt=input.yaw*.035;this.motors=[base+pt+rt-yt,base+pt-rt+yt,base-pt-rt-yt,base-pt+rt+yt].map(x=>clamp(x,0,1));
  this.battery=Math.max(0,this.battery-dt*(.025+this.motors.reduce((a,b)=>a+b*b,0)*.1));
  if(this.battery===0){this.crash();return {depleted:true};}
  if(this.y<=.62&&this.targetAlt<.65){let hard=Math.abs(this.vy)>2.4||Math.hypot(this.vx,this.vz)>2.8;this.y=.6;this.armed=false;this.landing=false;this.vx=this.vy=this.vz=0;this.pitch=this.roll=0;this.motors.fill(0);if(hard)this.crashed=true;return {landed:true,hard};}
  this.y=Math.max(.6,this.y);if(Math.abs(this.x)>360||this.z< -740||this.z>160){this.x=clamp(this.x,-360,360);this.z=clamp(this.z,-740,160);this.vx=this.vz=0;this.holdX=this.x;this.holdZ=this.z;return {boundary:true};}return {landed:false};
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports=FlightModel;else root.FlightModel=FlightModel;
})(globalThis);
