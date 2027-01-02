/* boss moves: each one is telegraphed by a red warning ring, then strikes */
const marker=(color)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.88,1,48),new THREE.MeshBasicMaterial({color,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.4;m.visible=false;scene.add(m);return m};
const warn=marker('#ff2436'),wave_=marker('#ffd9a0');let shock=null;
function clearBossFx(){shock=null;warn.visible=wave_.visible=false}
function hurtHero(dmg,from,blockable){const h=F[0];if(h.state==='dead'||h.state==='dash')return;
  const dx=h.x-from.x,dz=h.z-from.z,n=Math.hypot(dx,dz)||1;
  if(blockable&&h.state==='block'&&(h.fx*dx+h.fz*dz)/n<-.2){h.sta=Math.max(0,h.sta-40);sfx('block');return}
  h.hp-=dmg;h.x+=dx/n;h.z+=dz/n;set(h,'hurt',.35);shake=.35;sfx('hit');if(h.hp<=0)fall(h)}
const MOVES={warlord:['charge','spin','slam','sanren'],genkai:['leap','slam','foxfire','rasen'],tsukiko:['blink','fan','charge','spin','sandan','mangetsu']};
/* shouted as the wind-up starts, so each attack can be learned by name */
const CALLS={warlord:{charge:'Totsugeki',spin:'Senpu-giri',slam:'Jiware',sanren:'Sanren Totsugeki'},genkai:{leap:'Tenku Otoshi',slam:'Jishin',foxfire:'Kitsunebi',rasen:'Rasen Kitsunebi'},
  tsukiko:{blink:'Kage Watari',fan:'Mikazuki',charge:'Shippu',spin:'Tsukikaze',sandan:'Sandan Gasumi',mangetsu:'Mangetsu'}};
const WINDUP={sanren:.8,rasen:.9,sandan:.5,mangetsu:.85,charge:.6,spin:.7,slam:.9,blink:.4,fan:.55,leap:.55,foxfire:.8};
function bossBrain(me,o,dt){
  const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,rage=me.hp<me.max/2;
  if(rage&&!me.raged){me.raged=true;me.spd*=1.35;say('Enraged!',900);sfx('ko')}
  me.cd=(me.cd??2)-dt;
  if(me.cd<=0&&(me.state==='idle'||me.state==='run')){
    const list=MOVES[me.skin]||MOVES.warlord;let m=list[Math.random()*list.length|0];
    if(m==='spin'&&d>5)m=list[0];
    const moon=me.skin==='tsukiko';me.cd=(rage?rnd(1.8,2.8):rnd(3,4.2))*(moon?.65:1);me.move=m;me.chain=0;say(CALLS[me.skin][m],800);sfx('warn');me.cut=m==='slam'?2:0;me.fx=dx/d;me.fz=dz/d;set(me,'wind',WINDUP[m]*(rage?.8:1)*(moon?.85:1));return {x:0,z:0}}
  const atk=d<2.2*me.size&&(me.aiT=(me.aiT||0)-dt)<=0;if(atk){me.aiT=rage?.5:1;me.chain=0}
  return {x:d>2?dx/d:0,z:d>2?dz/d:0,atk}}
function bossStrike(f){const h=f.target||F[0],m=f.move;sfx(weaponSound(f));if(MOVE_SOUND[m])sfx(MOVE_SOUND[m]);
  /* two chained moves: the first of three now, the other two queued for bossTick */
  if(m==='sanren'){f.chain=2;f.next='charge';f.move='charge';return bossStrike(f)}
  if(m==='sandan'){f.chain=2;f.next='blink';f.move='blink';return bossStrike(f)}
  if(m==='rasen'){set(f,'cut',1.3);f.emit=0;f.turn=Math.atan2(f.fz,f.fx);return}
  if(m==='mangetsu'){set(f,'cut',.6);f.second=true;moonRing(f,0);return}
  if(m==='charge'){set(f,'cut',.5);f.hitDone=false}
  else if(m==='spin'){set(f,'cut',.55);f.hitDone=false}
  else if(m==='slam'){set(f,'cut',.25);shock={x:f.x+f.fx*1.5,z:f.z+f.fz*1.5,r:.5,hit:false,from:f};shake=.5}
  else if(m==='blink'){f.x=h.x-h.fx*2;f.z=h.z-h.fz*2;const dx=h.x-f.x,dz=h.z-f.z,n=Math.hypot(dx,dz)||1;f.fx=dx/n;f.fz=dz/n;sfx('blink');f.move=null;set(f,'wind',.28)}
  else if(m==='leap'){set(f,'cut',.6);f.from=[f.x,f.z];f.to=[h.x,h.z]}
  else if(m==='foxfire'){set(f,'cut',.2);const fx=f.fx,fz=f.fz;for(let i=0;i<12;i++){const a=i*.5236;f.fx=Math.cos(a);f.fz=Math.sin(a);shoot(f)}f.fx=fx;f.fz=fz}
  else{set(f,'cut',.2);const fx=f.fx,fz=f.fz;for(const a of [-.75,-.5,-.25,0,.25,.5,.75]){f.fx=fx*Math.cos(a)-fz*Math.sin(a);f.fz=fx*Math.sin(a)+fz*Math.cos(a);shoot(f)}f.fx=fx;f.fz=fz}}
function bolt(f,a,dmg){const x=f.fx,z=f.fz;f.fx=Math.cos(a);f.fz=Math.sin(a);shoot(f);arrows[arrows.length-1].dmg=dmg;f.fx=x;f.fz=z}
function moonRing(f,offset){for(let i=0;i<14;i++)bolt(f,offset+i*6.2832/14,12)}
function bossTick(dt){warn.visible=false;
  for(const f of F.slice(1,live)){if(f.state!=='cut'||f.move!=='leap')f.lift=0;if(!f.boss||f.state==='dead'){continue}
    const h=F[0],d=Math.hypot(h.x-f.x,h.z-f.z);
    if(f.state==='wind'&&f.move){const r={sanren:1.6,rasen:2.5,sandan:1.2,mangetsu:3,spin:4.2,slam:3,charge:1.6,blink:1.2,fan:1.2,leap:3,foxfire:2}[f.move],k=f.move==='slam'?1.5:0;warn.visible=true;warn.position.set(f.x+f.fx*k,.4,f.z+f.fz*k);warn.scale.setScalar(r);warn.material.opacity=.4+.5*Math.abs(Math.sin(f.t*18))}
    if(f.state==='cut'&&f.move==='charge'){f.x+=f.fx*17*dt;f.z+=f.fz*17*dt;if(!f.hitDone&&d<2.2){f.hitDone=true;hurtHero(22,f,true)}}
    if(f.state==='cut'&&f.move==='spin'){const a=dt*22,x=f.fx;f.fx=x*Math.cos(a)-f.fz*Math.sin(a);f.fz=x*Math.sin(a)+f.fz*Math.cos(a);if(!f.hitDone&&d<4.2){f.hitDone=true;hurtHero(20,f,false)}}
    if(f.state==='cut'&&f.move==='leap'){const k=Math.min(1,f.t/.55);f.x=f.from[0]+(f.to[0]-f.from[0])*k;f.z=f.from[1]+(f.to[1]-f.from[1])*k;f.lift=Math.sin(k*3.14159)*5;
      warn.visible=true;warn.position.set(f.to[0],.4,f.to[1]);warn.scale.setScalar(3);if(k>=1){shock={x:f.x,z:f.z,r:.5,hit:false};if(Math.hypot(h.x-f.x,h.z-f.z)<3){shock.hit=true;hurtHero(24,f,false)}shake=.6;sfx('quake');f.move=null;f.lift=0;set(f,'rec',.5)}}
    if(f.state==='cut'&&f.move==='rasen'&&(f.emit-=dt)<=0){f.emit=.1;f.turn+=.5;bolt(f,f.turn,10);bolt(f,f.turn+3.1416,10)}
    if(f.state==='cut'&&f.move==='mangetsu'&&f.second&&f.t>.35){f.second=false;moonRing(f,.224)}
    if(f.state==='hurt'||f.state==='stun')f.chain=0;
    if(f.state==='rec'){f.move=null;if(f.chain>0&&h.state!=='dead'){f.chain--;const x=h.x-f.x,z=h.z-f.z,n=Math.hypot(x,z)||1;f.fx=x/n;f.fz=z/n;f.move=f.next;set(f,'wind',.35)}}}
  wave_.visible=!!shock;
  if(shock){shock.r+=dt*11;wave_.position.set(shock.x,.45,shock.z);wave_.scale.setScalar(shock.r);wave_.material.opacity=Math.max(0,1-shock.r/11);
    if(!shock.hit&&Math.abs(Math.hypot(h_().x-shock.x,h_().z-shock.z)-shock.r)<.6){shock.hit=true;hurtHero(18,shock,false)}if(shock.r>11)shock=null}}
const h_=()=>F[0];
