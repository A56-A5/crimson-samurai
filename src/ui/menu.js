let paused=false,pane='main',back='main';
function show(name){pane=name;for(const d of document.querySelectorAll('[data-p]'))d.hidden=d.dataset.p!==name}
function go(m){duo=m==='two';mode=duo?'play':m;paused=false;wave=0;off=duo?1.57:.7;F[0].wins=F[1].wins=0;
  if(mode!=='demo')unlock();const demo=mode==='demo';$('menu').hidden=!demo;$('hud').hidden=demo;$('quit').hidden=demo;$('guide').hidden=!(mode==='tut'||mode==='online');
  $('touch').style.visibility=demo?'hidden':'';if(demo)show('main');applyMap();applyTime();music();
  $('msg').textContent='';document.activeElement.blur();for(const k in keys)keys[k]=0;step=walked=0;reset();
  if(mode==='tut'){say('Tutorial',900);guide()}if(mode==='online')join();else if(room)room.presence({o:null})}
function pauseGame(on){paused=on&&mode!=='online';$('menu').hidden=!on;$('result').textContent=on?(paused?'Paused':'The fight goes on while this is open'):'';if(on)show('pause')}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='settings')back=pane;show(b.dataset.go)});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{$('result').textContent='';go(b.dataset.mode)});
$('done').onclick=()=>show(back);$('quit').onclick=()=>pauseGame($('menu').hidden);$('resume').onclick=()=>pauseGame(false);
$('leave').onclick=()=>{$('result').textContent='';go('demo')};
addEventListener('keydown',e=>{if(mode!=='demo'&&(e.code==='Escape'||e.code==='KeyP'))pauseGame($('menu').hidden)});
