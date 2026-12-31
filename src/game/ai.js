function human(i){const m=i?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Comma','Period','Slash']:['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL'];
  const x=(keys[m[1]]|0)-(keys[m[0]]|0),z=(keys[m[3]]|0)-(keys[m[2]]|0),c=Math.cos(yaw),n=Math.sin(yaw);
  return {x:x*c+z*n,z:z*c-x*n,atk:hit[m[4]],block:keys[m[5]],dash:hit[m[6]]}}
function computer(me,o,dt){
  const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,near=d<2.2*me.size;
  if(me.bow){const k=d<5?-1:d>10?1:0;const atk=!k&&(me.aiT=(me.aiT||1)-dt)<=0;if(atk)me.aiT=1.8;return {x:dx/d*k,z:dz/d*k,atk}}
  if((me.aiT=(me.aiT||0)-dt)<=0){me.aiT=rnd(.15,.35);const r=Math.random(),threat=near&&(o.state==='wind'||o.state==='cut');
    const k=d>1.8?1:near&&r>.8?-1:0,side=r<.35?rnd(-1,1):0;
    me.ai={x:dx/d*k-dz/d*side,z:dz/d*k+dx/d*side,block:threat&&r<.55,atk:near&&!threat&&r<.6,dash:r>.94}}
  const out={...me.ai};me.ai.atk=me.ai.dash=false;return out}
