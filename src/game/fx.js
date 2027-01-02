/* feedback read straight from health changes, so every source of damage or healing shows it */
const fxPool=[...Array(80)].map(()=>{const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial());m.visible=false;scene.add(m);return {m,life:0,v:[0,0,0],g:0}});
let nextSpark=0;
function spray(f,n,colors,up,spread,g,life){for(let i=0;i<n;i++){const b=fxPool[nextSpark++%fxPool.length];
  b.m.material.color.set(pick(colors));b.m.scale.setScalar(rnd(.08,.17));b.m.position.set(f.x+rnd(-.5,.5),rnd(.5,1.8),f.z+rnd(-.5,.5));
  b.v=[rnd(-spread,spread),rnd(up*.4,up),rnd(-spread,spread)];b.g=g;b.life=life*rnd(.6,1);b.m.visible=true}}
function popup(f,text,kind){const el=document.createElement('div');el.className='dmg '+kind;el.textContent=text;
  const v=new THREE.Vector3(f.x,2.7*f.size,f.z).project(cam);el.style.left=(v.x+1)/2*view.w+'px';el.style.top=(1-v.y)/2*view.h+'px';
  document.body.append(el);setTimeout(()=>el.remove(),800)}
function feel(f,dt){
  const was=f.lastHp;f.lastHp=f.hp;f.flash=Math.max(0,(f.flash||0)-dt);f.heal=Math.max(0,(f.heal||0)-dt);
  if(was===undefined||mode==='demo')return;const d=Math.round(f.hp-was);
  if(d<0){if(f.state==='block'&&d>=-3){popup(f,'Blocked','block');spray(f,8,['#ffe9a8','#ffffff'],3,3,9,.35)}
    else{f.flash=.16;popup(f,'-'+-d,f.kind?'hit':'hurt');spray(f,16,['#e0202f','#ff6b52','#ffffff'],4,4,12,.5)}}
  else if(d>0&&!f.kind){f.heal=.9;popup(f,'+'+d,'heal');spray(f,30,['#7dff9a','#c9ffb0','#ffe27a'],2.4,.3,-1,.9)}}
/* drawn over the finished sprite: a white blink when struck, a green glow and a raised gourd when drinking */
function spriteFx(f){const g=f.g;if(!f.flash&&!f.heal)return;
  g.globalCompositeOperation='source-atop';g.fillStyle=f.flash?'rgba(255,255,255,.85)':`rgba(110,255,140,${(.25+.25*Math.sin(f.heal*18)).toFixed(2)})`;g.fillRect(0,0,96,72);g.globalCompositeOperation='source-over';
  if(f.heal>.25&&f.state!=='dead'){const x=51,y=f.heal>.7?30:27,box_=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
    box_('#170b14',x-1,y-1,8,11);box_('#c9802f',x,y+3,6,6);box_('#c9802f',x+1,y,4,3);box_('#f0c24f',x+1,y+4,2,2);box_('#8d1420',x,y+2,6,1);box_('#e8b48e',x+4,y+6,3,3)}}
function fxTick(dt){for(const b of fxPool){if(!b.m.visible)continue;b.life-=dt;b.v[1]-=b.g*dt;const p=b.m.position;p.x+=b.v[0]*dt;p.y=Math.max(.05,p.y+b.v[1]*dt);p.z+=b.v[2]*dt;if(b.life<=0)b.m.visible=false}}
