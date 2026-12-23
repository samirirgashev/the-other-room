import {chrome} from './cdp.mjs';import {spawn} from 'child_process';
const dir=process.argv[2],s=spawn('python3',['-m','http.server',9777,'--bind','127.0.0.1','-d',dir],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const c=await chrome(9977),z=t=>new Promise(r=>setTimeout(r,t));
await c.send('Emulation.setDeviceMetricsOverride',{width:1200,height:800,deviceScaleFactor:1,mobile:false});
await c.send('Emulation.setLocaleOverride',{locale:'en-US'});
await c.send('Page.navigate',{url:'http://127.0.0.1:9777/index.html'});await z(2500);
await c.eval('localStorage.clear();location.reload()');await z(2500);
const st=()=>c.eval(`JSON.stringify([document.documentElement.lang,document.dir,document.querySelector('h1').innerHTML,document.querySelector('#score').title||document.querySelector('#score').innerText,document.querySelector('.bar strong').textContent,Math.round(document.querySelector('#p-f5').getBoundingClientRect().top),document.querySelector('#p-c1 .n').innerText])`);
await c.eval(`self.EN=document.querySelector('main').innerHTML;document.querySelector('#p-f5').scrollIntoView({behavior:'instant'})`);await z(400);console.log(await st());
for(const l of ['ar','fr','zh','en']){await c.eval(`{const m=document.getElementById('language');m.value='${l}';m.dispatchEvent(new Event('change'))}`);await z(1800);console.log(await st())}
console.log('english restored',await c.eval(`document.querySelector('main').innerHTML===EN`));
await c.eval(`localStorage.setItem('other-room-language','ru');location.reload()`);await z(2500);console.log('after reload',await st());
// missing file falls back
await c.send('Network.enable');await c.send('Network.setBlockedURLs',{urls:['*lang/*']});await c.eval(`localStorage.setItem('other-room-language','hi');location.reload()`);await z(3000);console.log('blocked',await st(),await c.eval(`document.documentElement.className+document.getElementById('language').value`));
await c.send('Network.setBlockedURLs',{urls:[]});
c.close();s.kill();process.exit(0)
