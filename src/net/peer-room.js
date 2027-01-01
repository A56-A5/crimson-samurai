/* peer-to-peer room over WebRTC (PeerJS). The host relays between guests, up to four players.
   Same shape as the claude.ai room: peers() and presence(). */
const PREFIX='crimson-samurai-',MAX_GUESTS=3;
/* STUN finds the public mapping; Metered's TURN relays when two NATs refuse a direct path
   (PeerJS discontinued its free TURN in 2023). window.PEER_OPTIONS overrides all of this. */
const ICE={config:{iceServers:[
  {urls:['stun:stun.l.google.com:19302','stun:stun.relay.metered.ca:80']},
  {urls:['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp',
         'turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'],
   username:'38cf57a0886a65b6b11f8300',credential:'NxQBlavNOEX/+pOo'}]}};
function peerRoom(code,hosting,onLost){return new Promise((resolve,reject)=>{
  const options=window.PEER_OPTIONS||ICE,peer=hosting?new Peer(PREFIX+code,options):new Peer(options);
  const others=new Map(),links=new Set(),mine={};let done=false,closed=false;
  const fail=why=>{if(done)return;done=true;clearTimeout(timer);peer.destroy();reject(new Error(why))};
  const timer=setTimeout(()=>fail('Could not connect. Check the code, or your network may block direct connections.'),15000);
  const store=(id,p)=>{if(typeof id==='string'&&p&&typeof p==='object')others.set(id,{peer:id,sameTab:false,presence:p,at:Date.now()})};
  const send=(c,msg)=>{if(c.open)c.send(msg)};
  const room={code,
    peers(){for(const [k,v] of others)if(Date.now()-v.at>3000)others.delete(k);return [{peer:peer.id,sameTab:true,presence:mine},...others.values()]},
    async presence(patch){Object.assign(mine,patch);for(const c of links)send(c,{id:peer.id,p:mine})},
    close(){closed=true;peer.destroy()}};
  const ready=()=>{if(done)return;done=true;clearTimeout(timer);resolve(room)};
  function wire(c){
    c.on('open',()=>{links.add(c);if(!hosting)ready()});
    c.on('data',m=>{if(!m)return;
      if(m.full){fail('That room is full.');return}
      const id=hosting?c.peer:m.id;if(id===peer.id)return;store(id,m.p);
      if(hosting)for(const o of links)if(o!==c)send(o,{id,p:m.p})});
    c.on('close',()=>{links.delete(c);others.delete(c.peer);if(!hosting&&!closed){others.clear();onLost&&onLost()}});
  }
  peer.on('open',()=>{if(hosting)ready();else wire(peer.connect(PREFIX+code,{reliable:false}))});
  if(hosting)peer.on('connection',c=>{if(links.size>=MAX_GUESTS){c.on('open',()=>{c.send({full:true});setTimeout(()=>c.close(),500)});return}wire(c)});
  peer.on('error',e=>fail(e.type==='peer-unavailable'?'No room with that code.':e.type==='unavailable-id'?'That code is taken. Try again.':'Connection error: '+e.type));
})}
