const geo=new THREE.PlaneGeometry(4.8,3.6);geo.translate(.2,1.7,0);
function fighter(col){
  const c=document.createElement('canvas');c.width=96;c.height=72;
  const tex=new THREE.CanvasTexture(c);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide}));
  mesh.castShadow=true;mesh.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5,side:THREE.DoubleSide});
  scene.add(mesh);
  return {col,g:c.getContext('2d',{willReadFrequently:true}),tex,mesh,wins:0};
}
const VIOLET=['#3b2a4e','#221631','#65507c'],F=[['#a9121f','#640a1a','#d3333a'],VIOLET,VIOLET,VIOLET,VIOLET,VIOLET,VIOLET].map((c,i)=>Object.assign(fighter(c),{kind:i?1:0,head:i?1:0,skin:i?'ronin':'hero',size:1}));
let live=2,wave=0;const WAVES=[['ronin'],['kasa','shinobi'],['guard','archer'],['tsukiko'],['shinobi','kasa','archer'],['genkai'],['warlord']];
const TYPES={genkai:{hp:300,spd:2.4,dmg:22,head:0,size:1.55,boss:true,col:['#2d2630','#1c171f','#d98324']},tsukiko:{hp:360,spd:4.8,dmg:21,head:1,size:1.35,boss:true,col:['#eef0f7','#33418f','#b81f3a']},ronin:{hp:55,spd:3,dmg:9,head:1,col:['#3b2a4e','#221631','#65507c']},kasa:{hp:50,spd:3.6,dmg:10,head:1,col:['#e07326','#8c3b1c','#ffac5c']},
  shinobi:{hp:35,spd:4.8,dmg:8,head:1,size:.92,col:['#1d2547','#0d1026','#3a4c99']},guard:{hp:100,spd:2.3,dmg:14,head:0,size:1.12,col:['#1f6b4a','#0f3a2a','#b8324a']},
  archer:{hp:35,spd:3,dmg:9,head:1,bow:true,col:['#c92a44','#5a1430','#f06a5a']},warlord:{hp:260,spd:2.6,dmg:24,head:0,size:1.6,boss:true,col:['#2b1a20','#12090d','#a3101f']}};
const SKINS=['ronin','kasa','shinobi','guard'];
const FOES={ronin:['Ronin','Patient. Waits for you to miss, then punishes.'],kasa:['Straw Hat','Parry master. Raises the blade at the last moment.'],
  shinobi:['Shinobi','Reckless. Rushes, circles and dashes behind you.'],guard:['Banner Guard','A wall. Holds block, so break the guard.'],
  archer:['Archer','Skittish. Keeps away and shoots.'],warlord:['Taisho Kurogane','Charges, spins and shakes the ground.'],genkai:['Tetsugan Osho','A warrior monk. Leaps, quakes the earth and bursts with fire.'],tsukiko:['Tsukikage Tsukiko','Vanishes, dashes and throws crescents of light.']};
