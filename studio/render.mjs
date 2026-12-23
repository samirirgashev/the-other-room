import {chrome} from './cdp.mjs';import {spawn} from 'child_process';import fs from 'fs';
let [,,out,scale,...ids]=process.argv;let sh=null;if(ids[0]?.startsWith('@')){sh=ids.shift().slice(1).split('/').map(Number)}const port=8700+Math.floor(Math.random()*90)*10+(sh?sh[0]:0);
const s=spawn('node',['server.mjs','.',port],{stdio:'inherit'});await new Promise(r=>setTimeout(r,400));
const c=await chrome(port+1000);fs.mkdirSync(out,{recursive:true});
await c.send('Page.navigate',{url:`http://127.0.0.1:${port}/stage.html`});
for(let i=0;i<100&&!(await c.eval('!!window.READY'));i++)await new Promise(r=>setTimeout(r,200));
const all=await c.eval('Object.keys(SC)');const list=ids.length&&ids[0]!='all'?all.filter(x=>ids.some(i=>i==x||(i.endsWith('*')&&x.startsWith(i.slice(0,-1))))):all;
const todo=sh?list.filter((_,i)=>i%sh[1]==sh[0]):list;for(const k of todo){const t=Date.now();try{const u=await c.eval(`renderPanel(${JSON.stringify(k)},${scale})`);fs.writeFileSync(`${out}/${k}.webp`,Buffer.from(u.split(',')[1],'base64'));console.log(k,Date.now()-t+'ms')}catch(e){console.log('FAIL',k,e.message.slice(0,600))}}
c.close();s.kill();process.exit(0)
