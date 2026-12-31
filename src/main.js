let last=0;const look=new THREE.Vector3();
function loop(ms){requestAnimationFrame(loop);
  const dt=paused?0:Math.min((ms-last)/1000,.05)||0;last=ms;const t=ms/1000,net=mode==='online';
  const a=F[0],foes=F.slice(1,live),alive=foes.filter(e=>e.state!=='dead'),dist2=e=>Math.hypot(e.x-a.x,e.z-a.z);
  const b=alive.slice().sort((p,q)=>dist2(p)-dist2(q))[0]||(net?a:F[1]);
  if(!paused){if(freeze>0)freeze-=dt;else{
    const idle={x:0,z:0},px=a.x,pz=a.z,sdt=over>3.2?dt*.45:dt,held=over||(net&&!$('menu').hidden);
    update(a,b,held?idle:mode==='demo'?computer(a,b,dt):human(0),sdt);
    if(net)online(dt);else{
      let busy=foes.some(e=>!e.bow&&(e.state==='wind'||e.state==='cut'));
      for(const e of foes){const c=over||e.state==='dead'?idle:mode==='tut'?dummy(e,a):mode==='play'&&duo?human(1):computer(e,a,dt);
        if(mode==='wave'&&c.atk&&!e.boss&&!e.bow){if(busy)c.atk=false;busy=true}update(e,a,c,sdt)}
      for(const e of alive)for(const o of alive)if(e!==o){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz)||.1;if(d<1.8){e.x+=dx/d*dt*3;e.z+=dz/d*dt*3}}}
    moveArrows(sdt);if(mode==='tut')lesson(px,pz);
    for(const k in hit)delete hit[k];
    if(over&&(over-=dt)<=0){
      const end=txt=>{go('demo');$('result').textContent=txt};
      if(mode==='wave'){if(a.state==='dead')end('You fell at wave '+(wave+1));else if(++wave<WAVES.length)reset();else end('The warlord is defeated!')}
      else{const w=F.findIndex(f=>f.wins>=2);if(w<0)reset();else if(mode==='demo'){a.wins=F[1].wins=0;reset()}else end((w?'Rival':'Red')+' wins the duel!')}}
  }}
  const solo=mode==='wave'||net;
  [...$('hud').children].forEach((el,i)=>{const f=i?F[1]:a,[n,h]=el.firstChild.children,bars=el.querySelectorAll('.bar');
    n.textContent=!i?'Red':net?'Online':mode==='wave'?'Wave '+(wave+1)+' of '+WAVES.length:duo?'Player two':'Rival';
    h.textContent=solo?(i?(net?live+' here':alive.length+' left'):''):'♥'.repeat(f.wins)+'♡'.repeat(Math.max(0,2-f.wins));
    bars.forEach(x=>x.hidden=solo&&!!i);for(const y of bars[0].children)y.style.width=100*f.hp/f.max+'%';bars[1].firstChild.style.width=f.sta+'%'});
  const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,gap=Math.min(12,Math.hypot(b.x-a.x,b.z-a.z));
  off+=((keys.KeyE|0)-(keys.KeyQ|0))*dt*2;
  const want=mode!=='demo'?(gap>1?Math.atan2(b.x-a.x,b.z-a.z)+Math.PI+off:yaw):t*.15;
  yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*(duo?2:3));
  const dist=Math.max(14,11/cam.aspect)+gap*.45+(mode==='wave'?2+(b.boss?2:0):net?2:0);
  shake=Math.max(0,shake-dt);
  look.lerp(new THREE.Vector3(mx,1.3,mz),Math.min(1,dt*6));
  cam.position.set(look.x+Math.sin(yaw)*dist*.92+(Math.random()-.5)*shake,dist*.4,look.z+Math.cos(yaw)*dist*.92);
  /* on the title screen the duel sits to the right of the menu */
  cam.lookAt(look);if(mode==='demo'&&cam.aspect>1)cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.18,0,innerWidth,innerHeight);else cam.clearViewOffset();
  lens.uniforms.focus.value=cam.position.distanceTo(look);
  for(const tr of trees)tr.g.visible=(tr.x-look.x)*Math.sin(yaw)+(tr.z-look.z)*Math.cos(yaw)<12;
  F.forEach((e,i)=>{if(i>=live)e.mesh.visible=e.trail.visible=e.burst.visible=false});
  cam.updateMatrixWorld();
  while($('bars').children.length<3)$('bars').innerHTML+='<i><b></b></i>';
  [...$('bars').children].forEach((el,i)=>{const e=F[i+1],on=i+1<live&&e.state!=='dead'&&mode!=='demo'&&$('menu').hidden;el.hidden=!on;if(!on)return;
    const v=new THREE.Vector3(e.x,2.9*e.size,e.z).project(cam);el.style.left=(v.x+1)/2*innerWidth+'px';el.style.top=(1-v.y)/2*innerHeight+'px';el.firstChild.style.width=Math.max(0,100*e.hp/e.max)+'%'});
  for(const f of F.slice(0,live)){f.mesh.visible=true;f.mesh.material.color.set(TIMES[now].tint);
    const side=f.fx*Math.cos(yaw)-f.fz*Math.sin(yaw),toward=f.fx*Math.sin(yaw)+f.fz*Math.cos(yaw);
    f.view=f.state==='dead'||Math.abs(side)>(f.view==='side'?.5:.62)?'side':toward>0?'front':'back';
    f.backstep=(f.x-f.px)*f.fx+(f.z-f.pz)*f.fz<0;f.px=f.x;f.pz=f.z;f.mesh.position.set(f.x,.08,f.z);f.mesh.rotation.set(-.2,yaw,0,'YXZ');
    f.mesh.scale.set((f.view==='side'&&side<0?-1:1)*f.size,f.size,1);blade(f,dt);(f.state==='dead'?dying:draw)(f.g,f,t);pixelSword(f);f.tex.needsUpdate=true}
  for(const q of petals){q.position.y-=dt*.6;q.position.x+=Math.sin(t+q.position.z)*dt*.5;q.rotation.x+=dt;if(q.position.y<0)q.position.y=7}
  R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.render(post,flat);
}
assetsReady.then(()=>{go('demo');requestAnimationFrame(loop)}).catch(()=>{$('result').textContent='Assets failed to load. Run the game with: npm start'});
