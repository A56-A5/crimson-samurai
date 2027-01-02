function fall(d){d.hp=0;set(d,'dead');sfx('ko');
  if(mode==='online'){deaths++;respawn=4.5;say('You fell',1500);return}
  if(mode==='story'){if(!d.kind){over=4.4;shake=.45;say('You fell',2600)}else if(d.boss){shake=.5;say('Foe vanquished',2200)}return}
  if(mode==='wave'){if(d.kind&&F.slice(1,live).some(e=>e.state!=='dead'))return;over=4.4;shake=.45;say(!d.kind?'You fell':wave<gauntlet.length-1?'Wave cleared':'Victory!',2200)}
  else{const a=F[d.kind?0:1];a.wins++;over=4.4;shake=.45;say(a===F[0]?'You take the round':'Round lost',2200)}
  setTimeout(()=>sfx('sheath'),2200)}
function strike(a){if(a.bow){shoot(a);return}if(mode==='online'){if(coop){if(a.kind)land(a,F[0]);else coopHit(a)}return}for(const d of a.kind?[F[0]]:F.slice(1,live))land(a,d)}
function land(a,d){
  const dx=d.x-a.x,dz=d.z-a.z,n=Math.hypot(dx,dz)||1;
  if(n>(a.cut===2?2.8:2.4)*a.size||(dx*a.fx+dz*a.fz)/n<(a.cut===2?.7:.2)||d.state==='dash'||d.state==='dead'||a.state==='stun')return;
  const dmg=(mode==='wave'||mode==='story'||coop)&&a.kind?a.dmg:a.combo?20:14;
  if(d.state==='block'&&d.fx*a.fx+d.fz*a.fz<-.2){
    shake=.15;freeze=mode==='online'?0:.08;
    if(performance.now()-d.blockAt<170){set(a,'stun',.8);if(coop&&a.kind){const i=F.indexOf(a)-1;C.parry[i]++}else if(mode==='online'){parried++;parryOf=a.peer}sfx('parry');popup(d,'Parry!','block');spray(d,10,['#ffe9a8','#ffffff'],3,3,9,.35);return}
    d.sta-=a.boss?55:30;d.hp-=3;d.x+=a.fx*.4;d.z+=a.fz*.4;sfx('block');if(d.hp<=0){fall(d);return}
    if(d.sta<=0){d.sta=0;set(d,'stun',.9);say('Guard broken!',700)}
  }else{d.hp-=dmg;shake=.25;freeze=mode==='online'?0:.1;sfx('hit');
    if(!(d.boss&&(d.state==='wind'||d.state==='cut'))){d.x+=a.fx*(d.boss?.15:.6);d.z+=a.fz*(d.boss?.15:.6);set(d,'hurt',d.boss?.15:.3)}}
  if(!d.kind){const el=$('hud').children[0];el.classList.remove('ow');void el.offsetWidth;el.classList.add('ow')}
  if(mode==='online')killer=a.peer;
  if(d.hp<=0)fall(d)}
function update(f,o,c,dt){
  if(mode==='story'&&!f.kind&&!$('talk').hidden)c={x:0,z:0};
  f.t+=dt;const s=f.state,free=s==='idle'||s==='run'||s==='block';
  if(s!=='block'&&(f.kind||(s!=='wind'&&s!=='cut'&&s!=='rec')))f.sta=Math.min(100,f.sta+55*dt);
  if(free){
    const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz);if(d>.01){f.fx=dx/d;f.fz=dz/d}else{const m=Math.hypot(c.x,c.z);if(m>.1){f.fx=c.x/m;f.fz=c.z/m}}
    const n=Math.hypot(c.x,c.z);
    if(c.atk&&(f.kind||f.sta>=12)){if(!f.kind)f.sta-=12;const lat=c.z*f.fx-c.x*f.fz,fwd=c.x*f.fx+c.z*f.fz;f.cut=lat>.5?1:lat<-.5?0:fwd>.5?2:((f.cut||0)+1)%3;f.combo=0;f.queued=false;f.move=null;set(f,'wind',f.bow?.7:f.boss?.42:.18)}
    else if(c.dash&&f.sta>=25){f.sta-=25;f.dx=n?c.x/n:-f.fx;f.dz=n?c.z/n:-f.fz;set(f,'dash',.18);sfx('dash')}
    else if(c.block){if(s!=='block'){set(f,'block');f.blockAt=performance.now()}}
    else if(n>.1){if(s!=='run')set(f,'run');const v=f.kind&&(mode==='wave'||mode==='story'||coop)?f.spd*Math.min(1,n):4;f.x+=c.x/n*v*dt;f.z+=c.z/n*v*dt}
    else if(s!=='idle')set(f,'idle');
  }else{
    if(c.atk&&!f.combo)f.queued=true;
    if(s==='dash'){f.x+=f.dx*13*dt;f.z+=f.dz*13*dt}
    if(s==='wind'&&f.t>=f.dur&&f.move)bossStrike(f);
    else if(s==='wind'&&f.t>=f.dur){set(f,'cut',.14);f.x+=f.fx*.45;f.z+=f.fz*.45;sfx(weaponSound(f));strike(f)}
    else if(s==='cut'&&f.t>=f.dur)set(f,'rec',.24);
    else if(s==='rec'&&f.queued&&f.t>.08&&(f.kind||f.sta>=12)){if(!f.kind)f.sta-=12;f.queued=false;f.combo=1;f.cut=f.cut===0?1:f.cut===1?2:0;set(f,'wind',f.boss?.3:.14)}
    else if(s!=='dead'&&s!=='wind'&&s!=='cut'&&f.t>=f.dur)set(f,'idle');
  }
  if(mode!=='story'){const r=Math.hypot(f.x,f.z);if(r>14){f.x*=14/r;f.z*=14/r}}
}
$('hud').innerHTML=[0,1].map(()=>'<div class="side"><div class="name"><span></span><span></span></div><div class="bar"><b></b><i></i></div><div class="bar st"><i></i></div></div>').join('');
