/* thumb stick; on a rotated screen the finger's movement is turned to match */
const stick={x:0,y:0,on:false};
{const base=$('stick'),knob=base.firstElementChild;let id=null;
  const move=e=>{if(e.pointerId!==id)return;const r=base.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
    if(view.rot)[dx,dy]=[dy,-dx];const max=46,n=Math.hypot(dx,dy),k=n>max?max/n:1;dx*=k;dy*=k;
    knob.style.transform=`translate(${dx}px,${dy}px)`;stick.on=Math.hypot(dx,dy)>9;stick.x=dx/max;stick.y=dy/max};
  const end=e=>{if(e.pointerId!==id)return;id=null;stick.on=false;stick.x=stick.y=0;knob.style.transform=''};
  base.onpointerdown=e=>{id=e.pointerId;try{base.setPointerCapture(id)}catch(x){}move(e)};
  base.onpointermove=move;base.onpointerup=base.onpointercancel=base.onlostpointercapture=end}
