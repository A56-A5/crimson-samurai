/* fighters are drawn from baked sprite sheets (npm run sprites) */
const SHEET_NAMES=['hero','ronin','kasa','shinobi','guard','archer','warlord','genkai','tsukiko','azure','jade','gold','ivory'],VIEWS=['side','front','back'];
const sheets={};let hands={};
const assetsReady=Promise.all([fetch('assets/sprites/frames.json').then(r=>r.json()).then(j=>hands=j),
  ...[...SHEET_NAMES,'folk'].map(n=>new Promise((ok,fail)=>{const i=new Image();i.onload=ok;i.onerror=fail;i.src=(window.assetURL||(p=>p))(`assets/sprites/${n}.png`);sheets[n]=i}))]);
function frameOf(f,t){const b=f.cut===1?1:0,s=f.state;
  if(s==='idle')return Math.sin(t*3+f.head*2)>.3?1:0;
  if(s==='run'){const i=((Math.floor(t*13/6.2832*8)%8)+8)%8;return 2+(f.backstep?7-i:i)}
  const i={wind:10,cut:12,rec:14}[s];return i!==undefined?i+b:s==='block'?16:s==='dash'?17:18}
function draw(g,f,t){const col=frameOf(f,t),row=VIEWS.indexOf(f.view||'side'),name=f.skin||'ronin';
  g.clearRect(0,0,96,72);g.drawImage(sheets[name],col*96,row*72,96,72,0,0,96,72);
  const [hx,hy,nx,ny]=hands[name][VIEWS[row]][col];f.hand=[hx,hy];f.neck=[nx,ny]}
