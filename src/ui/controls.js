/* rebindable controls. Physical keys and mouse buttons are translated to the game's internal codes. */
const ACTIONS={up:['Move forward','KeyW','KeyW'],down:['Move back','KeyS','KeyS'],left:['Move left','KeyA','KeyA'],right:['Move right','KeyD','KeyD'],
  slash:['Slash','KeyJ','Mouse0'],block:['Block / parry','KeyK','Mouse2'],dash:['Dash','KeyL','Space'],heal:['Drink flask','KeyR','KeyR'],rest:['Rest at shrine','KeyF','KeyF'],
  camL:['Camera left','KeyQ','KeyQ'],camR:['Camera right','KeyE','KeyE']};
const defaults=()=>Object.fromEntries(Object.entries(ACTIONS).map(([k,v])=>[k,v[2]]));
let binds=defaults(),binding=null;
try{Object.assign(binds,JSON.parse(localStorage.getItem('binds')))}catch(e){}
const label=c=>({Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Space:'Space'})[c]||String(c).replace(/^(Key|Digit)/,'').replace(/^Arrow(.*)/,'$1 arrow').replace(/(Left|Right)$/,' $1').trim();
/* J, K and L keep working unless you give them another job */
const internal=code=>{const a=Object.keys(binds).find(k=>binds[k]===code)||{KeyJ:'slash',KeyK:'block',KeyL:'dash'}[code];return a&&ACTIONS[a][1]};
function drawBinds(){$('binds').innerHTML=Object.entries(ACTIONS).map(([k,v])=>`<div class="row2"><span>${v[0]}</span><button data-bind="${k}">${binding===k?'Press a key…':label(binds[k])}</button></div>`).join('')}
function assign(code){if(code!=='Escape'&&code!=='KeyP'){const other=Object.keys(binds).find(k=>binds[k]===code);if(other)binds[other]=binds[binding];binds[binding]=code;
    try{localStorage.setItem('binds',JSON.stringify(binds))}catch(e){}}binding=null;drawBinds()}
$('binds').onclick=e=>{const b=e.target.closest('[data-bind]');if(b&&!binding){binding=b.dataset.bind;drawBinds()}};
$('resetkeys').onclick=()=>{binds=defaults();binding=null;try{localStorage.removeItem('binds')}catch(e){}drawBinds()};
addEventListener('pointerdown',e=>{if(binding&&e.pointerType==='mouse'){e.preventDefault();e.stopPropagation();assign('Mouse'+e.button)}},true);
onkeydown=e=>{if(binding){e.preventDefault();assign(e.code);return}if(e.target.type==='text')return;const c=internal(e.code);if(c){if($('menu').hidden)e.preventDefault();press(c)}};
onkeyup=e=>{const c=internal(e.code);if(c)keys[c]=0};
R.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;e.preventDefault();const c=internal('Mouse'+e.button);if(c)press(c)});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;const c=internal('Mouse'+e.button);if(c)keys[c]=0});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(mode!=='demo'&&$('menu').hidden)off+=Math.sign(e.deltaY)*.18},{passive:true});
addEventListener('click',e=>{if(e.target.tagName==='BUTTON'&&!binding)e.target.blur()});
function tab(name){for(const d of document.querySelectorAll('[data-t]'))d.hidden=d.dataset.t!==name;for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===name);binding=null;drawBinds()}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));tab('game');
