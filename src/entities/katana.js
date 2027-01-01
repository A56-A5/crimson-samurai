/* 3D katana: blade direction is (right, up, forward) of the fighter; cut 0 and 1 sweep sideways, 2 is overhead */
function swing(type,k){if(type===2){const e=2.2-3*k;return [0,Math.sin(e),Math.cos(e)]}
  const a=(type?-1:1)*(2.1-4.2*k);return [Math.sin(a),.25-.4*k,Math.cos(a)]}
const flipped=f=>f.mesh.scale.x<0||(f.state==='block'&&f.view==='back');
const world=(f,[r,u,w])=>{if(flipped(f))r=-r;return new THREE.Vector3(-f.fz*r+f.fx*w,u,f.fx*r+f.fz*w).normalize()};
/* the slash trail is a spray of little cubes; the sword itself is pixel art on the sprite layer */
const dot=new THREE.Object3D(),blank=()=>{const c=document.createElement('canvas');c.width=96;c.height=72;return c};
for(const f of F){
  const trail=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),90);trail.frustumCulled=false;trail.visible=false;
  for(let i=0;i<90;i++)trail.setColorAt(i,new THREE.Color(['#d8404c','#ffd3c4','#ffffff'][i%3]));
  const burst=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({color:'#b3121f'}),90);burst.frustumCulled=false;burst.visible=false;
  scene.add(trail,burst);Object.assign(f,{burst,trail,layer:blank(),dir:new THREE.Vector3(1,0,0),cut:0});
}
function blade(f,dt){
  const s=f.state,t=f.cut;
  let d=[0,.45,.9];
  if(s==='run')d=[.55,-.35,-.75];if(s==='block')d=[-.95,.4,.2];if(s==='dash')d=[.3,-.15,-.95];if(s==='hurt'||s==='stun')d=[.4,-.7,.45];
  if(s==='wind')d=swing(t,0);if(s==='cut')d=swing(t,Math.min(f.t/.12,1));if(s==='rec')d=swing(t,1);
  f.dir.lerp(world(f,d),s==='cut'?1:Math.min(1,dt*22)).normalize();
  f.burst.visible=s==='dead';
  if(s==='dead'){for(let i=0;i<90;i++){const a=i*2.4,v=.6+(i%7)*.35,T=Math.min(f.t>2.4?f.t-2.4:f.t,2),up=2+(i%5)*.7;
      dot.position.set(f.x+Math.cos(a)*v*T,Math.max(.06,1.5+up*T-4.5*T*T),f.z+Math.sin(a)*v*T);dot.scale.setScalar(f.t<2.4&&i>25?.001:.07+(i%3)*.04);dot.updateMatrix();f.burst.setMatrixAt(i,dot.matrix)}
    f.burst.instanceMatrix.needsUpdate=true}
  const fade=f.bow?0:s==='cut'?1:s==='rec'?1-f.t/.14:0;f.trail.visible=fade>0;
  if(fade>0){const end=s==='cut'?Math.min(f.t/.12,1):1;
    for(let i=0;i<90;i++){const q=(i/3|0)/29,v=world(f,swing(t,end*q)),r=(1.7+(i%3)*.3)*f.size;
      dot.position.set(f.x+v.x*r,1.4*f.size+v.y*r,f.z+v.z*r);dot.scale.setScalar(Math.max(.001,.17*q*fade));dot.updateMatrix();f.trail.setMatrixAt(i,dot.matrix)}
    f.trail.instanceMatrix.needsUpdate=true}
}
/* pixel katana: whole-pixel curved blade, round guard, wrapped grip, aimed by the 3D direction */
function katana(g,hx,hy,x,y,len){
  g.clearRect(0,0,96,72);const nx=y,ny=-x;
  const at=(i,o=0)=>{const bend=i>4?Math.pow((i-4)/28,2)*3:0;return [Math.round(hx+x*i*len+nx*(o+bend)),Math.round(hy+y*i*len+ny*(o+bend))]};
  const dot=(i,o,col)=>{g.fillStyle=col;const q=at(i,o);g.fillRect(q[0],q[1],1,1)};
  for(let i=-9;i<=4;i+=.4)for(const o of [-1,0,1])dot(i,o,(Math.round(i)%3===0&&o===0)?'#e9dccb':'#5a2b3c');
  for(let i=5;i<=32;i+=.4){dot(i,0,'#cfd8e6');if(i<30)dot(i,1,'#ffffff');if(i<28)dot(i,-1,'#7c879e')}
  for(let o=-3;o<=3;o+=.5){dot(4.4,o,'#f0bd4f');if(Math.abs(o)<=2)dot(5.4,o,'#b98332')}
  dot(-10,0,'#f0bd4f');dot(-10,1,'#f0bd4f');
  const im=g.getImageData(0,0,96,72),a=im.data,o=a.slice();
  for(let i=0;i<a.length;i+=4)if(o[i+3]<128&&(o[i-1]>127||o[i+7]>127||o[i-381]>127||o[i+387]>127))a.set([25,11,18,255],i);
  g.putImageData(im,0,0);
}
function polearm(blade){return (g,hx,hy,x,y,len)=>{g.clearRect(0,0,96,72);
  const sq=(i,o,s,c)=>{g.fillStyle=c;g.fillRect(Math.round(hx+x*i*len+y*o-s/2),Math.round(hy+y*i*len-x*o-s/2),s,s)};
  for(let i=-16;i<=30;i+=.5)sq(i,0,4,'#170b14');for(let i=-15;i<=29;i+=.5)sq(i,0,2,blade?'#8a1f2c':'#7a5a38');
  if(blade){for(let i=22;i<=37;i+=.5){const b=Math.pow((i-22)/15,2)*4;sq(i,b,i<33?5:3,'#170b14')}for(let i=23;i<=36;i+=.5){const b=Math.pow((i-22)/15,2)*4;sq(i,b,i<33?3:1,'#e8f0ff')}sq(22,0,5,'#f0c24f')}
  else{for(const e of [29,-14]){for(let i=e-3;i<=e+3;i+=.5)sq(i,0,7,'#170b14');for(let i=e-2;i<=e+2;i+=.5)sq(i,0,5,'#5b5866')}for(const i of [27,31])for(const o of [-3,3])sq(i,o,2,'#d9d6e0')}}}
const naginata=polearm(true),staff=polearm(false);
function pixelSword(f){
  const g=f.layer.getContext('2d',{willReadFrequently:true}),dead=f.state==='dead';
  if(dead||f.bow)return;
  const d=f.dir,c=Math.cos(yaw),n=Math.sin(yaw),toward=d.x*n+d.z*c;
  let x=(d.x*c-d.z*n)*Math.sign(f.mesh.scale.x),y=-d.y+toward*.45;const m=Math.hypot(x,y)||1;
  (f.skin==='genkai'?staff:f.skin==='tsukiko'?naginata:katana)(g,f.hand[0],f.hand[1],x/m,y/m,Math.max(.7,Math.min(1,m)));
  f.g.globalCompositeOperation=toward<-.3?'destination-over':'source-over';f.g.drawImage(f.layer,0,0);f.g.globalCompositeOperation='source-over';
  f.g.fillStyle='#e8b48e';f.g.fillRect(Math.round(f.hand[0])-2,Math.round(f.hand[1])-1,3,3);
}
