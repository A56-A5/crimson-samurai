/* stand-in for the claude.ai room: lets two tabs of one browser play each other */
function localRoom(){const ch=new BroadcastChannel('crimson-samurais'),id=Math.random().toString(36).slice(2),others=new Map(),mine={};
  ch.onmessage=e=>others.set(e.data.id,{peer:e.data.id,sameTab:false,presence:e.data.p,at:Date.now()});
  return {peers(){for(const [k,v] of others)if(Date.now()-v.at>2500)others.delete(k);return [{peer:id,sameTab:true,presence:mine},...others.values()]},
    async presence(patch){Object.assign(mine,patch);ch.postMessage({id,p:{...mine}})}}}
