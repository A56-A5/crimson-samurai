/* journey state: shrines, people, memories, enemies that notice you, and saving */
const INTRO=['You left for one winter. You came home to a black field where your school stood.','The village saw three people walk out of the fire. Kurogane. Tetsugan. Tsukiko. Your own family.',
  'Nobody found Master Soun. Find the three. Make them tell you why.'];
const ARRIVE=['Home. Start with whoever is still alive to talk.','Shirakawa pays Kurogane in rice. His fort lies east.','Kurogane is inside. He taught you how to hold a sword.',
  'North of the fort, the river has frozen. Cross it to reach the temple town.','Tetsugan closed this road to strangers. You are one now.','Tetsugan’s temple. Forty days without a bell.',
  'Tsukiko’s path. She always knew you would get lost in here.','Every lantern is lit. Someone is expecting you.','The terrace where you and Tsukiko swore to protect each other.'];
/* people, in the order their 'n' tiles appear in each block */
const PEOPLE={0:[['Old Gardener','Twelve students. I dug nine graves. Count that again, child.','You, the girl, and who is the third? Nobody I know was missing but you three.']],
  1:[['Child','The horn man takes our rice. Then at night he leaves half of it back.','He says if anyone asks, he is very frightening.'],['Rice Farmer','A lord’s riders came last autumn asking for your master’s best pupils. To do quiet work.','Your master poured them tea and said no. They said they would return with torches.']],
  2:[['Deserter','The riders think Soun is dead. Kurogane told them so. He keeps this fort so they keep believing it.']],3:[['Ferryman','A monk crossed in the night with a burned man on his back. He paid double to be forgotten.','I forget very well. Triple and I would not be telling you.']],
  4:[['Tea Seller','The lord’s list had one name at the top. Yours.','Drink. You look like someone who just lost an argument with herself.'],['Pilgrim','I saw a swordswoman burn a roll of papers by the road. Every student’s name was on it.']],
  5:[['Young Monk','The old man upstairs never sleeps. He keeps asking if you are eating.']],6:[['Lost Hunter','A woman cut marks in the bamboo for someone. Follow the red ribbons.']],
  7:[['Lamp Keeper','She said: light them all. If you come angry, you should at least be able to see.']],8:[['Master Soun','You found me. Sit a moment before you decide anything.','I set the fire. A school that no longer stands cannot be ordered to send killers.']]};
const MEMORIES=['A training sword cut with two names: yours and Tsukiko’s.','A lord’s order, half burned: “Send your finest. They will not be returning.”','Kurogane’s letter: “Let them call me a thief. Better than them finding the old man.”',
  'A child’s drawing of four fighters under one roof.','Prayer beads, one scorched black.','Tetsugan’s ledger: “Burn salve. Rice for two. Say nothing to the pupil.”',
  'A red ribbon, tied to a bamboo stalk to mark the way.','Tsukiko’s note: “If you reach the lanterns, you are not too late.”','The school seal, broken in two on purpose.'];
const BOSS_LINES={warlord:['So. The one who was away.','Go home. Oh. Right.','I will not explain. If you cannot beat me, you cannot survive knowing.'],
  genkai:['You tracked mud across my temple.','I swore on my life that no blade reaches the old man. Yours is a blade.'],tsukiko:['You took your time.','I burned my own name off that list. I burned yours first.','Draw. I want to see whether you were worth it.']};
const LAST_WORDS={warlord:[['Taisho Kurogane','Good. You are stronger than the men who will come for you.'],['Taisho Kurogane','We did not attack the school. We emptied it. Ask the monk.']],
  genkai:[['Tetsugan Osho','Enough. My knees are older than my oath.'],['Tetsugan Osho','Soun lit the fire himself. Go to Tsukiko. Go gently, if you still can.']],
  tsukiko:[['Tsukikage Tsukiko','There. You could have finished that. You did not.'],['Master Soun','I let you believe the worst, because a pupil who hates us is no use to that lord.'],['Master Soun','The school is gone. What you do with what it taught you is yours now.'],['Tsukikage Tsukiko','Plant something where it burned. I will carry the water. You dig.']]};
let save={cp:0,lit:[0],slain:[],seen:[]},here=-1,fallen=new Set(),bossAwake=false,talk=[],spot=null,introduced=new Set();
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
let typer=0,typing='';
function nextLine(){clearInterval(typer);typing='';const t=talk.shift(),el=$('talk');el.hidden=!t;if(!t)return;const [who,body]=el.children;who.textContent=t[0];who.hidden=!t[0];
  typing=t[1];body.textContent='';el.classList.add('typing');let n=0;typer=setInterval(()=>{body.textContent=typing.slice(0,++n);if(n%3===1)sfx('type');if(n>=typing.length)lineDone()},24)}
function lineDone(){clearInterval(typer);$('talk').children[1].textContent=typing;typing='';$('talk').classList.remove('typing')}
const advanceTalk=()=>typing?lineDone():nextLine();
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
    if(seen&&h.state!=='dead'){e.alert=true;e.bang=1.2;if(!e.bow)sfx('draw');if(e.boss&&!introduced.has(e.skin)){introduced.add(e.skin);speak(FOES[e.skin][0],BOSS_LINES[e.skin]);e.cd=3}}
    else{const t=performance.now()/1000+e.look*3,mx=e.home[0]+(e.boss?0:Math.cos(t*.3)*2.5)-e.x,mz=e.home[1]+(e.boss?0:Math.sin(t*.3)*2.5)-e.z,m=Math.hypot(mx,mz);
      if(m>.6)return {o:{x:e.x+mx,z:e.z+mz},c:{x:mx/m*.35,z:mz/m*.35}};
      const a=e.look+Math.sin(t*.5)*.8;return {o:{x:e.x+Math.cos(a),z:e.z+Math.sin(a)},c:{x:0,z:0}}}}
  if(e.alert&&!e.boss&&(far>26||d>24)){e.alert=false;return {o:h,c:{x:0,z:0}}}
  return {o:h,c:talk.length||!$('talk').hidden?{x:0,z:0}:computer(e,h,dt)}}
function storyTick(dt){
  const h=F[0];walkable(h,save.slain);for(const e of F.slice(1,live))walkable(e,save.slain);
  const i=areaAt(h.x,h.z);if(i>=0&&i!==here&&h.state!=='dead'){enterArea(i);say(AREAS[i].name,1600)}
  const t=performance.now()/1000,s=Math.sin(yaw),c=Math.cos(yaw);
  scenes.forEach((sc,k)=>{if(!sc)return;const [ax,az]=origin(k);sc.root.visible=Math.hypot(Math.max(ax-h.x,0,h.x-ax-45),Math.max(az-h.z,0,h.z-az-45))<(touch?14:26)});
  for(const sc of scenes){if(!sc||!sc.root.visible)continue;if(sc.flame)sc.flame.rotation.y+=dt*3;
    for(const r of sc.roofs){const dx=r.x-h.x,dz=r.z-h.z,along=dx*s+dz*c,side=Math.abs(dx*c-dz*s);r.top.visible=!(along>-1&&along<16&&side<r.r+2.5)}}
  scenes.forEach((sc,k)=>{if(!sc)return;sc.flame.visible=save.lit.includes(k);sc.gate.visible=!save.slain.includes(AREAS[k].boss||(k===3?'warlord':'genkai'))});
  /* the eight nearest lamps give light */
  const all=scenes.flatMap(sc=>sc&&sc.root.visible?sc.lamps:[]).sort((p,q)=>Math.hypot(p[0]-h.x,p[1]-h.z)-Math.hypot(q[0]-h.x,q[1]-h.z)).slice(0,8),dim=REGIONS[here/3|0].time==='day'?0:TIMES[now].glow;
  lamps.forEach((l,k)=>{const q=all[k];l.visible=!!q&&dim>0;if(q)l.position.set(q[0],1.6,q[1]);l.intensity=2.4*dim});
  for(const p of folk){p.m.visible=!!scenes[p.i]&&scenes[p.i].root.visible;p.m.rotation.set(-.2,yaw,0,'YXZ');p.m.scale.y=1+Math.sin(performance.now()/600+p.x)*.015}
  for(const e of F.slice(1,live)){e.bang-=dt;if(e.state==='dead'){if(e.boss){if(!save.slain.includes(e.skin)){save.slain.push(e.skin);store();say(save.slain.length===3?'Journey complete':'The way is open',2600);talk=LAST_WORDS[e.skin].slice();nextLine()}}else fallen.add(e.id)}}
  bossAwake=F.slice(1,live).some(e=>e.boss&&e.alert&&e.state!=='dead');music();
  /* what is within reach */
  const calm=h.state!=='dead'&&!F.slice(1,live).some(e=>e.alert&&e.state!=='dead'),close=([x,z],r=2.8)=>Math.hypot(h.x-x,h.z-z)<r;spot=null;
  if(calm){const who=folk.find(p=>p.i===here&&close([p.x,p.z])),note=AREAS[here].find('m').find(p=>close(p,2.6));
    if(close(slot(here)))spot=['shrine',save.lit.includes(here)?'Rest at shrine':'Light the shrine'];else if(who)spot=['talk','Talk',who];else if(note)spot=['memory','Read']}
  const btn=$('interact'),talking=!$('talk').hidden;btn.hidden=!spot&&!talking;btn.textContent=(talking?'Next':spot?spot[1]:'')+(touch?'':` (${label(binds.rest)})`);
  if(hit.KeyF){if(talking)advanceTalk();else if(spot){if(spot[0]==='shrine')rest();if(spot[0]==='talk'){const p=spot[2],d=(PEOPLE[p.i]||[])[p.k];if(d)speak(d[0],d.slice(1))}if(spot[0]==='memory')speak('Memory',[MEMORIES[here]])}}
  flaskTick(dt);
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
$('interact').onclick=()=>hit.KeyF=1;$('talk').onclick=advanceTalk;$('flask').onclick=()=>hit.KeyR=1;
$('continue').onclick=()=>go('story');
$('newgame').onclick=()=>{save={cp:0,lit:[0],slain:[],seen:[]};store();go('story')};
const refreshStory=()=>$('continue').hidden=!loadSave();
