// node render.mjs mix            -> только новый звук на готовые кадры
// node render.mjs stills 1 4.5     -> frames/still_*.jpg
// node render.mjs full [секунд]    -> out/video.mp4 (кадры рисуют несколько Chrome сразу)
import puppeteer from 'puppeteer-core';import fs from 'fs';import os from 'os';import path from 'path';import{execFileSync}from'child_process';
const[mode='stills',...args]=process.argv.slice(2);fs.mkdirSync('frames',{recursive:true});fs.mkdirSync('out',{recursive:true});
const open=async()=>{const b=await puppeteer.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});const p=await b.newPage();await p.setViewport({width:1080,height:1920});p.on('pageerror',e=>{console.error('Ошибка:',e.message);process.exitCode=1});p.on('console',m=>m.type()==='error'&&console.error(m.text()));await p.goto('file://'+path.resolve('video.html'),{waitUntil:'load'});await p.evaluate(()=>window.READY);return{b,p}};
const shot=async(p,t,f)=>{await p.evaluate(t=>render(t),t);await p.screenshot({path:f,type:'jpeg',quality:93})};
const first=await open(),{DUR,SFX,FPS}=await first.p.evaluate(()=>({DUR:PLAN.dur,SFX:window.SFX,FPS:PLAN.fps||30}));
if(mode==='stills'){for(const t of args)await shot(first.p,+t,`frames/still_${t}.jpg`);await first.b.close()}
else{const dur=args[0]?+args[0]:DUR,n=Math.round(dur*FPS);if(mode!=='mix'){for(const f of fs.readdirSync('frames'))if(/^f\d/.test(f))fs.rmSync('frames/'+f)}
 const N=mode==='mix'?1:Math.max(1,Math.min(4,os.cpus().length)),ws=[first];while(ws.length<N)ws.push(await open());let i=mode==='mix'?n:0,t0=Date.now();
 await Promise.all(ws.map(async w=>{while(i<n){const k=i++;await shot(w.p,k/FPS,`frames/f${String(k).padStart(5,0)}.jpg`);if(k%150===0)console.log(`кадры ${k}/${n}`)}await w.b.close()}));
 console.log(`кадры готовы за ${((Date.now()-t0)/1000)|0} с`);
 const inA=[],fl=[],mx=[];let k=1;const v=['voice.wav','voice.m4a','voice.mp3'].map(f=>'media/'+f).find(f=>fs.existsSync(f));
 if(v){inA.push('-i',v);fl.push(`[${k}:a]aresample=48000,asplit[vo][sc]`);mx.push('[vo]');k++}
 if(v&&fs.existsSync('media/music.mp3')){inA.push('-stream_loop','-1','-i','media/music.mp3');fl.push(`[${k}:a]volume=0.36,afade=t=out:st=${dur-1.5}:d=1.5[m0];[m0][sc]sidechaincompress=threshold=.05:ratio=2.2:attack=25:release=500[mu]`);mx.push('[mu]');k++}else if(v)fl.push('[sc]anullsink');
 for(const[t,s,g]of SFX)if(t<dur&&fs.existsSync(`sfx/${s}.wav`)){inA.push('-i',`sfx/${s}.wav`);fl.push(`[${k}:a]adelay=${Math.round(t*1000)}:all=1,volume=${g}[s${k}]`);mx.push(`[s${k}]`);k++}
 const a=['-v','error','-y','-framerate',''+FPS,'-i','frames/f%05d.jpg',...inA];if(mx.length)a.push('-filter_complex',fl.concat(`${mx.join('')}amix=inputs=${mx.length}:normalize=0:duration=longest,atrim=0:${dur},loudnorm=I=-14:TP=-1.5[a]`).join(';'),'-map','0:v','-map','[a]','-c:a','aac','-b:a','192k','-ar','48000');
 execFileSync('ffmpeg',[...a,'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-t',''+dur,'-movflags','+faststart','out/video.mp4'],{stdio:'inherit'});console.log('Готово: out/video.mp4')}
