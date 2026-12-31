const STEPS=[
['Move around the meadow','Use WASD or the arrow pad.'],['Slash','J cuts. Hold left or right for a side sweep, or forward for an overhead.'],['Combo','Tap J twice quickly.'],
['Dash','Press L to slip past danger.'],['Block','Walk up to Violet and hold K. Block just before the hit to parry.'],['You’re ready','Press Menu, then Play.']];
function guide(){$('guide').innerHTML=`<span class="name">${STEPS[step][0]}</span><br>${STEPS[step][1]}`}
function dummy(me,o){const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,on=step===4;
  me.aiT=(me.aiT||0)-1/60;const atk=on&&d<2&&me.aiT<=0;if(atk)me.aiT=1.4;
  return on&&d>1.9?{x:dx/d*.5,z:dz/d*.5}:{x:0,z:0,atk}}
function lesson(px,pz){const [a,b]=F;walked+=Math.hypot(a.x-px,a.z-pz);a.hp=b.hp=100;
  const done=[walked>6,a.state==='cut',a.state==='cut'&&a.combo,a.state==='dash',(a.state==='block'&&a.sta<80)||b.state==='stun'][step];
  if(done){step++;say('Nice!',700);sfx('good');guide()}}
R.domElement.onpointerdown=e=>drag={id:e.pointerId,x:e.clientX};
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){off-=(e.clientX-drag.x)*.008;drag.x=e.clientX}});
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
