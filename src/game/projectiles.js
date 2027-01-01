/* arrows */
let arrows=[];
function clearArrows(){for(const a of arrows)scene.remove(a.m);arrows=[]}
function shoot(f){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:f.skin==='genkai'?'#ff9a2a':f.skin==='tsukiko'?'#cfe0ff':'#3a1a12'}));(f.skin==='tsukiko'||f.skin==='genkai')?m.scale.set(.28,.28,.5):m.scale.set(.07,.07,1);m.position.set(f.x+f.fx,1.3,f.z+f.fz);m.lookAt(f.x+f.fx*3,1.3,f.z+f.fz*3);scene.add(m);arrows.push({m,dx:f.fx,dz:f.fz,life:1.6,dmg:f.dmg})}
function moveArrows(dt){const h=F[0];arrows=arrows.filter(a=>{a.m.position.x+=a.dx*14*dt;a.m.position.z+=a.dz*14*dt;a.life-=dt;
  if(h.state!=='dead'&&h.state!=='dash'&&Math.hypot(a.m.position.x-h.x,a.m.position.z-h.z)<.7){
    if(h.state==='block'&&h.fx*a.dx+h.fz*a.dz<-.2)sfx('block');else{h.hp-=a.dmg;set(h,'hurt',.25);sfx('hit');if(h.hp<=0)fall(h)}a.life=0}
  if(mode==='story'&&'T#HRP'.includes(tileAt(a.m.position.x,a.m.position.z)))a.life=0;
  if(a.life<=0)scene.remove(a.m);return a.life>0})}
