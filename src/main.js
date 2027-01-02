let last=0;const look=new THREE.Vector3();
function loop(ms){requestAnimationFrame(loop);
  const dt=paused?0:Math.min((ms-last)/1000,.05)||0;last=ms;const t=ms/1000,net=mode==='online';
  const a=F[0],foes=coop?F.slice(1,4).filter(e=>!e.off):F.slice(1,live),alive=foes.filter(e=>e.state!=='dead'),dist2=e=>Math.hypot(e.x-a.x,e.z-a.z);
  const quest=mode==='story';
  const b=(quest?alive.filter(e=>e.alert):alive.slice()).sort((p,q)=>dist2(p)-dist2(q))[0]||(net||quest?a:F[1]);
  if(!paused){if(freeze>0)freeze-=dt;else{
    const idle={x:0,z:0},px=a.x,pz=a.z,sdt=over>3.2?dt*.45:dt,held=over||(net&&!$('menu').hidden);
    update(a,b,held?idle:mode==='demo'?computer(a,b,dt):human(0),sdt);
    if(net){online(dt);if(coop==='host')coopHost(sdt)}else if(quest){
      let busy=foes.some(e=>!e.bow&&!e.boss&&(e.state==='wind'||e.state==='cut'));
      for(const e of foes){if(e.state==='dead'){update(e,a,idle,sdt);continue}const w=watch(e,a,dt);if(w.c.atk&&!e.boss&&!e.bow){if(busy)w.c.atk=false;busy=true}update(e,w.o,w.c,sdt)}
    }else{
      let busy=foes.some(e=>!e.bow&&(e.state==='wind'||e.state==='cut'));
      for(const e of foes){const c=over||e.state==='dead'?idle:mode==='tut'?dummy(e,a):computer(e,a,dt);
        if(mode==='wave'&&c.atk&&!e.boss&&!e.bow){if(busy)c.atk=false;busy=true}update(e,a,c,sdt)}
      for(const e of alive)for(const o of alive)if(e!==o){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz)||.1;if(d<1.8){e.x+=dx/d*dt*3;e.z+=dz/d*dt*3}}}
    moveArrows(sdt);fxTick(sdt);bossTick(sdt);if(quest)storyTick(dt);else if(mode==='wave'||mode==='online')flaskTick(sdt);if(mode==='demo'&&(demoT+=dt)>16){demoT=0;applyMap();applyTime();reset()}if(mode==='tut')lesson(px,pz);
    for(const k in hit)delete hit[k];
    if(over&&!ended&&(over-=dt)<=0){
      
      if(quest){if(a.state==='dead')respawnStory();}
      else if(mode==='wave'){if(a.state==='dead')finish(gauntlet.length>1?'You fell at wave '+(wave+1):'You fell');else if(++wave<gauntlet.length)reset();else finish('Victory!')}
      else{const w=F.findIndex(f=>f.wins>=2);if(w<0)reset();else if(mode==='demo'){a.wins=F[1].wins=0;reset()}else finish(w?'You lost the duel.':'You win the duel!')}}
  }}
  const solo=mode==='wave'||net||quest;
  [...$('hud').children].forEach((el,i)=>{const f=i?F[1]:a,[n,h]=el.firstChild.children,bars=el.querySelectorAll('.bar');
    el.hidden=solo&&!!i;n.textContent=i?(FOES[f.skin]||[''])[0]:profile.name;h.textContent=solo?'':'◆'.repeat(f.wins)+'◇'.repeat(Math.max(0,2-f.wins));
    for(const y of bars[0].children)y.style.width=100*f.hp/f.max+'%';bars[1].firstChild.style.width=f.sta+'%'});
  const boss=(mode==='wave'||quest||coop)&&foes.find(e=>e.boss&&e.state!=='dead'&&(!quest||e.alert));$('boss').hidden=!boss||!$('menu').hidden;
  if(boss){$('boss').firstChild.textContent=FOES[boss.skin][0];$('boss').lastChild.firstChild.style.width=100*boss.hp/boss.max+'%'}
  const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,gap=Math.min(12,Math.hypot(b.x-a.x,b.z-a.z));
  off+=((keys.KeyE|0)-(keys.KeyQ|0))*dt*2;
  const want=quest?off:mode!=='demo'?(gap>1?Math.atan2(b.x-a.x,b.z-a.z)+Math.PI+off:yaw):t*.15;
  yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*(duo?2:3));
  const dist=Math.max(14,11/cam.aspect)+gap*.45+(mode==='wave'?2+(b.boss?2:0):net?2:quest&&bossAwake?6:0);
  shake=Math.max(0,shake-dt);
  look.lerp(new THREE.Vector3(mx,1.3,mz),Math.min(1,dt*6));
  cam.position.set(look.x+Math.sin(yaw)*dist*.92+(Math.random()-.5)*shake,dist*(quest?.78:.4),look.z+Math.cos(yaw)*dist*.92);
  /* on the title screen the duel sits to the right of the menu */
  cam.lookAt(look);if(mode==='demo'&&cam.aspect>1)cam.setViewOffset(view.w,view.h,-view.w*.18,0,view.w,view.h);else cam.clearViewOffset();
  lens.uniforms.focus.value=cam.position.distanceTo(look);
  for(const tr of trees)tr.g.visible=(tr.x-look.x)*Math.sin(yaw)+(tr.z-look.z)*Math.cos(yaw)<12;
  F.forEach((e,i)=>{if(i>=live)e.mesh.visible=e.trail.visible=e.burst.visible=false});
  cam.updateMatrixWorld();
  while($('bars').children.length<F.length-1)$('bars').insertAdjacentHTML('beforeend','<i><span></span><u></u><b></b></i>');
  [...$('bars').children].forEach((el,i)=>{const e=F[i+1],on=i+1<live&&!e.off&&e.state!=='dead'&&!(e.boss&&(mode==='wave'||mode==='story'||coop))&&mode!=='demo'&&$('menu').hidden;el.hidden=!on;if(!on)return;
    const v=new THREE.Vector3(e.x,2.9*e.size,e.z).project(cam);el.style.left=(v.x+1)/2*view.w+'px';el.style.top=(1-v.y)/2*view.h+'px';el.firstChild.textContent=net?e.nick||'':mode==='story'&&e.bang>0?'!':'';el.children[1].style.width=el.lastChild.style.width=Math.max(0,Math.min(100,100*e.hp/e.max))+'%'});
  for(const f of F.slice(0,live)){f.mesh.visible=!f.off;if(f.off){f.trail.visible=f.burst.visible=false;continue}f.mesh.material.color.set(TIMES[now].tint);
    const side=f.fx*Math.cos(yaw)-f.fz*Math.sin(yaw),toward=f.fx*Math.sin(yaw)+f.fz*Math.cos(yaw);
    f.view=f.state==='dead'||Math.abs(side)>(f.view==='side'?.5:.62)?'side':toward>0?'front':'back';
    f.backstep=(f.x-f.px)*f.fx+(f.z-f.pz)*f.fz<0;f.px=f.x;f.pz=f.z;f.mesh.position.set(f.x,.08+(f.lift||0),f.z);f.mesh.rotation.set(-.2,yaw,0,'YXZ');
    f.mesh.scale.set((f.view==='side'&&side<0?-1:1)*f.size,f.size,1);blade(f,dt);(f.state==='dead'?dying:draw)(f.g,f,t);pixelSword(f);feel(f,dt);spriteFx(f);f.tex.needsUpdate=true}
  for(const q of petals){q.position.y-=dt*.6;q.position.x+=Math.sin(t+q.position.z)*dt*.5;q.rotation.x+=dt;if(q.position.y<0)q.position.y=7}
  /* the lens blur is the costliest pass, so phones draw straight to the screen */
  if(touch)R.render(scene,cam);else{R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.render(post,flat)}
}
$('fall').innerHTML=[...Array(22)].map(()=>`<i style="left:${Math.random()*100}%;animation-delay:${-Math.random()*9}s;animation-duration:${6+Math.random()*6}s"></i>`).join('');
const painted=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
assetsReady.then(()=>{drawPreview();go('demo');requestAnimationFrame(loop);painted(()=>$('loading').hidden=true)}).catch(()=>{$('loading').hidden=true;$('result').textContent='Assets failed to load. Run the game with: npm start'});
/* phones: one button per choice, tap to step through, in place of the system drop-down */
if(touch)for(const sel of document.querySelectorAll('#menu select')){
  const b=document.createElement('button');b.type='button';b.className='cycle';sel.hidden=true;
  const mark=()=>b.textContent=`‹ ${sel.options[sel.selectedIndex]?.text||''} ›`;
  b.onclick=e=>{e.preventDefault();sel.selectedIndex=(sel.selectedIndex+1)%sel.options.length;sel.dispatchEvent(new Event('change'));mark()};sel.after(b);mark()}
/* a rotated page confuses native swiping, so menu panels are dragged by hand */
let swipe=null;
$('menu').addEventListener('pointerdown',e=>{if(!view.rot||e.target.type==='range')return;let el=e.target;while(el&&el!==$('menu')&&!(el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY)))el=el.parentElement;
  if(el)swipe={el,x:e.clientX,from:el.scrollTop,moved:false}});
addEventListener('pointermove',e=>{if(!swipe)return;const d=e.clientX-swipe.x;if(Math.abs(d)>6)swipe.moved=true;if(swipe.moved)swipe.el.scrollTop=swipe.from+d});
addEventListener('pointerup',()=>setTimeout(()=>swipe=null));addEventListener('pointercancel',()=>swipe=null);
$('menu').addEventListener('click',e=>{if(swipe?.moved){e.stopPropagation();e.preventDefault()}},true);
/* building the story world takes a moment too */
for(const id of ['continue','newgame']){const start=$(id).onclick;$(id).onclick=e=>{$('loading').hidden=false;painted(()=>{start(e);painted(()=>$('loading').hidden=true)})}}
