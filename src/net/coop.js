/* co-op bosses. The host moves the enemies; everyone judges their own hits, both ways.
   F[1..3] are enemies, F[4..6] are the other players. */
let coopOut={},coop=null,coopPick='',partyDown=false;
const C={};
function coopReset(){coop=null;coopOut={};Object.assign(C,{serial:0,wave:0,n:1,dealt:[0,0,0],parry:[0,0,0],tally:{},seen:{},wait:0});partyDown=false}
coopReset();
const waves=()=>C.kind==='rush'?WAVES:[[C.kind]];
const scale=(e,type)=>{const T=TYPES[type];e.max=Math.round((T.hp||100)*(1+.7*(C.n-1)));e.dmg=T.dmg*(1+.15*(C.n-1))};
function coopStart(list){const me=F[0];C.dealt=[0,0,0];C.parry=[0,0,0];C.tally={};C.seen={};clearArrows();clearBossFx();flasks=3;partyDown=false;
  if(me.state==='dead'||me.hp<=0)spawn(me,rnd(-6,0),rnd(-4,4),'hero');else me.hp=Math.min(100,me.hp+50);
  for(let i=1;i<4;i++){const e=F[i],type=list[i-1];spawn(e,7-i%2*2,(i-1-(list.length-1)/2)*4,type||'ronin');e.nick='';if(type){scale(e,type);e.hp=e.max}else{e.off=true;e.state='dead';e.hp=0}}
  say(TYPES[list[0]].boss?FOES[list[0]][0]:`Wave ${C.wave+1} of ${waves().length}`,1500)}
function coopDetect(peers){
  const host=peers.find(q=>q.presence.g),want=coopPick?'host':host?'guest':null;
  if(want===coop)return;coop=want;seats.clear();for(let i=1;i<F.length;i++){F[i].off=true;F[i].state='dead'}live=want?F.length:1;
  if(want==='host'){C.kind=coopPick;C.serial=1;coopStart(waves()[0])}}
/* my blade against the enemies */
function coopHit(a){for(let i=1;i<4;i++){const d=F[i];if(d.off||d.state==='dead'||d.state==='dash')continue;
  const dx=d.x-a.x,dz=d.z-a.z,n=Math.hypot(dx,dz)||1;if(n>(a.cut===2?2.8:2.4)*d.size||(dx*a.fx+dz*a.fz)/n<(a.cut===2?.7:.2))continue;
  if(d.state==='block'&&d.fx*a.fx+d.fz*a.fz<-.2){sfx('block');spray(d,8,['#ffe9a8'],3,3,9,.35);continue}
  const dmg=a.combo?20:14;C.dealt[i-1]+=dmg;shake=.25;sfx('hit');d.flash=.16;popup(d,'-'+dmg,'hit');spray(d,12,['#e0202f','#ffffff'],4,4,12,.5)}}
function coopHost(dt){
  const me=F[0],players=[me,...seats.values()],standing=players.filter(p=>p.state!=='dead'),list=waves()[C.wave];
  C.n=players.length;let left=0;
  for(let i=1;i<=list.length;i++){const e=F[i];if(e.state==='dead')continue;
    const was=e.max;scale(e,list[i-1]);const total=C.dealt[i-1]+Object.values(C.tally).reduce((s,d)=>s+(d[i-1]||0),0),hp=Math.max(0,e.max-total),hit=was===e.max&&hp<e.hp;
    e.hp=hp;if(!hp){set(e,'dead');sfx('ko');continue}left++;
    if(hit&&!e.boss&&e.state!=='stun')set(e,'hurt',.25);
    const t=standing.slice().sort((p,q)=>Math.hypot(p.x-e.x,p.z-e.z)-Math.hypot(q.x-e.x,q.z-e.z))[0];e.target=t;
    update(e,t||me,t&&e.state!=='hurt'?computer(e,t,dt):{x:0,z:0},dt)}
  for(let i=1;i<4;i++)if(F[i].state==='dead')F[i].t+=dt;
  partyDown=!standing.length;
  if(!left||partyDown){if(!C.wait){C.wait=4;say(partyDown?'The party fell':C.wave<waves().length-1?'Wave cleared':'Victory!',2500)}
    else if((C.wait-=dt)<=0){C.wait=0;C.wave=partyDown?C.wave:(C.wave+1)%waves().length;C.serial++;coopStart(waves()[C.wave])}}
  else C.wait=0}
const r2=v=>+v.toFixed(2);
function coopTick(dt,peers){live=F.length;
  for(let i=4;i<F.length;i++)F[i].off=![...seats.values()].includes(F[i]);
  if(coop==='host'){
    for(const q of peers){const P=q.presence;if(P.ws!==C.serial||!Array.isArray(P.d))continue;C.tally[q.peer]=P.d.map(v=>num(v));
      (Array.isArray(P.q)?P.q:[]).forEach((v,i)=>{const k=q.peer+i;if(num(v)>(C.seen[k]||0)){C.seen[k]=v;if(F[i+1]&&F[i+1].state!=='dead')set(F[i+1],'stun',.8)}})}
    coopOut={g:{k:C.kind,s:C.serial,w:C.wave,n:C.n,e:waves()[C.wave].map((type,i)=>{const e=F[i+1];return [type,r2(e.x),r2(e.z),r2(e.fx),r2(e.fz),e.state,e.cut,e.move,e.hp,e.to||0,r2(e.lift||0)]})},ws:C.serial,d:C.dealt,q:C.parry}}
  else{const G=peers.find(q=>q.presence.g)?.presence.g;if(!G||!Array.isArray(G.e))return;
    const list=G.e.slice(0,3).map(v=>Object.hasOwn(TYPES,v[0])?v[0]:'ronin');C.kind=G.k==='rush'?'rush':list[0];C.wave=num(G.w);C.n=Math.max(1,Math.min(4,num(G.n,1)));
    if(G.s!==C.serial){C.serial=G.s;coopStart(list)}
    partyDown=F[0].state==='dead'&&[...seats.values()].every(p=>p.state==='dead');
    G.e.slice(0,3).forEach((v,i)=>{const e=F[i+1],[,x,z,fx,fz,s,cut,move,hp,to,lift]=v,was=e.state,state=STATES.includes(s)?s:'idle';scale(e,list[i]);
      e.x+=(num(x)-e.x)*Math.min(1,dt*18);e.z+=(num(z)-e.z)*Math.min(1,dt*18);e.fx=num(fx,1);e.fz=num(fz);e.cut=[0,1,2].includes(cut)?cut:0;e.hp=num(hp);e.lift=num(lift);e.t+=dt;
      e.move=Object.hasOwn(WINDUP,move)?move:null;
      if(state===was)return;set(e,state,.3);
      if(state==='wind'&&e.move){say(CALLS[e.skin]?.[e.move]||'',800);sfx('warn')}
      if(state==='cut'){if(e.move&&e.boss){bossStrike(e);e.state='cut';if(Array.isArray(to))e.to=to;e.chain=0}else{sfx(weaponSound(e));e.bow?shoot(e):land(e,F[0])}}})
    coopOut={ws:C.serial,d:C.dealt,q:C.parry}}}
const coopText=()=>`Room ${room.code} · ${C.kind==='rush'?`Boss rush, wave ${C.wave+1}`:'Boss battle'} · Players ${seats.size+1}`;
