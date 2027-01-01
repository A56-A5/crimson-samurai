/* controller (standard layout): left stick moves, right stick turns the camera, X slash, B or LB block,
   RT or RB dash, Y flask, A rest / talk, Start pause. In menus: D-pad or stick, A to choose, B to go back. */
{const MAP={2:'KeyJ',1:'KeyK',4:'KeyK',7:'KeyL',5:'KeyL',3:'KeyR',0:'KeyF'};
let was=[],using=false,navAt=0,index=0,last=0;
const items=()=>[...document.querySelectorAll('#menu button,#menu select,#menu input')].filter(e=>e.offsetParent!==null);
function menu(down,ax,ay,now){
  const list=items();if(!list.length)return;index=Math.min(index,list.length-1);
  let v=down(13)?1:down(12)?-1:0,h=down(15)?1:down(14)?-1:0;
  if(now>navAt){if(!v&&Math.abs(ay)>.6)v=Math.sign(ay);if(!h&&Math.abs(ax)>.6)h=Math.sign(ax);if(Math.abs(ay)>.6||Math.abs(ax)>.6)navAt=now+220}
  if(v){index=(index+v+list.length)%list.length;list[index].scrollIntoView({block:'nearest'})}
  const el=list[index];
  if(h&&el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+h+el.length)%el.length;el.dispatchEvent(new Event('change'))}
  if(h&&el.type==='range'){h>0?el.stepUp(2):el.stepDown(2);el.dispatchEvent(new Event('input'))}
  document.querySelectorAll('.pad').forEach(e=>e.classList.remove('pad'));el.classList.add('pad');
  if(down(0)&&el.tagName==='BUTTON'){index=0;el.click()}
  if(down(1)){const b=list.find(e=>/^(Back)$/.test(e.textContent.trim())||e.id==='resume');if(b){index=0;b.click()}}}
function poll(now){requestAnimationFrame(poll);
  const dt=Math.min((now-last)/1000,.05)||0;last=now;
  const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);if(!pad){if(using){using=false;stick.on=false}return}
  const pressed=pad.buttons.map(b=>b.pressed||b.value>.4),down=i=>pressed[i]&&!was[i],axis=i=>Math.abs(pad.axes[i]||0)>.22?pad.axes[i]:0,ax=axis(0),ay=axis(1);
  if(down(9)&&mode!=='demo')pauseGame($('menu').hidden);
  if(!$('menu').hidden){menu(down,ax,ay,now);for(const i in MAP)keys[MAP[i]]=0}
  else{document.querySelectorAll('.pad').forEach(e=>e.classList.remove('pad'));
    if(ax||ay){using=true;stick.on=true;stick.x=ax;stick.y=ay}else if(using){using=false;stick.on=false;stick.x=stick.y=0}
    if(axis(2))off-=axis(2)*dt*2.6;
    for(const [i,code] of Object.entries(MAP)){if(down(+i))press(code);else if(!pressed[i]&&was[i]&&!Object.entries(MAP).some(([j,c])=>c===code&&pressed[j]))keys[code]=0}}
  was=pressed}
requestAnimationFrame(poll)}
