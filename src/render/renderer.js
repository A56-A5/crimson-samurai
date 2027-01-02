const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer();
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#c5a182');
const cam=new THREE.PerspectiveCamera(30,1,4,120);
const rt=new THREE.WebGLRenderTarget(1,1);rt.depthTexture=new THREE.DepthTexture(1,1);
/* miniature lens: blur grows with distance from the fighters */
const lens=new THREE.ShaderMaterial({uniforms:{c:{value:rt.texture},z:{value:rt.depthTexture},px:{value:new THREE.Vector2()},focus:{value:26}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D c,z;uniform vec2 px;uniform float focus;varying vec2 v;
void main(){float d=texture2D(z,v).x*2.-1.;float l=960./(124.-d*116.);
float r=clamp((abs(l-focus)-3.)*1.1,0.,7.);vec3 s=texture2D(c,v).rgb;
for(int i=1;i<32;i++){float f=float(i),a=f*2.39996;s+=texture2D(c,v+vec2(cos(a),sin(a))*sqrt(f/32.)*r*px).rgb;}
float vg=1.-.25*dot(v-.5,v-.5);gl_FragColor=vec4(s/32.*vg,1.);}`});
const post=new THREE.Scene(),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),lens));
const view={w:innerWidth,h:innerHeight,rot:false},touch=matchMedia('(pointer:coarse)').matches;
function resize(){view.rot=touch&&innerHeight>innerWidth;view.w=view.rot?innerHeight:innerWidth;view.h=view.rot?innerWidth:innerHeight;
  document.body.classList.toggle('rot',view.rot);document.body.classList.toggle('touch',touch);
  document.documentElement.style.setProperty('--w',view.w+'px');document.documentElement.style.setProperty('--h',view.h+'px');const q=Math.min(devicePixelRatio,touch?1:1.5),w=view.w*q|0,h=view.h*q|0;R.setPixelRatio(q);R.setSize(view.w,view.h);rt.setSize(w,h);lens.uniforms.px.value.set(1/w,1/h);cam.aspect=view.w/view.h;cam.updateProjectionMatrix()}
onresize=resize;resize();
const hemi=new THREE.HemisphereLight('#ffe9d6','#5a3550',.72);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffdcb8',.68);sun.position.set(11,13,5);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24});sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:3072);sun.shadow.radius=3;sun.shadow.bias=-.0008;scene.add(sun);
const floor=(m,y)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(200,200),m);f.rotation.x=-Math.PI/2;f.position.y=y;f.receiveShadow=true;scene.add(f)};
const sky=new THREE.MeshBasicMaterial({color:'#c5a182'});floor(sky,-.02);floor(new THREE.ShadowMaterial({color:'#2b1420',opacity:.42}),0);
