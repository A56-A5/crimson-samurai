/* four arenas, each rebuilt from small cubes on demand */
const MAPS={meadow:{name:'Crimson Meadow',sky:'#c5a182',bg:'#4b3a2f',petal:'#c41a22'},snow:{name:'Snow Shrine',sky:'#bcc6d1',bg:'#54637a',petal:'#ffffff'},
  bamboo:{name:'Bamboo Grove',sky:'#a7b48c',bg:'#303b2a',petal:'#9cbc4a'},sakura:{name:'Sakura Garden',sky:'#ecd3da',bg:'#6e4d5c',petal:'#ff9fbd'}};
let trees=[],built=[],arena='';
const BARK=['#3b2019','#55301f','#6e4227'],MOSS=['#4d6b2a','#6d8c35'],STONE=['#5d5a60','#77737a','#928d90'],WOOD=['#6e1018','#8d1a20','#ac2a26'];
/* a cube on a grid of size v; two cubes never share a cell */
let cells=new Set();
/* phones: bigger and fewer cubes */
const LOD=touch?1.45:1,THIN=touch?.45:1;
function cube(c,x,y,z,v){const X=Math.round(x/v),Y=Math.round(y/v),Z=Math.round(z/v),k=v+','+X+','+Y+','+Z;if(cells.has(k))return;cells.add(k);put(c,X*v,Y*v,Z*v,v*.96)}
/* a lumpy ball of cubes, shaded from the top down; only the shell is placed */
function clump(x,y,z,r,cols,v,flat=.85){v*=LOD;const n=Math.ceil(r/v),tone=rnd(-.35,.35);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++){const d=Math.hypot(i,j/flat,k)*v/r;if(d>1.05||d<.62||(d>.9&&Math.random()<.35)||y+j*v<v/2)continue;
    const l=j/n+tone+rnd(-.25,.25);cube(cols[l>.55?3:l>.05?2:l>-.5?1:0],x+i*v,y+j*v,z+k*v,v)}}
/* a straight-ish run of cubes from a to b, thick at a and thin at b */
function wood(a,b,r0,r1,v=.17){v*=LOD;const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),steps=Math.ceil(len/v);
  for(let s=0;s<=steps;s++){const t=s/steps,r=r0+(r1-r0)*t,n=Math.ceil(r/v),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
    for(let i=-n;i<=n;i++)for(let k=-n;k<=n;k++){const d=Math.hypot(i,k)*v;if(d>r+v*.4||d<r-v*1.3)continue;
      const ridge=Math.abs(Math.sin(Math.atan2(k,i)*5+y*.7));
      cube(y<1.4&&Math.random()<.22?pick(MOSS):BARK[ridge>.7?2:ridge>.3?1:0],x+i*v,y,z+k*v,v)}}}
const GREEN=['#173d33','#23574a','#35755a','#5a9a6c'],CRIMSON=['#4d0812','#7d101b','#b31b22','#dc4030'],BLOSSOM=['#a8506f','#d6789a','#f2a6bd','#ffd6e0'];
function canopy(x,z,s,cols){
  const top=[x+rnd(-.3,.3)*s,1.9*s,z];wood([x,0,z],top,.5*s,.3*s);
  for(let a=0;a<6.2;a+=1.25)wood([x,.5*s,z],[x+Math.sin(a)*1.1*s,0,z+Math.cos(a)*1.1*s],.22*s,.06);
  for(let i=0;i<5;i++){const a=i*1.256+rnd(-.3,.3);wood(top,[x+Math.sin(a)*1.9*s,rnd(2.7,3.5)*s,z+Math.cos(a)*1.9*s],.2*s,.08)}
  for(let i=0;i<46;i++){const a=i*2.4,h=1-(i+.5)/46*1.5,w=Math.sqrt(1-h*h)*rnd(.8,1.05);
    clump(x+Math.cos(a)*w*2.7*s,(3.5+h*1.7)*s,z+Math.sin(a)*w*2.7*s,rnd(.5,.78)*s,cols,.18)}}
function pine(x,z,s){wood([x,0,z],[x,5.6*s,z],.34*s,.08);
  for(let l=0;l<6;l++){const r=(2.3-l*.34)*s,y=(1.7+l*.72)*s;
    for(let a=0;a<6.28;a+=.42/Math.max(.45,r/2))for(let q=.25;q<=r;q+=.19){const e=q/r,h=y+(1-e)*.75*s+rnd(-.04,.04),X=x+Math.cos(a)*q+rnd(-.08,.08),Z=z+Math.sin(a)*q+rnd(-.08,.08);
      cube(pick(['#1c3a3a','#27504a','#33655a']),X,h-.17,Z,.17);if(Math.random()<.8-e*.45)cube(pick(['#f4f8fc','#dbe5ef']),X,h,Z,.17)}}}
function bamboo(x,z,s){for(let c=0;c<8;c++){const bx=x+rnd(-1.8,1.8),bz=z+rnd(-1.8,1.8),h=rnd(5,8.5)*s,col=pick(['#53752b','#6b8f34','#85a743']);let i=0;
  for(let y=.08;y<h;y+=.16,i++){if(i%5===4)cube('#c3cc78',bx,y,bz,.16);else{cube(col,bx,y,bz,.16);cube('#3f5a22',bx+.16,y,bz,.16)}
    if(i%5===4&&y>h*.45){const a=rnd(0,6.28);for(let k=1;k<8;k++)cube(pick(['#3f6428','#5f8a34','#9cbc4a']),bx+Math.cos(a)*k*.15,y+.2-k*k*.012,bz+Math.sin(a)*k*.15,.15)}}
  clump(bx,h,bz,.55,['#274a24','#3f6428','#5f8a34','#9cbc4a'],.15,.6)}}
/* ground: a floor of tiles in soft patches, ragged at the rim */
function floorTiles(cols){const v=.34*LOD,R0=27,o=[rnd(0,9),rnd(0,9),rnd(0,9)];
  for(let x=-R0;x<=R0;x+=v)for(let z=-R0;z<=R0;z+=v){const q=Math.hypot(x,z);if(q>R0||q>R0-4&&Math.random()<(q-R0+4)/4)continue;
    const n=Math.sin(x*.41+o[0])+Math.sin(z*.53+o[1])+Math.sin((x+z)*.29+o[2])+rnd(-1.1,1.1),h=rnd(0,.035);
    put(cols[n>1.1?2:n>-.6?1:0],x,h-.06,z,v*.97,.12,v*.97)}
  built.push(bake())}
/* runs make() at n places spread over the disc */
const scatter=(n,make,far=19)=>{for(let i=0;i<n*THIN;i++){const a=rnd(0,6.28),q=Math.sqrt(Math.random())*far;make(Math.cos(a)*q,Math.sin(a)*q)}};
const litter=(n,cols)=>scatter(n,(x,z)=>{const c=pick(cols);for(let i=rnd(5,24);i>0;i--)cube(Math.random()<.75?c:pick(cols),x+rnd(-.75,.75),.07,z+rnd(-.75,.75),.14)});
const tufts=(n,cols)=>scatter(n,(x,z)=>{for(let i=rnd(4,11);i>0;i--){const X=x+rnd(-.45,.45),Z=z+rnd(-.45,.45),c=pick(cols);for(let h=rnd(1,4.2)|0;h>0;h--)cube(c,X,h*.075,Z,.075)}});
function fern(x,z,s,cols){for(let a=rnd(0,1);a<6.2;a+=.7){const len=rnd(.8,1.15)*s;
  for(let t=.08;t<len;t+=.09){const k=t/len,y=.08+Math.sin(k*2.6)*.6*s,w=Math.sin(k*3.14)*.24*s;
    for(let side=-w;side<=w;side+=.11)cube(cols[k>.65?2:Math.abs(side)<.06?0:1],x+Math.cos(a)*t-Math.sin(a)*side,y,z+Math.sin(a)*t+Math.cos(a)*side,.11)}}}
const ferns=(n,cols)=>{for(let i=0;i<n;i++){const a=i*6.28/n+rnd(-.2,.2),q=rnd(14.6,17.5);fern(Math.sin(a)*q,Math.cos(a)*q,rnd(.9,1.4),cols)}};
const rocks=(spots,cap)=>{for(const [x,z] of spots)for(let i=0;i<4;i++){const r=i?rnd(.3,.55):.85,X=x+(i?rnd(-1.1,1.1):0),Z=z+(i?rnd(-1.1,1.1):0);
  clump(X,r*.4,Z,r,[STONE[0],STONE[0],STONE[1],STONE[2]],.15,.7);for(let k=r*r*45;k>0;k--){const a=rnd(0,6.28),q=Math.sqrt(Math.random())*r*.7;cube(pick(cap),X+Math.cos(a)*q,r*.4+Math.sqrt(r*r-q*q)*.7,Z+Math.sin(a)*q,.15)}}};
/* stone lanterns, one cube at a time; #ffd489 is what time-of-day lights up */
const slab=(c,x,y,z,half,v)=>{for(let i=-half;i<=half;i++)for(let k=-half;k<=half;k++)cube(Array.isArray(c)?pick(c):c,x+i*v,y,z+k*v,v)};
const lanterns=(r,cap)=>{for(let a=0;a<6.2;a+=.785){const v=.14,x=Math.round(Math.sin(a)*r/v)*v,z=Math.round(Math.cos(a)*r/v)*v;lampSpots.push([x,z]);
  slab(STONE,x,v,z,2,v);for(let i=2;i<7;i++)slab(STONE,x,i*v,z,0,v);slab(STONE,x,7*v,z,2,v);
  slab('#ffd489',x,8*v,z,1,v);slab('#ffd489',x,9*v,z,1,v);slab('#3a2f3a',x,10*v,z,3,v);slab(cap,x,11*v,z,2,v);slab(cap,x,12*v,z,1,v);slab(cap,x,13*v,z,0,v)}};
function gate(z,cap){const v=.2;
  for(const x of [-2,2]){for(let y=v/2;y<3.8;y+=v)for(const i of [-v/2,v/2])for(const k of [-v/2,v/2])cube(pick(WOOD),x+i,y,z+k,v);
    for(let i=-2;i<3;i++)for(let k=-2;k<3;k++){cube(pick(STONE),x+i*v,v/2,z+k*v,v)}}
  for(let x=-3.4;x<=3.4;x+=v){const lift=Math.max(0,Math.abs(x)-1.8)**2*.22;
    for(const k of [-v,0,v]){cube('#2a1418',x,3.9+lift,z+k,v);cube(pick(cap),x,4.1+lift,z+k,v)}
    cube(pick(WOOD),x,3.7+lift,z,v);if(Math.abs(x)<2.6){cube(pick(WOOD),x,3,z,v);cube(pick(WOOD),x,3.2,z,v)}}
  for(const y of [3.4,3.55])cube('#d9a441',0,y,z,v)}
const ring=make=>[[.3,17,1.1],[1.1,18,.9],[1.8,17,1],[2.6,18,1.1],[3.5,17,1.2],[4.3,16.8,.85],[5,18,1],[5.7,17,1.1],[.4,15.8,.55],[1.95,15.6,.6],[3.6,15.9,.55],[5.1,15.7,.6]].forEach(([a,r,k])=>{
  const x=Math.sin(a)*r,z=Math.cos(a)*r;make(x,z,k);const g=bake();built.push(g);trees.push({x,z,g})});
const BUILD={
  meadow(){floorTiles(['#5a4130','#6b4d38','#7a5b41']);ring((x,z,s)=>canopy(x,z,s,CRIMSON));
    litter(190,['#d98c5a','#eaa970','#c26a45']);tufts(420,['#6f7f35','#8f9a45','#a9a352']);ferns(12,['#37512a','#5f7f32','#93a84a']);
    lanterns(14.4,'#4d3f4b');gate(-16.2,['#3a2230','#4d3040']);rocks([[13,-7],[-14,4],[6,13.5],[-7,-13]],MOSS)},
  snow(){floorTiles(['#8c9db6','#9fb0c8','#b4c3d8']);ring(pine);
    litter(130,['#ffffff','#f4f8fc']);tufts(170,['#8a7355','#a8926c','#6f6250']);
    lanterns(13,'#f4f7fb');gate(-16,['#ffffff','#e3ebf4']);rocks([[12,8],[-13,-6],[-8,12],[9,-12],[15,-2],[-15,3]],['#ffffff','#dfe8f2'])},
  bamboo(){floorTiles(['#35422a','#445231','#55633a']);ring(bamboo);for(let a=.2;a<6.2;a+=.6){bamboo(Math.sin(a)*23,Math.cos(a)*23,1.1);built.push(bake())}
    litter(150,['#c9a752','#e0c478','#a8873f']);tufts(430,['#5f8a34','#7fa63f','#a4bd52']);ferns(18,['#244a28','#3f7a38','#73a84a']);
    lanterns(14,'#3f4a2a');rocks([[12,-8],[-12,7],[5,13],[-9,-11]],MOSS)},
  sakura(){floorTiles(['#5d6e3c','#6f8246','#849753']);ring((x,z,s)=>canopy(x,z,s,BLOSSOM));
    litter(220,['#ffd3df','#f7a8c0','#ffe8ee']);tufts(320,['#7f9a45','#9db456','#bccb72']);ferns(10,['#3d6634','#5f8f44','#95b860']);
    lanterns(14.4,'#4d3f4b');gate(-16.2,['#3a2230','#4d3040']);rocks([[13,-7],[-14,4],[6,13.5]],MOSS)}};
function buildMap(name){if(!BUILD[name])name='meadow';if(name===arena)return;arena=name;
  for(const g of built){scene.remove(g);g.children.forEach(m=>{m.material.dispose();m.dispose&&m.dispose()})}built=[];trees=[];lampSpots=[];cells=new Set();BUILD[name]();built.push(bake());cells.clear()}
const petals=[...Array(90)].map(()=>{const p=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#98101d'}));p.scale.setScalar(rnd(.04,.09));p.position.set(rnd(-15,15),rnd(0,7),rnd(-15,15));scene.add(p);return p});
