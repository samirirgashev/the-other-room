import S from './engine.js';const {T,V,M,box,cyl,sph,pl,lathe,tube,G,at,tex,R,rr,person,spot,amb,pt,beam,shaft}=S;
export const F={cond:'"League Gothic"',type:'"Courier Prime"',com:'"Comic Neue"',hand:'"Gochi Hand"',serif:'"Libre Caslon Text"',bang:'Bangers'};
export const floor=(w,d,c,p=[0,0,0],o={})=>pl(w,d,c,p,{r:[-Math.PI/2,0,0],...o});
export const wall=(w,h,c,p,ry=0,o={})=>box(w,h,.1,c,p,{r:[0,ry,0],...o});
export function wallHole(w,h,c,hx,hy,hw,hh,o={}){const t=o.t||.12;/* centred at x=0, y from 0 */const l=hx-hw/2+w/2,r=w/2-hx-hw/2,top=h-hy-hh/2,bot=hy-hh/2,id={id:o.id||9000+Math.floor(R()*99)};return G(l>0&&box(l,h,t,c,[-w/2+l/2,h/2,0],id),r>0&&box(r,h,t,c,[w/2-r/2,h/2,0],id),top>0&&box(hw,top,t,c,[hx,h-top/2,0],id),bot>0&&box(hw,bot,t,c,[hx,bot/2,0],id))}
export const planks=(w,d,c1,c2,n=14)=>floor(w,d,'#fff',[0,0,0],{map:tex(1024,1024,(g,W,H)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?c1:c2;g.fillRect(i*W/n,0,W/n+1,H);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(i*W/n,0,3,H);for(let k=0;k<3;k++)g.fillRect(i*W/n,R()*H,W/n,3)}})});
export const tiles=(w,d,c1,c2,n=12)=>floor(w,d,'#fff',[0,0,0],{map:tex(1024,1024,(g,W,H)=>{for(let i=0;i<n;i++)for(let k=0;k<n;k++){g.fillStyle=(i+k)%2?c1:c2;g.fillRect(i*W/n,k*H/n,W/n+1,H/n+1)}})});
export function door(o={}){const c=o.c||'#6b3f2a',w=.92,h=2.08,g=G(),leaf=G(box(w,h,.05,c,[w/2,h/2,0]));for(const[y,hh]of[[.55,.7],[1.45,.8]])leaf.add(box(w*.7,hh,.02,o.c2||c,[w/2,y,.03]),box(w*.62,hh-.08,.01,c,[w/2,y,.042]));leaf.add(sph(.032,o.knob||'#e0b84a',[w-.08,1.0,.08]),box(.05,.16,.012,o.knob||'#e0b84a',[w-.08,1.0,.03]));leaf.position.set(-w/2,.025,0);leaf.rotation.y=-(o.open||0);g.add(leaf);
 const f=o.f||'#3a2418';g.add(box(.09,h+.09,.16,f,[-w/2-.05,h/2+.03,0]),box(.09,h+.09,.16,f,[w/2+.05,h/2+.03,0]),box(w+.19,.10,.16,f,[0,h+.07,0]));if(o.light)g.add(box(w,.022,.03,o.light,[0,.012,0],{glow:1}),pl(w*1.0,.02,o.light,[0,.012,.03],{glow:1}));return g}
export const desk=(w=1.5,d=.75,c='#7a5236',h=.75,o={})=>G(box(w,.045,d,c,[0,h-.022,0]),o.panel!==0&&box(.42,h-.05,d*.9,o.c2||c,[w/2-.24,(h-.05)/2,0]),o.panel!==0&&[.2,.42,.62].map(y=>box(.36,.16,.02,o.c3||c,[w/2-.24,y*h/.75-.03,d*.46])),[[-1,-1],[-1,1],...(o.panel===0?[[1,-1],[1,1]]:[])].map(([a,b])=>box(.05,h-.04,.05,c,[a*(w/2-.05),(h-.04)/2,b*(d/2-.05)])));
export const chair=(c='#54331f',o={})=>G(box(.44,.04,.42,c,[0,.45,0]),[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>box(.04,.45,.04,c,[a*.19,.225,b*.18])),box(.04,.52,.04,c,[-.19,.71,-.19]),box(.04,.52,.04,c,[.19,.71,-.19]),box(.42,.10,.025,c,[0,.92,-.19]),box(.38,.07,.02,c,[0,.72,-.19]));
export const swivel=(c='#22252e')=>G(box(.48,.08,.46,c,[0,.46,0]),box(.44,.6,.07,c,[0,.84,-.24],{r:[-.08,0,0]}),cyl(.025,.025,.36,'#555',[0,.25,0]),[0,1,2,3,4].map(i=>box(.05,.04,.30,'#333',[Math.sin(i*1.257)*.15,.07,Math.cos(i*1.257)*.15],{r:[0,i*1.257,0]})),[0,1,2,3,4].map(i=>sph(.03,'#111',[Math.sin(i*1.257)*.29,.035,Math.cos(i*1.257)*.29])));
export const lamp=(c='#2f5d4a',on='#fff0b8')=>G(cyl(.08,.09,.02,'#b8923c',[0,.01,0]),cyl(.012,.012,.34,'#b8923c',[0,.18,0]),M(new T.CylinderGeometry(.06,.15,.11,24,1,true),c,{p:[0,.38,0],side:2}),sph(.04,on,[0,.355,0],{glow:1}));
export const laptop=(map,o={})=>{const g=G(box(.34,.016,.24,o.c||'#aab0ba',[0,.008,0]),pl(.29,.10,'#2a2d36',[0,.0175,-.03],{r:[-Math.PI/2,0,0]}));const l=G(box(.34,.23,.010,o.c||'#aab0ba',[0,.115,-.006]),pl(.32,.205,'#fff',[0,.118,.001],{map:map||null,c:o.sc||'#cfe4ff',glow:1}));l.position.set(0,.016,-.12);l.rotation.x=-(o.tilt??.28);g.add(l);return g};
export const monitor=(w,h,map,o={})=>G(box(w+.03,h+.03,.03,o.c||'#1b1d25',[0,h/2+.13,0]),pl(w,h,'#fff',[0,h/2+.13,.0165],{map,c:o.sc||'#cfe4ff',glow:1}),cyl(.02,.02,.13,'#444',[0,.06,-.02]),box(.24,.015,.17,'#333',[0,.008,0]));
export const crt=(map,o={})=>G(box(.46,.40,.10,o.c||'#cfc6ae',[0,.24,.16]),M(new T.CylinderGeometry(.18,.31,.34,4,1),o.c||'#cfc6ae',{p:[0,.24,-.05],r:[Math.PI/2,Math.PI/4,0]}),pl(.36,.28,'#fff',[0,.25,.212],{map,c:o.sc||'#7dffb0',glow:1}),box(.30,.03,.26,o.c||'#cfc6ae',[0,.015,.02]));
export const keyboard=(w=.42,c='#cfc6ae',k='#8a8372')=>G(box(w,.025,.15,c,[0,.013,0]),box(w*.94,.012,.12,'#fff',[0,.03,0],{map:tex(420,130,(g,W,H)=>{g.fillStyle='#222';g.fillRect(0,0,W,H);for(let i=0;i<14;i++)for(let j=0;j<4;j++){g.fillStyle=k;g.fillRect(i*30+3,j*32+3,24,26)}})}));
export const paper=(w,h,map,p,o={})=>pl(w,h,'#f4eddb',p,{map,side:2,...o});
export function teletype(map,o={}){const c=o.c||'#7f8b7c',g=G(box(.56,.62,.46,c,[0,.31,0]),box(.60,.16,.50,o.c2||'#a4ae9c',[0,.70,0]),box(.52,.12,.24,o.c2||'#a4ae9c',[0,.84,-.10]),cyl(.045,.045,.46,'#2a2a28',[0,.91,-.06],{r:[0,0,Math.PI/2]}),at(keyboard(.46,'#5c6258','#e9e2cd'),[0,.78,.15]));const pp=pl(.40,.46,'#fff',[0,1.14,-.10],{map,c:'#f6efdc',side:2,r:[-.12,0,0]});g.add(pp);return g}
export const rack=(o={})=>{const h=o.h||2.1,w=o.w||.62,d=.8;return G(box(w,h,d,o.c||'#1c2030',[0,h/2,0]),pl(w*.9,h*.94,'#fff',[0,h/2,d/2+.004],{map:tex(200,660,(g,W,H)=>{g.fillStyle=o.face||'#10131f';g.fillRect(0,0,W,H);for(let y=8;y<H-20;y+=26){g.fillStyle=o.bar||'#262c42';g.fillRect(8,y,W-16,20)}}),}),pl(w*.9,h*.94,'#fff',[0,h/2,d/2+.008],{cut:1,glow:1,cast:false,map:tex(200,660,(g,W,H)=>{for(let y=8;y<H-20;y+=26)for(let i=0;i<9;i++)if(R()<.6){g.fillStyle=(o.led||['#7df0ff','#ffd36a','#ff6a5a'])[Math.floor(R()*(o.led?.length||3))];g.fillRect(18+i*19,y+6,8,8)}})}))};
export const books=(w,h,rows,o={})=>{const g=G(),d=.26,rh=h/rows,c=o.c||'#4a2f1e';g.add(box(.05,h,d,c,[-w/2,h/2,0]),box(.05,h,d,c,[w/2,h/2,0]),box(w,h,.02,o.back||'#20130c',[0,h/2,-d/2]));const cols=o.cols||['#8c2f2a','#2f4a5e','#b98b3a','#4f5d3a','#d9cda8','#5a3350','#7a5a3a'];const geo=[];for(let r=0;r<=rows;r++){g.add(box(w,.035,d,c,[0,r*rh,0]));if(r==rows)break;let x=-w/2+.03;while(x<w/2-.06){const bw=rr(.025,.06),bh=rh*rr(.62,.86);if(R()<.95)g.add(box(bw*.94,bh,.18,cols[Math.floor(R()*cols.length)],[x+bw/2,r*rh+.018+bh/2,rr(-.01,.02)],{r:[0,0,R()<.06?.12:0]}));x+=bw}}return g};
export const tree=(h,c='#2f5b3a',t='#3a2a20')=>G(cyl(h*.02,h*.035,h*.5,t,[0,h*.25,0]),[[0,.62,0,.26],[.16,.52,.05,.19],[-.17,.55,-.03,.2],[.04,.8,0,.18],[-.05,.5,.15,.17]].map(([x,y,z,r])=>{const m=sph(r*h,c,[x*h,y*h,z*h]);m.scale.y=.85;return m}));
export const bare=(h,c='#1b1a24',dep=5)=>{const g=G();const br=(a,dir,l,r,n)=>{const b=a.clone().addScaledVector(dir,l);const m=M(new T.CylinderGeometry(r*.65,r,l,6),c);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),dir);g.add(m);if(n)for(let i=0;i<(n>3?3:2);i++)br(b,dir.clone().add(V(rr(-.7,.7),rr(-.1,.5),rr(-.7,.7))).normalize(),l*rr(.62,.8),r*.62,n-1)};br(V(),V(rr(-.05,.05),1,0).normalize(),h*.3,h*.028,dep);return g};
export function city(n,o={}){const g=G();const {x0=-40,x1=40,z0=-60,z1=-20,h0=4,h1=26,c=['#1c2138','#262c48','#141829'],win='#ffd98a',p=.3}=o;for(let i=0;i<n;i++){const w=rr(3,7),d=rr(3,7),h=rr(h0,h1)*(R()<.15?1.4:1),x=rr(x0,x1),z=rr(z0,z1),cc=c[Math.floor(R()*c.length)];const wx=Math.floor(w*1.6),wy=Math.floor(h*1.1);const t=tex(wx*12,wy*12,(q,W,H)=>{for(let a=0;a<wx;a++)for(let b=0;b<wy;b++)if(R()<p){q.fillStyle=Array.isArray(win)?win[Math.floor(R()*win.length)]:win;q.fillRect(a*12+3,b*12+3,6,7)}});g.add(box(w,h,d,cc,[x,h/2,z]),pl(w,h,'#fff',[x,h/2,z+d/2+.03],{map:t,cut:1,glow:1,cast:false}))}return g}
export const bottle=(c='#8a5a1e')=>G(lathe([[0,0],[.038,0],[.038,.17],[.014,.22],[.014,.29],[0,.29]],c,[0,0,0]),cyl(.039,.039,.08,'#efe3c0',[0,.09,0]));
export const glass=(c='#c98a34')=>G(cyl(.034,.03,.08,'#cdd8dc',[0,.04,0]),cyl(.031,.028,.03,c,[0,.066,0]));
export const mug=(c='#d9d3c4')=>G(cyl(.038,.036,.09,c,[0,.045,0]),M(new T.TorusGeometry(.024,.006,8,16),c,{p:[.045,.045,0]}));
export const board=(w,h,map,o={})=>G(box(w+.1,h+.1,.04,o.f||'#5a3a24',[0,0,-.025]),pl(w,h,'#fff',[0,0,0],{map}),box(w*.9,.03,.07,o.f||'#5a3a24',[0,-h/2-.05,.03]));
export const text=(g,s,x,y,sz,f,c,al='left',ls)=>{g.font=`${sz}px ${f}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='alphabetic';if(ls)g.letterSpacing=ls+'px';g.fillText(s,x,y);g.letterSpacing='0px'};
export const wrap=(g,s,x,y,w,lh)=>{let l='';for(const k of s.split(' ')){if(g.measureText(l+k).width>w){g.fillText(l.trim(),x,y);y+=lh;l=''}l+=k+' '}g.fillText(l.trim(),x,y);return y+lh};
export function sfx(g,s,x,y,sz,c,rot=0,st='#0b0a12'){g.save();g.translate(x,y);g.rotate(rot);g.font=`${sz}px Bangers`;g.textAlign='center';g.lineJoin='round';g.strokeStyle=st;g.lineWidth=sz*.16;g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
export function snow(g,W,H,n,c='#fff',mx=5,wind=.4){for(let i=0;i<n;i++){const x=R()*W,y=R()*H,r=Math.pow(R(),3)*mx+.8;g.fillStyle=c;g.globalAlpha=.55+R()*.45;g.beginPath();g.ellipse(x,y,r,r*(1+wind),.5,0,7);g.fill()}g.globalAlpha=1}
export function rain(g,W,H,n,c='#cfe0ff',a=.18){g.strokeStyle=c;for(let i=0;i<n;i++){const x=R()*W*1.1,y=R()*H,l=rr(20,70);g.globalAlpha=rr(.2,.75);g.lineWidth=rr(.8,2.4);g.beginPath();g.moveTo(x,y);g.lineTo(x-l*a,y+l);g.stroke()}g.globalAlpha=1}
export const grad=(g,W,H,st)=>{const n=26;for(let i=0;i<n;i++){const t=i/(n-1);let a=st[0],b=st[st.length-1];for(let k=0;k<st.length-1;k++)if(t>=st[k][0]&&t<=st[k+1][0]){a=st[k];b=st[k+1]}const u=(t-a[0])/((b[0]-a[0])||1),A=S.hex(a[1]),B=S.hex(b[1]),c=A.lerp(B,u);g.fillStyle=`rgb(${c.x*255|0},${c.y*255|0},${c.z*255|0})`;g.fillRect(0,i*H/n-1,W,H/n+2)}};
export const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
export const stars=(g,W,H,n,c='#fff')=>{g.fillStyle=c;for(let i=0;i<n;i++){const r=Math.pow(R(),4)*2.6+.6;g.beginPath();g.arc(R()*W,R()*H,r,0,7);g.fill()}};
export const crowd=(n,f)=>Array.from({length:n},(_,i)=>f(i));
/* the recurring cast */
export const who={
 altman:{skin:'#eebc98',hair:'mess',hairC:'#6b4a30',jaw:.98,brow:.5,eye:'#33566b',build:.94},
 brockman:{skin:'#eebd9c',hair:'short',hairC:'#5a3b26',jaw:1.05,fat:.002},
 sutskever:{skin:'#eab893',hair:'bald',hairC:'#3a2a20',jaw:1.02,brow:.9,brow2:1,eye:'#2c1d14',build:.96},
 murati:{skin:'#eec3a4',hair:'bob',hairC:'#1b1210',fem:1,jaw:.9,nose:.9},
 toner:{skin:'#f1c5a6',hair:'bob',hairC:'#a8733f',fem:1,jaw:.9,nose:.9},
 musk:{skin:'#edbd9b',hair:'side',hairC:'#3d2a1d',jaw:1.14,fat:.005,build:1.1},
 hinton:{skin:'#eebf9f',hair:'swept',hairC:'#d8d4cc',jaw:.9,nose:1.25,build:.92,browC:'#b9b2a6'},
 hintonY:{skin:'#eebf9f',hair:'mess',hairC:'#6a4a2e',jaw:.9,nose:1.25,build:.9},
 amodei:{skin:'#e9b690',hair:'curly',hairC:'#2b1d16',jaw:1.02,glasses:1,round:1,build:.98},
 daniela:{skin:'#efc3a2',hair:'long',hairC:'#3a2418',fem:1,jaw:.9,nose:.9},
 turing:{skin:'#eebc9a',hair:'side',hairC:'#2a1b14',jaw:.98,nose:1.08,build:.96},
 pitts:{skin:'#eec09e',hair:'recede',hairC:'#7a5a3a',glasses:1,round:1,jaw:.86,build:.86},
 mccul:{skin:'#eab690',hair:'swept',hairC:'#8a8078',beard:1,beardC:'#8a8078',nose:1.2},
 rosen:{skin:'#e9b48e',hair:'side',hairC:'#1c1310',glasses:1,jaw:.95},
 minsky:{skin:'#e9b590',hair:'bald',hairC:'#4a382c',glasses:1,jaw:1.0,nose:1.15},
 weiz:{skin:'#e9b590',hair:'swept',hairC:'#4b3d35',glasses:1,nose:1.2,beard:1,beardC:'#4b3d35'},
 li:{skin:'#efc49c',hair:'long',hairC:'#16100e',fem:1,jaw:.92,nose:.85},
 alex:{skin:'#efc2a2',hair:'short',hairC:'#6a4c33',jaw:.95,build:.92},
 lee:{skin:'#eec19a',hair:'side',hairC:'#120d0c',jaw:.9,nose:.88,build:.88},
 fan:{skin:'#eabb93',hair:'short',hairC:'#120d0c',jaw:1.05,nose:.92,glasses:1},
 kasp:{skin:'#e6b088',hair:'short',hairC:'#2a1c16',jaw:1.12,brow:1.1,nose:1.1,build:1.08},
 gebru:{skin:'#7a4a30',hair:'afro',hairC:'#17100d',fem:1,jaw:.93,nose:.95},
 joy:{skin:'#6d4029',hair:'afro',hairC:'#15100d',fem:1,jaw:.92,glasses:1,round:1,nose:.95,glassC:'#d8b04a'},
 page:{skin:'#ecbb98',hair:'side',hairC:'#3a3330',jaw:.98},
 nadella:{skin:'#b57a52',hair:'bald',hairC:'#2a2220',glasses:1,jaw:.95},
 lemoine:{skin:'#eec0a0',hair:'swept',hairC:'#6a4a32',beard:1,fat:.012,build:1.12},
 roose:{skin:'#eec0a0',hair:'short',hairC:'#5a3e2a',glasses:1},
 lecun:{skin:'#ecbd9c',hair:'side',hairC:'#2a1e18',glasses:1,round:1,jaw:1.05},
 hass:{skin:'#c98d62',hair:'short',hairC:'#120d0c',glasses:1,round:1,jaw:.92,build:.9},
};
export const litDoor=(o={})=>{const L=o.L||'#ffe9a8',k=o.k||1;return G(door({light:'#fff6d6',...o}),shaft([[-.45,.012,.05],[.45,.012,.05],[1.1*k,.012,1.9*k],[-1.1*k,.012,1.9*k]],L,{a:.75*(o.a||1),fall:1}),shaft([[-.45,.0,.09],[.45,.0,.09],[.52,.42,.10],[-.52,.42,.10]],L,{a:.35*(o.a||1),fall:1}),pt([0,.07,.45],.10*(o.a||1),{c:L,decay:1.4}))};
export const HAND={type:(x=0,y=.8,z=.42,w=.12)=>({handR:[x-w,y,z],handL:[x+w,y,z],dirR:[.15,-.12,1],dirL:[-.15,-.12,1],palmR:[0,-1,0],palmL:[0,-1,0],curl:.35})};
