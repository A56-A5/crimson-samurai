let paused=false,pane='main',back='main',ended=false;
function show(name){if(name==='story')refreshStory();pane=name;for(const d of document.querySelectorAll('[data-p]'))d.hidden=d.dataset.p!==name}
/* phones that allow it switch to real landscape; others get the rotated layout */
function landscape(){if(!touch)return;const el=document.documentElement;if(el.requestFullscreen)el.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}
function go(m){ended=false;coopReset();if(m!=='demo')landscape();duo=false;mode=m;demoT=0;paused=false;wave=0;if(mode!=='story')storyLeave();off=.7;F[0].wins=F[1].wins=0;
  if(mode!=='demo')unlock();const demo=mode==='demo';$('menu').hidden=!demo;$('hud').hidden=demo;$('quit').hidden=demo;$('guide').hidden=!(mode==='tut'||mode==='online');
  $('flask').hidden=mode!=='story'&&mode!=='wave'&&mode!=='online';
  $('touch').style.visibility=demo?'hidden':'';if(demo)show('main');applyMap();applyTime();music();
  $('msg').textContent='';document.activeElement.blur();for(const k in keys)keys[k]=0;step=walked=0;if(mode==='story'){$('hud').hidden=false;storyStart()}else reset();
  if(mode==='tut'){say('Tutorial',900);guide()}if(mode==='online')join();else if(room){room.presence({o:null});if(room.close){room.close();room=joining=null}}}
/* the match is over: stay in the arena and offer the same fight again */
function finish(txt){ended=true;$('menu').hidden=false;$('quit').hidden=$('flask').hidden=$('guide').hidden=true;$('touch').style.visibility='hidden';$('result').textContent=txt;show('end')}
$('retry').onclick=()=>{const map=arena,time=now;$('result').textContent='';go(mode);buildMap(map);setTime(time)};
$('endmenu').onclick=()=>{$('result').textContent='';go('demo')};
function pauseGame(on){if(ended)return;paused=on&&mode!=='online';$('menu').hidden=!on;$('result').textContent=on?(paused?'Paused':'The fight goes on while this is open'):'';if(on)show('pause')}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='settings')back=pane;show(b.dataset.go)});
const offer=(id,types,start)=>{$(id).innerHTML=types.map(t=>`<button data-foe="${t}">${FOES[t][0]}<small>${FOES[t][1]}</small></button>`).join('');
  $(id).onclick=e=>{const b=e.target.closest('[data-foe]');if(!b)return;$('result').textContent='';start(b.dataset.foe)}};
offer('foes',['ronin','kasa','shinobi','guard','archer'],t=>{foe=t;go('play')});
offer('bosses',['warlord','genkai','tsukiko'],t=>{gauntlet=[[t]];go('wave')});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{$('result').textContent='';if(b.dataset.mode==='wave')gauntlet=WAVES;if(b.dataset.mode==='online'&&!window.claude)show('lobby');else go(b.dataset.mode)});
$('done').onclick=()=>show(back);$('quit').onclick=()=>pauseGame($('menu').hidden);$('resume').onclick=()=>pauseGame(false);
$('leave').onclick=()=>{$('result').textContent='';go('demo')};
addEventListener('keydown',e=>{if(e.target.type!=='text'&&mode!=='demo'&&(e.code==='Escape'||e.code==='KeyP'))pauseGame($('menu').hidden)});

/* room codes for peer-to-peer play */
let connecting=false;
async function enter(code,hosting){if(connecting)return;connecting=true;$('result').textContent=hosting?'Creating room…':'Joining…';
  try{const r=await peerRoom(code,hosting,()=>{go('demo');$('result').textContent='The host left the room.'});
    if(pane!=='lobby'){r.close();return}room=r;coopPick=hosting?$('gmode').value:'';joining=Promise.resolve(r);$('result').textContent='';go('online')}
  catch(e){$('result').textContent=e.message}finally{connecting=false}}
$('create').onclick=()=>enter(Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join(''),true);
$('join').onclick=()=>{const code=$('code').value.trim().toUpperCase();if(code.length===5)enter(code,false);else $('result').textContent='Enter the 5-character code.'};
