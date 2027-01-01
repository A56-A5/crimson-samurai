/* turns a map block into voxel scenery */
const scenes=[];
function rects(grid,ch){const used=new Set(),out=[];
  for(let r=0;r<15;r++)for(let c=0;c<15;c++){if(grid[r][c]!==ch||used.has(r*15+c))continue;let w=1,h=1;
    while(grid[r][c+w]===ch&&!used.has(r*15+c+w))w++;
    grow:while(r+h<15){for(let k=0;k<w;k++)if(grid[r+h][c+k]!==ch)break grow;h++}
    for(let a=0;a<h;a++)for(let b=0;b<w;b++)used.add((r+a)*15+c+b);out.push([c*3,r*3,w*3,h*3])}
  return out}
function buildScene(i){
  if(scenes[i])return scenes[i];
  const A=AREAS[i],R_=REGIONS[i/3|0],[ox,oz]=origin(i),snow=R_.theme==='snow',night=R_.theme==='bamboo',burnt=i===0;
  const root=new THREE.Group(),roofs=[],lamps_=[],add=(to=root)=>{const g=bake();to.add(g);return g};LEAF=RED_LEAF;
  const grass=snow?['#ffffff','#e6ecf3','#d3dde8']:night?['#5d6f42','#738650','#8a9a5c']:burnt?['#b9a48a','#8f7d6c','#d8c3a2']:['#ecd2b0','#e0bd98','#f6e3c6','#cfa888'];
  const road=snow?['#9aa3b3','#8a92a2']:['#a99b8f','#93867e','#bcae9f'],roofC=snow?'#f4f7fb':night?'#2c3350':'#3d4252';
  A.grid.forEach((row,r)=>row.forEach((c,k)=>{const x=k*3+1.5,z=r*3+1.5,J=()=>rnd(-1.3,1.3);
    if('.senkm'.includes(c))for(let n=0;n<(snow?7:13);n++){const h=rnd(.05,snow?.13:.28);put(pick(grass),x+J(),h/2,z+J(),snow?.13:.05,h,snow?.13:.05)}
    if(c==='='||c==='G'){const wet=row[k-1]==='~'||row[k+1]==='~';
      if(wet){for(let d=-1.4;d<1.5;d+=.4)put(pick(['#6b4a32','#7d5a3c']),x,.08,z+d,3,.1,.34);for(const s of [-1.45,1.45]){put('#8d1420',x+s,.75,z,.14,.14,3);for(const d of [-1.2,0,1.2])put('#8d1420',x+s,.4,z+d,.18,.8,.18)}}
      else for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)put(pick(road),x+a+rnd(-.06,.06),.03,z+b+rnd(-.06,.06),.92,.06,.92)}
    if(c==='~'){for(let n=0;n<9;n++)put(pick(snow?['#a9d3e8','#bfe0f0']:night?['#27406b','#35558a','#6f8fc4']:['#5f8fb0','#7aa8c4']),x+rnd(-1,1),.02+rnd(0,.02),z+rnd(-1,1),rnd(.9,1.7),.02,rnd(.5,1.2))}
    if(c==='f'){for(let a=-1.2;a<1.3;a+=.6)for(let b=-1.2;b<1.3;b+=.4)put(pick(['#c9a24e','#e0bd63']),x+a,rnd(.2,.35),z+b,.08,rnd(.4,.7),.08);put('#6b4a32',x,.05,z,3,.08,3)}
    if(c==='T'){if((k+r)%2&&rnd(0,1)<.65){return}
      if(night){for(let n=0;n<4;n++){const bx=x+J(),bz=z+J(),h=rnd(4,7);for(let y=0;y<h;y+=.7){put(pick(['#5f7d32','#6f8f3a']),bx,y+.32,bz,.2,.64,.2);put('#b5bd6a',bx,y+.68,bz,.26,.06,.26)}for(let l=0;l<7;l++)put('#6a8434',bx+rnd(-.8,.8),h-rnd(0,1.6),bz+rnd(-.8,.8),.4,.08,.16)}}
      else if(snow){put('#3a2622',x,.6,z,.4,1.2,.4);for(let l=0;l<5;l++){const w=2.8-l*.52;put(l%2?'#2f534c':'#24423f',x,1.2+l*.62,z,w,.42,w);put('#eef3f8',x,1.46+l*.62,z,w*.8,.12,w*.8)}}
      else if(burnt){put('#231719',x,1.4,z,.34,2.8,.34);put('#231719',x+.5,2.3,z,1,.18,.18);put('#231719',x-.4,1.7,z+.2,.8,.16,.16)}
      else{limb([x,0,z],[x,2,z],.4);puff(x,2.9,z,1.15)}}
    if(c==='#'){put('#d9c7a6',x,.9,z,3,1.8,3);put('#5a3a30',x,.25,z,3.05,.5,3.05);put(roofC,x,1.9,z,3.3,.24,3.3);put(roofC,x,2.1,z,2,.2,2)}
    if(c==='g'){for(const [a,b] of [[-.7,-.5],[.7,.4]]){put('#77717c',x+a,.55,z+b,.55,1.1,.25);put('#8f8994',x+a,1.15,z+b,.7,.14,.34);put('#a3101f',x+a+.5,.15,z+b+.4,.12,.3,.12)}}
    if(c==='c'){for(const [a,y,b,s] of [[-.5,.55,-.4,1.1],[.7,.45,.5,.9],[-.4,1.45,-.3,.7]]){put('#8a5f3c',x+a,y,z+b,s);put('#5a3a22',x+a,y,z+b,s+.04,.12,s+.04)}}
    if(c==='l'){lamps_.push([ox+x,oz+z]);put('#726670',x,.5,z,.3,1,.3);put('#ffd489',x,1.2,z,.42,.4,.42);put('#4d3f4b',x,1.52,z,.75,.18,.75)}
    if(c==='b'){put('#3a2626',x,2,z,.16,4,.16);put('#a3101f',x+.55,2.8,z,.95,2,.08);put('#f6e6c8',x+.55,2.9,z,.45,.45,.1)}
    if(c==='m'){put('#e9dccb',x,.5,z,.5,.04,.38);put('#a3101f',x,.54,z,.1,.04,.4);put('#726670',x,.24,z,.4,.46,.4)}
    if(c==='s'){put('#8b7a80',x,.1,z,2.4,.2,2.4);for(const s of [-1,1])put('#a3101f',x+s,1.3,z-1,.22,2.4,.22);put('#2a1418',x,2.55,z-1,2.9,.22,.32);put('#a3101f',x,2.15,z-1,2.4,.14,.18);put('#4d3f4b',x,.5,z-1,.7,.6,.6);lamps_.push([ox+x,oz+z-1])}
  }));
  add();
  /* houses, ruins and pagodas: each is its own group, so a roof between you and the camera can be lifted away */
  for(const ch of 'HRP')for(const [x,z,w,d] of rects(A.grid,ch)){const cx=x+w/2,cz=z+d/2;
    if(ch==='R'){for(let n=0;n<w*d*.9;n++){const px=rnd(x+.3,x+w-.3),pz=rnd(z+.3,z+d-.3),edge=px<x+.8||px>x+w-.8||pz<z+.8||pz>z+d-.8,h=edge?rnd(.3,2.2):rnd(.08,.5);put(pick(['#2a1c1c','#3d2a26','#55403a','#1c1214']),px,h/2,pz,edge?.35:rnd(.2,1),h,edge?.35:rnd(.2,.5))}
      for(const [a,b] of [[x+.4,z+.4],[x+w-.4,z+d-.4]])put('#1c1214',a,1.6,b,.4,3.2,.4);for(let n=0;n<5;n++)put('#ff7a2a',rnd(x,x+w),.12,rnd(z,z+d),.14);add();continue}
    const tiers=ch==='P'?3:1;put('#6f5f69',cx,.2,cz,w-.1,.4,d-.1);put(ch==='P'?'#8d1420':'#6b4a32',cx,1.3,cz,w-.8,2,d-.8);
    for(let a=x+1;a<x+w-.6;a+=1.5){put('#ffd489',a,1.35,z+d-.38,.75,.9,.08);put('#3a2626',a,1.35,z+d-.33,.06,.9,.06);put('#3a2626',a,1.35,z+d-.33,.75,.06,.06)}
    put('#2a1418',cx,.9,z+d-.36,1.1,1.6,.1);add();
    const top=new THREE.Group();for(let t=0;t<tiers;t++){const s=1-t*.22,y=2.4+t*2.1;
      if(t){put('#8d1420',cx,y-.4,cz,(w-1.6)*s,1.2,(d-1.6)*s);put('#ffd489',cx,y-.4,cz+(d-1.6)*s/2+.02,1,.6,.06)}
      for(let l=0;l<4;l++)put(roofC,cx,y+.15+l*.34+(t?.35:0),cz,(w+.6)*s-l*.7,.34,Math.max(.5,(d+.6)*s-l*1.5));
      for(const a of [-1,1])for(const b of [-1,1])put('#2a1418',cx+a*(w+.6)*s/2,y+.35+(t?.35:0),cz+b*(d+.6)*s/2,.4,.3,.4)}
    add(top);root.add(top);roofs.push({x:ox+cx,z:oz+cz,r:Math.max(w,d)/2,top})}
  const flames=A.find('s').map(([x,z])=>{const f=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#ffb340'}));f.scale.set(.3,.42,.3);f.position.set(x-ox,1.05,z-oz-.9);root.add(f);return f});
  const gate=new THREE.Group();for(const [x,z] of A.find('G')){for(let s=-1.3;s<1.5;s+=.5){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#d4283a'}));m.scale.set(.16,3.2,.16);m.position.set(x-ox+s,1.6,z-oz);gate.add(m)}}root.add(gate);
  root.position.set(ox,0,oz);scene.add(root);
  root.traverse(o=>{if(o.isInstancedMesh&&o.material.color.getHexString()==='ffd489'){o.material.emissive.set('#ffa640');o.material.emissiveIntensity=R_.time==='day'?.35:1}});
  return scenes[i]={root,roofs,lamps:lamps_,flame:flames[0],gate}}
