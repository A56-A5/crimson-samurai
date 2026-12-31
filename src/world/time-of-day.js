/* day, evening, night */
const TIMES={day:{sky:'#c5a182',top:'#ffe9d6',low:'#5a3550',amb:.72,sun:'#ffdcb8',power:.68,at:[11,13,5],tint:'#ffffff',glow:0},
  evening:{sky:'#c96f55',top:'#ffb48a',low:'#43204a',amb:.6,sun:'#ff8a4a',power:.85,at:[16,6,3],tint:'#ffd2b8',glow:.55},
  night:{sky:'#1d2140',top:'#8ea6e8',low:'#140f28',amb:.55,sun:'#9fb8ff',power:.4,at:[-8,14,6],tint:'#aab6e6',glow:1}};
const pools=[];
for(let a=0;a<6.2;a+=.785){const q=new THREE.Mesh(new THREE.CircleGeometry(2.4,20),new THREE.MeshBasicMaterial({color:'#ff9a3c',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  q.rotation.x=-Math.PI/2;q.position.set(Math.sin(a)*14.4,.34,Math.cos(a)*14.4);scene.add(q);pools.push(q)}
const moon=new THREE.Mesh(new THREE.TorusGeometry(2,.14,6,48),new THREE.MeshBasicMaterial({color:'#fff4dc'}));moon.position.set(0,7,-24);scene.add(moon);
let now='day';function setTime(name){now=TIMES[name]?name:'day';const t=TIMES[now],day=MAPS[arena||'meadow'];
  const air=now==='day'?day.sky:t.sky;scene.background.set(air);sky.color.set(air);hemi.color.set(t.top);hemi.groundColor.set(t.low);hemi.intensity=t.amb;sun.color.set(t.sun);sun.intensity=t.power;sun.position.set(...t.at);
  for(const f of F)f.mesh.material.color.set(t.tint);
  for(const g of built)for(const m of g.children)if(m.material.color.getHexString()==='ffd489'){m.material.emissive.set('#ffa640');m.material.emissiveIntensity=t.glow}
  for(const q of pools){q.visible=t.glow>0;q.material.opacity=.2*t.glow}moon.visible=now==='night';
  petals.forEach((q,i)=>q.material.color.set(now==='night'&&i%2?'#d8ff8a':day.petal));
  }
let timePref='random';try{timePref=localStorage.getItem('time2')||'random'}catch(e){}
const applyTime=()=>setTime(timePref==='random'?['day','evening','night'][Math.random()*3|0]:timePref);
let mapPref='random';try{mapPref=localStorage.getItem('map')||'random'}catch(e){}
const applyMap=()=>{const keys_=Object.keys(MAPS);buildMap(mode==='online'?'meadow':mode==='wave'?keys_[Math.min(wave,5)%4]:mapPref==='random'?keys_[Math.random()*4|0]:mapPref)};
$('map').value=mapPref;$('map').onchange=e=>{mapPref=e.target.value;try{localStorage.setItem('map',mapPref)}catch(x){}applyMap();applyTime()};
$('time').value=timePref;$('time').onchange=e=>{timePref=e.target.value;try{localStorage.setItem('time2',timePref)}catch(x){}applyTime()};
