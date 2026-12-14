/* Procedural scenery: no external textures or model downloads. */
window.DronePark=function(T,world,colliders,renderer){
  const courses=[
    {name:'Pilot foundations',subtitle:'3 gates · low altitude · 65 m route',start:[0,0],end:[0,-46],gates:[[0,4.6,-12],[9,5.6,-24],[-3,3.6,-36]]},
    {name:'Hangar slalom',subtitle:'6 gates · industrial park · 520 m route',start:[55,20],end:[165,-390],gates:[[50,7,-70],[80,12,-125],[126,16,-180],[170,12,-245],[220,9,-300],[170,6,-360]]},
    {name:'Reservoir traverse',subtitle:'6 gates · open water · 630 m route',start:[-70,20],end:[-110,-530],gates:[[-70,9,-70],[-150,14,-150],[-230,20,-230],[-245,16,-340],[-180,12,-430],[-110,7,-500]]},
    {name:'Endurance expedition',subtitle:'6 gates · entire valley · 800 m route',start:[0,35],end:[0,-700],gates:[[0,12,-80],[35,20,-180],[-20,24,-290],[40,30,-410],[-25,18,-535],[0,10,-650]]}
  ];
  let seed=421;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),material=(color,roughness=.8,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const asphalt=material('#414746'),stone=material('#7a7c73'),metal=material('#87918e',.6,.5),dark=material('#273c42'),wood=material('#6a5947'),leaves=material('#3b5946'),silver=material('#c2cbc5',.4,.7),orange=material('#cf8b4e'),glass=material('#30535b',.22,.55),yellow=material('#d2ba69');
  function texture(tint){const n=256,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=140+rand()*65+12*Math.sin(x*.2)*Math.sin(y*.19);data.set([v*tint[0],v*tint[1],v*tint[2],255],(y*n+x)*4);}const tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(120,120);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;}
  const groundMap=texture([.78,.88,.65]),groundMaterial=new T.MeshStandardMaterial({color:'#819078',map:groundMap,bumpMap:groundMap,bumpScale:.1,roughness:1});
  const ground=new T.Mesh(new T.PlaneGeometry(1400,1600),groundMaterial);ground.rotation.x=-Math.PI/2;ground.position.set(0,-.065,-280);ground.receiveShadow=true;world.add(ground);
  const rockGeo=new T.PlaneGeometry(2300,2600,120,140);rockGeo.rotateX(-Math.PI/2);const pos=rockGeo.attributes.position,color=new Float32Array(pos.count*3),c=new T.Color();
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i)-280,edge=Math.max(Math.abs(x)-420,Math.abs(z+280)-540,0),h=Math.max(0,edge)*(.33+.10*Math.sin(z*.012))+(Math.sin(x*.012)*Math.sin(z*.013)+1)*Math.min(1,edge/100)*36;pos.setY(i,h-.12);c.set(h>150?'#aaa99b':h>55?'#777c67':'#64755c');color.set([c.r,c.g,c.b],i*3);}rockGeo.setAttribute('color',new T.BufferAttribute(color,3));rockGeo.computeVertexNormals();const mountains=new T.Mesh(rockGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));mountains.position.z=-280;mountains.receiveShadow=true;world.add(mountains);
  const batches=new Map(),unitBox=new T.BoxGeometry(1,1,1),dummy=new T.Object3D();
  function batch(geo,mat,x,y,z,sx=1,sy=1,sz=1,rotation=0){let item=batches.get(geo.uuid+mat.uuid);if(!item){item={geo,mat,points:[]};batches.set(geo.uuid+mat.uuid,item);}item.points.push([x,y,z,sx,sy,sz,rotation]);}
  function box(x,y,z,w,h,d,mat,solid=false){batch(unitBox,mat,x,y,z,w,h,d);if(solid)colliders.push({type:'box',x,y,z,w,h,d});}
  function road(x,z,w,d){box(x,-.018,z,w,.045,d,asphalt);for(let v=-d/2+3;v<d/2;v+=12)box(x,.012,z+v,.16,.025,5,yellow);}
  road(100,-275,10,820);road(-110,-320,9,740);road(-5,-560,220,10);road(-5,65,220,10);
  // Industrial district: ribbed hangars, loading docks, roof trusses and equipment.
  for(const [i,x,z,w,d,h] of [[0,150,-85,30,38,15],[1,225,-140,34,46,20],[2,125,-320,28,34,13],[3,280,-245,30,56,18],[4,255,-425,38,42,15]]){
    box(x,h/2,z,w,h,d,metal,true);box(x,h+.1,z,w+1,.35,d+1,dark);
    for(let y=3;y<h-2;y+=3)for(let a=-w/2+3;a<w/2;a+=5)box(x+a,y,z+d/2+.03,3.4,1.5,.08,glass);
    for(let k=0;k<d/2;k++)box(x+w/2+.04,h/2,z-d/2+k*2,.08,h, .08,silver);
    box(x,h*.32,z-d/2-.035,w*.58,h*.64,.12,dark);for(let a=-w*.29;a<w*.29;a+=2)box(x+a,h*.32,z-d/2-.12,.06,h*.64,.07,silver);
    box(x, .1,z-d/2-5,w+5,.18,10,asphalt);
    for(let p=0;p<5;p++)box(x-w/2+3+p*5,h+.4,z,3,.25,d*.65,glass);
    sign('HANGAR '+String(i+1).padStart(2,'0'),x,h-1,z+d/2+.09,8,1.2);
  }
  for(let i=0;i<44;i++){const x=160+rand()*145,z=-460-rand()*120,h=1.5+rand()*3;box(x,h/2,z,3,h,5,i%3?orange:dark,true);box(x,h+.05,z,3.1,.1,5.1,metal);}
  // Field structures stay away from each marked route.
  function nearRoute(x,z,gap=13){for(const course of courses){const points=[course.start,...course.gates.map(g=>[g[0],g[2]]),course.end];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<gap)return true;}}return false;}
  const treeCount=window.FieldworkGraphics?.budget(240,650,1000)??650,trunkGeo=new T.CylinderGeometry(.4,.7,1,7),crownGeo=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<treeCount;i++){let x,z;do{x=rand()*700-350;z=rand()*840-720;}while(nearRoute(x,z)||x>140&&z>40||x>105&&z<-45||x<-155&&z<-180&&z>-440||Math.abs(x-100)<8||Math.abs(x+110)<8);const h=6+rand()*8;batch(trunkGeo,wood,x,h*.23,z,1,h*.46,1);colliders.push({type:'box',x,y:h*.23,z,w:1.2,h:h*.46,d:1.2});for(let k=0;k<3;k++){const r=(3-k*.6)*(1+rand()*.3);batch(crownGeo,leaves,x+(rand()-.5),h*.48+k*1.8,z,r,r*1.25,r,rand()*6); }colliders.push({type:'sphere',x,y:h*.65,z,r:3.5});}
  const grassGeo=new T.PlaneGeometry(.3,1),grass=material('#61714f');grass.side=T.DoubleSide;for(let i=0,n=window.FieldworkGraphics?.budget(1000,5000,9000)??5000;i<n;i++){const x=rand()*700-350,z=rand()*840-720;if(nearRoute(x,z,7)||x>140&&z>40||x>105&&z<-45||x<-155&&z<-180&&z>-440)continue;batch(grassGeo,grass,x,.12,z,1,.2+rand()*.65,1,rand()*6.28);}
  // Water is visual; striking it ends the flight, like any other ground contact.
  const water=new T.Mesh(new T.PlaneGeometry(145,250,30,45),new T.MeshStandardMaterial({color:'#395f65',roughness:.23,metalness:.5,transparent:true,opacity:.9}));water.rotation.x=-Math.PI/2;water.position.set(-245,.02,-315);water.receiveShadow=true;world.add(water);
  const waterPosition=water.geometry.attributes.position;const waterBase=waterPosition.array.slice();
  for(let i=0;i<95;i++){const a=rand()*Math.PI*2,x=-245+Math.cos(a)*(75+rand()*7),z=-315+Math.sin(a)*(130+rand()*6),r=1+rand()*2;batch(crownGeo,stone,x,r*.4,z,r*1.5,r*.7,r,rand()*6);colliders.push({type:'sphere',x,y:r*.4,z,r:r*.85});}
  for(let z=-370;z<=-270;z+=8)box(-166,.45,z,4,.8,6,wood,true);
  const turbineRotors=[];
  for(const [x,z]of [[295,35],[310,-55],[320,-650],[-305,-620]]){const tower=new T.Mesh(new T.CylinderGeometry(.7,1.7,48,12),silver);tower.position.set(x,24,z);tower.castShadow=true;world.add(tower);colliders.push({type:'box',x,y:24,z,w:3,h:48,d:3});box(x,48,z,3,2.2,5,metal,true);const rotor=new T.Group();rotor.position.set(x,48,z+3);world.add(rotor);for(let k=0;k<3;k++){const blade=new T.Mesh(new T.BoxGeometry(1.1,19,.28),silver);blade.position.set(Math.sin(k*2.094)*10,Math.cos(k*2.094)*10,0);blade.rotation.z=-k*2.094;rotor.add(blade);}turbineRotors.push(rotor);colliders.push({type:'sphere',x,y:48,z:z+3,r:20});}
  for(let x=-360;x<=360;x+=24){box(x,.6,160,.2,1.2,.2,orange);box(x,.6,-740,.2,1.2,.2,orange);}for(let z=-740;z<=160;z+=24){box(-360,.6,z,.2,1.2,.2,orange);box(360,.6,z,.2,1.2,.2,orange);}
  function sign(text,x,y,z,w,h){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#172c31';ctx.fillRect(0,0,512,96);ctx.fillStyle='#e1dcc3';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,60);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));o.position.set(x,y,z);world.add(o);}
  sign('FIELDWORK / AVIATION PARK',0,3,8,13,2.4);sign('RESERVOIR',-150,3,-190,10,2);sign('EXPEDITION / NORTH',0,3,-705,12,2);
  for(const item of batches.values()){const mesh=new T.InstancedMesh(item.geo,item.mat,item.points.length);item.points.forEach((p,i)=>{dummy.position.set(...p.slice(0,3));dummy.scale.set(...p.slice(3,6));dummy.rotation.set(0,p[6],0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.castShadow=item.geo!==grassGeo;mesh.receiveShadow=true;mesh.computeBoundingSphere();world.add(mesh);}
  const rainGeo=new T.BufferGeometry(),rainArray=new Float32Array(900*6);for(let i=0;i<900;i++){const x=rand()*100-50,y=rand()*50,z=rand()*100-50;rainArray.set([x,y,z,x-.3,y-1.3,z],i*6);}rainGeo.setAttribute('position',new T.BufferAttribute(rainArray,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:'#c5e0ea',transparent:true,opacity:.38}));rain.visible=false;world.add(rain);
  return {courses,water,update(dt,model,weather){for(const rotor of turbineRotors)rotor.rotation.z+=dt*.22;for(let i=0;i<waterPosition.count;i++){const x=waterBase[i*3],y=waterBase[i*3+1];waterPosition.setZ(i,Math.sin(x*.28+model.time*1.5)*.045+Math.cos(y*.21+model.time)*.025);}waterPosition.needsUpdate=true;rain.visible=weather==='rain';rain.position.set(model.x,model.y-10,model.z);if(rain.visible){for(let i=0;i<900;i++){const j=i*6;rainArray[j+1]-=dt*22;if(rainArray[j+1]<0)rainArray[j+1]=50;rainArray[j+4]=rainArray[j+1]-1.3;}rainGeo.attributes.position.needsUpdate=true;}},isWater(x,z){return Math.abs(x+245)<72.5&&Math.abs(z+315)<125;}};
};
