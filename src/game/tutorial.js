const STEPS=[
['Move around the meadow',touch?'Push the joystick.':'Use '+['up','left','down','right'].map(a=>label(binds[a])).join(' ')+'.'],['Slash',(touch?'Tap the sword.':label(binds.slash)+'.')+' Move sideways for a sweep, or forward for an overhead.'],['Combo',touch?'Tap the sword twice.':label(binds.slash)+' twice.'],
['Dash',touch?'Tap the arrows to dash.':label(binds.dash)+' to dash.'],['Block','Walk up to your rival and hold '+(touch?'the shield':label(binds.block))+'. Block just before the hit to parry.'],['You’re ready','Press Pause, then quit to the menu.']];
function guide(){$('guide').innerHTML=`<span class="name">${STEPS[step][0]}</span><br>${STEPS[step][1]}`}
function dummy(me,o){const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,on=step===4;
  me.aiT=(me.aiT||0)-1/60;const atk=on&&d<2&&me.aiT<=0;if(atk)me.aiT=1.4;
  return on&&d>1.9?{x:dx/d*.5,z:dz/d*.5}:{x:0,z:0,atk}}
function lesson(px,pz){const [a,b]=F;walked+=Math.hypot(a.x-px,a.z-pz);a.hp=b.hp=100;
  const done=[walked>6,a.state==='cut',a.state==='cut'&&a.combo,a.state==='dash',(a.state==='block'&&a.sta<80)||b.state==='stun'][step];
  if(done){step++;say('Nice!',700);sfx('good');guide()}}
R.domElement.onpointerdown=e=>(e.pointerType!=='mouse'||e.button===1)&&(drag={id:e.pointerId,x:view.rot?e.clientY:e.clientX});
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){const x=view.rot?e.clientY:e.clientX;off-=(x-drag.x)*.008;drag.x=x}});
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
