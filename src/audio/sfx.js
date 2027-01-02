/* every effect is its own .wav under assets/audio/sfx */
const CLIPS={"swing": 1, "hit": 3, "parry": 4, "block": 4, "draw": 1, "sheath": 1, "ring": 1, "dash": 1};
let bank,out;
function load(){if(bank)return;bank={};
  for(const k in CLIPS){bank[k]=[];for(let i=1;i<=CLIPS[k];i++)fetch(`assets/audio/sfx/${k}_0${i}.wav`).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a,b=>bank[k].push(b)))}}
function sfx(kind){if(mode==='demo'||!ac)return;try{playSound(kind)}catch(e){console.warn(e)}}
let sfxBus,musicBus,vol={m:.1,s:.15};
try{Object.assign(vol,JSON.parse(localStorage.getItem('vol')))}catch(e){}
function playSound(kind){ac.resume();if(!sfxBus){sfxBus=ac.createGain();sfxBus.connect(ac.destination)}sfxBus.gain.value=vol.s*.5;
  if(SYNTH[kind]){SYNTH[kind]();return}
  if(kind==='bow'){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(320,t);o.frequency.exponentialRampToValueAtTime(70,t+.16);
    g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(sfxBus);o.start(t);o.stop(t+.24);return}
  const set={swing:['swing',.45],hit:['hit',.8],block:['block',.5],parry:['parry',.55],draw:['draw',.35],sheath:['sheath',.35],ko:['ring',.3],good:['ring',.15],dash:['dash',1]}[kind],list=set&&bank[set[0]];
  if(!list||!list.length)return;const n=ac.createBufferSource(),g=ac.createGain();
  n.buffer=list[Math.random()*list.length|0];n.playbackRate.value=.95+Math.random()*.1;g.gain.value=set[1];n.connect(g).connect(sfxBus);n.start()}
/* boss weapons and area attacks are synthesised, so each has its own voice */
function tone(a,b,dur,type,gain,wait=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(gain,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(sfxBus);o.start(t);o.stop(t+dur+.02)}
let hiss;
function rush(a,b,dur,gain,wait=0,type='bandpass'){if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+wait;n.buffer=hiss;f.type=type;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+dur);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(gain,t+dur*.25);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f).connect(g).connect(sfxBus);n.start(t);n.stop(t+dur+.02)}
const SYNTH={
  type(){tone(520+Math.random()*60,430,.035,'square',.07)},
  odachi(){rush(900,160,.34,1.4);tone(140,45,.3,'sawtooth',.25)},
  staff(){rush(420,130,.3,1.3);tone(190,80,.14,'square',.35,.1);tone(950,700,.18,'triangle',.18,.1)},
  naginata(){rush(3200,700,.28,1.1);tone(1700,1500,.45,'sine',.14,.03)},
  warn(){tone(110,220,.4,'sawtooth',.22);tone(165,330,.4,'square',.08)},
  quake(){tone(95,28,.8,'sine',1.3);rush(500,50,.9,1.6,0,'lowpass');for(let i=1;i<5;i++)rush(260,90,.12,.9,i*.11,'lowpass')},
  leap(){tone(120,600,.45,'triangle',.3);rush(300,2400,.45,.7)},
  fire(){rush(600,2600,.5,1.2);for(let i=0;i<9;i++)rush(2500+Math.random()*2500,900,.05,.9,i*.07+Math.random()*.03)},
  moon(){[660,990,1320,1760].forEach((f,i)=>tone(f,f*.97,.7,'sine',.18,i*.05));rush(5000,1500,.5,.5)},
  charge(){rush(180,1600,.45,1.5);tone(70,150,.45,'sawtooth',.28)},
  spin(){for(let i=0;i<3;i++)rush(1800,350,.2,1.2,i*.16)},
  blink(){tone(2200,180,.14,'square',.2);rush(6000,800,.16,.8)}};
const weaponSound=f=>f.bow?'bow':{warlord:'odachi',genkai:'staff',tsukiko:'naginata'}[f.skin]||'swing';
const MOVE_SOUND={charge:'charge',spin:'spin',slam:'quake',leap:'leap',foxfire:'fire',rasen:'fire',fan:'moon',mangetsu:'moon'};
