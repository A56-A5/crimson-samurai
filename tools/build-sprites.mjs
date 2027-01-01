// Bakes assets/sprites/*.png and frames.json from tools/painter.js
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const painter=await readFile(new URL('./painter.js',import.meta.url),'utf8');
const out=new URL('../assets/sprites/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),page=await browser.newPage();
await page.addScriptTag({content:painter+await readFile(new URL('./painter-bosses.js',import.meta.url),'utf8')});
const result=await page.evaluate(()=>{
  const skins={hero:[0,['#a9121f','#640a1a','#d3333a']],ronin:[1,['#3b2a4e','#221631','#65507c']],kasa:[1,['#e07326','#8c3b1c','#ffac5c']],
    shinobi:[1,['#1d2547','#0d1026','#3a4c99']],guard:[0,['#1f6b4a','#0f3a2a','#b8324a']],archer:[1,['#c92a44','#5a1430','#f06a5a']],warlord:[0,['#2b1a20','#12090d','#a3101f']],genkai:[0,['#2d2630','#1c171f','#d98324']],tsukiko:[1,['#eef0f7','#33418f','#b81f3a']],
    azure:[0,['#1c5fa8','#0e3360','#4a93d9']],jade:[0,['#1f8a62','#0e4a36','#52c192']],gold:[0,['#c8901f','#7a4f10','#f2c14e']],ivory:[1,['#d9d3c4','#8f8878','#fff8e8']]};
  const sheets={},frames={},cell=document.createElement('canvas');cell.width=96;cell.height=72;
  const g=cell.getContext('2d',{willReadFrequently:true});
  for(const [name,[head,col]] of Object.entries(skins)){
    const sheet=document.createElement('canvas');sheet.width=96*19;sheet.height=72*3;frames[name]={};
    ['side','front','back'].forEach((view,row)=>{
      const still=-head*2/3,list=[['idle',0,still-.52],['idle',0,still+.52]];
      for(let i=0;i<8;i++)list.push(['run',0,(i+.5)/8*6.2832/13]);
      for(const s of ['wind','cut','rec'])for(const c of [0,1])list.push([s,c,.5]);
      list.push(['block',0,.5],['dash',0,.5],['hurt',0,.5]);
      frames[name][view]=list.map(([state,c,t],i)=>{
        const f={state,view,head,col,skin:name,cut:c,t:.05};paint(g,f,t);
        sheet.getContext('2d').drawImage(cell,i*96,row*72);
        return [...f.hand,...f.neck]});
    });
    sheets[name]=sheet.toDataURL();
  }
  return {sheets,frames};
});
for(const [name,url] of Object.entries(result.sheets))await writeFile(new URL(name+'.png',out),Buffer.from(url.split(',')[1],'base64'));
await writeFile(new URL('frames.json',out),JSON.stringify(result.frames));
await browser.close();console.log('sprite sheets written');
