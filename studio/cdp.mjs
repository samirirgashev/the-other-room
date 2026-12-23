import {spawn} from 'child_process';import fs from 'fs';
export async function chrome(port=9333){
 const dir=process.env.TMPDIR+'/cr'+port;const p=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--no-first-run','--user-data-dir='+dir,'--remote-debugging-port='+port,'about:blank'],{stdio:'ignore'});
 let t;for(let i=0;i<60;i++){try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page');if(t)break}catch{}await new Promise(r=>setTimeout(r,250))}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={},ev=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){w[d.id](d);delete w[d.id]}else{if(d.method=='Runtime.consoleAPICalled')console.log('LOG',...d.params.args.map(a=>a.value??a.description));if(d.method=='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)}};
 const send=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 const ev8=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||JSON.stringify(r.result.exceptionDetails));return r.result?.result?.value};
 return{send,eval:ev8,close:()=>{ws.close();p.kill()}}}
