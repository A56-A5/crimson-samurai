/* player input, and one personality per enemy type */
function human(i){const m=i?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Comma','Period','Slash']:['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL'];
  const x=(keys[m[1]]|0)-(keys[m[0]]|0),z=(keys[m[3]]|0)-(keys[m[2]]|0),c=Math.cos(yaw),n=Math.sin(yaw);
  const X=!i&&stick.on?stick.x:x,Z=!i&&stick.on?stick.y:z;
  return {x:X*c+Z*n,z:Z*c-X*n,atk:hit[m[4]],block:keys[m[5]],dash:hit[m[6]]}}
function computer(me,o,dt){
  if(me.boss&&mode!=='demo')return bossBrain(me,o,dt);
  const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,near=d<2.2*me.size;
  if(me.bow){const k=d<5?-1:d>10?1:0;const atk=!k&&(me.aiT=(me.aiT||1)-dt)<=0;if(atk)me.aiT=1.8;return {x:ux*k,z:uz*k,atk}}
  const move=(fwd,side)=>({x:ux*fwd-uz*side,z:uz*fwd+ux*side});
  const swinging=o.state==='wind'||o.state==='cut',open=o.state==='rec'||o.state==='stun'||o.state==='hurt',kind=me.skin;
  /* the parry master reacts every frame, late enough to count as a parry */
  if(kind==='kasa'&&d<2.8){if(o.state==='wind'&&o.t>.07){if(me.parryRoll===undefined)me.parryRoll=Math.random()<.7;if(me.parryRoll)return {x:0,z:0,block:true}}else if(o.state!=='cut')me.parryRoll=undefined;else if(me.parryRoll)return {x:0,z:0,block:true}}
  if((me.aiT=(me.aiT||0)-dt)<=0){const r=Math.random();let a;me.aiT=rnd(.15,.35);
    if(kind==='shinobi'){me.aiT=rnd(.1,.22);me.side=r<.5?-1:1;a={...move(near?0:1,near?me.side*.8:me.side*.5),atk:near&&r<.85,dash:r>.72}}
    else if(kind==='guard'){a={...move(near?0:.7,0),block:!open&&d<4&&r<.75,atk:near&&(open||r>.88)}}
    else if(kind==='kasa'){a={...move(d>2?1:0,r<.3?1:0),atk:near&&(open||r<.22)}}
    else if(kind==='ronin'){a={...move(open&&d<4?1:d>3?1:d<2?-1:0,r<.5?.7:-.7),block:near&&swinging&&r<.5,atk:near&&(open||r<.2),dash:open&&d>2.5&&d<4}}
    else{a={...move(d>1.8?1:near&&r>.8?-1:0,r<.35?rnd(-1,1):0),block:near&&swinging&&r<.55,atk:near&&!swinging&&r<.6,dash:r>.94}}
    me.ai=a}
  const out={...me.ai};me.ai.atk=me.ai.dash=false;return out}
