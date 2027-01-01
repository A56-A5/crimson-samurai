/* four arenas, each rebuilt from voxels on demand */
const MAPS={meadow:{name:'Crimson Meadow',sky:'#c5a182',petal:'#98101d'},snow:{name:'Snow Shrine',sky:'#bcc6d1',petal:'#ffffff'},
  bamboo:{name:'Bamboo Grove',sky:'#a7b48c',petal:'#7f9a3d'},sakura:{name:'Sakura Garden',sky:'#ecd3da',petal:'#ff9fbd'}};
let trees=[],built=[],arena='';
const lanterns=(r,cap)=>{for(let a=0;a<6.2;a+=.785){const x=Math.sin(a)*r,z=Math.cos(a)*r;lampSpots.push([x,z]);
  put('#726670',x,.5,z,.28,1,.28);put('#ffd489',x,1.15,z,.34,.3,.34);put('#4d3f4b',x,1.4,z,.62,.16,.62);put(cap,x,1.55,z,.34,.16,.34)}};
const gate=(c,z)=>{for(const x of [-2,2])put(c,x,1.8,z,.4,3.6,.4);put('#2a1418',0,3.75,z,5.8,.3,.6);put(c,0,3,z,4.8,.22,.35)};
const field=(n,colors,h0,h1,w)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),q=Math.sqrt(Math.random())*16*(1+.08*Math.sin(a*5)+.05*Math.sin(a*11)),x=Math.cos(a)*q,z=Math.sin(a)*q,h=rnd(h0,h1);put(pick(colors),x,h/2,z,w,h,w)}};
const rocks=(colors,spots)=>{for(let i=0;i<70;i++){const c=pick(spots);put(pick(colors),c[0]+rnd(-.8,.8),rnd(0,.4),c[1]+rnd(-.8,.8),rnd(.25,.7))}};
const ring=(make)=>[[.3,19,1.2],[1.1,20,.9],[1.8,19,1],[2.6,21,1.1],[3.5,20,1.25],[4.3,19,.85],[5,21,1],[5.7,19.5,1.1]].forEach(([a,r,k])=>{
  const x=Math.sin(a)*r,z=Math.cos(a)*r;make(x,z,k);const g=bake();built.push(g);trees.push({x,z,g})});
function pine(x,z,s){for(let y=0;y<1.5;y+=.25)put('#3a2622',x,y,z,.45*s);
  for(let l=0;l<6;l++){const r=(2.2-l*.33)*s,y=(1.4+l*.75)*s;for(let i=0;i<r*r*45;i++){const a=rnd(0,6.28),q=Math.sqrt(Math.random())*r,top=q>r*.55&&Math.random()<.5||q<r*.3;
    put(top?'#eef3f8':pick(['#24423f','#2f534c']),x+Math.cos(a)*q,y+(r-q)*.35+rnd(-.05,.05),z+Math.sin(a)*q,.22*s)}}}
function bamboo(x,z,s){for(let k=0;k<9;k++){const bx=x+rnd(-1.8,1.8),bz=z+rnd(-1.8,1.8),h=rnd(5,9)*s;
  for(let y=0;y<h;y+=.6){put(pick(['#5f7d32','#6f8f3a']),bx,y+.27,bz,.2,.54,.2);put('#b5bd6a',bx,y+.57,bz,.25,.05,.25)}
  for(let i=0;i<26;i++)put(pick(['#4f6b28','#7f9a3d']),bx+rnd(-.9,.9),h-rnd(0,2),bz+rnd(-.9,.9),.34,.06,.14)}}
const BUILD={
  meadow(){ring(tree);field(17000,['#ecd2b0','#e0bd98','#f6e3c6','#cfa888'],.07,.3,.045);field(1500,['#56606a','#6d7178'],.07,.22,.06);
    for(let a=.8;a<6.3;a+=.9)puff(Math.sin(a)*16,.3,Math.cos(a)*16,rnd(.6,.95));lanterns(14.4,'#4d3f4b');gate('#8d1420',-16.2);rocks(['#8b7a80','#6f5f69'],[[13,-7],[-14,4],[6,13.5],[-7,-13]])},
  snow(){ring(pine);field(9000,['#ffffff','#e6ecf3','#d3dde8'],.04,.13,.13);field(500,['#8a7a66','#a8957a'],.2,.45,.04);
    for(const x of [-2,2])for(let y=0;y<3.6;y+=.3)put('#8d1420',x,y,-16,.45,.3,.45);gate('#8d1420',-16);put('#f4f7fb',0,3.98,-16,5.9,.16,.64);lanterns(13,'#f4f7fb');rocks(['#77808f','#f4f7fb'],[[12,8],[-13,-6],[-8,12],[9,-12]])},
  bamboo(){ring(bamboo);for(let a=.2;a<6.2;a+=.55){bamboo(Math.sin(a)*24,Math.cos(a)*24,1.1);built.push(bake())}
    field(14000,['#77894a','#8d9c55','#a9b066','#6a7b41'],.08,.34,.045);field(900,['#c9b57a','#b09a62'],.02,.04,.22);lanterns(14,'#3f4a2a');rocks(['#6d7462','#555c4d'],[[12,-8],[-12,7],[5,13]])},
  sakura(){ring(tree);for(const [x,z] of [[-16,6],[15,9],[10,-16],[-12,-15]]){tree(x,z,.8);built.push(bake())}
    field(15000,['#93a86b','#a8bb7a','#bccb8f','#7f965d'],.06,.22,.05);field(2200,['#ffd3df','#f7a8c0','#ffe8ee'],.02,.04,.14);
    for(let a=.8;a<6.3;a+=.7)puff(Math.sin(a)*16,.3,Math.cos(a)*16,rnd(.6,.95));lanterns(14.4,'#4d3f4b');gate('#b8324a',-16.2);rocks(['#8d8794','#6f6a78'],[[13,-7],[-14,4],[6,13.5]])}};
function buildMap(name){if(!BUILD[name])name='meadow';if(name===arena)return;arena=name;
  for(const g of built){scene.remove(g);g.children.forEach(m=>{m.material.dispose();m.dispose&&m.dispose()})}built=[];trees=[];lampSpots=[];LEAF=name==='sakura'?['#ffd3df','#f7a8c0','#d9759a']:RED_LEAF;BUILD[name]();built.push(bake())}
const petals=[...Array(90)].map(()=>{const p=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#98101d'}));p.scale.setScalar(rnd(.04,.09));p.position.set(rnd(-15,15),rnd(0,7),rnd(-15,15));scene.add(p);return p});
