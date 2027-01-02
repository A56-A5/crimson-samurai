/* turns a map block into voxel scenery */
const scenes=[];
function rects(grid,ch){const used=new Set(),out=[];
  for(let r=0;r<15;r++)for(let c=0;c<15;c++){if(grid[r][c]!==ch||used.has(r*15+c))continue;let w=1,h=1;
    while(grid[r][c+w]===ch&&!used.has(r*15+c+w))w++;
    grow:while(r+h<15){for(let k=0;k<w;k++)if(grid[r+h][c+k]!==ch)break grow;h++}
    for(let a=0;a<h;a++)for(let b=0;b<w;b++)used.add((r+a)*15+c+b);out.push([c*3,r*3,w*3,h*3])}
  return out}
/* a solid-looking box made only of its outer cubes; colour may depend on the cell */
function shell(col,x0,y0,z0,w,h,d,v){const nx=Math.max(1,Math.round(w/v)),ny=Math.max(1,Math.round(h/v)),nz=Math.max(1,Math.round(d/v));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){if(i&&i<nx-1&&k&&k<nz-1&&j<ny-1)continue;
    cube(typeof col==='function'?col(i,j,k,nx,nz):pick(col),x0+(i+.5)*v,y0+(j+.5)*v,z0+(k+.5)*v,v)}}
/* stepped tile roof with lifted corners */
function roof(cols,cx,y,cz,w,d,v){for(let l=0;l<5;l++){const W=w-l*v*2.2,D=d-l*v*3;if(W<v||D<v)break;
  shell(cols,cx-W/2,y+l*v,cz-D/2,W,v,D,v);for(const a of [-1,1])for(const b of [-1,1])if(!l){cube('#d9a441',cx+a*W/2,y+v*1.5,cz+b*D/2,v)}}}
function buildScene(i){
  if(scenes[i])return scenes[i];
  const A=AREAS[i],R_=REGIONS[i/3|0],[ox,oz]=origin(i),snow=R_.theme==='snow',night=R_.theme==='bamboo',burnt=i===0;
  const root=new THREE.Group(),roofs=[],lamps_=[],add=(to=root)=>{const g=bake();to.add(g);return g},V=.3*LOD,F_=.46*LOD;cells=new Set();
  const ground=snow?['#8c9db6','#9fb0c8','#b4c3d8']:night?['#35422a','#445231','#55633a']:burnt?['#453a36','#564841','#665650']:['#5a4130','#6b4d38','#7a5b41'];
  const o=[ox*.41,oz*.53];
  for(let x=F_/2;x<45;x+=F_)for(let z=F_/2;z<45;z+=F_){const n=Math.sin((x+o[0])*.41)+Math.sin((z+o[1])*.53)+rnd(-1.1,1.1);put(ground[n>.9?2:n>-.6?1:0],x,rnd(-.07,-.04),z,F_*.97,.12,F_*.97)}
  add();
  const grass=snow?['#8a7355','#a8926c']:night?['#5f8a34','#7fa63f','#a4bd52']:burnt?['#8f7d6c','#b9a48a']:['#6f7f35','#8f9a45','#a9a352'];
  const leaves=snow?['#ffffff','#f4f8fc']:night?['#c9a752','#e0c478']:burnt?['#d8c3a2','#6b5a52']:['#d98c5a','#eaa970','#c26a45'];
  const road=snow?['#7d879a','#8f99ab','#a1abbb']:['#8d8078','#a4968b','#b9ab9d'],roofC=snow?['#f4f8fc','#dbe5ef']:night?['#232a45','#2f385a']:['#333848','#444a5e'];
  const plaster=['#d9c7a6','#cdb996'],timber='#4a2f22';
  A.grid.forEach((row,r)=>row.forEach((c,k)=>{const x=k*3+1.5,z=r*3+1.5,J=()=>rnd(-1.3,1.3);
    if('.senkmT'.includes(c)){for(let n=0;n<3*THIN;n++){const X=x+J(),Z=z+J();for(let q=5;q>0;q--){const col=pick(grass);for(let h=rnd(1,3.6)|0;h>0;h--)cube(col,X+rnd(-.3,.3),h*.09,Z+rnd(-.3,.3),.09)}}
      if(Math.random()<.35){const col=pick(leaves),X=x+J(),Z=z+J();for(let q=rnd(4,14)*THIN;q>0;q--)cube(col,X+rnd(-.6,.6),.06,Z+rnd(-.6,.6),.15)}}
    if(c==='='||c==='G'){const wet=row[k-1]==='~'||row[k+1]==='~';
      if(wet){for(let d=-1.4;d<1.5;d+=.4)for(let a=-1.4;a<1.5;a+=.4)put(pick(['#5a3c28','#6b4a32','#7d5a3c']),x+a,.07,z+d,.38,.12,.36);
        for(const s of [-1.45,1.45]){shell(WOOD,x+s-.1,.65,z-1.5,.2,.2,3,.2);for(const d of [-1.2,0,1.2])shell(WOOD,x+s-.1,0,z+d-.1,.2,.8,.2,.2)}}
      else for(let a=-1.25;a<1.4;a+=.5)for(let b=-1.25;b<1.4;b+=.5)if(Math.random()<.88)put(pick(road),x+a+rnd(-.05,.05),rnd(0,.03),z+b+rnd(-.05,.05),.44,.07,.44)}
    if(c==='~'){for(let a=-1.25;a<1.4;a+=.5)for(let b=-1.25;b<1.4;b+=.5)put(pick(snow?['#6fa6cc','#86bcdc','#a9d3e8']:night?['#1f3358','#27406b','#35558a']:['#3f6f92','#4f82a6','#5f8fb0']),x+a,.01+rnd(0,.04),z+b,.5,.05,.5)}
    if(c==='f'){for(let a=-1.2;a<1.3;a+=.6)for(let b=-1.2;b<1.3;b+=.4){const h=rnd(3,6)|0;for(let q=0;q<h;q++)cube(q>h-3?'#e0bd63':'#8f8a3a',x+a,.07+q*.13,z+b,.13)}}
    if(c==='T'){if((k+r)%2&&rnd(0,1)<.65)return;
      if(night){for(let n=0;n<3;n++){const bx=x+J(),bz=z+J(),h=rnd(4,6.5),col=pick(['#53752b','#6b8f34','#85a743']);let q=0;for(let y=.12;y<h;y+=.24,q++)cube(q%4===3?'#c3cc78':col,bx,y,bz,.24);
        clump(bx,h,bz,.6,['#274a24','#3f6428','#5f8a34','#9cbc4a'],.26,.6)}}
      else if(snow){wood([x,0,z],[x,3.4,z],.22,.06,V);for(let l=0;l<5;l++){const w=2.5-l*.46,y=1.1+l*.55;shell(['#1c3a3a','#27504a'],x-w/2,y,z-w/2,w,V,w,V);
        shell(['#f4f8fc','#dbe5ef'],x-w*.36,y+V,z-w*.36,w*.72,V*.8,w*.72,V)}}
      else if(burnt){const T_=[x+rnd(-.3,.3),rnd(2.2,3.2),z];wood([x,0,z],T_,.24,.08,.18);for(const s of [-1,1])wood([x,rnd(1.2,2),z],[x+s*rnd(.5,1),rnd(2,2.8),z+rnd(-.5,.5)],.1,.05,.18)}
      else{wood([x,0,z],[x,2,z],.28,.18,.22);for(let n=0;n<4;n++)clump(x+rnd(-.8,.8),rnd(2.3,3.3),z+rnd(-.8,.8),rnd(.6,.85),CRIMSON,.24)}}
    if(c==='#'){shell((i_,j)=>j<2?pick(STONE):pick(plaster),x-1.5,0,z-1.5,3,1.8,3,V);shell(roofC,x-1.65,1.8,z-1.65,3.3,V,3.3,V);shell(roofC,x-1,1.8+V,z-1,2,V,2,V)}
    if(c==='g'){for(const [a,b] of [[-.7,-.5],[.7,.4]]){shell(STONE,x+a-.28,0,z+b-.14,.56,1.12,.28,.14);shell(STONE,x+a-.35,1.12,z+b-.21,.7,.14,.42,.14);cube(pick(MOSS),x+a,1.3,z+b,.14);cube('#a3101f',x+a+.5,.1,z+b+.4,.14)}}
    if(c==='c'){for(const [a,y,b,s_] of [[-.5,0,-.4,1.1],[.7,0,.5,.9],[-.4,1.1,-.3,.7]])shell((p,j,q,nx,nz)=>(p===0||p===nx-1)&&(q===0||q===nz-1)||j===0?'#5a3a22':pick(['#8a5f3c','#a07048']),x+a-s_/2,y,z+b-s_/2,s_,s_,s_,.18)}
    if(c==='l'){lamps_.push([ox+x,oz+z]);shell(STONE,x-.28,0,z-.28,.56,.14,.56,.14);shell(STONE,x-.07,.14,z-.07,.14,.84,.14,.14);shell(['#ffd489'],x-.21,.98,z-.21,.42,.42,.42,.14);shell(['#4d3f4b'],x-.42,1.4,z-.42,.84,.14,.84,.14);shell(['#4d3f4b'],x-.21,1.54,z-.21,.42,.14,.42,.14)}
    if(c==='b'){shell([timber],x-.08,0,z-.08,.16,4,.16,.16);shell((p,j)=>p>1&&p<5&&j>4&&j<8?'#f6e6c8':pick(WOOD),x+.08,1.8,z-.08,1.12,2.08,.16,.16)}
    if(c==='m'){shell(STONE,x-.24,0,z-.24,.48,.48,.48,.12);shell(['#e9dccb'],x-.24,.48,z-.18,.48,.12,.36,.12);cube('#a3101f',x,.66,z,.12)}
    if(c==='s'){shell([...STONE,...MOSS.slice(0,1)],x-1.2,0,z-1.2,2.4,.2,2.4,.2);for(const s_ of [-1,1])shell(WOOD,x+s_-.1,.2,z-1.1,.2,2.4,.2,.2);shell(['#2a1418'],x-1.5,2.6,z-1.1,3,.2,.4,.2);shell(WOOD,x-1.2,2.2,z-1.1,2.4,.2,.2,.2);shell(['#4d3f4b'],x-.3,.2,z-1.3,.6,.6,.6,.2);lamps_.push([ox+x,oz+z-1])}
  }));
  add();
  /* houses, ruins and pagodas: each is its own group, so a roof between you and the camera can be lifted away */
  for(const ch of 'HRP')for(const [x,z,w,d] of rects(A.grid,ch)){const cx=x+w/2,cz=z+d/2;
    if(ch==='R'){for(let px=x+.2;px<x+w;px+=V)for(let pz=z+.2;pz<z+d;pz+=V){const edge=px<x+.6||px>x+w-.6||pz<z+.6||pz>z+d-.6;if(!edge&&Math.random()>.12)continue;
        const h=edge?Math.max(0,Math.sin(px*1.7)+Math.sin(pz*2.3)+rnd(-.5,.9))*1.1:rnd(.1,.4);for(let y=V/2;y<h;y+=V)cube(pick(['#2a1c1c','#3d2a26','#55403a','#1c1214']),px,y,pz,V)}
      for(const [a,b] of [[x+.4,z+.4],[x+w-.4,z+d-.4]])wood([a,0,b],[a,3.2,b],.2,.14,.2);for(let n=0;n<14;n++)cube('#ff7a2a',rnd(x,x+w),.08,rnd(z,z+d),.14);add();continue}
    const tiers=ch==='P'?3:1,wall=ch==='P'?WOOD:plaster;
    shell(STONE,x+.1,0,z+.1,w-.2,.4,d-.2,V);
    /* timber frame, lit paper windows and a door on the front face */
    shell((p,j,q,nx,nz)=>{const front=q===nz-1,mid=Math.abs(p-(nx-1)/2)<2;if((p===0||p===nx-1)&&(q===0||front)||j===Math.round(2/V)-1||p%5===0&&front)return timber;
      if(front&&mid&&j<4)return '#2a1418';if(front&&j>1&&j<5&&p%5>1&&p%5<5)return '#ffd489';return pick(wall)},x+.4,.4,z+.4,w-.8,2,d-.8,V);add();
    const top=new THREE.Group();for(let t=0;t<tiers;t++){const s_=1-t*.22,y=2.4+t*2.1;
      if(t)shell((p,j,q)=>p%4===2&&j>0&&j<3?'#ffd489':pick(WOOD),cx-(w-1.6)*s_/2,y-1,cz-(d-1.6)*s_/2,(w-1.6)*s_,1.4,(d-1.6)*s_,V);
      roof(roofC,cx,y+(t?.35:0),cz,(w+.6)*s_,(d+.6)*s_,V)}
    add(top);root.add(top);roofs.push({x:ox+cx,z:oz+cz,r:Math.max(w,d)/2,top})}
  cells.clear();
  const flames=A.find('s').map(([x,z])=>{const f=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#ffb340'}));f.scale.set(.3,.42,.3);f.position.set(x-ox,1.05,z-oz-.9);root.add(f);return f});
  const gate=new THREE.Group();for(const [x,z] of A.find('G')){for(let s=-1.3;s<1.5;s+=.5){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#d4283a'}));m.scale.set(.16,3.2,.16);m.position.set(x-ox+s,1.6,z-oz);gate.add(m)}}root.add(gate);
  root.position.set(ox,0,oz);scene.add(root);
  root.traverse(o=>{if(o.isInstancedMesh&&o.material.color.getHexString()==='ffd489'){o.material.emissive.set('#ffa640');o.material.emissiveIntensity=R_.time==='day'?.35:1}});
  return scenes[i]={root,roofs,lamps:lamps_,flame:flames[0],gate}}
