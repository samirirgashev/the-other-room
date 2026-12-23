import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), v=a=>Array.isArray(a)?V(...a):a.clone();
let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*R(),srand=s=>seed=s*7919+13;
/* ---------- SDF ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(cx,cy,cz,rx,ry,rz)=>(x,y,z)=>{x-=cx;y-=cy;z-=cz;const a=x/rx,b=y/ry,c=z/rz,k0=Math.sqrt(a*a+b*b+c*c),d=a/rx,e=b/ry,f=c/rz,k1=Math.sqrt(d*d+e*e+f*f);return k1<1e-9?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
const cap=(a,b,r1,r2=r1,sz=1)=>{const bx=b.x-a.x,by=b.y-a.y,bz=(b.z-a.z)/sz,l=bx*bx+by*by+bz*bz||1e-9;return(x,y,z)=>{const px=x-a.x,py=y-a.y,pz=(z-a.z)/sz;let t=(px*bx+py*by+pz*bz)/l;t=t<0?0:t>1?1:t;const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t;return(Math.sqrt(dx*dx+dy*dy+dz*dz)-(r1+(r2-r1)*t))*(sz<1?.8:1)}};
const uni=(fs,k)=>(x,y,z)=>{let d=fs[0](x,y,z);for(let i=1;i<fs.length;i++)d=smin(d,fs[i](x,y,z),k);return d};
function nets(f,lo,hi,c){const nx=Math.ceil((hi.x-lo.x)/c)+1,ny=Math.ceil((hi.y-lo.y)/c)+1,nz=Math.ceil((hi.z-lo.z)/c)+1,S=new Float32Array(nx*ny*nz);
 // coarse skip
 const st=4;for(let k=0;k<nz;k+=st)for(let j=0;j<ny;j+=st)for(let i=0;i<nx;i+=st){const d=f(lo.x+(i+1.5)*c,lo.y+(j+1.5)*c,lo.z+(k+1.5)*c),far=Math.abs(d)>c*st*2.2;
  for(let kk=k;kk<Math.min(k+st,nz);kk++)for(let jj=j;jj<Math.min(j+st,ny);jj++)for(let ii=i;ii<Math.min(i+st,nx);ii++)S[ii+nx*(jj+ny*kk)]=far?d:f(lo.x+ii*c,lo.y+jj*c,lo.z+kk*c)}
 const id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],I=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const o=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const b=i+nx*(j+ny*k);let m=0;for(let q=0;q<8;q++)if(S[b+o[q]]<0)m|=1<<q;if(m==0||m==255)continue;let X=0,Y=0,Z=0,n=0;
  for(const[a,e]of E){const A=S[b+o[a]],B=S[b+o[e]];if((A<0)!=(B<0)){const t=A/(A-B);X+=(a&1)+((e&1)-(a&1))*t;Y+=(a>>1&1)+((e>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((e>>2)-(a>>2))*t;n++}}
  X=lo.x+(i+X/n)*c;Y=lo.y+(j+Y/n)*c;Z=lo.z+(k+Z/n)*c;id[b]=P.length/3;P.push(X,Y,Z);const h=c*.7,gx=f(X+h,Y,Z)-f(X-h,Y,Z),gy=f(X,Y+h,Z)-f(X,Y-h,Z),gz=f(X,Y,Z+h)-f(X,Y,Z-h),l=Math.hypot(gx,gy,gz)||1;N.push(gx/l,gy/l,gz/l)}
 const Q=(a,b,cc,d,fl)=>{if(a<0||b<0||cc<0||d<0)return;fl?I.push(a,cc,b,a,d,cc):I.push(a,b,cc,a,cc,d)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const b=i+nx*(j+ny*k),s=S[b]<0;if(s!=(S[b+1]<0))Q(id[b],id[b-nx],id[b-nx-nx*ny],id[b-nx*ny],!s);if(s!=(S[b+nx]<0))Q(id[b],id[b-nx*ny],id[b-1-nx*ny],id[b-1],!s);if(s!=(S[b+nx*ny]<0))Q(id[b],id[b-1],id[b-1-nx],id[b-nx],!s)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g}
/* ---------- mesh helpers ---------- */
let uid=1;
const mat=(c,o={})=>({c,...o});
function M(geo,c,o={}){const m=new T.Mesh(geo);m.userData={c,...o,id:o.id||uid++};if(o.p)m.position.set(...o.p);if(o.r)m.rotation.set(...o.r);if(o.s)Array.isArray(o.s)?m.scale.set(...o.s):m.scale.setScalar(o.s);m.castShadow=o.cast??!o.glow;m.receiveShadow=true;return m}
const box=(w,h,d,c,p,o={})=>M(new T.BoxGeometry(w,h,d),c,{p,...o}),cyl=(r1,r2,h,c,p,o={})=>M(new T.CylinderGeometry(r1,r2,h,o.seg||28,1,!!o.open),c,{p,...o}),sph=(r,c,p,o={})=>M(new T.SphereGeometry(r,28,20),c,{p,...o}),pl=(w,h,c,p,o={})=>M(new T.PlaneGeometry(w,h),c,{p,...o}),lathe=(pts,c,p,o={})=>M(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),36),c,{p,...o}),
tube=(pts,r,c,o={})=>M(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)),o.n||40,r,8),c,o);
const G=(...k)=>{const g=new T.Group();k.flat(9).forEach(x=>x&&g.add(x));return g},at=(g,p,ry=0,s=1)=>{g.position.set(...p);g.rotation.y=ry;g.scale.setScalar(s);return g};
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/* ---------- humans ---------- */
const cache={};
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=d.length();if(L>l1+l2-.004){d.setLength(l1+l2-.004);L=l1+l2-.004;t.copy(a).add(d)}d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone();p.addScaledVector(d,-p.dot(d)).normalize();return a.clone().addScaledVector(d,x).addScaledVector(p,h)}
const HL=V(-.11,-.11,-.11),HH=V(.11,.14,.13);
function headGeo(o){const k='h'+JSON.stringify(o);if(cache[k])return cache[k];const j=o.jaw||1,f=o.fat||0,ns=o.nose||1;
 const parts=[ell(0,.035,-.014,.076,.090,.096),ell(0,-.036,.022,(.057+f)*j,.077,.068),ell(0,-.095,.056,.025*j+f*.5,.019,.021),ell(-.040*j-f*.4,-.066,.022,.018,.022,.036),ell(.040*j+f*.4,-.066,.022,.018,.022,.036),ell(-.042-f*.5,-.018,.050,.023,.02,.024),ell(.042+f*.5,-.018,.050,.023,.02,.024)];const base=uni(parts,.035);
 const brow=cap(V(-.036,.024,.072),V(.036,.024,.072),.0125),nose=cap(V(0,.014,.084),V(0,-.026,.090+.017*ns),.008,.0125*ns),no2=uni([ell(-.0115,-.030,.093,.009*ns,.008,.011),ell(.0115,-.030,.093,.009*ns,.008,.011)],.006);
 const sk=uni([ell(-.031,.002,.098,.021,.013,.020),ell(.031,.002,.098,.021,.013,.020)],.004),lid=uni([ell(-.031,.002,.0755,.0165,.0155,.0155),ell(.031,.002,.0755,.0165,.0155,.0155)],.004),op=(o.open??.62)*.012;
 const lips=uni([ell(0,-.058,.083,.021,.006,.012),ell(0,-.068,.081,.017,.007,.012)],.004),ears=uni([ell(-.077,-.004,-.006,.009,.028,.017),ell(.077,-.004,-.006,.009,.028,.017)],.004),neck=cap(V(0,-.05,-.026),V(0,-.17,-.040),.043,.048);
 const face=(x,y,z)=>{let d=base(x,y,z);d=smin(d,brow(x,y,z),.02);d=smax(d,-sk(x,y,z),.014);d=smin(d,smax(lid(x,y,z),(.001+op)-y,.002),.003);d=smin(d,smax(lid(x,y,z),y+.0078,.002),.003);d=smin(d,nose(x,y,z),.012);d=smin(d,no2(x,y,z),.006);d=smin(d,lips(x,y,z),.008);d=smin(d,ears(x,y,z),.006);return smin(d,neck(x,y,z),.012)};
 const out={skin:nets(face,V(-.1,-.16,-.12),V(.1,.135,.13),.0036)};
 const H=o.hair||'short',nz=(x,y,z,a,b)=>a*Math.sin(x*b+z*b*.6)*Math.sin(y*b*.8+z*b)*.9;
 const cr=g=>ell(0,.037,-.016,.076+g,.090+g,.096+g);let hf=null;const front=(yy,zz)=>(x,y,z)=>Math.min(yy-y,1)*0+smax(z-zz,-1,.001);
 const cut=(yl,zl,sl=.35)=>(x,y,z)=>Math.max(z-zl-(y-yl)*2.2,0)>0&&y<yl?1:0;
 const shell=(g,yl,zl,back)=>{const s=cr(g);return(x,y,z)=>{const c1=z-zl- Math.max(0,(y-yl))*4;return smax(smax(s(x,y,z),c1,.012),back-y,.01)}};
 if(H=='short'){const s=shell(.011,.075,.028,-.055);hf=(x,y,z)=>s(x,y,z)+.002*Math.sin(x*260+y*90)}
 if(H=='side'){const s=shell(.014,.072,.03,-.06),q=ell(.018,.118,.045,.06,.024,.046);hf=(x,y,z)=>smin(s(x,y,z),q(x,y,z),.02)+.0024*Math.sin(x*150+z*160)}
 if(H=='swept'){const s=shell(.013,.074,.03,-.06),q=ell(0,.125,.03,.062,.027,.064);hf=(x,y,z)=>smin(s(x,y,z),q(x,y,z),.022)+.0026*Math.sin(x*230+y*40)}
 if(H=='mess'){const s=shell(.017,.070,.034,-.062),q=ell(-.01,.115,.045,.066,.028,.05);hf=(x,y,z)=>smin(s(x,y,z),q(x,y,z),.02)+nz(x,y,z,.007,130)+.002*Math.sin(x*300)}
 if(H=='curly'){const s=shell(.024,.066,.036,-.05);hf=(x,y,z)=>s(x,y,z)+nz(x,y,z,.010,120)}
 if(H=='afro'){const s=shell(.05,.062,.03,-.06);hf=(x,y,z)=>s(x,y,z)+nz(x,y,z,.006,140)}
 if(H=='recede'){const s=shell(.010,.10,-.006,-.06),t=ell(0,.13,-.01,.03,.02,.04);hf=(x,y,z)=>smin(s(x,y,z),1,.01)+.002*Math.sin(x*200+z*80)}
 if(H=='bald'){const s=cr(.007);hf=(x,y,z)=>smax(smax(smax(s(x,y,z),y-.035,.01),z-.012,.01),-.065-y,.01)+.0018*Math.sin(y*260+z*120)}
 if(H=='long'){const s=shell(.016,.072,.032,-.05),b=uni([ell(-.07,-.05,-.02,.03,.12,.05),ell(.07,-.05,-.02,.03,.12,.05),ell(0,-.05,-.075,.075,.13,.034)],.03);hf=(x,y,z)=>smin(s(x,y,z),b(x,y,z),.02)+.003*Math.sin(x*180+z*160)}
 if(H=='bob'){const s=shell(.02,.068,.034,-.05),b=uni([ell(-.075,-.02,-.01,.028,.075,.055),ell(.075,-.02,-.01,.028,.075,.055),ell(0,-.02,-.07,.08,.075,.036)],.03);hf=(x,y,z)=>smin(s(x,y,z),b(x,y,z),.02)+.0025*Math.sin(x*160+z*160)}
 if(H=='bun'){const s=shell(.010,.078,.028,-.055),b=ell(0,.075,-.125,.042,.04,.036);hf=(x,y,z)=>smin(s(x,y,z),b(x,y,z),.012)+.0018*Math.sin(x*220+y*40)}
 if(H=='sixties'){const s=shell(.026,.066,.036,-.05),b=uni([ell(0,.10,-.04,.085,.06,.08),ell(-.082,-.035,.0,.022,.04,.03),ell(.082,-.035,.0,.022,.04,.03)],.03);hf=(x,y,z)=>smin(s(x,y,z),b(x,y,z),.02)+.0025*Math.sin(x*140+z*140)}
 if(hf)out.hair=nets(hf,V(-.15,-.2,-.19),V(.15,.19,.13),.0046);
 if(o.beard){const b=ell(0,-.045,.022,.062*j+f,.082,.074),mc=ell(0,-.064,.1,.023,.009,.03);out.beard=nets((x,y,z)=>smax(smax(b(x,y,z),y+.048-Math.abs(x)*.75,.008),-mc(x,y,z),.004)+.0016*Math.sin(x*300+y*200),V(-.09,-.15,-.07),V(.09,.03,.12),.0042)}
 return cache[k]=out}
function head(o){const g=headGeo({hair:o.hair,jaw:o.jaw,fat:o.fat,nose:o.nose,beard:o.beard?1:0,open:o.open}),sk=o.skin||'#e8b48c',hc=o.hairC||'#2a1c14',sm=M(g.skin,sk),I={id:sm.userData.id,cast:false},G0=G(sm);if(g.hair)G0.add(M(g.hair,hc));if(g.beard)G0.add(M(g.beard,o.beardC||hc));
 const lx=(o.lookx||0)*.0055,ly=(o.looky||0)*.004;for(const s of[-1,1]){G0.add(sph(.0135,'#f4efe4',[s*.031,.002,.0755],I));G0.add(sph(.0074,o.eye||'#1a1210',[s*.031+lx,.0015+ly,.0862],{...I,s:[1,1,.55]}));
  const b=o.brow||0;G0.add(M(new T.TubeGeometry(new T.CatmullRomCurve3([V(s*.014,.0215-b*.006,.0885),V(s*.032,.0285+b*.001,.0865),V(s*.049,.024+b*.003,.0690)]),12,.0036,6),o.browC||hc,I))}
 const m=o.mouth||0;G0.add(M(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.023,-.0625+m*.008,.083),V(0,-.0625-m*.002,.0955),V(.023,-.0625+m*.008,.083)]),12,o.talk?.0042:.0019,6),'#3a1512',I));
 if(o.glasses){const gc=o.glassC||'#15110f',rd=o.round;for(const s of[-1,1]){const t=M(new T.TorusGeometry(.0205,.0024,8,rd?28:4),gc,{...I,p:[s*.0325,.001,.1005]});if(!rd){t.rotation.z=Math.PI/4;t.scale.set(1.12,1.12,1);const w=G(t);w.scale.set(1,.8,1);G0.add(w)}else G0.add(t);G0.add(tube([[s*.054,.004,.099],[s*.075,.006,.05],[s*.083,.004,-.005]],.002,gc,{...I,n:8}))}G0.add(tube([[-.012,.005,.102],[0,.008,.105],[.012,.005,.102]],.002,gc,{...I,n:6}))}
 return G0}
/* person: pose in local space facing +z */
function person(o={}){const LD=o.lod||1,s=o.scale||1,sit=o.sit,hip=v(o.hip||(sit?[0,.52,0]:[0,.92,0])),lean=v(o.lean||[0,1,sit?.06:0]).normalize(),chest=hip.clone().addScaledVector(lean,.37),up2=v(o.up||[lean.x*1.2,1,lean.z*1.6]).normalize(),neck=chest.clone().addScaledVector(up2,.155),hd=neck.clone().add(v(o.headOff||[0,.155,.03]));
 const tw=o.twist||0,b=o.build||1,sx=(o.fem?.148:.172)*b,cs=Math.cos(tw),sn=Math.sin(tw);const sh=q=>V(q*sx*cs,.058,-q*sx*sn).add(chest);
 const j={};for(const q of[-1,1]){const n=q<0?'R':'L',S=sh(q);const ht=v(o['hand'+n]||(sit?[q*.13,hip.y+.13,.36]:[q*.27,hip.y-.13,.06]));const el=ik(S,ht,.285,.265,v(o['elb'+n]||[q*.6,-.6,-.8]));const hp=hip.clone().add(V(q*.09*b,0,0)),ft=v(o['foot'+n]||(sit?[q*.12,.09,.46]:[q*.11,.09,0]));const kn=ik(hp,ft,.43,.43,v(o['knee'+n]||(sit?[q*.12,.6,1]:[q*.1,0,1])));j[n]={S,el,h:ht,hp,kn,ft}}
 const f=o.fat||0,fem=o.fem,out=[];const lo=V(1e9,1e9,1e9),hi=V(-1e9,-1e9,-1e9);for(const p of[hip,chest,neck,...['L','R'].flatMap(n=>Object.values(j[n]))]){lo.min(p);hi.max(p)}lo.addScalar(-.24);hi.addScalar(.24);
 const zs=.66+f,torso=(g,hem)=>{const a=[cap(chest.clone().add(V(0,.03,0)),chest.clone().addScaledVector(lean,-.12),(fem?.135:.158)*b+g,(fem?.122:.142)*b+g+f*.25,zs),cap(hip.clone().addScaledVector(lean,.10),hip.clone().addScaledVector(lean,-.02),(fem?.118:.138)*b+g+f*.35,(fem?.15:.146)*b+g+f*.2,zs+.04),cap(j.L.S.clone().add(V(-.03,-.005,0)),j.R.S.clone().add(V(.03,-.005,0)),.054+g),cap(neck.clone().add(V(0,-.01,-.012)),chest.clone().add(V(0,.07,0)),.050+g,.105+g),cap(neck.clone().add(V(0,-.045,-.012)),j.L.S.clone(),.036+g,.045+g),cap(neck.clone().add(V(0,-.045,-.012)),j.R.S.clone(),.036+g,.045+g)];if(f)a.push(ell(hip.x,hip.y+.14,hip.z+.05+f*.3,.13+f*.4,.15,.10+f*.6));return uni(a,.07)};
 const coat=o.coat||0,hemY=coat?hip.y-(coat==1?.13:coat==2?.5:.12):hip.y-.06,open=o.closed?0:1;
 const sleeves=(r)=>['L','R'].map(n=>uni([cap(j[n].S,j[n].el,.060*b+r,.047*b+r),cap(j[n].el,j[n].h,.047*b+r,.037*b+r)],.03));
 const wr=(x,y,z)=>.0035*Math.sin(y*46+x*22)*Math.sin(x*33-z*40+y*15);
 let top;if(o.noTop!==true){const t=torso(coat?.016:.015),sl=uni(sleeves(coat?.007:.002),.02);const parts=[];if(coat==2){const m=hip.clone();if(sit){parts.push(uni(['L','R'].map(n=>cap(j[n].hp,j[n].kn,.115,.09)),.06))}else parts.push(cap(m,V(hip.x,hip.y-.5,hip.z-.01),.155*b,.215*b,.72))}else if(coat==1){parts.push(sit?ell(hip.x,hip.y+.02,hip.z+.02,.175*b,.09,.15):cap(hip,V(hip.x,hip.y-.10,hip.z),.158*b,.172*b,.7))}if(coat&&!sit)parts.push(uni(['L','R'].map(n=>cap(j[n].hp,j[n].kn,.105*b,.085*b)),.05));if(0)parts.push(sit?uni(['L','R'].map(n=>cap(j[n].hp,j[n].kn.clone().add(V(0,.0,.0)),.10,.075)),.12):cap(hip,V(hip.x,hip.y-.42,hip.z),.145,.20,.8));
  const body=parts.length?uni([t,...parts],.05):t;const cz=chest.z,cy=chest.y;const vx=o.v??.055;
  const F=(x,y,z)=>{let d=smin(body(x,y,z),sl(x,y,z),.035)+wr(x,y,z);if(!sit||coat)d=smax(d,hemY-y,.01);else d=smax(d,hip.y-.07-y,.02);
   d=smax(d,y-neck.y-(coat||o.collar?.012:-.012)-(z<neck.z-.02?.012:0),.008);
   if(coat&&open){const u=(cy+.17-y);if(z>cz&&u>-.05&&u<.34){const w=vx*(1-u/.34);const xx=(x-chest.x)*cs+(z-cz)*sn*0;d=Math.max(d,Math.min(w-Math.abs(xx),z-cz-.02)*1)}if(z>cz&&u>=.34)d=Math.max(d,.0045-Math.abs(x-chest.x))}return d};
  out.push(M(nets(F,lo,hi,.0105*LD),o.top||'#2b3242'));
  if(coat&&open){const s2=torso(.004);out.push(M(nets((x,y,z)=>smax(smax(s2(x,y,z),y-neck.y-.008,.008),hip.y-.02-y,.01),V(chest.x-.16,hip.y-.05,chest.z-.2),V(chest.x+.16,neck.y+.05,chest.z+.2),.0095*LD),o.shirt||'#efe9dc'));
   // lapels
   for(const q of[-1,1]){const zf=y=>{let z=.3;for(let i=0;i<60;i++){if(torso(.016)(chest.x+q*vx,y,chest.z+z)<0)break;z-=.005}return chest.z+z+.013};const y0=cy+.13,y1=cy-.15;const shp=new T.BufferGeometry();const A=[chest.x+q*.045,y0,zf(y0)],B=[chest.x+q*.108,y0-.055,zf(y0-.055)-.012],C=[chest.x+q*.084,y0-.075,zf(y0-.07)+.002],D=[chest.x+q*.006,y1,zf(y1)+.004];shp.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...A,...C,...D],3));shp.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));shp.computeVertexNormals();out.push(M(shp,o.lapel||o.top||'#2b3242',{side:2,cast:false}))}}
  if(o.tie){const T0=torso(coat?.007:.010),zf=y=>{let z=.3;while(z>-.1&&T0(chest.x,y,chest.z+z)>0)z-=.004;return chest.z+z+.004};const ys=[cy+.150,cy+.115,cy+.02,cy-.08,cy-.16,cy-.20].filter(y=>1),ws=[.014,.017,.021,.027,.032,.002],p=[],ix=[];ys.forEach((y,i)=>{const z=zf(y)+.009;p.push(chest.x-ws[i],y,z,chest.x+ws[i],y,z);if(i){const a=i*2;ix.push(a-2,a,a-1,a-1,a,a+1)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();out.push(M(g,o.tie,{side:2,cast:false}))}
  if(o.collar||coat){const cc=o.shirt&&coat?o.shirt:(o.collarC||o.shirt||o.top||'#efe9dc');out.push(M(new T.CylinderGeometry(.058,.066,.034,24,1,true,.35,Math.PI*2-.7),cc,{p:[neck.x,neck.y+.006,neck.z-.005],side:2,cast:false}))}}
 if(o.skirt){const sk=sit?uni([...['L','R'].map(n=>cap(j[n].hp,j[n].kn,.112,.085)),cap(j.L.kn,j.R.kn,.07)],.09):uni([cap(hip.clone().add(V(0,.06,0)),hip,.135,.155,.75),cap(hip,V(hip.x,hip.y-.40,hip.z),.16,.23,.72),...['L','R'].map(n=>cap(j[n].hp,j[n].kn,.105,.085))],.05);const cy2=sit?-9:hip.y-.42;out.push(M(nets((x,y,z)=>smax(sk(x,y,z)+wr(x,y,z),cy2-y,.006),V(lo.x,lo.y,lo.z-.1),V(hi.x,hip.y+.25,hi.z+.12),.011*LD),o.skirtC||o.legs||'#23283a'))}
 // legs
 if(!o.noLegs){const pr=o.skirt?.8:1,L=uni([cap(hip.clone().add(V(0,.05,0)),hip.clone().add(V(0,-.02,0)),.12*b+f*.3,.132*b,.62),...['L','R'].map(n=>uni([cap(j[n].hp,j[n].kn,.082*b*pr,.061*b*pr),cap(j[n].kn,j[n].ft.clone().add(V(0,.02,0)),.060*b*pr,(o.skirt?.034:.050)*pr)],.03))],.04);out.push(M(nets((x,y,z)=>L(x,y,z)+(o.skirt?0:wr(x,y,z)),lo,hi,.0115*LD),o.skirt?(o.legC||o.skin||'#e8b48c'):o.legs||'#23283a'));
 const sho=uni(['L','R'].map(n=>{const F=j[n].ft,d=v(o['toe'+n]||[n=='L'?.12:-.12,0,1]).normalize();return uni([cap(F.clone().add(V(0,-.035,-.02)),F.clone().add(V(d.x*.17,-.055+d.y*.17,d.z*.17)),.046,.034),cap(F.clone().add(V(0,.02,0)),F.clone().add(V(0,-.03,0)),.045)],.03)}),.005);out.push(M(nets((x,y,z)=>smax(sho(x,y,z),lo.y+.24-.09-y,.004),V(lo.x-.05,lo.y,lo.z-.1),V(hi.x+.05,Math.max(j.L.ft.y,j.R.ft.y)+.12,hi.z+.12),.009*LD),o.shoes||'#14100e'))}
 // hands
 for(const n of['L','R']){const q=n=='L'?1:-1,W=j[n].h,d=v(o['dir'+n]||W.clone().sub(j[n].el).toArray()).normalize(),pn=v(o['palm'+n]||[-q,-.2,.0]);pn.addScaledVector(d,-pn.dot(d)).normalize();const s2=new T.Vector3().crossVectors(d,pn),cu=o['curl'+n]??o.curl??.5,fs=[];const at2=(a,b,c)=>W.clone().addScaledVector(d,a).addScaledVector(s2,b).addScaledVector(pn,c);fs.push(uni([cap(at2(.0,0,0),at2(.03,0,0),.024,.026),cap(at2(.045,-.024,0),at2(.045,.024,0),.017),cap(at2(.075,-.027,.004),at2(.075,.027,.004),.0125)],.02));
  const pt=o['point'+n];for(let i=0;i<4;i++){const c=pt&&i==(q>0?0:0)?0:cu,o1=(i-1.5)*.0185*1,l=[.036,.041,.038,.030][i],b0=at2(.082,o1,.002),a1=c*1.0,a2=c*2.2,b1=b0.clone().addScaledVector(d,l*Math.cos(a1)).addScaledVector(pn,l*Math.sin(a1)).addScaledVector(s2,o1*.18),b2=b1.clone().addScaledVector(d,l*.85*Math.cos(a2)).addScaledVector(pn,l*.85*Math.sin(a2));fs.push(uni([cap(b0,b1,.0095,.0085),cap(b1,b2,.0085,.007)],.004))}
  const ts=o['thumb'+n]||q*-1*(o.th||1),t0=at2(.022,ts*.022,.006),t1=at2(.052,ts*.047,.016),t2=at2(.082,ts*.050,.022+cu*.01);fs.push(uni([cap(t0,t1,.013,.0105*LD),cap(t1,t2,.0105,.008)],.005));
  const F=uni(fs,.009);out.push(M(nets(F,W.clone().addScalar(-.2),W.clone().addScalar(.2),.0052*LD),o.gloves||o.skin||'#e8b48c'));
  if(coat)out.push((()=>{const c=M(new T.CylinderGeometry(.034,.036,.03,18),o.shirt||'#efe9dc');c.position.copy(W.clone().addScaledVector(W.clone().sub(j[n].el).normalize(),.004));c.quaternion.setFromUnitVectors(V(0,1,0),W.clone().sub(j[n].el).normalize());return c})())}
 const H=head(o);H.position.copy(hd);const hr=o.head||[0,0,0];H.rotation.order='YXZ';H.rotation.set(...hr);H.scale.setScalar(o.hs||1.13);out.push(H);
 const g=G(out);g.userData.j={...j,hd,neck,chest,hip};g.scale.setScalar(s);if(o.p)g.position.set(...o.p);g.rotation.y=o.ry||0;return g}
/* ---------- renderer ---------- */
const ren=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.outputColorSpace=T.LinearSRGBColorSpace;ren.toneMapping=T.NoToneMapping;
const FS=`precision highp float;varying vec2 uv0;uniform sampler2D tA,tL,tN,tI,tD,tB,tBm;uniform vec2 res;uniform float near,far,fn,ff,lw,dots,sat,px,grain,lineFar;uniform vec3 ink,sh,md,hi,fog;uniform vec4 th;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float z(vec2 u){float d=texture2D(tD,u).x;return near*far/(far-d*(far-near));}
void main(){vec2 u=uv0,P=u*res/px;vec2 wb=(vec2(n(P*.018),n(P*.018+40.))-.5)*2.2+(vec2(n(P*.12),n(P*.12+9.))-.5)*.9;vec2 uw=u+wb*px/res;
 float d=texture2D(tD,u).x;vec4 A=texture2D(tA,u);vec4 I=texture2D(tI,u);vec3 Lc=texture2D(tL,u).rgb;float L=dot(Lc,vec3(.35,.45,.2));
 vec3 c;float bg=step(.999999,d);vec3 al=pow(A.rgb,vec3(1./2.2));float em=I.b;
 float nn=(n(P*.05)-.5)*.10+(n(P*.4)-.5)*.05;float l=L*(1.+nn*.6);
 vec2 g=mat2(.819,.574,-.574,.819)*P/dots;float dt=length(fract(g)-.5);float ht=smoothstep(.02,-.02,dt-.62*sqrt(clamp((l-th.y)/(th.z-th.y),0.,1.)));
 float hs=abs(fract((P.x*.8+P.y)/ (dots*1.25)+ (n(P*.03)-.5)*.5)-.5);float hk=smoothstep(.03,-.03,hs-.5*clamp((l-th.x)/(th.y-th.x),0.,1.));
 vec3 tint=Lc/max(L,.001);tint=mix(vec3(1.),clamp(tint,0.,1.8),sat);
 vec3 cb=mix(ink,al*sh,.22),cs=al*sh*tint,cm=al*md*tint,ch=al*hi*tint;
 c=mix(cb,cs,l<th.x?0.:hk);c=mix(c,cm,l<th.y?0.:ht);c=mix(c,ch,smoothstep(th.w-.006,th.w+.006,L*(1.+(n(P*.25)-.5)*.03)));
 c=mix(c,al*1.05,em);
 float zz=z(u);float fg=clamp((zz-fn)/(ff-fn),0.,1.);fg=floor(fg*6.+.5)/6.;c=mix(c,fog,fg*(1.-bg)*(1.-em*.6));
 c=mix(c,texture2D(tB,u).rgb,bg);
 // lines
 float wv=lw*(.65+.7*n(P*.02+7.));float zc=z(uw);wv*=mix(1.15,.55,clamp(zc/lineFar,0.,1.));vec2 e=wv*px/res;float ed=0.;vec3 N0=texture2D(tN,uw).xyz;vec4 I0=texture2D(tI,uw);float d0=texture2D(tD,uw).x;
 float lap=0.,ni=0.,ii=0.,bb=0.;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec2 o=vec2(cos(a),sin(a))*e;float z1=z(uw+o);lap+=z1-zc;ni=max(ni,length(texture2D(tN,uw+o).xyz-N0));vec4 i1=texture2D(tI,uw+o);ii=max(ii,step(.0015,length(i1.rg-I0.rg)));bb=max(bb,abs(step(.999999,texture2D(tD,uw+o).x)-step(.999999,d0)));}
 float facing=max(abs(N0.z*2.-1.),.15);ed=max(smoothstep(.035,.06,abs(lap)/8./zc*facing),max(smoothstep(.62,.85,ni),ii*.95));ed=max(ed,bb);ed*=1.-.75*fg;ed*=1.-I0.b*step(I0.b,texture2D(tI,uw+vec2(e.x,0.)).b)*.35;
 c=mix(c,mix(ink,fog*.5,fg*.6),ed);
 c+=texture2D(tBm,u).rgb;
 c*=1.-.28*pow(length((u-.5)*vec2(1.15,1.))*1.25,3.);
 float gr=(n(P*1.3)-.5)*.6+(h(floor(P*1.2))-.5)*.5;c+=gr*grain*(.5+c*.5);
 c=pow(max(c,0.),vec3(.88));gl_FragColor=vec4(c,1.);}`;
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);qs.add(quad);
const hex=c=>{const k=new T.Color();k.setStyle(c,T.LinearSRGBColorSpace);return V(k.r,k.g,k.b)};
const lights=[];
const api={T,V,M,box,cyl,sph,pl,lathe,tube,G,at,tex,person,head,R,rr,srand,nets,ell,cap,uni,smin,smax,hex};
window.SC={};window.S=api;
export default api;
function beamMat(c,o){return new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{c:{value:hex(c)},a:{value:o.a||.25},tD:{value:null},res:{value:new T.Vector2()},near:{value:1},far:{value:1},fall:{value:o.fall??1},soft:{value:o.soft??1}},vertexShader:'varying vec2 q;varying float w;varying vec3 nn,vv;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);w=-p.z;nn=normalize(normalMatrix*normal);vv=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 q;varying float w;varying vec3 nn,vv;uniform vec3 c;uniform float a,near,far,fall,soft;uniform sampler2D tD;uniform vec2 res;void main(){float d=texture2D(tD,gl_FragCoord.xy/res).x;float z=near*far/(far-d*(far-near));if(z<w)discard;float f=pow(abs(dot(nn,vv)),1.2);float s=mix(1.,f,soft)*mix(1.,q.y,fall)*a;s=floor(s*22.+.5)/22.;gl_FragColor=vec4(c*s,1.);}'})}
api.beam=(from,to,r1,r2,c,o={})=>{const a=v(from),b=v(to),L=a.distanceTo(b),m=new T.Mesh(new T.CylinderGeometry(r1,r2,L,o.seg||40,1,true),beamMat(c,o));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());m.userData={beam:1};return m};
api.shaft=(pts,c,o={})=>{const g=new T.BufferGeometry(),[a,b,cc,d]=pts;g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...cc,...a,...cc,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,1,1,0,0,0],2));g.computeVertexNormals();const m=new T.Mesh(g,beamMat(c,{soft:0,...o}));m.userData={beam:1};return m};
api.spot=(p,t,i=1,ang=.6,o={})=>{const l=new T.SpotLight(o.c||'#fff',i*Math.PI,0,ang,o.pen??.05,o.decay??0);l.position.copy(v(p));l.target.position.copy(v(t));l.castShadow=o.shadow!==false;l.shadow.mapSize.set(3072,3072);l.shadow.camera.near=o.near||.05;l.shadow.camera.far=o.far||60;l.shadow.bias=-.0006;l.shadow.normalBias=o.nb??.012;const g=G(l,l.target);return g};
api.sun=(p,t,i=1,sz=8,o={})=>{const l=new T.DirectionalLight(o.c||'#fff',i*Math.PI);l.position.copy(v(p));l.target.position.copy(v(t));l.castShadow=true;l.shadow.mapSize.set(4096,4096);Object.assign(l.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:.1,far:o.far||120});l.shadow.bias=-.0006;l.shadow.normalBias=.02;return G(l,l.target)};
api.pt=(p,i=1,o={})=>{const l=new T.PointLight(o.c||'#fff',i*Math.PI,0,o.decay??2);l.position.copy(v(p));if(o.shadow){l.castShadow=true;l.shadow.mapSize.set(1536,1536);l.shadow.camera.near=.02;l.shadow.camera.far=30;l.shadow.bias=-.002;l.shadow.normalBias=.012}return l};
api.amb=(i,c='#fff',g)=>g?new T.HemisphereLight(c,g,i*Math.PI):new T.AmbientLight(c,i*Math.PI);
window.renderPanel=async(k,SCL=1)=>{const P=SC[k],W=P.w||1600,HH=P.h||900,ss=2*SCL,w=Math.round(W*ss),h=Math.round(HH*ss);srand(k.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&65535||3);uid=1;
 const g={ink:'#0b0a12',sh:'#4a4f78',md:"#c9c4cc",hi:'#fff6e6',fog:'#20243a',fn:12,ff:60,lw:2.1,dots:7,sat:.9,th:[.07,.20,.50,1.12],grain:.05,lineFar:26,bg:null,...(P.grade||{})};
 const sc=new T.Scene(),c=P.cam,cam=new T.PerspectiveCamera(c.fov||35,W/HH,c.near||.05,c.far||300);cam.position.set(...c.p);cam.up.set(Math.sin(c.roll||0),Math.cos(c.roll||0),0);cam.lookAt(...c.t);cam.updateMatrixWorld();
 const beams=new T.Scene();const add=(...a)=>a.flat(9).forEach(x=>{if(!x)return;(x.userData.beam?beams:sc).add(x)});P.build(add,sc,cam);
 // pull nested beams
 const nb=[];sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.userData.beam)nb.push(o)});nb.forEach(o=>beams.attach(o));
 const ms=[];sc.traverse(o=>{if(o.isMesh)ms.push(o)});
 const RT=(ty,dep)=>new T.WebGLRenderTarget(w,h,{type:ty,minFilter:T.NearestFilter,magFilter:T.NearestFilter,...(dep?{depthTexture:new T.DepthTexture(w,h,T.FloatType)}:{})});ren.setPixelRatio(1);ren.setSize(w,h,false);
 const rL=RT(T.HalfFloatType),rA=RT(T.UnsignedByteType,true),rN=RT(T.UnsignedByteType),rI=RT(T.UnsignedByteType),rB=RT(T.HalfFloatType);const cl=(r,s,cc=cam,col=0,al=0)=>{ren.setRenderTarget(r);ren.setClearColor(col,al);ren.clear();ren.render(s,cc)};
 const lam={},gl=c=>{const m=new T.MeshLambertMaterial({color:'#fff',side:c});m.shadowSide=T.DoubleSide;return m};lam[0]=gl(0);lam[2]=gl(2);
 ms.forEach(m=>{m.material=lam[m.userData.side||0]});cl(rL,sc);const vis=ren.shadowMap.enabled;ren.shadowMap.autoUpdate=false;
 const mm=[];ms.forEach(m=>{const u=m.userData;const mt=new T.MeshBasicMaterial({color:u.map?'#fff':u.c||'#888',map:u.map||null,side:u.side||0,alphaTest:u.cut?.5:0});mm.push(mt);m.material=mt});cl(rA,sc);
 const cu=ms.filter(m=>m.userData.cut&&!m.userData.glow);cu.forEach(m=>m.visible=false);const nm={0:new T.MeshNormalMaterial({side:0}),2:new T.MeshNormalMaterial({side:2})};ms.forEach(m=>m.material=nm[m.userData.side||0]);cl(rN,sc);
 ms.forEach(m=>{const u=m.userData;const i=u.id*37%4096;const mt=new T.MeshBasicMaterial({side:u.side||0,alphaTest:u.cut?.5:0,map:u.cut?u.map:null});mt.onBeforeCompile=s=>{s.fragmentShader='uniform vec3 idc;\n'+s.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(idc,1.);').replace('#include <colorspace_fragment>','');s.uniforms.idc={value:V((i%64)/64+.004,Math.floor(i/64)/64+.004,u.glow?1:0)}};mt.customProgramCacheKey=()=>'id'+(u.cut?1:0);mm.push(mt);m.material=mt});cl(rI,sc);
 cu.forEach(m=>m.visible=true);beams.traverse(o=>{if(o.isMesh){const u=o.material.uniforms;u.tD.value=rA.depthTexture;u.res.value.set(w,h);u.near.value=cam.near;u.far.value=cam.far}});cl(rB,beams);ren.shadowMap.autoUpdate=true;
 const bc=document.createElement('canvas');bc.width=W;bc.height=HH;const bg=bc.getContext('2d');if(P.sky)P.sky(bg,W,HH);else{bg.fillStyle=g.bg||g.fog;bg.fillRect(0,0,W,HH)}const bt=new T.CanvasTexture(bc);
 const cm=new T.ShaderMaterial({vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,depthTest:false,uniforms:{tA:{value:rA.texture},tL:{value:rL.texture},tN:{value:rN.texture},tI:{value:rI.texture},tD:{value:rA.depthTexture},tB:{value:bt},tBm:{value:rB.texture},res:{value:new T.Vector2(w,h)},near:{value:cam.near},far:{value:cam.far},fn:{value:g.fn},ff:{value:g.ff},lw:{value:g.lw},dots:{value:g.dots},sat:{value:g.sat},px:{value:ss},grain:{value:g.grain},lineFar:{value:g.lineFar},ink:{value:hex(g.ink)},sh:{value:hex(g.sh)},md:{value:hex(g.md)},hi:{value:hex(g.hi)},fog:{value:hex(g.fog)},th:{value:new T.Vector4(...g.th)}}});
 quad.material=cm;ren.setRenderTarget(null);ren.render(qs,qc);
 const oc=document.createElement('canvas');oc.width=Math.round(W*SCL);oc.height=Math.round(HH*SCL);const q=oc.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(ren.domElement,0,0,oc.width,oc.height);
 // bloom from emissive
 const gm=new T.ShaderMaterial({vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 uv0;uniform sampler2D tA,tI;void main(){gl_FragColor=vec4(pow(texture2D(tA,uv0).rgb,vec3(1./2.2))*texture2D(tI,uv0).b,1.);}',uniforms:{tA:{value:rA.texture},tI:{value:rI.texture}},depthTest:false});quad.material=gm;ren.render(qs,qc);
 const bl=g.bloom??.55;if(bl>0){for(const[r,a]of[[8,.5],[34,.6],[90,.5]]){q.save();q.globalCompositeOperation='screen';q.globalAlpha=a*bl;q.filter=`blur(${r*SCL}px)`;q.drawImage(ren.domElement,0,0,oc.width,oc.height);q.restore()}}
 if(P.post){q.save();q.scale(SCL,SCL);const pj=(x,y,z)=>{const p=V(x,y,z).project(cam);return[(p.x*.5+.5)*W,(.5-p.y*.5)*HH]};P.post(q,W,HH,pj);q.restore()}
 [rL,rA,rN,rI,rB].forEach(r=>{r.depthTexture?.dispose();r.dispose()});ms.forEach(m=>{if(!Object.values(cache).some(c=>Object.values(c).includes(m.geometry)))m.geometry.dispose();m.userData.map?.dispose()});mm.forEach(m=>m.dispose());bt.dispose();cm.dispose();gm.dispose();sc.traverse(o=>o.isLight&&o.shadow?.map?.dispose());
 return oc.toDataURL('image/webp',P.q||.86)};
