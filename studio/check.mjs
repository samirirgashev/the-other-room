import {chrome} from './cdp.mjs';import {spawn} from 'child_process';import fs from 'fs';
const [,,dir,W,out,lang='en',po='0']=process.argv,w=+W,port=9000+w%1000+ +po;fs.mkdirSync(out,{recursive:true});
const s=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1','-d',dir],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const c=await chrome(port+300);
await c.send('Emulation.setDeviceMetricsOverride',{width:w,height:w<500?844:800,deviceScaleFactor:1,mobile:w<500});
await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await c.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('other-room-language','${lang}');addEventListener('error',e=>(self.ERR??=[]).push(e.message))`});
await c.send('Page.navigate',{url:`http://127.0.0.1:${port}/index.html`});await new Promise(r=>setTimeout(r,3500));
await c.eval(`(async()=>{for(const i of document.images){i.loading='eager'}await Promise.all([...document.images].map(i=>i.decode().catch(e=>console.log('IMGFAIL',i.src))));await document.fonts.ready})()`);
console.log(w,await c.eval(`(()=>{const t=[...document.querySelectorAll('.t,.doors p,.leaf,.leaf *')],bad=[];
 for(const e of t){const r=e.getBoundingClientRect();if(r.left<0||r.right>innerWidth+1)bad.push('off '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+3)bad.push('wide '+e.textContent.slice(0,30))}
 for(const f of document.querySelectorAll('.p')){const im=f.querySelector('img').getBoundingClientRect(),T=[...f.querySelectorAll('.t')],b=T.map(e=>e.getBoundingClientRect());let cov=0;b.forEach((r,i)=>{const ox=Math.min(r.right,im.right)-Math.max(r.left,im.left),oy=Math.min(r.bottom,im.bottom)-Math.max(r.top,im.top);if(ox>0&&oy>0)cov+=ox*oy;b.slice(i+1).forEach(q=>{if(r.left<q.right-2&&q.left<r.right-2&&r.top<q.bottom-2&&q.top<r.bottom-2)bad.push('overlap '+f.id)})});cov/=im.width*im.height;if(cov>.42)bad.push('cover '+f.id+' '+cov.toFixed(2))}
 return JSON.stringify({sw:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,fonts:[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+f.style).join(),bad,lang:document.documentElement.lang,h1:document.querySelector('h1').textContent,err:self.ERR,title:[...document.querySelectorAll('h1,h2,.big,.bar strong')].filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().left<0).map(e=>e.textContent)})})()`));
if(w>1000&&lang=='en')console.log('score',await c.eval(`(async()=>{const o={};for(const r of ['cold','boast','winter','blip','race','room']){const d=await renderScore(r,14);let p=0,s=0;for(const v of d){p=Math.max(p,Math.abs(v));s+=v*v}o[r]=[p.toFixed(2),Math.sqrt(s/d.length).toFixed(3)]}return JSON.stringify(o)})()`));
console.log('button',await c.eval(`(async()=>{const b=document.getElementById('score');b.click();await new Promise(r=>setTimeout(r,1500));const t=b.title;b.click();await new Promise(r=>setTimeout(r,300));return t+' > '+b.title})()`));
const H=await c.eval('document.documentElement.scrollHeight'),step=w<500?5200:3200;let i=0;
for(let y=0;y<H;y+=step){const r=await c.send('Page.captureScreenshot',{format:'jpeg',quality:82,captureBeyondViewport:true,clip:{x:0,y,width:w,height:Math.min(step,H-y),scale:w<500?.8:w>1000?.62:.7}});fs.writeFileSync(`${out}/${w}-${String(i++).padStart(2,'0')}.jpg`,Buffer.from(r.result.data,'base64'))}
c.close();s.kill();process.exit(0)
