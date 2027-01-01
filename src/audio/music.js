/* music: one .wav per scene under assets/audio/music */
const tracks={};let song,playing;
const wanted=()=>mode==='story'?(bossAwake?'boss':'online'):({demo:'menu',wave:'boss',online:'online'})[mode]||'duel';
function music(){if(!ac)return;const name=wanted();if(name===playing)return;playing=name;
  if(!musicBus){musicBus=ac.createGain();musicBus.connect(ac.destination)}musicBus.gain.value=vol.m*.55;
  if(song){const o=song;o.g.gain.setTargetAtTime(0,ac.currentTime,.3);o.n.stop(ac.currentTime+1.4);song=null}
  const begin=buf=>{tracks[name]=buf;if(playing!==name||(song&&song.name===name))return;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf;n.loop=true;
    g.gain.setValueAtTime(0,ac.currentTime);g.gain.setTargetAtTime(1,ac.currentTime,.4);n.connect(g).connect(musicBus);n.start();song={n,g,name}};
  tracks[name]?begin(tracks[name]):fetch(`assets/audio/music/${name}.wav`).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a,begin))}
function unlock(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();load();music()}
for(const e of ['pointerdown','keydown','click','touchend'])addEventListener(e,unlock);
for(const [id,k] of [['mvol','m'],['svol','s']]){$(id).value=vol[k];$(id).oninput=e=>{vol[k]=+e.target.value;if(musicBus)musicBus.gain.value=vol.m*.55;try{localStorage.setItem('vol',JSON.stringify(vol))}catch(x){}}}
