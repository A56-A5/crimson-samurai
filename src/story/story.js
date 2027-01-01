/* journey state: shrines, people, memories, enemies that notice you, and saving */
const INTRO=['The night the school burned, three who had sworn to guard it stood aside.','You were away. When you came back there was only smoke, and Master Soun was gone.',
  'Find the Warlord, the Abbot, and Tsukiko. Learn why.'];
const ARRIVE=['Ash still drifts from the roofs you grew up under.','Shutters close as you pass. Someone has taught them to fear a sword.','His banners hang over a road that once belonged to everyone.',
  'The river has not frozen this early in living memory.','The pilgrims are gone. Their lamps are still burning.','No bell has rung here in forty days.',
  'The bamboo closes behind you.','Every lantern on this street is lit for one guest.','The moon sits low over the water where you both learned to stand.'];
/* people, in the order their 'n' tiles appear in each block */
const PEOPLE={0:[['Old Gardener','You came back. I buried who I could.','The plum tree survived. I water it. It is the one thing here that still listens to me.','Master Soun walked north with the Warlord’s men. He was not in chains.']],
  1:[['Child','The big man with horns on his helmet takes our rice.','My father says he used to teach at your school.','I have a wooden sword too! Mother says it is only for hitting weeds.'],['Rice Farmer','The fort is north of here. The gate stays shut until he says otherwise.','Bad year for rice, good year for complaining. I have had a fine harvest of that.']],
  2:[['Deserter','He cries out at night. Says he only meant to hold the door.','Me? I was a spear carrier. Now I carry nothing, and I sleep much better.']],3:[['Ferryman','The Abbot sealed the town road. To keep someone out, or something in?','Forty years on this river. I charge the living one coin. The other sort ride free.']],
  4:[['Tea Seller','Genkai carried an old man up the temple steps. Grey beard, burned hands.','Sit, sit. The first cup is free. The gossip costs extra.'],['Pilgrim','Rest at the shrines. The road forgets the dead, but they do not.','I have walked to nine temples to ask forgiveness. I still forget what for on the hills.']],
  5:[['Young Monk','The Abbot swore an oath to your master. He will not tell us which.','I am meant to be sweeping in silence. Please do not tell anyone I spoke.']],6:[['Lost Hunter','Stay on the turns you know. The shinobi wait at the ones you don’t.','I came out for mushrooms three days ago. My wife will not believe any of this.']],
  7:[['Lamp Keeper','She pays me to keep them lit. She says you always feared the dark.','My knees hate these steps. My purse likes them. We argue every evening.']],8:[['Master Soun','I asked them to let it burn. The school taught killers, and I was the first.','You still hold your shoulders as I taught you. I had hoped you would forget.','She stayed to guard me from you. Put the sword down, or finish it.']]};
const MEMORIES=['A training sword, cut with two names: yours and hers.','A torn page: “Strength without an oath is only weather.”','The Warlord’s letter, never sent: “Forgive me. I held the door.”',
  'A child’s drawing of four fighters under one roof.','Prayer beads, one scorched black.','Genkai’s ledger: “Rice for the temple. Medicine for S.”',
  'A hair ribbon, tied to a bamboo stalk to mark the way.','A note in her hand: “If you reach the lanterns, you are not too late.”','Your master’s seal, broken in two.'];
const BOSS_LINES={warlord:'“Turn back. I could not stop it then. I can stop you now.”',genkai:'“I gave my word. No one reaches him. Not even his own student.”',tsukiko:'“You took your time. Draw.”'};
let save={cp:0,lit:[0],slain:[],seen:[]},here=-1,fallen=new Set(),flasks=3,bossAwake=false,flaskWait=0,talk=[],spot=null,introduced=new Set();
const floors=scene.children.filter(o=>o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===200);
const loadSave=()=>{try{return JSON.parse(localStorage.getItem('story2'))}catch(e){return null}};
const store=()=>{try{localStorage.setItem('story2',JSON.stringify(save))}catch(e){}};
const slot=i=>AREAS[i].find('s')[0];
/* people are sprites standing in the world */
const folk=[];
function person(x,z,index){const c=document.createElement('canvas');c.width=96;c.height=72;c.getContext('2d').drawImage(sheets.folk,index*96,0,96,72,0,0,96,72);
  const tex=new THREE.CanvasTexture(c);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide}));m.position.set(x,.08,z);scene.add(m);return m}
/* dialogue */
function speak(name,lines){$('lore').hidden=true;talk=lines.map(l=>[name,l]);nextLine()}
function nextLine(){const t=talk.shift(),el=$('talk');el.hidden=!t;if(!t)return;el.children[0].textContent=t[0];el.children[1].textContent=t[1]}
function storyStart(){
  const s=loadSave();if(s&&Array.isArray(s.lit)&&Array.isArray(s.slain)&&Array.isArray(s.seen)&&s.cp>=0&&s.cp<9)save=s;
  for(const g of built)scene.remove(g);built=[];trees=[];arena='';floors.forEach(f=>f.scale.set(4,4,1));
  if(!folk.length){let n=0;AREAS.forEach((A,i)=>A.find('n').forEach(([x,z],k)=>folk.push({i,k,m:person(x,z,n++),x,z})))}
  respawnStory();if(!save.seen.includes('intro')){save.seen.push('intro');store();speak('',INTRO)}}
function respawnStory(){
  const [x,z]=slot(save.cp),h=F[0];clearArrows();clearBossFx();over=0;flasks=3;fallen.clear();introduced.clear();here=-1;talk=[];nextLine();
  spawn(h,x,z+.6,'hero');h.hp=h.max=120;h.ox=h.x;h.oz=h.z;live=1;off=yaw=0;look.set(h.x,1.3,h.z);enterArea(save.cp)}
function storyLeave(){if(here<0)return;for(const s of scenes)if(s)s.root.visible=false;for(const p of folk)p.m.visible=false;floors.forEach(f=>{f.scale.set(1,1,1);f.position.x=f.position.z=0});here=-1;trees=[];arena='';
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();for(const id of ['interact','flask','minimap','lore','talk'])$(id).hidden=true}
function enterArea(i){
  here=i;const R_=REGIONS[i/3|0],A=AREAS[i],near=k=>Math.max(Math.abs(AREAS[k].at[0]-A.at[0]),Math.abs(AREAS[k].at[1]-A.at[1]))<2;
  AREAS.forEach((_,k)=>{if(near(k))buildScene(k).root.visible=true;else if(scenes[k])scenes[k].root.visible=false});
  arena=R_.theme;setTime(R_.time);
  const spots=A.find('e'),list=A.boss?(save.slain.includes(A.boss)?[]:[[A.boss,A.find('k')[0]]]):A.foes.map((t,k)=>fallen.has(i+':'+k)?null:[t,spots[k%spots.length]]);
  let n=0;list.forEach((e_,k)=>{if(!e_||!e_[1]||n>=F.length-1)return;const [type,[x,z]]=e_,e=F[++n];spawn(e,x,z,type);const a=k*2.3+i;
    Object.assign(e,{home:[x,z],alert:false,id:i+':'+k,fx:Math.cos(a),fz:Math.sin(a),look:a,ox:x,oz:z,bang:0})});
  live=1+n;bossAwake=false;lore(ARRIVE[i])}
let loreT;function lore(text){const el=$('lore');el.textContent=text;el.hidden=false;clearTimeout(loreT);loreT=setTimeout(()=>el.hidden=true,6000)}
/* walls block sight, so you can slip past */
function sees(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));for(let k=1;k<n;k++){const c=tileAt(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);if('T#HRPc'.includes(c))return false}return true}
function watch(e,h,dt){
  const dx=h.x-e.x,dz=h.z-e.z,d=Math.hypot(dx,dz)||1,far=Math.hypot(e.x-e.home[0],e.z-e.home[1]);
  if(!e.alert){const seen=e.hp<e.max||(d<(e.boss?14:11)&&(d<3.5||(dx*e.fx+dz*e.fz)/d>.2)&&sees(e,h));
    if(seen&&h.state!=='dead'){e.alert=true;e.bang=1.2;sfx('draw');if(e.boss&&!introduced.has(e.skin)){introduced.add(e.skin);speak(FOES[e.skin][0],[BOSS_LINES[e.skin]]);e.cd=3}}
    else{const t=performance.now()/1000+e.look*3,mx=e.home[0]+(e.boss?0:Math.cos(t*.3)*2.5)-e.x,mz=e.home[1]+(e.boss?0:Math.sin(t*.3)*2.5)-e.z,m=Math.hypot(mx,mz);
      if(m>.6)return {o:{x:e.x+mx,z:e.z+mz},c:{x:mx/m*.35,z:mz/m*.35}};
      const a=e.look+Math.sin(t*.5)*.8;return {o:{x:e.x+Math.cos(a),z:e.z+Math.sin(a)},c:{x:0,z:0}}}}
  if(e.alert&&!e.boss&&(far>26||d>24)){e.alert=false;return {o:h,c:{x:0,z:0}}}
  return {o:h,c:talk.length||!$('talk').hidden?{x:0,z:0}:computer(e,h,dt)}}
function storyTick(dt){
  const h=F[0];walkable(h,save.slain);for(const e of F.slice(1,live))walkable(e,save.slain);
  const i=areaAt(h.x,h.z);if(i>=0&&i!==here&&h.state!=='dead'){enterArea(i);say(AREAS[i].name,1600)}
  const t=performance.now()/1000,s=Math.sin(yaw),c=Math.cos(yaw);
  for(const sc of scenes){if(!sc||!sc.root.visible)continue;if(sc.flame)sc.flame.rotation.y+=dt*3;
    for(const r of sc.roofs){const dx=r.x-h.x,dz=r.z-h.z,along=dx*s+dz*c,side=Math.abs(dx*c-dz*s);r.top.visible=!(along>-1&&along<16&&side<r.r+2.5)}}
  scenes.forEach((sc,k)=>{if(!sc)return;sc.flame.visible=save.lit.includes(k);sc.gate.visible=!save.slain.includes(AREAS[k].boss||(k===3?'warlord':'genkai'))});
  /* the eight nearest lamps give light */
  const all=scenes.flatMap(sc=>sc&&sc.root.visible?sc.lamps:[]).sort((p,q)=>Math.hypot(p[0]-h.x,p[1]-h.z)-Math.hypot(q[0]-h.x,q[1]-h.z)).slice(0,8),dim=REGIONS[here/3|0].time==='day'?0:TIMES[now].glow;
  lamps.forEach((l,k)=>{const q=all[k];l.visible=!!q&&dim>0;if(q)l.position.set(q[0],1.6,q[1]);l.intensity=2.4*dim});
  for(const p of folk){p.m.visible=!!scenes[p.i]&&scenes[p.i].root.visible;p.m.rotation.set(-.2,yaw,0,'YXZ');p.m.scale.y=1+Math.sin(performance.now()/600+p.x)*.015}
  for(const e of F.slice(1,live)){e.bang-=dt;if(e.state==='dead'){if(e.boss){if(!save.slain.includes(e.skin)){save.slain.push(e.skin);store();setTimeout(()=>say(save.slain.length===3?'Journey complete':'The way is open',2600),2500)
    if(save.slain.length===3)setTimeout(()=>{if(mode==='story')speak('Master Soun',['She chose to stand between us. Now you choose what the school becomes.','Go home. Plant something where it burned.'])},5000)}}else fallen.add(e.id)}}
  bossAwake=F.slice(1,live).some(e=>e.boss&&e.alert&&e.state!=='dead');music();
  /* what is within reach */
  const calm=h.state!=='dead'&&!F.slice(1,live).some(e=>e.alert&&e.state!=='dead'),close=([x,z],r=2.8)=>Math.hypot(h.x-x,h.z-z)<r;spot=null;
  if(calm){const who=folk.find(p=>p.i===here&&close([p.x,p.z])),note=AREAS[here].find('m').find(p=>close(p,2.6));
    if(close(slot(here)))spot=['shrine',save.lit.includes(here)?'Rest at shrine':'Light the shrine'];else if(who)spot=['talk','Talk',who];else if(note)spot=['memory','Read']}
  const btn=$('interact'),talking=!$('talk').hidden;btn.hidden=!spot&&!talking;btn.textContent=(talking?'Next':spot?spot[1]:'')+(touch?'':` (${label(binds.rest)})`);
  if(hit.KeyF){if(talking)nextLine();else if(spot){if(spot[0]==='shrine')rest();if(spot[0]==='talk'){const p=spot[2],d=(PEOPLE[p.i]||[])[p.k];if(d)speak(d[0],d.slice(1))}if(spot[0]==='memory')speak('Memory',[MEMORIES[here]])}}
  flaskWait-=dt;$('flask').hidden=false;$('flask').textContent=`Flask ×${flasks}`+(touch?'':` (${label(binds.heal)})`);
  if(hit.KeyR&&flasks&&flaskWait<=0&&h.state!=='dead'&&h.hp<h.max){flasks--;flaskWait=1;h.hp=Math.min(h.max,h.hp+55);sfx('good');say('Healed',500)}
  for(const f of floors){f.position.x=h.x;f.position.z=h.z}
  const a=TIMES[now].at;sun.position.set(h.x+a[0],a[1],h.z+a[2]);sun.target.position.set(h.x,0,h.z);if(!sun.target.parent)scene.add(sun.target);sun.target.updateMatrixWorld();
  for(const q of petals){if(Math.abs(q.position.x-h.x)>15)q.position.x=h.x+rnd(-15,15);if(Math.abs(q.position.z-h.z)>15)q.position.z=h.z+rnd(-15,15)}
  drawMap()}
function rest(){if(!save.lit.includes(here))save.lit.push(here);save.cp=here;store();const h=F[0];h.hp=h.max;h.sta=100;flasks=3;fallen.clear();enterArea(here);sfx('sheath');say('Checkpoint saved',1400)}
/* the minimap draws the blocks you have reached */
function drawMap(){const m=$('minimap'),g=m.getContext('2d'),S=2.8;m.hidden=false;g.clearRect(0,0,m.width,m.height);
  if(!save.seen.includes(here)){save.seen.push(here);store()}
  AREAS.forEach((A,i)=>{if(!save.seen.includes(i))return;const bx=A.at[0]*15*S,by=(2-A.at[1])*15*S;A.grid.forEach((row,r)=>row.forEach((c,k)=>{if(c==='T')return;
    g.fillStyle='#HRP'.includes(c)?'#5a3a40':c==='~'?'#3f6690':c==='='?'#c9ad86':'#8a7262';g.fillRect(bx+k*S,by+r*S,S+.5,S+.5)}))
    if(save.lit.includes(i)){const [x,z]=slot(i);g.fillStyle='#ffb340';g.fillRect(x/3*S-2,z/3*S-2,5,5)}});
  g.fillStyle='#fff';g.fillRect(F[0].x/3*S-2,F[0].z/3*S-2,5,5)}
$('interact').onclick=()=>hit.KeyF=1;$('talk').onclick=nextLine;$('flask').onclick=()=>hit.KeyR=1;
$('continue').onclick=()=>go('story');
$('newgame').onclick=()=>{save={cp:0,lit:[0],slain:[],seen:[]};store();go('story')};
const refreshStory=()=>$('continue').hidden=!loadSave();
