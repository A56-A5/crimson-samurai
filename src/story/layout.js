/* the world, drawn by hand. Each block is 15x15 tiles of 3 units.
   T trees  # wall  H house  R burned ruin  P pagoda  ~ water  = road or bridge  f crops  g grave  l lamp  c crates  b banner
   G boss gate  s shrine  e enemy  k boss  n person  m memory  . ground */
const AREAS=[
{name:'The Burned School',at:[0,0],foes:['ronin'],map:[
'TTTTTTTTTTTTTTT','TRRR..TT..ggg.T','TRRR...T..g.g.T','T.....c.......T','T..RR....n..TTT','T..RR.......#.T','T......==......',
'T..s...==.=====','T...====....e..','T.n.=..RRR.#..T','TTT.=..RRR.#.TT','T...=......#..T','T.m.=.gg.TTT..T','TT..=.....TT.mT','TTTTTTTTTTTTTTT']},
{name:'Shirakawa Village',at:[1,0],foes:['ronin','kasa','ronin'],map:[
'TTTTTTTTTTTTTTT','Tfffff.HHH..m.T','Tfffff.HHH....T','Tfff.e.....HH.T','T...=====..HH.T','T.HH=...=.....T','..HH=.n.=..c...',
'====..l.====e==','.......c...=...','THHH..HHH..=HHT','THHH..HHH.e=HHT','T....n.....=..T','T.TT..HH.s.=.TT','Tm.T..HH...TTTT','TTTTTTTTTTTTTTT']},
{name:'The Warlord’s Fort',at:[2,0],boss:'warlord',map:[
'TTTTTTGGGTTTTTT','T.###.....###.T','T.#b.......b#.T','T.#.........#.T','T.#....k....#.T','T.#.........#.T','..#b.......b#.T',
'..####...####.T','......#.#.....T','T.cc.......cc.T','T.cc..e.e...c.T','TTT..........TT','T..s....n...m.T','T.....TTT.....T','TTTTTTTTTTTTTTT']},
{name:'Frozen River',at:[2,1],foes:['archer','shinobi','archer'],map:[
'TTTTTTTTTTTTTTT','T..TT....HHH..T','T.m.T....HHH.TT','T....e........T','TTT....TT.....T','~~~~==~~~~~==~~','....==...e.==..',
'....=........=.','~~~~==~~~~~~=~~','~~~~==~~~~~~=~~','T...=....TT..=T','T.HH=..n.....=T','T.HH=====s.===T','TT.....TT.....T','TTTTTTGGGTTTTTT']},
{name:'Pilgrim Town',at:[1,1],foes:['guard','kasa','archer','shinobi'],map:[
'TTTTTTTTTTTTTTT','T.HH.HHH.HH.m.T','T.HH.HHH.HH...T','T.......e.....T','T.HHHH.l.HH.HHT','T.HHHH...HH.HHT','.....=====.....',
'..n..=.c.=..s..','HHH.e=...=e....','HHH..=.HH=.HHHT','T....=.HH=.HHHT','T.HH.=====....T','T.HH...n..cc..T','Tm.....TT.....T','TTTTTTTTTTTTTTT']},
{name:'Temple of the Abbot',at:[0,1],boss:'genkai',map:[
'TTTTTTGGGTTTTTT','T....l.=.l....T','T.###..=..###.T','T.#....=....#.T','T.#.g..k..g.#.T','T.#.........#.T','T.#.g.....g.#..',
'T.###.....###..','T....##.##..s..','T.PPP..=...n..T','T.PPP..=..HH..T','T.PPP..=..HH..T','T......=......T','T.m.TT.=.TT...T','TTTTTTTTTTTTTTT']},
{name:'Whispering Bamboo',at:[0,2],foes:['shinobi','shinobi','archer'],map:[
'TTTTTTTTTTTTTTT','T....T....T.m.T','T.TT.T.TT.T.T.T','T.T....T....T.T','T.T.TTTT.TTTT.T','T...T..e....T.T','TTT.T.TTTT.....',
'T.....T..e.....','T.TTTTT.TT.TTTT','T.T...e.T.....T','T.T.TTT.T.TTT.T','T...T...n.T...T','TTT.T.TTTTT.TTT','Tm..s.=......TT','TTTTTTGGGTTTTTT']},
{name:'Lantern Street',at:[1,2],foes:['guard','archer','shinobi','ronin'],map:[
'TTTTTTTTTTTTTTT','THHH.HHHH.HHH.T','THHH.HHHH.HHH.T','TH..........H.T','TH.HH.l.l.HH..T','T..HH..e..HH.HT','...l..l..l..l..',
'.s=========e===','...l..l..l..l..','T.HHH.cc.HHHH.T','T.HHH.e..HHHH.T','T.....HH....n.T','T.~~~.HH.~~~..T','Tm~~~....~~~mTT','TTTTTTTTTTTTTTT']},
{name:'Moon Terrace',at:[2,2],boss:'tsukiko',map:[
'TTTTTTTTTTTTTTT','T~~~~PPPPP~~~~T','T~~~~PPPPP~~~~T','T~~.........~~T','T~~.l.....l.~~T','T~~.........~~T','.......k....~~T',
'.s=====.....~~T','....~~.l.l..~~T','T...~~.....~~~T','T.n.~~~===~~~~T','T...~~~~=~~~~~T','Tm..........~~T','TT...TTTTT.~~~T','TTTTTTTTTTTTTTT']}];
const TILE=3,SPAN=15*TILE,REGIONS=[{theme:'meadow',time:'day'},{theme:'snow',time:'evening'},{theme:'bamboo',time:'night'}];
const origin=i=>[AREAS[i].at[0]*SPAN,(2-AREAS[i].at[1])*SPAN];
/* block edges are solid except where two consecutive areas meet */
const EXITS=['e','we','wn','sw','ew','en','se','we','w'];
AREAS.forEach((A,i)=>{A.grid=A.map.map((row,r)=>[...row].map((c,k)=>{
  const side=r===0?'n':r===14?'s':k===0?'w':k===14?'e':null;if(!side)return c;
  const mid=side==='n'||side==='s'?k>=6&&k<=8:r>=6&&r<=8;
  return mid&&EXITS[i].includes(side)?(c==='G'?'G':c==='='?'=':'.'):(c==='~'?'~':'T')}));
  A.find=ch=>{const [ox,oz]=origin(i),out=[];A.grid.forEach((row,r)=>row.forEach((c,k)=>{if(c===ch)out.push([ox+k*TILE+1.5,oz+r*TILE+1.5])}));return out}});
const areaAt=(x,z)=>AREAS.findIndex((A,i)=>{const [ox,oz]=origin(i);return x>=ox&&x<ox+SPAN&&z>=oz&&z<oz+SPAN});
const tileAt=(x,z)=>{const i=areaAt(x,z);if(i<0)return 'T';const [ox,oz]=origin(i);return AREAS[i].grid[(z-oz)/TILE|0][(x-ox)/TILE|0]};
const solidTile=(c,i,slain)=>'T#HRP~gclb'.includes(c)||(c==='G'&&!slain.includes(AREAS[i].boss||AREAS[i===3?2:i===6?5:i].boss));
function blocked(x,z,slain,r=.55){for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){const X=x+dx,Z=z+dz,i=areaAt(X,Z);if(i<0||solidTile(tileAt(X,Z),i,slain))return true}return false}
/* slide along walls instead of passing through them */
function walkable(f,slain){const ox=f.ox??f.x,oz=f.oz??f.z;
  if(Math.hypot(f.x-ox,f.z-oz)<6||blocked(f.x,f.z,slain)){if(blocked(f.x,f.z,slain)){if(!blocked(f.x,oz,slain))f.z=oz;else if(!blocked(ox,f.z,slain))f.x=ox;else{f.x=ox;f.z=oz}}}
  f.ox=f.x;f.oz=f.z}
