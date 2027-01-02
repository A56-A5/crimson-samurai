const RED_LEAF=['#c41a22','#a20f1d','#70091a'];let LEAF=RED_LEAF,lampSpots=[];
const vox={};
const put=(c,x,y,z,sx,sy=sx,sz=sx)=>(vox[c]=vox[c]||[]).push([x,y,z,sx,sy,sz]);
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const snap=v=>Math.round(v/.14)*.14;
function puff(x,y,z,r){const seen={};for(let i=0;i<r*r*260;i++){
  const a=rnd(0,6.28),b=rnd(-1,1),q=r*rnd(.65,1),w=Math.sqrt(1-b*b);
  const X=snap(x+Math.cos(a)*w*q),Y=snap(y+b*q*.75),Z=snap(z+Math.sin(a)*w*q),k=X+','+Y+','+Z;
  if(seen[k]||Y<.05)continue;seen[k]=1;
  const lit=b+Math.cos(a)*w*.5+rnd(-.5,.5);
  put(lit>.6?LEAF[0]:lit>-.2?LEAF[1]:LEAF[2],X,Y,Z,.15)}}
function limb(a,b,w){for(let i=0;i<=30;i++){const k=i/30;put('#35191c',a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,w*(1-k*.5))}}
function tree(x,z,s){
  const top=[x+.2*s,2.4*s,z];limb([x,0,z],top,.55*s);
  for(const [dx,dy,dz,r] of [[0,5.3,0,1.2],[-1.6,4.3,.4,1.1],[1.6,4.4,-.4,1.1],[-.4,3.5,1.2,.9],[.5,3.5,-1.3,.9],[-2.3,3.4,-.3,.7],[2.3,3.5,.5,.75],[0,4.2,0,1.3]]){
    const e=[x+dx*s,dy*s,z+dz*s];limb(top,e,.2*s);puff(...e,r*s*.95)}
}
const box=new THREE.BoxGeometry(1,1,1),M=new THREE.Object3D();
function bake(){const grp=new THREE.Group();for(const c in vox){const m=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial({color:c}),vox[c].length);
  vox[c].forEach(([x,y,z,a,b,d],i)=>{M.position.set(x,y,z);M.scale.set(a,b,d);M.updateMatrix();m.setMatrixAt(i,M.matrix)});
  m.receiveShadow=true;m.castShadow=!touch;m.frustumCulled=false;grp.add(m);delete vox[c]}scene.add(grp);return grp}
