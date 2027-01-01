/* input and sound */
const keys={},hit={};let ac;
const press=k=>{if(!keys[k])hit[k]=1;keys[k]=1};
onkeydown=e=>{if(e.target.type==='text')return;if(/Arrow|Slash/.test(e.code))e.preventDefault();press(e.code)};
onkeyup=e=>keys[e.code]=0;
onblur=()=>{for(const k in keys)keys[k]=0};
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>press(b.dataset.k);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=0});
