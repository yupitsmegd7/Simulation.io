(()=>{'use strict';
const $=id=>document.getElementById(id),lab=Lab3D('football-canvas','football-error','#bdd5e4',{maxDistance:360,minDistance:3,far:1400});
if(!lab)return;
const {T,scene}=lab,P=WorldPhysics,GOAL=52.5,WIDTH=34;
const budget=(a,b,c)=>window.FieldworkGraphics?.budget(a,b,c)??b;
const pickables=[],flags=[],lampMaterials=[];
scene.fog=new T.Fog('#bdd5e4',230,800);
const ambient=new T.HemisphereLight('#eaf5ff','#546b35',2.1);scene.add(ambient);
const sun=new T.DirectionalLight('#fff1da',3.1);sun.position.set(-55,75,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:80,bottom:-80,near:1,far:220});sun.shadow.normalBias=.025;scene.add(sun,sun.target);
const mat=(c,r=.7,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness});
const white=mat('#e8e9dc',.64),black=mat('#17242c',.62),silver=mat('#87969c',.4,.7),concrete=mat('#8a9293',.93),navy=mat('#223949'),orange=mat('#e7a445'),blue=mat('#719ec7');
function mesh(g,m,x=0,y=0,z=0,parent=scene,topic){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=true;parent.add(o);if(topic){o.userData.topic=topic;pickables.push(o);}return o;}
const box=(w,h,d,m,x,y,z,parent=scene,topic)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent,topic);
function tube(a,b,r,m,parent=scene){const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start),o=mesh(new T.CylinderGeometry(r,r,delta.length(),12),m,0,0,0,parent);o.position.copy(start).add(end).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;}
function line(points,color,parent=scene){const o=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color}));parent.add(o);return o;}
let seed=71;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const turfCanvas=document.createElement('canvas');turfCanvas.width=turfCanvas.height=512;const ctx=turfCanvas.getContext('2d');
ctx.fillStyle='#7b9561';ctx.fillRect(0,0,512,512);for(let i=0;i<42000;i++){const n=50+random()*140;ctx.strokeStyle='rgba('+Math.round(n*.7)+','+Math.round(n)+','+Math.round(n*.48)+',.48)';const x=random()*512,y=random()*512;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(random()-.5)*2,y-2-random()*4);ctx.stroke();}
const turf=new T.CanvasTexture(turfCanvas);turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(32,50);turf.anisotropy=Math.min(8,lab.renderer.capabilities.getMaxAnisotropy());turf.colorSpace=T.SRGBColorSpace;
const grassMat=new T.MeshStandardMaterial({color:'#87b36a',map:turf,bumpMap:turf,bumpScale:.045,roughness:1});
mesh(new T.PlaneGeometry(580,580),mat('#516342'),0,-.12,0).rotation.x=-Math.PI/2;
mesh(new T.PlaneGeometry(84,122),mat('#496d37'),0,-.025,0).rotation.x=-Math.PI/2;
mesh(new T.PlaneGeometry(68,105),grassMat,0,0,0,scene,'drag').rotation.x=-Math.PI/2;
for(let i=0;i<14;i++){const stripe=mesh(new T.PlaneGeometry(68,7.5),new T.MeshStandardMaterial({color:i%2?'#91b67c':'#38572d',transparent:true,opacity:.10,depthWrite:false}),0,.003,-48.75+i*7.5);stripe.rotation.x=-Math.PI/2;stripe.castShadow=false;}
const markingMat=mat('#dedfca');function marking(points){return line(points.map(p=>[p[0],.018,p[1]]),'#e4e5d5');}
marking([[-WIDTH,-GOAL],[WIDTH,-GOAL],[WIDTH,GOAL],[-WIDTH,GOAL],[-WIDTH,-GOAL]]);marking([[-WIDTH,0],[WIDTH,0]]);
const centre=mesh(new T.TorusGeometry(9.15,.045,5,96),markingMat,0,.025,0);centre.rotation.x=-Math.PI/2;centre.castShadow=false;
for(const z of [0,GOAL-11,-GOAL+11]){const dot=mesh(new T.CircleGeometry(.13,16),markingMat,0,.026,z);dot.rotation.x=-Math.PI/2;dot.castShadow=false;}
const goalGroups=[];
for(const sign of [-1,1]){
 const z=sign*GOAL,back=z+sign*2.3,g=new T.Group();scene.add(g);goalGroups.push(g);
 const frame=mat(sign>0?'#f3c873':'#95c4ea',.4,.15);
 tube([-3.66,0,z],[-3.66,2.44,z],.06,frame,g);tube([3.66,0,z],[3.66,2.44,z],.06,frame,g);tube([-3.66,2.44,z],[3.66,2.44,z],.06,frame,g);
 for(const x of [-3.66,3.66]){tube([x,.04,z],[x,.04,back],.028,silver,g);tube([x,.04,back],[x,2.44,z],.025,silver,g);}
 tube([-3.66,.05,back],[3.66,.05,back],.028,silver,g);
 marking([[-20.16,z],[-20.16,z-sign*16.5],[20.16,z-sign*16.5],[20.16,z]]);
 marking([[-9.16,z],[-9.16,z-sign*5.5],[9.16,z-sign*5.5],[9.16,z]]);
 const arc=[];for(let i=0;i<=48;i++){const a=.646+i/48*1.849;arc.push([Math.cos(a)*9.15,.025,z-sign*11-sign*Math.sin(a)*9.15]);}line(arc,'#dedfca');
 const pts=[];for(let x=-3.66;x<=3.67;x+=.183){pts.push(x,.08,back,x,2.44,back-sign*.25);pts.push(x,2.44,z,x,2.44,back-sign*.25);}
 for(let y=.08;y<=2.45;y+=.148){pts.push(-3.66,y,back-sign*.25*y/2.44,3.66,y,back-sign*.25*y/2.44);for(const x of [-3.66,3.66])pts.push(x,y,z,x,y,back-sign*.25*y/2.44);}
 for(const x of [-3.66,3.66])for(let d=0;d<=2.3;d+=.183)pts.push(x,.08,z+sign*d,x,2.44,z+sign*Math.min(d,2.05));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:'#c6d0c4',transparent:true,opacity:.64})));
 const targetMat=new T.MeshStandardMaterial({color:sign>0?'#f4bd65':'#85bcff',emissive:sign>0?'#55320a':'#123858',emissiveIntensity:.35,transparent:true,opacity:.8});
 for(const x of [-2.8,2.8]){const ring=mesh(new T.TorusGeometry(.38,.028,8,32),targetMat,x,1.8,z-.025*sign,g,'angle');ring.userData.target=true;}
 const goalHit=box(7.32,.1,.12,frame,0,2.44,z,g,'angle');goalHit.castShadow=false;
}
for(const x of [-34,34])for(const z of [-GOAL,GOAL]){
 tube([x,0,z],[x,1.65,z],.025,white);
 const flag=mesh(new T.PlaneGeometry(.48,.32,6,2),new T.MeshStandardMaterial({color:x*z>0?'#e9ba57':'#69b9bd',side:T.DoubleSide}),x+.23,1.5,z,scene,'wind');flags.push(flag);
}
// Stadium architecture: shared geometry and instanced seats keep draw calls bounded.
const seatPositions=[];const standRows=12;
for(const side of [-1,1]){
 for(let row=0;row<standRows;row++){
  const y=.65+row*.65,x=side*(42+row*.82);box(.9,.6,116,concrete,x,y-.38,0);
  for(let j=0;j<54;j++){if(j%14===0)continue;seatPositions.push({x,y:y+.2,z:-55+j*2.08,yaw:side>0?Math.PI/2:-Math.PI/2});}
  const z=side*(64+row*.82);box(78,.6,.9,concrete,0,y-.38,z);
  for(let j=0;j<36;j++){if(j%12===0)continue;seatPositions.push({x:-36+j*2.05,y:y+.2,z,yaw:side>0?0:Math.PI});}
 }
 box(3,.35,120,navy,side*53,10,0);box(80,.35,3,navy,0,10,side*76);
 for(let j=0;j<8;j++){const z=-56+j*16;tube([side*53,0,z],[side*53,10,z],.15,silver);tube([side*53,9.9,z],[side*39,9.9,z],.1,silver);}
 for(let j=0;j<6;j++){const x=-36+j*14.4;tube([x,0,side*76],[x,10,side*76],.15,silver);tube([x,9.9,side*76],[x,9.9,side*62],.1,silver);}
 const roof=box(15,.16,120,mat('#45525c',.55,.4),side*46,10.1,0);roof.receiveShadow=false;
 box(80,.16,15,mat('#45525c',.55,.4),0,10.1,side*69);
 box(.18,1.1,120,silver,side*39,.55,0);box(78,1.1,.18,silver,0,.55,side*61);
}
const seatBase=new T.InstancedMesh(new T.BoxGeometry(.72,.12,.65),mat('#426f81'),seatPositions.length),seatBack=new T.InstancedMesh(new T.BoxGeometry(.72,.62,.1),mat('#426f81'),seatPositions.length);
scene.add(seatBase,seatBack);seatBase.receiveShadow=seatBack.receiveShadow=true;
const dummy=new T.Object3D(),color=new T.Color();seatPositions.forEach((s,i)=>{dummy.rotation.set(0,s.yaw,0);dummy.scale.set(1,1,1);dummy.position.set(s.x,s.y,s.z);dummy.updateMatrix();seatBase.setMatrixAt(i,dummy.matrix);dummy.position.x+=Math.sin(s.yaw)*.28;dummy.position.z+=Math.cos(s.yaw)*.28;dummy.position.y+=.32;dummy.updateMatrix();seatBack.setMatrixAt(i,dummy.matrix);color.set(i%9<3?'#d1ba86':i%9<6?'#3b7182':'#253e58');seatBase.setColorAt(i,color);seatBack.setColorAt(i,color);});
seatBase.instanceMatrix.needsUpdate=seatBack.instanceMatrix.needsUpdate=true;
const crowdCount=Math.min(seatPositions.length,budget(180,600,1000));
const crowd=new T.InstancedMesh(new T.CapsuleGeometry(.17,.38,3,6),mat('#9baaa8'),crowdCount),heads=new T.InstancedMesh(new T.SphereGeometry(.13,7,5),mat('#ad8163'),crowdCount);scene.add(crowd,heads);
for(let i=0;i<crowdCount;i++){const s=seatPositions[Math.floor(i*seatPositions.length/crowdCount)];dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.position.set(s.x,s.y+.4,s.z);dummy.updateMatrix();crowd.setMatrixAt(i,dummy.matrix);dummy.position.y+=.43;dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix);color.setHSL(random(),.22,.25+random()*.3);crowd.setColorAt(i,color);}
// Floodlight towers, technical area, access paths and a wider park beyond the arena.
for(const x of [-59,59])for(const z of [-76,76]){tube([x,0,z],[x,28,z],.22,silver);box(5,.25,2,silver,x,28,z);const bulb=new T.MeshStandardMaterial({color:'#e9f1ef',emissive:'#e3edff',emissiveIntensity:.2});lampMaterials.push(bulb);for(let n=0;n<4;n++)box(.8,.55,.35,bulb,x-1.5+n,27.7,z);}
for(const z of [-13,13]){const group=new T.Group();scene.add(group);box(2.2,2.3,10,new T.MeshStandardMaterial({color:'#345a64',roughness:.26,transparent:true,opacity:.45}),37,1.15,z,group);box(1,.17,9,navy,37,.55,z,group);for(let k=0;k<8;k++)box(.12,.65,.1,silver,37,.3,z-4+k);}
for(const x of [-89,89])mesh(new T.PlaneGeometry(9,250),mat('#656967'),x,-.08,0).rotation.x=-Math.PI/2;
const treeCount=budget(90,180,260),trunks=new T.InstancedMesh(new T.CylinderGeometry(.18,.27,2.5,6),mat('#5b4d3e'),treeCount),crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat('#314b36'),treeCount);scene.add(trunks,crowns);
for(let i=0;i<treeCount;i++){let x,z;do{x=(random()-.5)*460;z=(random()-.5)*460;}while(Math.abs(x)<100&&Math.abs(z)<100);const h=3+random()*5;dummy.rotation.set(0,random()*6.28,0);dummy.scale.set(1,h/4,1);dummy.position.set(x,1.25*h/4,z);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.scale.set(h*.46,h*.7,h*.46);dummy.position.y=h*.65;dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);}
const cityCount=48,city=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat('#9ca6a8'),cityCount);scene.add(city);
for(let i=0;i<cityCount;i++){const a=i/cityCount*Math.PI*2,r=290+random()*90,h=8+random()*30;dummy.position.set(Math.sin(a)*r,h/2,Math.cos(a)*r);dummy.rotation.set(0,a,0);dummy.scale.set(10+random()*12,h,12+random()*15);dummy.updateMatrix();city.setMatrixAt(i,dummy.matrix);color.setHSL(.57,.04,.35+random()*.15);city.setColorAt(i,color);}
const boardCanvas=document.createElement('canvas');boardCanvas.width=768;boardCanvas.height=256;const boardContext=boardCanvas.getContext('2d'),boardTex=new T.CanvasTexture(boardCanvas);
boardTex.colorSpace=T.SRGBColorSpace;const board=mesh(new T.PlaneGeometry(16,5.33),new T.MeshBasicMaterial({map:boardTex}),0,16,-80);board.rotation.y=0;tube([-7,10,-80],[-7,18,-80],.2,silver);tube([7,10,-80],[7,18,-80],.2,silver);
function drawBoard(){boardContext.fillStyle='#0b1a24';boardContext.fillRect(0,0,768,256);boardContext.textAlign='center';boardContext.fillStyle='#89e5bf';boardContext.font='28px sans-serif';boardContext.fillText('FIELDWORK  /  TRAJECTORY ARENA',384,54);boardContext.fillStyle='#edf3ed';boardContext.font='bold 70px sans-serif';boardContext.fillText(stats.goals+' GOALS  /  '+stats.shots+' SHOTS',384,148);boardContext.fillStyle='#b1c6cf';boardContext.font='24px sans-serif';boardContext.fillText('105 × 68 m  ·  EXPERIMENT / OBSERVE / LEARN',384,212);boardTex.needsUpdate=true;}
const wallMeshes=[],obstacleGroup=new T.Group();scene.add(obstacleGroup);
for(let i=0;i<7;i++){const g=new T.Group();obstacleGroup.add(g);box(.58,1.25,.25,orange,0,.77,0,g,'collision');mesh(new T.SphereGeometry(.21,16,12),orange,0,1.58,0,g,'collision');box(.4,.06,.27,white,0,1.2,0,g);tube([0,.12,0],[0,1.48,0],.055,silver,g);box(.7,.07,.6,black,0,.035,0,g);wallMeshes.push(g);}
const courseMeshes=[];for(let i=0;i<16;i++){const g=new T.Group();scene.add(g);const block=box(1,1,1,blue,0,.5,0,g,'collision');const top=box(1.02,.06,1.02,white,0,1,0,g);courseMeshes.push({g,block,top});}
const keeper=new T.Group();scene.add(keeper);box(.75,1.3,.48,mat('#9c76ce'),0,.78,0,keeper,'collision');mesh(new T.SphereGeometry(.2,16,12),mat('#d4b59c'),0,1.65,0,keeper,'collision');for(const side of [-1,1]){tube([side*.23,.4,0],[side*.27,.08,.06],.095,black,keeper);tube([side*.32,1.28,0],[side*.36,.86,0],.085,mat('#9c76ce'),keeper);mesh(new T.SphereGeometry(.095,10,8),white,side*.36,.82,0,keeper);}
const ballGroup=new T.Group();scene.add(ballGroup);mesh(new T.SphereGeometry(.11,40,28),white,0,0,0,ballGroup,'energy');
const ico=new T.IcosahedronGeometry(1,0),ap=ico.attributes.position,normals=[],seen=new Set();
for(let i=0;i<ap.count;i++){const n=new T.Vector3().fromBufferAttribute(ap,i).normalize(),key=n.toArray().map(v=>v.toFixed(3)).join();if(!seen.has(key)){seen.add(key);normals.push(n);}}
for(const n of normals){const u=new T.Vector3().crossVectors(n,Math.abs(n.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),v=new T.Vector3().crossVectors(n,u),vertices=[];for(let i=0;i<5;i++)for(const a of [null,i*2*Math.PI/5,(i+1)*2*Math.PI/5]){const p=n.clone();if(a!==null)p.addScaledVector(u,Math.cos(a)*.36).addScaledVector(v,Math.sin(a)*.36);p.normalize().multiplyScalar(.1106);vertices.push(p.x,p.y,p.z);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();mesh(geo,black,0,0,0,ballGroup,'energy');}
const halo=mesh(new T.TorusGeometry(.65,.025,6,48),new T.MeshBasicMaterial({color:'#8cffd2',transparent:true,opacity:.7}),0,.025,0);halo.rotation.x=-Math.PI/2;halo.castShadow=false;
const actualLine=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#56e8bc'})),idealLine=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:'#c7d3df',dashSize:.7,gapSize:.5})),previousLine=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:'#d1aaf4',dashSize:.25,gapSize:.4,transparent:true,opacity:.65}));scene.add(actualLine,idealLine,previousLine);
const landingRing=mesh(new T.TorusGeometry(.6,.025,6,36),mat('#80dfbe'));landingRing.rotation.x=-Math.PI/2;
const gravityArrow=new T.ArrowHelper(new T.Vector3(0,-1,0),new T.Vector3(),1,0xeab071,.18,.1),dragArrow=new T.ArrowHelper(new T.Vector3(0,0,-1),new T.Vector3(),1,0xf18e8e,.18,.1),spinArrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,0x92b9f5,.18,.1);scene.add(gravityArrow,dragArrow,spinArrow);
const windArrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-8,.8,0),2,0xc2e6f4,.4,.2);scene.add(windArrow);
let cfg={},prediction,ideal,flight=null,playing=false,paused=false,acc=0,placing=false,cameraMode='orbit',lastShot=null,lastControlState=null,isReplay=false,livePoints=[];
const stats={shots:0,goals:0,blocked:0},history=[];
const parameters=['speed','angle','aim','spin','wind','direction','drag'];
const replayControls=[...parameters,'x','z','wall-distance','wall-offset','keeper-x','wall','course','goal','air','keeper'];
function read(){
 const startX=+$('shot-x').value,startZ=+$('shot-z').value,goalZ=+$('shot-goal').value,heading=Math.atan2(-startX,goalZ-startZ),distance=Math.hypot(startX,goalZ-startZ),count=+$('shot-wall').value;
 const wallDistance=Math.min(+$('shot-wall-distance').value,distance*.7),offset=+$('shot-wall-offset').value;
 cfg={startX,startZ,goalZ,goalPlanes:[-GOAL,GOAL],speed:+$('shot-speed').value,angle:+$('shot-angle').value,aim:heading*180/Math.PI+ +$('shot-aim').value,spin:+$('shot-spin').value,wind:+$('shot-wind').value,windDirection:+$('shot-direction').value,drag:+$('shot-drag').value,air:$('shot-air').checked,obstacles:[]};
 for(let i=0;i<count;i++){const side=(i-(count-1)/2)*.72+offset;cfg.obstacles.push({x:startX+Math.sin(heading)*wallDistance+Math.cos(heading)*side,z:startZ+Math.cos(heading)*wallDistance-Math.sin(heading)*side,yaw:heading,width:.58,height:1.8,depth:.25,name:'Training wall'});}
 wallMeshes.forEach((g,i)=>{const o=cfg.obstacles[i];g.visible=!!o;if(o){g.position.set(o.x,0,o.z);g.rotation.y=o.yaw;}});
 const course=$('shot-course').value,courseItems=[],layout=(forward,side,width,height,depth,name)=>courseItems.push({x:startX+Math.sin(heading)*forward+Math.cos(heading)*side,z:startZ+Math.cos(heading)*forward-Math.sin(heading)*side,yaw:heading,width,height,depth,name});
 if(course==='slalom')for(let i=0;i<8;i++)layout(Math.min(distance*.82,5+i*3.2),(i%2?1:-1)*(1.5+Math.floor(i/2)*.25),.34,1.25,.34,'Slalom pole');
 if(course==='chicane')for(let i=0;i<4;i++)layout(Math.min(distance*.82,6+i*5),i%2?-2:2,3.2,2,.42,'Chicane screen');
 if(course==='hurdles')for(let i=0;i<3;i++)layout(Math.min(distance*.8,5+i*6),i%2?1:0,3.2,.5+i*.25,.3,'Training hurdle');
 if(course==='boxes')for(let i=0;i<6;i++)layout(Math.min(distance*.8,5+Math.floor(i/2)*5),(i%2?1:-1)*2.1,1.35,.8+Math.floor(i/2)*.35,1.35,'Training block');
 courseMeshes.forEach((item,i)=>{const o=courseItems[i];item.g.visible=!!o;if(o){item.g.position.set(o.x,0,o.z);item.g.rotation.y=o.yaw;item.block.scale.set(o.width,o.height,o.depth);item.block.position.y=o.height/2;item.top.scale.set(o.width,1,o.depth);item.top.position.y=o.height;}});
 cfg.obstacles.push(...courseItems);
 keeper.visible=$('shot-keeper').checked;const keeperX=+$('shot-keeper-x').value;keeper.position.set(keeperX,0,goalZ-Math.sign(goalZ)*.7);keeper.rotation.y=goalZ>0?Math.PI:0;
 if(keeper.visible)cfg.obstacles.push({x:keeperX,z:keeper.position.z,yaw:0,width:.8,height:1.85,depth:.5,name:'Static goalkeeper'});
 $('shot-keeper-x').disabled=!keeper.visible;$('shot-keeper-value').textContent=keeperX.toFixed(1)+' m';
 const dirs=['Toward A','A / right','Right','B / right','Toward B','B / left','Left','A / left'];
 for(const name of parameters){let value=name==='aim'?+$('shot-aim').value:cfg[name]??cfg.windDirection;if(name==='speed'||name==='wind')value+=' m/s';else if(name==='angle'||name==='aim')value+='°';else if(name==='spin')value+=' rpm';else if(name==='drag')value=cfg.drag.toFixed(2);else value=dirs[Math.round(cfg.windDirection/45)%8]+' · '+cfg.windDirection+'°';$('shot-'+name+'-value').textContent=value;}
 $('shot-x-value').textContent=startX.toFixed(1)+' m';$('shot-z-value').textContent=startZ.toFixed(1)+' m';$('shot-wall-distance-value').textContent=count?wallDistance.toFixed(1)+' m':'Off';$('shot-wall-offset-value').textContent=offset.toFixed(2)+' m';['wall-distance','wall-offset'].forEach(n=>$('shot-'+n).disabled=!count);['spin','wind','direction','drag'].forEach(n=>$('shot-'+n).disabled=!cfg.air);
 $('ball-condition').textContent=cfg.air?'Air + drag + sidespin':'No atmosphere · obstacles remain solid';
 $('ball-target').textContent='Goal '+(goalZ>0?'A · gold':'B · blue')+' · '+distance.toFixed(1)+' m away · '+cfg.obstacles.length+' obstacles';
}
function trace(path,points){path.geometry.dispose();path.geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p.x,p.y,p.z)));if(path!==actualLine)path.computeLineDistances();}
function chart(){if(!prediction||!ideal)return;const svg=$('trajectory-chart'),width=Math.max(240,svg.clientWidth),span=width-70;svg.setAttribute('viewBox','0 0 '+width+' 150');svg.querySelector('line').setAttribute('x2',width-22);$('chart-distance').setAttribute('x',width-42);svg.querySelectorAll('text')[1].setAttribute('x',Math.max(75,width-160));const all=[...prediction.points,...ideal.points],minZ=Math.min(0,...all.map(p=>p.z)),maxZ=Math.max(1,...all.map(p=>p.z)),maxY=Math.max(1,prediction.apex,ideal.apex)*1.12;const path=points=>points.map((p,i)=>(i?'L':'M')+(48+(p.z-minZ)/(maxZ-minZ)*span).toFixed(1)+','+(118-(p.y-.11)/maxY*100).toFixed(1)).join(' ');$('actual-chart').setAttribute('d',path(prediction.points));$('ideal-chart').setAttribute('d',path(ideal.points));$('chart-height').textContent=maxY.toFixed(0);$('chart-distance').textContent=maxZ.toFixed(0);$('chart-origin').textContent=minZ.toFixed(0);}
function result(){if(prediction.goal?.scored)return 'Predicted goal in '+(prediction.goal.z>0?'Goal A':'Goal B')+' — inside the posts and below the crossbar.';if(prediction.blocked)return 'Blocked by '+prediction.blocked.toLowerCase()+'. Try changing elevation, aim or sidespin.';if(prediction.goal)return prediction.goal.y>2.33?'Predicted miss — above the crossbar.':'Predicted miss — outside the goal opening.';return 'First contact occurs before a goal is reached. Try moving closer or increasing the shot range.';}
function resetState(){flight=null;playing=false;paused=false;acc=0;isReplay=false;$('ball-pause').disabled=true;$('ball-pause').textContent='Pause';$('ball-kick').textContent='Kick the ball';$('ball-clock').textContent='t = 0.00 s';$('ball-state').textContent=placing?'Tap or drag anywhere on the pitch':'Set your shot, then kick';ballGroup.position.set(cfg.startX,.11,cfg.startZ);ballGroup.rotation.set(0,0,0);halo.position.set(cfg.startX,.025,cfg.startZ);$('live-speed').textContent='0.0';$('live-height').textContent='0.00';}
function setCamera(mode){cameraMode=mode;document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camera===mode)));
 if(mode==='orbit'){lab.target.set(0,1.5,0);lab.setView(cfg.goalZ>0?Math.PI+.45:.45,.72,155);}
 if(mode==='tactical'){lab.target.set(0,0,0);lab.setView(Math.PI,1.49,145);}
 if(mode==='sideline'){lab.target.set(0,1,0);lab.setView(Math.PI/2,.23,100);}
 if(mode==='ball'){lab.target.set(cfg.startX,1,cfg.startZ);lab.setView((cfg.aim*Math.PI/180)+Math.PI,.17,9);}
 if(mode==='follow'){lab.target.copy(ballGroup.position);lab.setView((cfg.aim*Math.PI/180)+Math.PI+.25,.3,16);}
}
function update(reframe=false){
 read();prediction=P.solveShot(cfg);ideal=P.solveShot({...cfg,air:false,obstacles:[]});trace(actualLine,prediction.points);trace(idealLine,ideal.points);landingRing.position.set(prediction.landingX,.04,prediction.landingZ);
 $('ball-range').textContent=prediction.range.toFixed(1);$('ball-apex').textContent=prediction.apex.toFixed(1);$('ball-duration').textContent=prediction.time.toFixed(2);$('ball-offset').textContent=(prediction.side>=0?'+':'')+prediction.side.toFixed(1);$('shot-result').textContent=result();chart();resetState();
 if(reframe||cameraMode==='ball')setCamera(cameraMode);
 windArrow.position.set(cfg.startX-3,.8,cfg.startZ);windArrow.visible=cfg.air&&cfg.wind>0;windArrow.setDirection(new T.Vector3(Math.sin(cfg.windDirection*Math.PI/180),0,Math.cos(cfg.windDirection*Math.PI/180)));windArrow.setLength(.5+cfg.wind*.3);
}
const placementRay=new T.Raycaster(),placementPoint=new T.Vector3(),pitchPlane=new T.Plane(new T.Vector3(0,1,0),0);
function moveBall(e){const r=lab.canvas.getBoundingClientRect();placementRay.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),lab.camera);if(!placementRay.ray.intersectPlane(pitchPlane,placementPoint))return;$('shot-x').value=Math.max(-33.5,Math.min(33.5,placementPoint.x)).toFixed(1);$('shot-z').value=Math.max(-52.2,Math.min(52.2,placementPoint.z)).toFixed(1);update(false);}
function setPlacing(on){placing=on;$('ball-place').setAttribute('aria-pressed',String(on));$('ball-place').textContent=on?'Done placing':'Place ball';lab.setPlacement(on?moveBall:null);setCamera(on?'tactical':'orbit');resetState();}
$('ball-place').onclick=()=>setPlacing(!placing);
document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{if(placing){placing=false;$('ball-place').textContent='Place ball';$('ball-place').setAttribute('aria-pressed','false');lab.setPlacement(null);}setCamera(b.dataset.camera);});
[...parameters,'x','z','wall-distance','wall-offset','keeper-x'].forEach(n=>$('shot-'+n).oninput=()=>update(false));
['wall','air','course','keeper'].forEach(n=>$('shot-'+n).onchange=()=>update(false));$('shot-goal').onchange=()=>update(true);
$('ball-ideal').onchange=()=>{idealLine.visible=$('ball-ideal').checked;$('ideal-chart').style.display=$('ball-ideal').checked?'':'none';};
$('ball-path').onchange=()=>{actualLine.visible=landingRing.visible=$('ball-path').checked;};
$('ball-previous').onchange=()=>previousLine.visible=$('ball-previous').checked;
$('ball-size').onchange=()=>ballGroup.scale.setScalar($('ball-size').checked?2.25:1);
function kick(replay=false){if(placing)setPlacing(false);if(replay&&lastControlState){for(const [id,state]of Object.entries(lastControlState)){const e=$('shot-'+id);e.value=state.value;e.checked=state.checked;}update(false);setCamera(cameraMode);}flight=new P.Ball(replay?lastShot:cfg);flight.controlState=Object.fromEntries(replayControls.map(id=>[id,{value:$('shot-'+id).value,checked:$('shot-'+id).checked}]));playing=true;paused=false;acc=0;pointStep=0;isReplay=replay;livePoints=[{x:flight.x,y:flight.y,z:flight.z}];$('ball-pause').disabled=false;$('ball-pause').textContent='Pause';$('ball-kick').textContent='Kick again';$('ball-state').textContent=replay?'Replaying previous shot · restored conditions':'Ball in flight';}
$('ball-kick').onclick=()=>kick();$('ball-replay').onclick=()=>{if(lastShot)kick(true);};$('ball-reset').onclick=resetState;
$('ball-pause').onclick=()=>{if(!flight)return;paused=!paused;$('ball-pause').textContent=paused?'Resume':'Pause';$('ball-state').textContent=paused?'Shot paused':isReplay?'Replaying previous shot':'Ball in flight';};
$('football-zoom-in').onclick=()=>lab.zoom(.84);$('football-zoom-out').onclick=()=>lab.zoom(1.18);
function finishShot(){const outcome=flight.goal?.scored?'GOAL '+(flight.goal.z>0?'A':'B'):flight.blocked?'BLOCKED':'MISS';$('ball-state').textContent=(isReplay?'Replay · ':'')+outcome+(flight.blocked?' · '+flight.blocked:'');$('ball-pause').disabled=true;
 if(!isReplay){stats.shots++;if(flight.goal?.scored)stats.goals++;if(flight.blocked)stats.blocked++;lastShot=JSON.parse(JSON.stringify(flight.config));lastControlState=flight.controlState;$('ball-replay').disabled=false;trace(previousLine,livePoints);history.unshift({outcome,speed:flight.config.speed,spin:flight.config.spin,time:flight.time});history.splice(6);$('shot-history').innerHTML=history.map((h,i)=>'<li><span>'+String(stats.shots-i).padStart(2,'0')+' · '+h.outcome+'</span><small>'+h.speed+' m/s · '+h.spin+' rpm · '+h.time.toFixed(2)+' s</small></li>').join('');$('stats-shots').textContent=stats.shots;$('stats-goals').textContent=stats.goals;$('stats-blocked').textContent=stats.blocked;drawBoard();}
}
$('history-clear').onclick=()=>{history.length=0;stats.shots=stats.goals=stats.blocked=0;lastShot=null;lastControlState=null;$('ball-replay').disabled=true;trace(previousLine,[]);$('shot-history').innerHTML='<li>Complete a shot to record its result.</li>';['shots','goals','blocked'].forEach(x=>$('stats-'+x).textContent='0');drawBoard();};
const drills={
 free:{x:0,z:27.5,speed:24,angle:18,aim:0,spin:0,wall:3,course:'none',wind:0},
 penalty:{x:0,z:41.5,speed:18,angle:12,aim:0,spin:0,wall:0,course:'none',wind:0},
 long:{x:0,z:0,speed:38,angle:20,aim:0,spin:0,wall:0,course:'none',wind:0},
 corner:{x:29,z:43,speed:23,angle:18,aim:-6,spin:300,wall:0,course:'none',wind:0},
 slalom:{x:-12,z:15,speed:25,angle:14,aim:0,spin:150,wall:0,course:'slalom',wind:0},
 hurdles:{x:4,z:21,speed:28,angle:19,aim:0,spin:0,wall:0,course:'hurdles',wind:0}
};
$('shot-drill').onchange=()=>{const d=drills[$('shot-drill').value];for(const [key,value]of Object.entries(d))$('shot-'+key).value=value;$('shot-goal').value=GOAL;$('shot-air').checked=true;$('shot-keeper').checked=false;$('shot-drag').value=.25;$('shot-wall-distance').value=9.15;$('shot-wall-offset').value=0;update(true);};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{const p=b.dataset.preset;$('shot-spin').value=p==='curve'?'300':'0';$('shot-wind').value=p==='wind'?'8':'0';$('shot-direction').value='90';$('shot-air').checked=p!=='ideal';if(p==='ideal'){$('shot-wall').value='0';$('shot-course').value='none';$('shot-keeper').checked=false;}update(false);});
$('shot-lighting').onchange=()=>{const mode=$('shot-lighting').value,night=mode==='night',overcast=mode==='overcast';scene.background.set(night?'#17273e':overcast?'#afb9bd':'#bdd5e4');scene.fog.color.copy(scene.background);ambient.intensity=night?1.2:overcast?2.3:2.1;sun.intensity=night?1.7:overcast?1.1:3.1;sun.color.set(night?'#c7dbff':overcast?'#e1e8ee':'#fff1da');sun.position.set(night?-30:-55,night?65:75,30);lampMaterials.forEach(m=>m.emissiveIntensity=night?4:.2);$('lighting-note').textContent=night?'Floodlit scene · lighting only; ball physics are unchanged.':overcast?'Soft overcast scene · atmospheric controls are independent.':'Daylight scene · change wind separately to test airflow.';};
const lessons={
angle:{title:'Launch angle & range',how:'Initial speed splits into horizontal and vertical components. More elevation usually adds flight time, but leaves less forward speed. Without air, equal launch and landing heights give the familiar sin(2θ) range relationship.',real:'Air resistance and spin change the path. The angle that maximizes range is not automatically the angle that puts the ball under a crossbar. A goal needs the correct height and lateral position at one particular distance.',eq:'Rideal = v₀² sin(2θ) / g',try:'Disable atmosphere. Compare 30° and 60° at the same speed: the ideal ranges match. Then enable air and repeat.'},
gravity:{title:'Gravity & falling motion',how:'Gravity continuously accelerates the ball downward. Even at the top of the path, when vertical speed briefly becomes zero, downward acceleration remains.',real:'A ball does not stop completely at its apex: it can still have substantial horizontal speed. The same gravitational acceleration acts on a heavy and light object if other forces are neglected.',eq:'ay = −9.81 m/s² (without air)',try:'Turn on slow motion and watch the apex. The downward gravity arrow remains present while the ball keeps moving forward.'},
drag:{title:'Air resistance',how:'Drag opposes motion relative to the air. The model uses a quadratic force proportional to air density, area, drag coefficient and relative speed squared.',real:'A headwind changes relative airspeed, not gravity. Real football seams, panel geometry and surface condition change airflow; a constant drag coefficient cannot reproduce every speed regime.',eq:'D = ½ ρ Cᴅ A |v − wind|²',try:'Keep spin and wind at zero. Increase Cᴅ from 0.10 to 0.50 and compare range with the dashed no-air path.'},
spin:{title:'Sidespin & the Magnus effect',how:'A spinning ball can experience a force perpendicular to its relative airflow and spin axis. Here the vertical spin axis bends forward flight sideways; the model caps the lift coefficient.',real:'The real aerodynamic response depends on spin, speed and ball construction. Not every spinning shot bends identically. This model uses constant sidespin and does not simulate topspin, spin decay or knuckleball forces.',eq:'FMagnus ∝ CL × ½ρvrel²A',try:'At zero wind and aim, compare +300 rpm with −300 rpm. The lateral curvature should reverse.'},
wind:{title:'Wind & relative airflow',how:'The ball responds to its velocity relative to the moving air. A crosswind can produce lateral drag; a headwind or tailwind changes forward relative speed.',real:'Wind need not stay uniform over a pitch or with height. This lab uses one steady horizontal wind vector, so real gusts, turbulence and stadium effects are deliberately excluded.',eq:'vrelative = vball − vwind',try:'Set spin to zero. Try an 8 m/s crosswind, then rotate it 180°. Observe the sign of the lateral landing offset.'},
energy:{title:'Speed, energy & the kick',how:'Launch speed is the starting condition for this simulation. The ball’s kinetic energy increases with the square of speed; gravity exchanges kinetic and potential energy as it rises and falls.',real:'A real kick involves foot contact, deformation and spin generation. These happen before this model starts. Drag transfers mechanical energy into the air, so airborne motion with drag does not conserve the ball’s mechanical energy.',eq:'Ek = ½mv²;  Ep = mgh',try:'Disable atmosphere and double a modest launch speed. At the same angle, ideal range and peak height become about four times larger.'}
,collision:{title:'Obstacles & collision envelopes',how:'The same obstacle positions and dimensions are passed to both the prediction and the live ball. A swept sphere test checks the path between steps, reducing the chance of a fast shot passing through a thin wall.',real:'Training mannequins, screens and the static keeper use conservative rectangular collision envelopes. They do not move, dive, deform or bounce the ball. Goal nets are visual; the experiment stops at the first ground or obstacle contact.',eq:'Collision = swept ball path ∩ expanded obstacle',try:'Select the chicane or hurdles, then vary elevation. Watch where the green path ends and compare it with a live kick.'}};function choose(id){const d=lessons[id];$('ball-topic-title').textContent=d.title;$('ball-topic-how').textContent=d.how;$('ball-topic-real').textContent=d.real;$('ball-topic-equation').textContent=d.eq;$('ball-topic-try').textContent=d.try;document.querySelectorAll('[data-topic]').forEach(b=>{b.classList.toggle('active',b.dataset.topic===id);b.setAttribute('aria-pressed',String(b.dataset.topic===id));});}for(const [id,d]of Object.entries(lessons)){const b=document.createElement('button');b.textContent={angle:'Launch angle',gravity:'Gravity',drag:'Drag',spin:'Spin',wind:'Wind',energy:'Energy',collision:'Obstacles'}[id];b.dataset.topic=id;b.onclick=()=>choose(id);$('ball-topics').append(b);}choose('angle');

const pickRay=new T.Raycaster(),pickMouse=new T.Vector2();lab.setPick(e=>{const r=lab.canvas.getBoundingClientRect();pickMouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);pickRay.setFromCamera(pickMouse,lab.camera);const visible=o=>{let n=o;while(n){if(!n.visible)return false;n=n.parent;}return true;};const hit=pickRay.intersectObjects(pickables.filter(visible),false)[0];if(hit?.object.userData.topic){choose(hit.object.userData.topic);$('football-inspect-hint').textContent='Selected: '+lessons[hit.object.userData.topic].title;}});
const vector=new T.Vector3(),position=new T.Vector3();function arrow(a,components){vector.set(...components);const length=vector.length();a.visible=$('ball-vectors').checked&&playing&&length>.001;if(!a.visible)return;a.position.copy(position);a.setDirection(vector.divideScalar(length));a.setLength(Math.max(.15,length*.1935),.16,.08);}
update();setCamera('orbit');drawBoard();previousLine.visible=$('ball-previous').checked;new ResizeObserver(chart).observe($('trajectory-chart'));
let last=performance.now(),hud=0,clock=0,pointStep=0;
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
 if(playing&&!paused&&flight){acc+=dt*($('ball-slow').checked?.3:1);while(acc>=1/180){flight.step(1/180);acc-=1/180;if(++pointStep%3===0||flight.landed)livePoints.push({x:flight.x,y:flight.y,z:flight.z});if(flight.landed){playing=false;finishShot();break;}}}
 if(flight){const radius=$('ball-size').checked?.2475:.11;ballGroup.position.set(flight.x,flight.y+radius-.11,flight.z);halo.position.set(flight.x,.025,flight.z);if(playing&&!paused){ballGroup.rotation.y+=flight.config.spin*2*Math.PI/60*dt*($('ball-slow').checked?.3:1);ballGroup.rotation.x+=dt*3;}}
 else ballGroup.position.y=$('ball-size').checked?.2475:.11;
 if(cameraMode==='follow'&&!placing)lab.target.set(ballGroup.position.x,Math.max(.8,ballGroup.position.y),ballGroup.position.z);
 flags.forEach((flag,index)=>{flag.rotation.y=cfg.windDirection*Math.PI/180+Math.PI/2;const a=flag.geometry.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j);a.setZ(j,Math.sin(clock*4+x*15+index)*.035*(cfg.air?cfg.wind:0)/3*(x+.24));}a.needsUpdate=true;});
 position.copy(ballGroup.position);arrow(gravityArrow,[0,-9.81,0]);arrow(dragArrow,flight?.forces.drag||[0,0,0]);arrow(spinArrow,flight?.forces.magnus||[0,0,0]);lab.render(dt);hud+=dt;
 if(hud>.08){hud=0;if(flight){$('ball-clock').textContent='t = '+flight.time.toFixed(2)+' s';$('live-speed').textContent=Math.hypot(flight.vx,flight.vy,flight.vz).toFixed(1);$('live-height').textContent=Math.max(0,flight.y-.11).toFixed(2);}}
}
requestAnimationFrame(loop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){paused=true;$('ball-pause').textContent='Resume';$('ball-state').textContent='Shot paused';}});
})();
