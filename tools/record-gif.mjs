// Records real gameplay (computer vs computer) into docs/media/gameplay.gif
import {chromium} from 'playwright';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtemp,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url)),port=process.env.GIF_PORT||8791;
const out=join(root,'docs/media/gameplay.gif'),size={width:960,height:540};
const FPS=+process.env.FPS||12,WIDTH=+process.env.WIDTH||560,SECONDS=+process.env.SECONDS||4;
// map comes from the wave number in boss rush: 0 meadow, 1 snow, 2 bamboo, 3 sakura, 4 warlord
const SCENES=[{mode:'play',wave:0,time:'day'},{mode:'wave',wave:1,time:'day'},{mode:'wave',wave:3,time:'evening'},{mode:'wave',wave:4,time:'night'}];

execFileSync('ffmpeg',['-version'],{stdio:'ignore'}); // fail early if ffmpeg is missing
const server=spawn('node',['tools/serve.mjs'],{cwd:root,env:{...process.env,PORT:port},stdio:'ignore'});
const dir=await mkdtemp(join(tmpdir(),'gif-'));
let browser;
try{
  await new Promise(r=>setTimeout(r,800));
  // a visible window uses the graphics card; set HEADLESS=1 to hide it
  browser=await chromium.launch({headless:!!process.env.HEADLESS,executablePath:process.env.CHROMIUM||undefined});
  const context=await browser.newContext({viewport:size,recordVideo:{dir,size}});
  const started=Date.now(),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://localhost:${port}`);
  await page.waitForFunction("typeof go==='function'&&Object.keys(hands).length>0",null,{timeout:60000});
  await page.waitForTimeout(1000);
  // let the computer play the red samurai too
  await page.evaluate(`human=()=>{const e=F.slice(1,live).find(e=>e.state!=='dead')||F[1];return computer(F[0],e,1/60)};
    setInterval(()=>{if(F[0].hp<60)F[0].hp=100},200);`);
  const clips=[];
  for(const s of SCENES){
    await page.evaluate(`mapPref='meadow';timePref='${s.time}';go('${s.mode}');wave=${s.wave};reset();setTime('${s.time}');off=.9;
      F.slice(1,live).forEach((e,i)=>{e.x=2.5+i;e.z=(i-1)*2});F[0].x=-1;`);
    await page.waitForTimeout(1500); // round banner and camera settle
    clips.push((Date.now()-started)/1000);
    await page.waitForTimeout(SECONDS*1000);
  }
  const video=page.video();
  await context.close();
  const file=await video.path();
  const parts=clips.map((t,i)=>`[0:v]trim=start=${t}:duration=${SECONDS},setpts=PTS-STARTPTS[v${i}]`).join(';');
  const filter=`${parts};${clips.map((_,i)=>`[v${i}]`).join('')}concat=n=${clips.length},fps=${FPS},scale=${WIDTH}:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=3`;
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',file,'-filter_complex',filter,'-loop','0',out]);
  console.log(`Wrote ${out} (${((await stat(out)).size/1e6).toFixed(1)} MB)`);
  if(errors.length)console.warn('Page errors:',errors.slice(0,5));
}finally{
  await browser?.close();server.kill();await rm(dir,{recursive:true,force:true});
}
