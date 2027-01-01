const HEAD=[
['..g.......g..','...g.....g...','....gdddg....','...dmhhmmd...','..dmhmmmmmd..','..dmmmmmmmmd.','.dddddddggggg','.dmkssssksk..','.dmkssssssS..','..dkkSsssS...','...k.SSSS....'],
['...kk........','..kjk........','...kk........','....ekkkk....','...kjjkkkk...','..kjkkkkkkk..','..kkkmmmmmm..','..kkksssksk..','..kk.sssssS..','..k..Sssss...','......SSS....']];
const FRONT=[
['.g.........g.','..g.......g..','...gdddddg...','..dmhhmmmmd..','..dmhmmmmmd..','.dmmmmmmmmmd.','dddgggggggddd','.dmsssssssmd.','.dmskssskSmd.','..dsssSssSd..','....sSSSs....'],
['.....kkk.....','.....kjk.....','......k......','....kkkkk....','...kjjkkkk...','..kjkkkkkkk..','..kmmmmmmmk..','..kksssssk k.','..kskssskSk..','..ksssSssSk..','....sSSSs....']];
/* facing toward (or away from) the camera */
function facing(g,f,t,C,px,line,poly){
  const s=f.state,away=f.view==='back',who=f.head,n=(f.cut===1)?-1:1;
  let bob=Math.sin(t*3+who*2)>.3?1:0,step=0,hx=0,hy=14,ang=-1.57,len=17,arc=false;
  if(s==='run'){step=Math.sin(t*13)*4;bob=Math.abs(step)>2.4?-1:1;hx=9;hy=13;ang=1.15;len=20}
  if(s==='wind'){hx=7*n;hy=(f.cut===1)?14:-9;ang=(f.cut===1)?.5:-1.57+.6*n;len=22;bob=2}
  if(s==='cut'){hx=-6*n;hy=(f.cut===1)?0:15;ang=(f.cut===1)?-1.57-.9*n:1.57+.9*n;len=24;bob=4;arc=true}
  if(s==='rec'){hx=-8*n;hy=(f.cut===1)?0:16;ang=(f.cut===1)?-1.57-1*n:1.57+1*n;len=22;bob=3}
  if(s==='block'){hx=-9;hy=3;ang=-.12;len=24;bob=2}
  if(s==='dash'){hx=11;hy=12;ang=.8;len=20;bob=5}
  if(s==='hurt'||s==='stun'){hx=9;hy=16;ang=1.2;len=18;bob=1}
  if(s==='dead'){hx=13;hy=18;ang=.3;len=20;bob=Math.max(0,Math.min((f.t-.35)/.5,1))*12}
  f.neck=[44,33+bob];const cx=44,sy=33+bob,hipY=49+bob,gx=cx+hx,gy=sy+hy,flap=Math.sin(t*7)*2;
  const arms=()=>{for(const d of [-1,1]){poly(d<0?'d':'m',[cx+d*9,sy],[cx+d*5,sy+4],[gx+d,gy+3],[gx+d*3,gy-2]);
      if(!who)poly('h',[cx+d*5,sy-1],[cx+d*11,sy+1],[cx+d*11,sy+8],[cx+d*6,sy+7])}
    f.hand=[gx,gy];
    px(gx-2,gy-2,'s',5,4)};
  if(away)arms();else line(cx+6,hipY-3,cx+19,hipY+5,'k',2);
  for(const d of [-1,1]){const lift=Math.max(0,d*step),fx=cx+d*7,fy=68-lift;
    poly(d<0?'d':'m',[cx+d*7,hipY-1],[cx,hipY-1],[fx-d*5,fy-2],[fx+d*6,fy-2]);
    line(cx+d*3,hipY+2,fx,fy-4,d<0?'k':'d');px(fx-3,fy-2,'e',6,2);px(fx-3,fy,'k',7,2)}
  poly('m',[cx-9,sy-1],[cx+9,sy-1],[cx+6,hipY],[cx-6,hipY]);
  poly('d',[cx-9,sy-1],[cx-5,sy-1],[cx-3,hipY],[cx-6,hipY]);
  if(!who)for(let i=4;i<13;i+=3){line(cx-5,sy+i,cx+5,sy+i,'d');px(cx,sy+i-1,'g')}
  else if(!away){line(cx-4,sy,cx+1,sy+10,'e');line(cx+4,sy,cx,sy+9,'h')}else line(cx,sy+2,cx,sy+12,'d');
  px(cx-6,hipY-3,who?'e':'g',13,3);
  if(away){line(cx-6,hipY-4,cx+17,hipY+7,'k',3);px(cx+16,hipY+6,'g',3,2);
    poly('d',[cx-2,hipY],[cx+2,hipY],[cx-3+flap,hipY+11],[cx-7+flap,hipY+9])}
  else{px(cx-1,hipY,who?'e':'g',2,6);arms()}
  FRONT[who].forEach((row,y)=>[...row].forEach((c,x)=>{if(away&&y>6&&'sS'.includes(c))c=y>9?'S':'k';if('gdmhksSj'.includes(c))px(cx-6+x,sy-11+y,c)}));
  return arc?{gx:cx,gy:sy+8,from:(f.cut===1)?.6:-2.2,to:(f.cut===1)?-2.3:2.3*1}:null;
}
function paint(g,f,t){
  if(f.skin==='genkai'||f.skin==='tsukiko'){paintBoss(g,f,t);return}
  g.clearRect(0,0,96,72);
  const C={m:f.col[0],d:f.col[1],h:f.col[2],k:'#180c14',j:'#43304a',s:'#e8b48e',S:'#b97c66',g:'#e3b354',e:'#e9dccb'};
  const px=(x,y,c,w=1,h=1)=>{g.fillStyle=C[c]||c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(x1,y1,x2,y2,c,w=1)=>{const n=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1)))||1;for(let i=0;i<=n;i++)px(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,c,w,w)};
  const poly=(c,...v)=>{const ys=v.map(q=>q[1]);for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++){
    const xs=[];v.forEach((a,i)=>{const b=v[(i+1)%v.length],m=y+.5;if((a[1]>m)!==(b[1]>m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});
    xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)px(xs[i],y,c,Math.max(1,Math.round(xs[i+1]-xs[i])))}};
  const s=f.state,p=f.t,who=f.head;
  let gx,gy,arc=null;
  if(f.view!=='side'){const r=facing(g,f,t,C,px,line,poly);if(r){gx=r.gx;gy=r.gy;arc=(f.cut===1)?[.7,-2.3]:[-2.3,.9]}}else{
  let lean=1,bob=Math.sin(t*3+who*2)>.3?1:0,stride=0,ang=.55,hx=10,hy=12,fall=0;
  if(s==='run'){const w=Math.sin(t*13*(f.backstep?-1:1));stride=w*7;lean=5;ang=2.75;hx=1;hy=13;bob=Math.abs(w)>.6?-1:1}
  if(s==='wind'){lean=-2;ang=(f.cut===1)?2.4:-2.3;hx=(f.cut===1)?-3:1;hy=(f.cut===1)?15:-5;stride=3;bob=2}
  if(s==='cut'){lean=8;ang=(f.cut===1)?-.8:.75;hx=17;hy=(f.cut===1)?2:11;stride=8;bob=4;arc=(f.cut===1)?[1.5,-.9]:[-2.4,.85]}
  if(s==='rec'){lean=6;ang=(f.cut===1)?-1:1;hx=15;hy=(f.cut===1)?1:13;stride=7;bob=3}
  if(s==='block'){lean=-1;ang=-1.3;hx=12;hy=6;stride=4;bob=2}
  if(s==='dash'){lean=12;ang=3.05;hx=-2;hy=12;stride=10;bob=5}
  if(s==='hurt'||s==='stun'){lean=-7;ang=1.25;hx=5;hy=15;stride=3;bob=1}
  if(s==='dead'){const k=Math.max(0,Math.min((p-.35)/.5,1));lean=p<.35?-7:-7+12*k;hx=6;hy=16;stride=3+3*k;bob=k*11}
  g.save();if(fall){g.translate(44,68);g.rotate(-fall*1.5);g.translate(-44,-68)}
  const hip=[44+lean*.3,49+bob],sh=[44+lean,33+bob];gx=sh[0]+hx;gy=sh[1]+hy;f.neck=sh;
  const flap=Math.sin(t*7)*2,tail=s==='run'||s==='dash'?14:7;
  /* sash tails and scabbard */
  poly('d',[hip[0]-3,hip[1]-3],[hip[0]-tail-5,hip[1]+1+flap],[hip[0]-tail-2,hip[1]+5+flap],[hip[0]-2,hip[1]+2]);
  line(hip[0]+4,hip[1]-3,hip[0]-20,hip[1]+6,'k',2);px(hip[0]-20,hip[1]+6,'g',2,2);
  /* back arm, then pleated hakama */
  poly('d',[sh[0]-6,sh[1]],[sh[0]-1,sh[1]],[gx-2,gy+1],[gx-7,gy+6]);
  for(const [dir,c,ox] of [[-1,'d',-3],[1,'m',3]]){const fx=44+dir*(5+Math.abs(stride)*.4)+dir*stride,fy=68-(s==='run'&&dir*stride<0?3:0);
    poly(c,[hip[0]-5+ox,hip[1]-1],[hip[0]+5+ox,hip[1]-1],[fx+6,fy-2],[fx-6,fy-2]);
    line(hip[0]+ox,hip[1]+2,fx-1,fy-4,dir>0?'d':'k');line(hip[0]+ox+2,hip[1]+3,fx+3,fy-4,dir>0?'h':'k');
    px(fx-3,fy-2,'e',5,2);px(fx-3,fy,'k',7,2)}
  /* torso, armour lacing, obi */
  poly('m',[sh[0]-8,sh[1]-1],[sh[0]+6,sh[1]-1],[hip[0]+6,hip[1]],[hip[0]-6,hip[1]]);
  poly('d',[sh[0]-8,sh[1]-1],[sh[0]-3,sh[1]-1],[hip[0]-1,hip[1]],[hip[0]-6,hip[1]]);
  if(!who)for(let i=4;i<13;i+=3){line(sh[0]-4,sh[1]+i,sh[0]+4,sh[1]+i,'d');px(sh[0],sh[1]+i-1,'g')}
  else{line(sh[0]-2,sh[1],sh[0]+3,sh[1]+8,'e');line(sh[0]+5,sh[1],sh[0]+2,sh[1]+7,'h')}
  px(hip[0]-6,hip[1]-3,who?'e':'g',13,3);px(hip[0]+2,hip[1],who?'e':'g',2,5);
  /* head */
  HEAD[who].forEach((row,y)=>[...row].forEach((c,x)=>{if(f.back&&y>2&&'sS'.includes(c))c='k';if(c!=='.')px(sh[0]-7+x,sh[1]-11+y,c)}));
  /* front sleeve, shoulder guard, hands */
  poly('m',[sh[0]+1,sh[1]],[sh[0]+7,sh[1]+2],[gx+1,gy],[gx-4,gy+6]);line(sh[0]+4,sh[1]+4,gx-3,gy+4,'d');
  if(!who){poly('h',[sh[0]-1,sh[1]-1],[sh[0]+8,sh[1]],[sh[0]+9,sh[1]+8],[sh[0]+1,sh[1]+7]);line(sh[0]+1,sh[1]+3,sh[0]+8,sh[1]+4,'d')}
  px(gx-2,gy-1,'s',4,3);px(gx-5,gy-3,'S',3,3);
  g.restore();}
  if(f.state!=='dead')gear(f,px,line,poly);
  /* outline and rim light */
  const im=g.getImageData(0,0,96,72),a=im.data,o=a.slice(),on=i=>o[i+3]>127;
  for(let i=0;i<a.length;i+=4){
    if(!on(i)){if(on(i-4)||on(i+4)||on(i-384)||on(i+384))a.set([30,10,20,255],i)}
    else if(!on(i-384)||!on(i+4))for(let k=0;k<3;k++)a[i+k]=Math.min(255,o[i+k]*1.15+22)}
  g.putImageData(im,0,0);
  if(f.view==='side')f.hand=[gx,gy];
  if(f.skin==='archer'){const [hx,hy]=f.hand,drawn=f.state==='wind',dir=f.view==='back'?-1:1,top=[hx-2*dir,hy-17],bot=[hx-2*dir,hy+13];
    for(let i=0;i<=30;i++){const k=i/30,bow=Math.sin(k*3.14159)*6;px(top[0]+bow*dir,top[1]+30*k,k>.42&&k<.58?'#e3b354':'#5a2d18',2,1)}
    const pull=drawn?[hx-9*dir,hy]:[hx-2*dir,hy-2];line(...top,...pull,'#f4efe2');line(...pull,...bot,'#f4efe2');
    if(drawn){line(...pull,hx+11*dir,hy,'#3a1a12');px(hx+11*dir,hy-1,'#cfd8e6',3,3)}px(hx+3*dir,hy-2,'s',3,4)}
}
/* what makes each fighter look different, drawn over the body */
function gear(f,px,line,poly){const [x,y]=f.neck,k=f.skin;
  if(k==='kasa'){poly('#c8551c',[x-15,y-6],[x-1,y-17],[x+2,y-17],[x+15,y-6]);poly('#ff9c4a',[x-10,y-9],[x-1,y-16],[x+3,y-16],[x+8,y-9]);line(x-14,y-6,x+14,y-6,'#4a1d12',2)}
  if(k==='shinobi'){poly('#10142b',[x-8,y],[x-7,y-10],[x-2,y-14],[x+4,y-13],[x+7,y-8],[x+7,y]);px(x-1,y-7,'#e8b48e',8,2);px(x+4,y-7,'#10142b',1,2);line(x-6,y-10,x+5,y-10,'#f0a22c');line(x-7,y+9,x+6,y+3,'#f0a22c')}
  if(k==='guard'){line(x-9,y+14,x-13,y-22,'#c23a3a',2);poly('#b8324a',[x-12,y-22],[x-2,y-20],[x-2,y-8],[x-11,y-9]);px(x-9,y-18,'#f2e3c4',4,4)}
  if(k==='warlord')for(const d of [-1,1]){line(x+d*4,y-11,x+d*13,y-19,'#f0c24f',2);line(x+d*13,y-19,x+d*11,y-24,'#f0c24f',1)}
  if(k==='archer'){line(x-10,y+16,x-14,y,'#5a3320',4);for(let i=0;i<3;i++)line(x-14+i*2,y,x-16+i*2,y-5,'#c9a06a');
}
}
