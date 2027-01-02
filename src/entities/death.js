/* death: cut, recoil, knees buckle, slump, then scatter pixel by pixel. Uses the living sprite, so size always matches */
function dying(g,f,t){
  const p=f.t,state=f.state;f.state='hurt';draw(g,f,t);f.state=state;
  const snap=f.snap=f.snap||document.createElement('canvas');snap.width=96;snap.height=72;snap.getContext('2d').drawImage(g.canvas,0,0);
  const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},k=ease((p-.5)/.6),l=ease((p-1.25)/.6);
  g.clearRect(0,0,96,72);g.imageSmoothingEnabled=false;
  const drop=k*9+l*3;
  for(let y=0;y<72;y++){const upper=y<52,to=upper?y+drop+l*Math.max(0,44-y)*.22:52+drop+(y-52)*(20-drop)/20,
      x=upper?l*Math.max(0,52-y)*.42+(p<.5?-Math.sin(p*6.3)*5:0):-k*3*(y-52)/20,w=upper?96:96+k*7*(y-52)/20;
    g.drawImage(snap,0,y,96,1,Math.round(x),Math.round(to),Math.round(w),upper&&l>.3?2:1)}
  if(p<.12){g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,96,72);g.globalCompositeOperation='source-over'}
  if(p<.45){g.strokeStyle='#ff2a3a';g.lineWidth=p<.25?3:1;g.beginPath();g.moveTo(22,56);g.lineTo(22+Math.min(1,p*9)*48,56-Math.min(1,p*9)*30);g.stroke()}
  if(p>1.9){const im=g.getImageData(0,0,96,72),a=im.data,o=g.createImageData(96,72),b=o.data;
    for(let i=0;i<a.length;i+=4){if(a[i+3]<128)continue;const x=(i/4)%96,y=(i/384)|0,r=Math.abs(Math.sin(x*12.9+y*78.2)*43758)%1,q=(p-1.9-r*.35-y/160)/1;
      let X=x,Y=y,c=0;if(q>0){if(q>.75)continue;X=Math.round(x+q*(18+30*r)+Math.sin(q*9+r*6)*3);Y=Math.round(y-q*(20+34*r));c=Math.min(1,q*4)}
      if(X<0||X>95||Y<0||Y>71)continue;const j=(Y*96+X)*4;b[j]=a[i]+(196-a[i])*c;b[j+1]=a[i+1]*(1-c)+26*c;b[j+2]=a[i+2]*(1-c)+38*c;b[j+3]=255}
    g.putImageData(o,0,0)}
  if(p>.55&&f.bow){g.lineWidth=2;g.strokeStyle='#7a4a24';g.beginPath();g.moveTo(58,68);g.quadraticCurveTo(73,57,88,68);g.stroke();g.lineWidth=1;g.strokeStyle='#e8dcc0';g.beginPath();g.moveTo(58,68);g.lineTo(88,68);g.stroke()}
  else if(p>.55){(f.skin==='genkai'?staff:f.skin==='tsukiko'?naginata:katana)(f.layer.getContext('2d',{willReadFrequently:true}),68,42,0,1,1);g.drawImage(f.layer,0,0)}
}
