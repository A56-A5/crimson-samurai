/* player name and samurai skin */
const HERO_SKINS={hero:'Crimson',azure:'Azure',jade:'Jade',gold:'Golden',ivory:'White Ronin',shinobi:'Shinobi',kasa:'Straw Hat'};
const profile={name:'Samurai',skin:'hero'};
try{Object.assign(profile,JSON.parse(localStorage.getItem('profile')))}catch(e){}
if(!HERO_SKINS[profile.skin])profile.skin='hero';
const cleanName=v=>String(v??'').slice(0,14).trim()||'Samurai';
function drawPreview(){const s=sheets[profile.skin],g=$('preview').getContext('2d');g.clearRect(0,0,96,72);if(s&&s.complete)g.drawImage(s,0,0,96,72,0,0,96,72)}
function saveProfile(){try{localStorage.setItem('profile',JSON.stringify(profile))}catch(e){}drawPreview();if(F[0]&&mode!=='demo')F[0].skin=profile.skin}
$('pname').value=profile.name;$('pname').oninput=e=>{profile.name=cleanName(e.target.value);saveProfile()};
$('skin').innerHTML=Object.entries(HERO_SKINS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('skin').value=profile.skin;$('skin').onchange=e=>{profile.skin=e.target.value;saveProfile()};
