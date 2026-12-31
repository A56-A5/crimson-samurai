/* every effect is its own .wav under assets/audio/sfx */
const CLIPS={"swing": 1, "hit": 3, "parry": 4, "block": 4, "draw": 1, "sheath": 1, "ring": 1, "dash": 1};
let bank,out;
function load(){if(bank)return;bank={};
  for(const k in CLIPS){bank[k]=[];for(let i=1;i<=CLIPS[k];i++)fetch(`assets/audio/sfx/${k}_0${i}.wav`).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a,b=>bank[k].push(b)))}}
function sfx(kind){if(mode==='demo'||!ac)return;try{playSound(kind)}catch(e){console.warn(e)}}
let sfxBus,musicBus,vol={m:.6,s:.5};
try{Object.assign(vol,JSON.parse(localStorage.getItem('vol')))}catch(e){}
function playSound(kind){ac.resume();if(!sfxBus){sfxBus=ac.createGain();sfxBus.connect(ac.destination)}sfxBus.gain.value=vol.s*.5;
  const set={swing:['swing',.45],hit:['hit',.8],block:['block',.5],parry:['parry',.55],draw:['draw',.35],sheath:['sheath',.35],ko:['ring',.3],good:['ring',.15],dash:['dash',1]}[kind],list=set&&bank[set[0]];
  if(!list||!list.length)return;const n=ac.createBufferSource(),g=ac.createGain();
  n.buffer=list[Math.random()*list.length|0];n.playbackRate.value=.95+Math.random()*.1;g.gain.value=set[1];n.connect(g).connect(sfxBus);n.start()}
