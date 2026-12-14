(function(root){'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),sx=x-ix,sz=z-iz,a=sx*sx*(3-2*sx),b=sz*sz*(3-2*sz),h=(i,j)=>{let n=Math.imul(i,374761393)^Math.imul(j,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};return (h(ix,iz)*(1-a)+h(ix+1,iz)*a)*(1-b)+(h(ix,iz+1)*(1-a)+h(ix+1,iz+1)*a)*b;}
const riverX=z=>-24+14*Math.sin(z*.005)+3*Math.sin(z*.015);
const floor=z=>5-z*.035+3*Math.sin(z*.006);
function height(x,z){const dx=x-riverX(z),bed=2.8*Math.exp(-Math.pow(dx/5.8,2)),bank=Math.min(1,Math.abs(dx)/12),side=Math.max(0,Math.abs(dx)-65);const ridge=Math.pow(side,1.16)*.28*(.65+noise(x*.004,z*.004)*.7);const detail=(noise(x*.045,z*.045)-.5)*.8+(noise(x*.13,z*.13)-.5)*.13;const mountains=160*Math.exp(-((x+330)**2/28000+(z+2100)**2/180000))+260*Math.exp(-((x-420)**2/42000+(z+2900)**2/230000))+55*Math.exp(-((x+270)**2/16000+(z+460)**2/90000))+90*Math.exp(-((x-350)**2/26000+(z+1100)**2/120000));return floor(z)-bed+ridge+detail*bank+mountains;}
const route=[
 {x:12,z:28,name:'Field outpost',region:'Lower valley'},
 {x:27,z:-75,name:'Lower meadow',region:'Lower valley'},
 {x:18,z:-180,name:'Pine grove',region:'Lower valley'},
 {x:-3,z:-300,name:'River bend',region:'Lower valley'},
 {x:19,z:-415,name:'Village overlook',region:'Lower valley'},
 {x:55,z:-540,name:'Cedar slope',region:'Lower valley'},
 {x:45,z:-660,name:'Open pasture',region:'Forest corridor'},
 {x:16,z:-785,name:'Upper forest',region:'Forest corridor'},
 {x:14,z:-915,name:'Hillside shelter',region:'Forest corridor'},
 {x:45,z:-1040,name:'Mountain basin',region:'Forest corridor'},
 {x:58,z:-1170,name:'Ridge approach',region:'Forest corridor'},
 {x:39,z:-1320,name:'Valley viewpoint',region:'Forest corridor'},
 {x:14,z:-1510,name:'Boulder passage',region:'Alpine reaches'},
 {x:40,z:-1720,name:'Timber boardwalk',region:'Alpine reaches'},
 {x:72,z:-1930,name:'Cascade overlook',region:'Alpine reaches'},
 {x:31,z:-2160,name:'High pasture',region:'Alpine reaches'},
 {x:18,z:-2430,name:'Moraine garden',region:'Glacial headwaters'},
 {x:59,z:-2730,name:'Alpine camp',region:'Glacial headwaters'},
 {x:35,z:-3080,name:'Snowline traverse',region:'Glacial headwaters'},
 {x:54,z:-3500,name:'Headwater panorama',region:'Glacial headwaters'}
];
// Smooth curves sampled into an arc-length table: speed stays consistent around bends.
function curve(a,b,c,d,t){const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);}
const samples=[];let length=0;
for(let i=0;i<route.length-1;i++){const a=route[Math.max(0,i-1)],b=route[i],c=route[i+1],d=route[Math.min(route.length-1,i+2)];for(let j=0;j<=160;j++){if(i&&j===0)continue;const t=j/160,x=curve(a.x,b.x,c.x,d.x,t),z=curve(a.z,b.z,c.z,d.z,t),previous=samples.at(-1);if(previous)length+=Math.hypot(x-previous.x,z-previous.z);samples.push({x,z,distance:length,section:i+1});if(j===0)route[i].distance=length;if(j===160)route[i+1].distance=length;}}
function point(distance){const s=clamp(distance,0,length);let lo=0,hi=samples.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(samples[mid].distance<s)lo=mid;else hi=mid;}const a=samples[lo],b=samples[hi],t=(s-a.distance)/(b.distance-a.distance||1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;return {x,z,y:height(x,z),yaw:Math.atan2(b.x-a.x,b.z-a.z),section:b.section};}
// Broad rejection first keeps large forest placement inexpensive.
function routeDistance(x,z){let best=Infinity;for(let i=1;i<samples.length;i+=4){const a=samples[i-1],b=samples[Math.min(samples.length-1,i+3)];if(z>Math.max(a.z,b.z)+best||z<Math.min(a.z,b.z)-best)continue;const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);best=Math.min(best,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));}return best;}
class Walk{
 constructor(){this.reset();}
 reset(){this.distance=0;this.travelled=0;this.elapsed=0;this.gain=0;this.speed=0;this.finished=false;}
 seek(distance){this.reset();this.distance=clamp(distance,0,length);this.finished=this.distance>=length;}
 step(dt,c){if(this.finished){this.speed=0;return;}const before=point(this.distance),ahead=point(this.distance+.5),slope=(ahead.y-before.y)/.5,target=(c.pace==='brisk'?2:1.4)*(1-.33*c.snow)/(1+Math.max(0,slope)*3);this.speed+=(target-this.speed)*Math.min(1,dt*2.5);const step=Math.min(length-this.distance,this.speed*dt);this.distance+=step;this.travelled+=step;const after=point(this.distance);this.gain+=Math.max(0,after.y-before.y);this.elapsed+=dt;this.finished=this.distance>=length-.00001;if(this.finished){this.distance=length;this.speed=0;}}
}
const api={height,riverX,floor,noise,route,length,point,routeDistance,Walk};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ValleyModel=api;
})(globalThis);
