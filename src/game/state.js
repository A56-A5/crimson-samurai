/* combat in 3D */
let gauntlet=WAVES,foe='ronin',demoT=0,mode='demo',step=0,walked=0,duo=false,over=0,freeze=0,shake=0,yaw=.7,off=.7,drag=null,flasks=3,flaskWait=0;
const set=(f,s,d=0)=>{f.state=s;f.t=0;f.dur=d};
function spawn(f,x,z,type,hp){const T=TYPES[type]||{};
  Object.assign(f,{off:false,target:null,lastHp:undefined,flash:0,heal:0,x,z,px:x,pz:z,hp:hp||T.hp||100,max:hp||T.hp||100,sta:100,fx:f.kind?-1:1,fz:0,combo:0,cut:0,queued:false,blockAt:0,aiT:0,ai:null,peer:null,
    skin:type==='hero'?(mode==='demo'?'hero':profile.skin):type,move:null,cd:2,raged:false,head:T.head||0,col:T.col||['#a9121f','#640a1a','#d3333a'],size:T.size||1,boss:!!T.boss,bow:!!T.bow,spd:T.spd||4,dmg:T.dmg||14});
  if(!f.kind)f.max=100;set(f,'idle')}
function reset(){over=0;clearArrows();clearBossFx();
  if(mode==='wave'){applyMap();setTime(now)}
  if(mode==='wave'){const list=gauntlet[wave],h=F[0];
    flasks=wave?Math.min(3,flasks+1):3;
    if(!wave)spawn(h,-3,0,'hero');else spawn(h,h.x,h.z,'hero',Math.min(100,h.hp+50));
    live=1+list.length;list.forEach((k,i)=>spawn(F[i+1],7-i%2*2,(i-(list.length-1)/2)*4,k));
    say(TYPES[list[0]].boss?FOES[list[0]][0]:gauntlet.length>1?`Wave ${wave+1} of ${gauntlet.length}`:'Fight!',1500)}
  else if(mode==='online'){live=1;spawn(F[0],Math.random()*12-6,Math.random()*12-6,'hero')}
  else{live=2;spawn(F[0],-3,0,'hero');spawn(F[1],3,0,mode==='tut'?'ronin':mode==='play'?foe:SKINS[Math.random()*4|0],100);say('Round '+(F[0].wins+F[1].wins+1),1200)}
  setTimeout(()=>sfx('draw'),300)}
let msgT;function say(t,ms){if(mode==='demo')return;const m=$('msg');m.textContent=t;m.className='';void m.offsetWidth;m.className='pop';clearTimeout(msgT);msgT=setTimeout(()=>m.textContent='',ms)}
/* the shared flask: story, boss battles, boss rush and online all drink the same way */
function flaskTick(dt){
  const h=F[0];flaskWait-=dt;
  $('flask').hidden=false;
  const txt=touch?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2h4v3h-1v2c3 1 3 3 2 4 3 2 4 4 4 6 0 3-3 5-7 5s-7-2-7-5c0-2 1-4 4-6-1-1-1-3 2-4V5h-1z"/></svg><b>${flasks}</b>`:`Flask ×${flasks} (${label(binds.heal)})`;
  if($('flask').dataset.txt!==txt){$('flask').innerHTML=$('flask').dataset.txt=txt;$('flask').setAttribute('aria-label','Drink flask, '+flasks+' left')}
  if(hit.KeyR&&flasks&&flaskWait<=0&&h.state!=='dead'&&h.hp<h.max){
    flasks--;flaskWait=1;h.hp=Math.min(h.max,h.hp+55);sfx('good');say('Healed',500)}
}
