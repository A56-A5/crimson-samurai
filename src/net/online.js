/* online: everyone with the page open shares one meadow; each player judges the hits on themself */
let room=null,joining,kills=0,deaths=0,parried=0,parryOf=null,killer=null,respawn=0,sent=0;const seats=new Map();
const STATES=['idle','run','wind','cut','rec','block','dash','hurt','stun','dead'];
async function join(){kills=deaths=parried=0;flasks=3;seats.clear();$('guide').textContent='Connecting…';
  joining=joining||(window.claude?window.claude.use('room'):Promise.resolve(room));room=await joining;
  if(mode==='online'&&!room)$('guide').textContent='Online play works when this page is opened on claude.ai by signed-in people it has been shared with.'}
const num=(v,d=0)=>Number.isFinite(v)?v:d;
function online(dt){const me=F[0];if(!room)return;
  const peers=room.peers().filter(q=>!q.sameTab&&q.presence&&q.presence.o===1).slice(0,3);
  coopDetect(peers);
  for(const id of [...seats.keys()])if(!peers.some(q=>q.peer===id))seats.delete(id);
  for(const q of peers){const P=q.presence;let f=seats.get(q.peer);
    if(!f){f=F.slice(coop?4:1).find(e=>![...seats.values()].includes(e));spawn(f,num(P.x),num(P.z),SKINS[[...q.peer].reduce((n,c)=>n+c.charCodeAt(0),0)%4],100);
      Object.assign(f,{peer:q.peer,nick:cleanName(P.n),skin:Object.hasOwn(HERO_SKINS,P.sk)?P.sk:'ronin',max:100,size:1,seenN:num(P.pn),seenD:num(P.dn)});seats.set(q.peer,f)}
    const state=STATES.includes(P.s)?P.s:'idle',was=f.state;
    f.x+=(Math.max(-14,Math.min(14,num(P.x)))-f.x)*Math.min(1,dt*18);f.z+=(Math.max(-14,Math.min(14,num(P.z)))-f.z)*Math.min(1,dt*18);
    f.fx=num(P.fx,1);f.fz=num(P.fz);f.cut=[0,1,2].includes(P.c)?P.c:0;f.combo=P.b?1:0;f.hp=Math.max(0,Math.min(100,num(P.hp,100)));
    f.t+=dt;if(state!==was){set(f,state,.3);if((state==='cut'||state==='rec')&&was!=='cut'&&was!=='rec'){sfx('swing');if(!coop)land(f,me)}}
    if(num(P.pn)>f.seenN){f.seenN=P.pn;if(P.pt===selfId()){set(me,'stun',.8);popup(me,'Parried!','block')}}
    if(num(P.dn)>f.seenD){f.seenD=P.dn;if(P.kb===selfId()){kills++;say('Takedown!',900)}}}
  if(coop)coopTick(dt,peers);else{F.splice(1,F.length-1,...F.slice(1).sort((a,b)=>![...seats.values()].includes(a)-![...seats.values()].includes(b)));live=1+seats.size}
  if(me.state==='dead'&&(respawn-=dt)<=0&&!(coop&&partyDown)){flasks=3;spawn(me,Math.random()*12-6,Math.random()*12-6,'hero')}
  if((sent-=dt)<=0){sent=.04;room.presence({o:1,n:profile.name,sk:profile.skin,x:+me.x.toFixed(2),z:+me.z.toFixed(2),fx:+me.fx.toFixed(2),fz:+me.fz.toFixed(2),s:me.state,c:me.cut,b:me.combo,hp:me.hp,pn:parried,pt:parryOf,dn:deaths,kb:killer,...coopOut}).catch(()=>{})}
  $('guide').textContent=coop?coopText():(room.code?`Room ${room.code} · `:'')+(seats.size?`Players ${seats.size+1} · Your takedowns ${kills}`:'Waiting for players. Share the code or page.')}
const selfId=()=>{const q=room.peers().find(p=>p.sameTab);return q&&q.peer};
