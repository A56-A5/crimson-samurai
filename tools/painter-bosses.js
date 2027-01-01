/* the two human bosses get their own hand-built art: Tsukiko the Moon Blade and Abbot Genkai */
function paintBoss(g,f,t){
  g.clearRect(0,0,96,72);const ink='#170b14',moon=f.skin==='tsukiko',view=f.view,s=f.state,alt=f.cut===1;
  const px=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(a,b,c,w=1)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=n;i++)px(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,c,w,w)};
  const fill=(c,v)=>{const ys=v.map(q=>q[1]);for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++){const xs=[];v.forEach((a,i)=>{const b=v[(i+1)%v.length],m=y+.5;if((a[1]>m)!==(b[1]>m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});
    xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)px(xs[i],y,c,Math.max(1,Math.round(xs[i+1]-xs[i])),1)}};
  /* every part is filled and edged, so layers read clearly */
  const part=(c,...v)=>{fill(c,v);v.forEach((a,i)=>line(a,v[(i+1)%v.length],ink))};
  let bob=0,lean=0,stride=0,hx=11,hy=14;
  if(s==='idle')bob=Math.sin(t*3)>.3?1:0;
  if(s==='run'){const w=Math.sin(t*13*(f.backstep?-1:1));stride=w*7;lean=4;bob=Math.abs(w)>.6?-1:1;hx=6;hy=15}
  if(s==='wind'){lean=-3;hx=alt?-2:3;hy=alt?16:-4;stride=3;bob=2}
  if(s==='cut'){lean=7;hx=16;hy=alt?3:13;stride=8;bob=4}
  if(s==='rec'){lean=5;hx=14;hy=alt?2:15;stride=7;bob=3}
  if(s==='block'){lean=-1;hx=12;hy=5;stride=4;bob=2}
  if(s==='dash'){lean=11;hx=0;hy=13;stride=10;bob=5}
  if(s==='hurt'||s==='stun'){lean=-6;hx=5;hy=17;stride=3;bob=1}
  const side=view==='side',back=view==='back';if(!side){lean=0;hx=s==='wind'?7:s==='cut'?-6:s==='block'?-8:s==='rec'?-8:hx>8?8:hx}
  const cx=44,sx=cx+lean,sy=(moon?31:29)+bob,wy=46+bob,hand=[(side?sx:cx)+hx,sy+hy],flap=Math.sin(t*7)*2,wide=moon?7:11;
  const C=moon?{robe:'#eef0f7',shade:'#b9bfd8',trim:'#33418f',leg:'#262c63',leg2:'#3c468c',sash:'#b81f3a',hair:'#1b1830',shine:'#4a4578'}
              :{robe:'#2d2630',shade:'#1c171f',trim:'#d98324',leg:'#5a4a3c',leg2:'#7a6652',sash:'#d98324',hair:'#ece7da',shine:'#ffffff'};
  const sleeve=(from,c,c2)=>{part(c,[from[0]-3,from[1]],[from[0]+4,from[1]+1],[hand[0]+1,hand[1]-1],[hand[0]-3,hand[1]+3]);
    if(moon)part(c2,[from[0],from[1]+4],[hand[0]-3,hand[1]+3],[hand[0]-8+flap,hand[1]+13],[from[0]-3,from[1]+13])
    else{line([hand[0]-5,hand[1]],[hand[0]-2,hand[1]+3],'#8a8f9c',3)}};
  /* hair behind the body */
  if(moon&&!back)part(C.hair,[sx-3,sy-13],[sx-8,sy-6],[sx-13-(side?4:0)+flap,sy+10],[sx-16-(side?5:0)+flap,sy+24],[sx-9,sy+13],[sx-4,sy+2]);
  if(!back)sleeve([sx-wide+2,sy+1],C.shade,C.trim);
  /* hakama or trousers */
  for(const d of [-1,1]){const fx=cx+d*(side?5+Math.abs(stride)*.4:moon?7:9)+(side?d*stride:0),fy=68-((s==='run'&&(side?d*stride<0:d*Math.sin(t*13)>0))?3:0),w=moon?7:6;
    part(d<0?C.leg:C.leg2,[cx+(d<0?-wide+1:-1),wy],[cx+(d<0?1:wide-1),wy],[fx+w,fy-3],[fx-w,fy-3]);
    line([cx+d*3,wy+3],[fx-1,fy-5],moon?C.trim:C.shade);
    if(!moon)part('#cfc8ba',[fx-4,fy-7],[fx+4,fy-7],[fx+3,fy-2],[fx-3,fy-2]);
    px(fx-3,fy-2,moon?'#f4efe2':'#3a2a22',7,3);px(fx-4,fy+1,ink,9,1)}
  /* torso */
  part(C.robe,[sx-wide,sy],[sx+wide-1,sy],[cx+wide-3,wy+1],[cx-wide+3,wy+1]);
  fill(C.shade,[[sx-wide+1,sy+1],[sx-wide+5,sy+1],[cx-wide+7,wy],[cx-wide+4,wy]]);
  if(moon){if(!back){part(C.trim,[sx-3,sy],[sx,sy],[sx+5,sy+12],[sx+2,sy+12]);line([sx+6,sy+1],[sx+2,sy+8],C.trim,2)}
    part(C.sash,[cx-7,wy-4],[cx+7,wy-4],[cx+7,wy+2],[cx-7,wy+2]);line([cx-6,wy-2],[cx+6,wy-2],'#f0c24f');
    if(back||side){const bx=cx-(side?8:0);part(C.sash,[bx,wy-2],[bx-7,wy-6],[bx-7,wy+2]);part(C.sash,[bx,wy-1],[bx-4+flap,wy+13],[bx+1+flap,wy+11])}}
  else{part(C.trim,[sx-wide+1,sy],[sx-wide+6,sy],[cx+wide-3,wy-2],[cx+wide-8,wy]);line([sx-wide+4,sy+2],[cx+wide-5,wy-2],'#ffc15e');
    part('#4a3424',[cx-9,wy-3],[cx+9,wy-3],[cx+9,wy+2],[cx-9,wy+2]);part(C.trim,[cx-3,wy+1],[cx+3,wy+1],[cx+4+flap,wy+14],[cx-4+flap,wy+14]);
    if(!back)for(let i=0;i<=8;i++){const a=3.14*i/8,bx=sx-Math.cos(a)*8,by=sy+1+Math.sin(a)*9;px(bx-2,by-1,ink,4,4);px(bx-1,by,'#a8532a',2,2);px(bx-1,by,'#e89a5c')}}
  /* head */
  const hy0=sy-13,hxm=sx+(side?1:0);
  if(moon){if(!back){part('#f3c9a6',[hxm-4,hy0+3],[hxm+4,hy0+3],[hxm+5,hy0+9],[hxm+1,hy0+13],[hxm-3,hy0+11]);
      if(side){px(hxm+2,hy0+7,ink,2,2);px(hxm+3,hy0+10,'#c1354f',2,1)}else{px(hxm-3,hy0+7,ink,2,2);px(hxm+2,hy0+7,ink,2,2);px(hxm-1,hy0+10,'#c1354f',3,1)}}
    part(C.hair,[hxm-5,hy0+1],[hxm-2,hy0-2],[hxm+3,hy0-2],[hxm+6,hy0+2],[hxm+5,hy0+6],[hxm+2,hy0+4],[hxm-2,hy0+5],[hxm-4,hy0+11],[hxm-6,hy0+7]);
    if(back)part(C.hair,[hxm-6,hy0+1],[hxm+6,hy0+1],[hxm+6,hy0+12],[hxm+3+flap,hy0+34],[hxm+flap,hy0+26],[hxm-3+flap,hy0+36],[hxm-6,hy0+12]);
    line([hxm-3,hy0],[hxm+1,hy0-1],C.shine,2);
    /* crescent ornament */
    for(let i=0;i<=20;i++){const a=3.4+i/20*2.7;px(hxm+Math.cos(a)*8,hy0-1+Math.sin(a)*6,'#f6d36b',2,2)}px(hxm-1,hy0-2,'#fff3c4',3,3)}
  else{ /* monk's white cowl, brows and beard */
    part(C.hair,[hxm-7,hy0+3],[hxm-4,hy0-2],[hxm+3,hy0-2],[hxm+7,hy0+3],[hxm+8,hy0+12],[hxm+10,sy+4],[hxm+3,sy+1],[hxm-3,sy+1],[hxm-10,sy+5],[hxm-8,hy0+12]);
    line([hxm-5,hy0+1],[hxm-7,sy+2],'#b9b2a4');line([hxm+5,hy0+1],[hxm+7,sy+2],'#b9b2a4');
    if(!back){const o=side?2:0;part('#d99a72',[hxm-4+o,hy0+4],[hxm+4+o,hy0+4],[hxm+5+o,hy0+10],[hxm-4+o,hy0+10]);
      line([hxm-3+o,hy0+5],[hxm-1+o,hy0+6],ink,2);line([hxm+3+o,hy0+5],[hxm+1+o,hy0+6],ink,2);px(hxm-2+o,hy0+7,'#fff',2,1);px(hxm+2+o,hy0+7,'#fff',1,1);
      part('#6b6468',[hxm-4+o,hy0+9],[hxm+5+o,hy0+9],[hxm+3+o,hy0+15],[hxm+o,hy0+13],[hxm-3+o,hy0+15])}
    part(C.trim,[hxm-6,hy0+1],[hxm+6,hy0+1],[hxm+6,hy0+3],[hxm-6,hy0+3])}
  /* near arm with shoulder piece */
  sleeve([sx+(side?2:wide-2),sy+2],C.robe,C.robe);
  if(moon){part('#aeb7d4',[sx+2,sy-1],[sx+10,sy+1],[sx+11,sy+7],[sx+3,sy+6]);line([sx+4,sy+3],[sx+10,sy+4],C.trim)}
  px(hand[0]-2,hand[1]-2,ink,5,5);px(hand[0]-1,hand[1]-1,moon?'#f3c9a6':'#d99a72',3,3);
  /* rim light and outline */
  const im=g.getImageData(0,0,96,72),a=im.data,o=a.slice(),on=i=>o[i+3]>127;
  for(let i=0;i<a.length;i+=4){if(!on(i)){if(on(i-4)||on(i+4)||on(i-384)||on(i+384))a.set([23,11,20,255],i)}else if(!on(i-4))for(let k=0;k<3;k++)a[i+k]=Math.min(255,o[i+k]*1.2+24)}
  g.putImageData(im,0,0);f.hand=hand;f.neck=[sx,sy];
}
