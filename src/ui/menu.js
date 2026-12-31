let paused=false,pane='main',back='main';
function show(name){pane=name;for(const d of document.querySelectorAll('[data-p]'))d.hidden=d.dataset.p!==name}
function go(m){duo=m==='two';mode=duo?'play':m;paused=false;wave=0;off=duo?1.57:.7;F[0].wins=F[1].wins=0;
  if(mode!=='demo')unlock();const demo=mode==='demo';$('menu').hidden=!demo;$('hud').hidden=demo;$('quit').hidden=demo;$('guide').hidden=!(mode==='tut'||mode==='online');
  $('touch').style.visibility=demo?'hidden':'';if(demo)show('main');applyMap();applyTime();music();
  $('msg').textContent='';document.activeElement.blur();for(const k in keys)keys[k]=0;step=walked=0;reset();
  if(mode==='tut'){say('Tutorial',900);guide()}if(mode==='online')join();else if(room){room.presence({o:null});if(room.close){room.close();room=joining=null}}}
function pauseGame(on){paused=on&&mode!=='online';$('menu').hidden=!on;$('result').textContent=on?(paused?'Paused':'The fight goes on while this is open'):'';if(on)show('pause')}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='settings')back=pane;show(b.dataset.go)});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{$('result').textContent='';if(b.dataset.mode==='online'&&!window.claude)show('lobby');else go(b.dataset.mode)});
$('done').onclick=()=>show(back);$('quit').onclick=()=>pauseGame($('menu').hidden);$('resume').onclick=()=>pauseGame(false);
$('leave').onclick=()=>{$('result').textContent='';go('demo')};
addEventListener('keydown',e=>{if(mode!=='demo'&&(e.code==='Escape'||e.code==='KeyP'))pauseGame($('menu').hidden)});

/* room codes for peer-to-peer play */
let connecting=false;
async function enter(code,hosting){if(connecting)return;connecting=true;$('result').textContent=hosting?'Creating room…':'Joining…';
  try{const r=await peerRoom(code,hosting,()=>{go('demo');$('result').textContent='The host left the room.'});
    if(pane!=='lobby'){r.close();return}room=r;joining=Promise.resolve(r);$('result').textContent='';go('online')}
  catch(e){$('result').textContent=e.message}finally{connecting=false}}
$('create').onclick=()=>enter(Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join(''),true);
$('join').onclick=()=>{const code=$('code').value.trim().toUpperCase();if(code.length===5)enter(code,false);else $('result').textContent='Enter the 5-character code.'};
