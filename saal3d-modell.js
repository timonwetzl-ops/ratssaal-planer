/* Burg Mylau – Aufbau des 3D-Modells. Einheit: Meter. x/z = Grundriss, y = Höhe.
   Saal: nach Handaufmaß und Laser. Übrige Räume: geschätzt nach Fotos/Video. */
function baueBurg(THREE, texBase){
const {Matrix4,Vector3,Color}=THREE, PI=Math.PI;
const root=new THREE.Group(), batches={}, floors=[], segs=[], K=5.28;
const px=(x,y)=>[(x-650)/K,(y-530)/K];
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296)(7);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const img=(n,mirror)=>{const t=new THREE.TextureLoader(baueBurg.mgr).load((window.BILDER||{})[n]||texBase+n);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=mirror?THREE.MirroredRepeatWrapping:THREE.RepeatWrapping;t.anisotropy=8;return t};
const korn=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*a})`;const s=1+rnd()*3;g.fillRect(rnd()*w,rnd()*h,s,s)}};
const wolke=(g,w,h,n,a)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,r=30+rnd()*110,q=g.createRadialGradient(x,y,0,x,y,r),c=rnd()<.5?'60,45,25':'255,250,235';q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}};
const M={}, rep={};
const mat=(n,o,r)=>{M[n]=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.85,...o});M[n].name=n;rep[n]=r||[1,1]};
const lilie=(g,x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineWidth=5;g.lineCap='round';
  g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(14,-24,0,-4);g.quadraticCurveTo(-14,-24,0,-46);g.fill();
  for(const k of[-1,1]){g.beginPath();g.moveTo(k*3,0);g.bezierCurveTo(k*8,-30,k*34,-34,k*28,-14);g.stroke();g.beginPath();g.moveTo(0,10);g.bezierCurveTo(k*8,40,k*30,40,k*34,26);g.bezierCurveTo(k*38,12,k*20,10,k*22,24);g.stroke()}
  g.fillRect(-12,-3,24,4);g.fillRect(-9,6,18,4);g.beginPath();g.moveTo(0,8);g.lineTo(6,46);g.lineTo(-6,46);g.fill();g.restore()};
/* ---------- Geometrie-Sammler ---------- */
let T=new Matrix4(), G='raum';const stack=[];
const mit=(m,f)=>{stack.push(T);T=T.clone().multiply(m);f();T=stack.pop()};
const pos=(x,y,z,r=0)=>new Matrix4().makeRotationY(r).setPosition(x,y,z);
const gruppe=(g,f)=>{const o=G;G=g;f();G=o};
const va=new Vector3(),vb=new Vector3(),vc=new Vector3(),vn=new Vector3();
const bt=m=>batches[G+'|'+m]||(batches[G+'|'+m]={p:[],n:[],u:[],i:[]});
/* Fläche aus Punkten (konvex); uv in Metern */
function fl(m,pts,uvs){const b=bt(m),o=b.p.length/3,w=pts.map(p=>new Vector3(...p).applyMatrix4(T));
  vn.set(0,0,0);for(let i=1;i<w.length-1;i++){va.subVectors(w[i],w[0]);vb.subVectors(w[i+1],w[0]);vn.add(vc.crossVectors(va,vb))}vn.normalize();
  if(!uvs){const P=pts.map(p=>new Vector3(...p)),e=new Vector3().subVectors(P[1],P[0]).normalize();const n=new Vector3();for(let i=1;i<P.length-1;i++)n.add(new Vector3().subVectors(P[i],P[0]).cross(new Vector3().subVectors(P[i+1],P[0])));n.normalize();const f=new Vector3().crossVectors(n,e);uvs=P.map(p=>{va.subVectors(p,P[0]);return[va.dot(e)/rep[m][0],va.dot(f)/rep[m][1]]})}
  w.forEach((v,i)=>{b.p.push(v.x,v.y,v.z);b.n.push(vn.x,vn.y,vn.z);b.u.push(uvs[i][0],uvs[i][1])});for(let i=1;i<w.length-1;i++)b.i.push(o,o+i,o+i+1)}
const E1=[[0,0],[1,0],[1,1],[0,1]];
/* glattes Gitter f(u,v)->[x,y,z] */
function gitter(m,nu,nv,f,uv){const b=bt(m),o=b.p.length/3,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,e=1e-3,p=new Vector3(...f(u,v)),q=new Vector3(...f(u<.5?u+e:u-e,v)),r=new Vector3(...f(u,v<.5?v+e:v-e));q.sub(p).multiplyScalar(u<.5?1:-1);r.sub(p).multiplyScalar(v<.5?1:-1);const n=q.cross(r).normalize().transformDirection(T);p.applyMatrix4(T);b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);const t=uv?uv(u,v):[u,v];b.u.push(t[0],t[1])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,c=a+nu+1;b.i.push(a,a+1,c+1,a,c+1,c)}}
/* Quader, Mitte x/z, Unterkante y */
function box(m,x,y,z,a,h,c,r=0){const X=a/2,Z=c/2,f=()=>{const q=(...p)=>fl(m,p);
  q([-X,0,Z],[X,0,Z],[X,h,Z],[-X,h,Z]);q([X,0,-Z],[-X,0,-Z],[-X,h,-Z],[X,h,-Z]);q([X,0,Z],[X,0,-Z],[X,h,-Z],[X,h,Z]);q([-X,0,-Z],[-X,0,Z],[-X,h,Z],[-X,h,-Z]);
  if(c>a){q([X,h,Z],[X,h,-Z],[-X,h,-Z],[-X,h,Z]);q([X,0,-Z],[X,0,Z],[-X,0,Z],[-X,0,-Z])}else{q([-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z]);q([-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z])}};mit(pos(x,y,z,r),f)}
const dreh=(m,x,y,z,prof,n=16)=>mit(pos(x,y,z),()=>{for(let k=0;k<prof.length-1;k++){const[a,p]=prof[k],[b,q]=prof[k+1];gitter(m,n,1,(u,v)=>{const t=-u*2*PI,r=(a+(b-a)*v)||1e-4;return[Math.cos(t)*r,p+(q-p)*v,Math.sin(t)*r]},(u,v)=>[u*2*PI*Math.max(a,b)/rep[m][0],(p+(q-p)*v)/rep[m][1]])}});
const zyl=(m,x,y,z,r,h,n=10,r2=r)=>dreh(m,x,y,z,[[0,0],[r,0],[r2,h],[0,h]],n);
function stab(m,p,q,r,n=6){const a=new Vector3(...p),b=new Vector3(...q),d=b.clone().sub(a),l=d.length();const Q=new THREE.Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.normalize());mit(new Matrix4().compose(a,Q,new Vector3(1,1,1)),()=>gitter(m,n,1,(u,v)=>[Math.cos(-u*6.2832)*r,v*l,Math.sin(-u*6.2832)*r]))}
const kugel=(m,x,y,z,r,s=1,n=10)=>mit(pos(x,y,z),()=>gitter(m,n,Math.ceil(n*.7),(u,v)=>[Math.cos(-u*2*PI)*Math.sin(v*PI)*r||1e-5,-Math.cos(v*PI)*r*s,Math.sin(-u*2*PI)*Math.sin(v*PI)*r]));
const schatten=(x,y,z,a,c,r=0)=>mit(pos(x,y+.012,z,r),()=>fl('schatten',[[-a/2,0,c/2],[a/2,0,c/2],[a/2,0,-c/2],[-a/2,0,-c/2]],E1));
/* ---------- Begehbarkeit ---------- */
const welt=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(T);
function boden(poly,h){const inv=T.clone().invert(),c=T.clone();floors.push({poly:poly.map(p=>{const w=welt(p[0],0,p[1]);return[w.x,w.z]}),h:typeof h==='number'?(()=>{const y=welt(0,h,0).y;return()=>y})():(X,Z)=>{va.set(X,0,Z);va.y=0;const e=inv.elements;const lx=e[0]*X+e[8]*Z+e[12],lz=e[2]*X+e[10]*Z+e[14];return h(lx,lz)+c.elements[13]}})}
const sperr=(x0,z0,x1,z1,y0,y1)=>{const a=welt(x0,y0,z0),b=welt(x1,y1,z1);segs.push([a.x,a.z,b.x,b.z,a.y,b.y])};
const klotz=(x,z,a,c,y0,y1,r=0)=>mit(pos(x,0,z,r),()=>{const X=a/2,Z=c/2;sperr(-X,-Z,X,-Z,y0,y1);sperr(X,-Z,X,Z,y0,y1);sperr(X,Z,-X,Z,y0,y1);sperr(-X,Z,-X,-Z,y0,y1)});
/* ---------- Wand mit Öffnungen: Innenfläche a->b, innen liegt rechts ---------- */
function wand(a,b,y0,y1,t,mi,ma,off=[],o={}){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
  const P=(s,y,d)=>[a[0]+ux*s-nx*d,y,a[1]+uz*s-nz*d], ea=o.ea||0, eb=o.eb||0, uv=(m,s,y)=>[s/rep[m][0],(y-(o.fuss||0))/rep[m][1]];
  const st=(s0,s1,p,q)=>{if(q-p<1e-3||s1-s0<1e-3)return;if(mi)fl(mi,[P(s1,p,0),P(s0,p,0),P(s0,q,0),P(s1,q,0)],[uv(mi,-s1,p),uv(mi,-s0,p),uv(mi,-s0,q),uv(mi,-s1,q)]);
    const x0=s0<=1e-3?s0-ea:s0,x1=s1>=L-1e-3?s1+eb:s1;if(ma)fl(ma,[P(x0,p,t),P(x1,p,t),P(x1,q,t),P(x0,q,t)],[uv(ma,x0,p),uv(ma,x1,p),uv(ma,x1,q),uv(ma,x0,q)])};
  let s=0;const O=[...off].sort((p,q)=>p.s-q.s);
  for(const f of O){st(s,f.s,y0,y1);s=f.s+f.w;const n=f.r?10:1,top=k=>{const t=Math.abs(2*k/n-1);return f.y+f.h+(f.r||0)*(f.sp?Math.sqrt(Math.max(0,1-((1+t)/2)**2))/.866:Math.sqrt(Math.max(0,1-t*t)))};
    st(f.s,s,y0,f.y);for(let k=0;k<n;k++){const p=f.s+f.w*k/n,q=f.s+f.w*(k+1)/n,yp=top(k),yq=top(k+1),lo=Math.min(yp,yq),hi=Math.max(yp,yq);st(p,q,hi,y1);
        for(const[m,d]of[[mi,0],[ma,t]])if(m&&hi-lo>1e-4)fl(m,[P(p,yp,d),P(q,yq,d),P(yp<yq?p:q,hi,d)],[uv(m,p,yp),uv(m,q,yq),uv(m,yp<yq?p:q,hi)]);
        fl(f.lm||o.lm||mi||ma,[P(p,yp,0),P(q,yq,0),P(q,yq,t),P(p,yp,t)])}
    const lm=f.lm||o.lm||mi||ma;fl(lm,[P(f.s,f.y,t),P(f.s,f.y,0),P(f.s,f.y+f.h,0),P(f.s,f.y+f.h,t)]);fl(lm,[P(s,f.y,0),P(s,f.y,t),P(s,f.y+f.h,t),P(s,f.y+f.h,0)]);if(!f.os)fl(f.y>y0+.05?lm:(o.bm||lm),[P(f.s,f.y,0),P(s,f.y,0),P(s,f.y,t),P(f.s,f.y,t)]);
    if(f.auf)mit(new Matrix4().makeBasis(new Vector3(ux,0,uz),new Vector3(0,1,0),new Vector3(-uz,0,ux)).setPosition(...P(f.s+f.w/2,f.y,0)),()=>f.auf(f,t))}
  st(s,L,y0,y1);
  if(!o.frei){let q=0;const S=(p,r,h0,h1)=>r-p>.01&&h1-h0>.4&&sperr(...(e=>[e[0],e[2]])(P(p,0,0)),...(e=>[e[0],e[2]])(P(r,0,0)),h0,h1);for(const f of O){S(q,f.s,y0,y1);q=f.s+f.w;if(f.fest)S(f.s,q,y0,y1);else{S(f.s,q,y0,f.y);S(f.s,q,f.y+f.h,y1)}}S(q,L,y0,y1)}}
/* Einbauten; lokales System: x entlang der Wand, z>0 = Raum, z=-t = außen */
const fensterEin=(o={})=>(f,t)=>{const m=o.m||'rahmen',d=-t+(o.d??.14),w=f.w,H=f.h+(f.r||0),k=o.k||.07,B=(x,y,a,h,c=.07)=>box(m,x,y,d,a,h,c);
  B(-w/2+k/2,0,k,f.h);B(w/2-k/2,0,k,f.h);B(0,0,w,k);if(!f.r)B(0,f.h-k,w,k);else{const n=10;for(let i=0;i<n;i++){const x=(i+.5)/n*2-1;B(x*w/2,f.h+f.r*Math.sqrt(1-x*x)-k*1.8,w/n+.01,k*2)}B(0,f.h-k*.6,w,k*.9)}
  B(0,0,k*1.25,H-k);const q=o.q??.66;if(q)B(0,H*q,w,k*1.15,.09);if(o.sprossen)for(let i=1;i<=o.sprossen;i++)B(0,H*i/(o.sprossen+1),w,.03,.05);if(o.sv)for(const x of[-w/4,w/4])B(x,0,.03,H,.05);
  if(o.amber)box('amber',0,.02,d-.03,w-.04,H-.04,.02);else gruppe('glas',()=>fl('glas',[[-w/2,0,d],[w/2,0,d],[w/2,H,d],[-w/2,H,d]]));
  if(o.brett!==0)box(o.bm||m,0,-.09,-t*.5+.09,w+.16,.09,Math.max(.2,t*.9))};
const tuerEin=(o={})=>(f,t)=>{const m=o.m||'holz',w=f.w,h=f.h,g=o.g||.13;if(o.rahmen!==0){for(const x of[-1,1])box(m,x*(w/2+g/2),0,.02,g,h+g,.1);box(m,0,h,.02,w+2*g,g+.04,.14)}
  const blatt=(x,b,r)=>mit(pos(x,0,-t*.35,r),()=>{const s=b<0?-1:1,B=Math.abs(b);box(m,s*B/2,.01,0,B-.02,h-.03,.05);for(const[y,H]of(o.felder||[[.1,.42],[.6,h*.42],[h*.42+.7,h-h*.42-.86]]))for(const z of[-.03,.03]){box(o.m2||'dunkel',s*B/2,y,z,B*.74,H,.02);box(m,s*B/2,y+.05,z*1.25,B*.6,H-.1,.02)}if(o.gl){box('glas',s*B/2,1,0,B*.7,h-1.15,.07)}for(const z of[-.06,.06]){box('gold',s*(B-.08),1.02,z,.035,.24,.012);box('gold',s*(B-.14),1.1,z*1.35,.13,.02,.02)}});
  if(o.zwei){blatt(-w/2,w/2,o.auf?1.45:0);blatt(w/2,-w/2,o.auf?-(o.halb?0:1.45):0)}else blatt(-w/2,w,o.auf||0)};

/* ---------- Gemeinsame Maße und Bezugssysteme (NICHT ändern) ---------- */
const vD=[-1.55,11.12],lD=Math.hypot(...vD),W=[-70/114.8,-91/114.8],cs=(vD[0]*W[0]+vD[1]*W[1])/lD,sn=(vD[1]*W[0]-vD[0]*W[1])/lD,HF=8.8;
const Apx=px(813.5,552),SAAL=new Matrix4().makeRotationY(Math.atan2(sn,cs)).setPosition(Apx[0],HF,Apx[1]);
const A=[0,0],B=[11.15,0],C=[11.29,11.59],D=vD, xl=z=>1.19+.18*z/11.3, xr=z=>9.95+.18*z/11.5, CX=5.6,HB=2.806,HA=3.015,HM=5.576,HC=3.65,zA=3.41,zB=7.32;
const zl=[.81,3.36,4.28,6.60,7.52,10.07,10.82], zr=[.69,3.25,7.48,10.05,10.79], untenZ=x=>D[1]+(x-D[0])*(C[1]-D[1])/(C[0]-D[0]), linksX=z=>D[0]*z/D[1], rechtsX=z=>B[0]+(C[0]-B[0])*z/C[1];
const xi=7,zS=-8;
const Sx=5.6,Sz=14.4,Ri=2.1,Ro=2.75;
const sh={f:'sandhell'},ro={f:'rotrahmen',k:.16};
const aus=[[758,495],[728,443],[708,411],[669,352]].map(p=>px(...p)),inn=[[738,507],[708,455],[689,425],[652,372]].map(p=>px(...p)),SH=3.9;
const umr=[[623,309],[671,349],[708,413],[727,401],[747,431],[770,500],[815,545],[845,587],[868,633],[861,662],[819,724],[733,759],[708,713],[688,607],[575,512],[535,467],[560,410],[586,365]].map(p=>px(...p));
/* VT: Bezugssystem des Gewölbe-/Museumsflügels am oberen Hof (x entlang der Hofwand, z<0 = ins Gebäude) */
const VT=(()=>{const O=px(749,689),dx=-26/102.36,dz=-99/102.36;return new Matrix4().makeRotationY(Math.atan2(-dz,dx)).setPosition(O[0],0,O[1])})();baueBurg.VT=VT;
/* Hofflächen in Weltkoordinaten */
const OBERHOF=[[738,575],[813,630],[819,640],[814,649],[749,689],[723,590]].map(p=>px(...p)),UNTERHOF=[[659,373],[750,519],[711,566],[603,469]].map(p=>px(...p));
function innen(P,x,z){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
/* ---------- Verzeichnisse: Sprungziele, Räume (Name + Licht), Maßlinien ---------- */
const orte=[],raeume=[],masse=[];
/* ort(name,[x,y,z] Standpunkt Fußhöhe,[x,y,z] Blickpunkt,info) – lokale Koordinaten des aktuellen mit() */
const ort=(name,p,b,info='')=>{orte.push({name,pos:welt(...p),blick:welt(...b),info})};
/* raum(name,info,poly [[x,z]..] lokal,y0,y1 = Bereich der FUSSHÖHE lokal,{hell,belichtung,lampen:[[x,y,z,stärke]..] max 3,ort:'Knopfname',karte:'#farbe',prio}) */
const raum=(name,info,poly,y0,y1,o={})=>{const a=welt(0,y0,0).y,b=welt(0,y1,0).y;raeume.push({name,info,poly:poly.map(p=>{const q=welt(p[0],0,p[1]);return[q.x,q.z]}),y0:Math.min(a,b),y1:Math.max(a,b),hell:o.hell,belichtung:o.belichtung,lampen:(o.lampen||[]).map(l=>({p:welt(l[0],l[1],l[2]),i:l[3]})),ort:o.ort||null,karte:o.karte||null,prio:o.prio||0})};
/* mass([x,y,z],[x,y,z],'11,15 m',geschätzt?) – Maßlinie mit Schild */
const mass=(a,b,text,geschaetzt)=>{masse.push({a:welt(...a),b:welt(...b),text,g:!!geschaetzt})};
/* Abschnitte gezielt bauen: baueBurg.nur=['saal','treppenhaus'] */
const fehler=[],teil=n=>n==='grund'||!baueBurg.nur||baueBurg.nur.includes(n),teilFehler=(n,e)=>{fehler.push(n+': '+(e&&e.stack||e));console.error('ABSCHNITT '+n+' FEHLER',e)};

/* ---------- Materialien (Namen NICHT entfernen oder umbenennen) ---------- */
/* Wandmalerei im Saal: 3,2 m breit, 5,6 m hoch; Bänder nach Foto */
mat('saalwand',{map:cv(1024,1792,(g,w,h)=>{const Y=m=>h-m*320,R=(a,b,c)=>{g.fillStyle=c;g.fillRect(0,Y(b),w,(b-a)*320)};
  const ol='#a5925f',br='#80563f',he='#cdb47c',li='#8a6638';
  R(0,5.6,ol);R(0,.26,'#4a2a20');R(.26,.5,'#94694c');
  for(let x=0;x<w;x+=64){g.fillStyle='#94694c';g.beginPath();g.moveTo(x,Y(.5));g.quadraticCurveTo(x+22,Y(.53),x+32,Y(.62));g.quadraticCurveTo(x+42,Y(.53),x+64,Y(.5));g.fill();g.beginPath();g.arc(x+32,Y(.625),5,0,7);g.fill();g.fillStyle='#e6d7a2';for(let k=0;k<4;k++){g.beginPath();g.arc(x+8+k*16,Y(.47),3.4,0,7);g.fill()}}
  for(const[a,b]of[[.72,.86],[1.42,1.57],[2.12,2.27],[2.78,2.92]]){R(a,b,br);R(b,b+.035,he);R(a-.035,a,he)}
  for(const[y,o]of[[1.18,0],[1.9,512],[2.56,0]])for(let x=o-512;x<w+300;x+=1024/2*2){lilie(g,x+256,Y(y),1.25,li);lilie(g,x+768,Y(y)+30,.55,li)}
  R(3.22,3.34,he);R(3.34,3.72,'#c9a252');for(let x=0;x<w;x+=64){g.fillStyle='#8a5a44';g.beginPath();g.roundRect(x+10,Y(3.72),40,.27*320,[0,0,20,20]);g.fill()}
  R(3.62,3.8,'#7d3f30');for(let x=0;x<w;x+=32){g.strokeStyle='#5c2a22';g.lineWidth=3;g.beginPath();g.arc(x+16,Y(3.71),12,0,7);g.stroke()}
  R(3.8,3.86,he);R(3.86,3.98,'#4c7386');R(3.98,4.06,'#d6a94c');R(4.06,5.6,'#ae9150');
  g.strokeStyle='rgba(140,105,50,.35)';g.lineWidth=2;for(let y=Y(5.6);y<Y(4.06);y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  for(let r=0;r<5;r++)for(let x=(r%2)*64-64;x<w+64;x+=128){g.fillStyle='#a0603f';g.save();g.translate(x+64,Y(4.22+r*.29));for(let k=-2;k<=2;k++){g.save();g.rotate(k*.62);g.beginPath();g.ellipse(0,-20,8,20,0,0,7);g.fill();g.restore()}g.restore()}
  wolke(g,w,h,60,.05);korn(g,w,h,9000,.05)})},[3.2,5.6]);
mat('diele',{map:img('diele.jpg',1),color:'#d8a585',roughness:.42,envMapIntensity:.7},[1.7,1.7]);
mat('bruch',{map:cv(1024,1024,(g,w,h)=>{g.fillStyle='#8a7c64';g.fillRect(0,0,w,h);wolke(g,w,h,50,.09);const F=['#5b5650','#6b6358','#4b4a4a','#7a6a55','#83705a','#57504a','#6f5a4a','#8d7f6a'];for(let y=0;y<34;y++){let x=-40;while(x<w+20){const l=36+rnd()*95,H=14+rnd()*15,Y=y*30.1+rnd()*9;g.fillStyle='rgba(25,20,15,.45)';for(const ox of[0,-w])for(const oy of[0,-h]){g.beginPath();g.roundRect(x+ox+2,Y+oy+4,l,H,6);g.fill()}g.fillStyle=F[rnd()*8|0];for(const ox of[0,-w])for(const oy of[0,-h]){g.beginPath();g.roundRect(x+ox,Y+oy,l,H,[4+rnd()*8,3+rnd()*7,4+rnd()*8,3+rnd()*7]);g.fill()}g.fillStyle='rgba(255,245,220,.10)';g.fillRect(x+4,Y+1,l-10,3);x+=l+4+rnd()*9}}korn(g,w,h,16000,.13)}),roughness:1},[3.6,3.6]);
mat('pflaster',{map:img('pflaster.jpg',1),color:'#ddd'},[3.4,3.4]);
const bretter=(a,b)=>cv(512,512,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'190,110,60'},${rnd()*.22})`;g.fillRect(0,i*64,w,64);for(let k=0;k<26;k++){g.strokeStyle=`rgba(20,8,4,${rnd()*.22})`;g.beginPath();const y=i*64+rnd()*64;g.moveTo(0,y);g.bezierCurveTo(170,y+rnd()*8-4,340,y+rnd()*8-4,w,y);g.stroke()}g.fillStyle=b;g.fillRect(0,i*64,w,4);g.fillStyle='rgba(255,190,130,.16)';g.fillRect(0,i*64+4,w,2)}});
mat('decke',{map:bretter('#4a281b','#170a06'),roughness:.6},[.9,.9]);
mat('holz',{color:'#4a251b',roughness:.42},[1,1]);mat('dunkel',{color:'#2a1510',roughness:.5});mat('mittel',{color:'#66372a',roughness:.45});
mat('tisch',{map:bretter('#7a452b','#4a2514'),roughness:.28},[1.4,3]);mat('hellholz',{color:'#a8713c',roughness:.5});mat('kante',{color:'#d9b27c'});
mat('gold',{color:'#cf9a35',metalness:.55,roughness:.35});mat('rot',{color:'#5e211c'});mat('tuerkis',{color:'#5f9c9a'});mat('orange',{color:'#cf7f35'});
mat('gruentuch',{color:'#3e5a52',roughness:.95});mat('schwarz',{color:'#17181b',roughness:.42});mat('chrom',{color:'#c9ced2',metalness:.95,roughness:.18});mat('eisen',{color:'#16201f',metalness:.6,roughness:.45});
mat('heizung',{color:'#27343a',roughness:.5});mat('weiss',{color:'#eceae3',roughness:.6});mat('keramik',{color:'#fafafa',roughness:.12});mat('polster',{color:'#6b1f1c',roughness:.8});
mat('birne',{color:'#fff1cf',emissive:'#ffca75',emissiveIntensity:2.2});mat('glaskugel',{color:'#f3efe4',emissive:'#fff0d0',emissiveIntensity:.35,roughness:.3});mat('laterne',{color:'#1c3b26',emissive:'#143d20',emissiveIntensity:.35,roughness:.3});
mat('amber',{color:'#e8b65a',emissive:'#e8a93f',emissiveIntensity:.75});mat('glas',{color:'#dfeaf2',transparent:true,opacity:.13,roughness:.05,depthWrite:false});mat('fenster',{color:'#2b3640',roughness:.12,metalness:.35});
mat('rahmen',{color:'#40201a',roughness:.4});mat('sand',{color:'#8e5648',roughness:.95});mat('sandhell',{color:'#b9a27c',roughness:1});mat('rotrahmen',{color:'#8e1f2c'});
mat('putz',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#e9e2d2';g.fillRect(0,0,w,h);wolke(g,w,h,40,.05);korn(g,w,h,7000,.08);for(let i=0;i<150;i++){g.fillStyle=`rgba(90,75,50,${rnd()*.09})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,8+rnd()*22,3+rnd()*6,0,0,7);g.fill()}}),roughness:1},[3,3]);
mat('ziegelweiss',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#dcd6cb';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<6;x++){const X=x*100+(y%2)*50+rnd()*14,W=80+rnd()*26;g.fillStyle='rgba(90,80,65,.28)';g.fillRect(X,y*32+27,W,5);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(X,y*32+2,W,6)}korn(g,w,h,5000,.07)}),roughness:1},[1.6,1.6]);
mat('fachwerk',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#e6dcc4';g.fillRect(0,0,w,h);korn(g,w,h,3000,.06);g.fillStyle='#4a2119';for(const x of[0,170,340])g.fillRect(x,0,24,h);for(const y of[0,240,484])g.fillRect(0,y,w,28)})},[2.4,2.5]);
mat('schiefer',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#2f343c';g.fillRect(0,0,w,h);for(let y=0;y<17;y++)for(let x=-1;x<13;x++){const q=44+rnd()*24|0;g.fillStyle=`rgb(${q},${q+4},${q+10})`;g.beginPath();g.ellipse(x*42+(y%2)*21+21,y*32,21,34,0,0,PI);g.fill();g.strokeStyle='rgba(15,18,24,.7)';g.stroke()}}),roughness:.6},[2.4,2.4]);
mat('treppwand',{map:cv(256,1024,(g,w,h)=>{const s=h/4.4;g.fillStyle='#efe4c8';g.fillRect(0,0,w,h);g.fillStyle='#e2cda0';g.fillRect(0,h-1.35*s,w,1.35*s);g.fillStyle='#b0866a';g.fillRect(0,h-1.45*s,w,.1*s);g.fillRect(0,h-1.5*s,w,.02*s);g.fillStyle='#a17a5f';g.fillRect(0,h-.24*s,w,.24*s);wolke(g,w,h,24,.05);korn(g,w,h,2500,.05)})},[1.1,4.4]);
mat('fliese',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#bfa470';g.fillRect(0,0,w,h);const feld=(x,y,c,d)=>{g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle='#2f2b35';g.fillRect(-142,-142,284,284);g.fillStyle='#c7ac78';g.fillRect(-136,-136,272,272);g.fillStyle='#2f2b35';for(let k=-4;k<=4;k++)for(const r of[0,1,2,3]){g.save();g.rotate(r*PI/2);g.beginPath();g.moveTo(k*28-10,-112);g.lineTo(k*28+4,-122);g.lineTo(k*28-10,-132);g.lineTo(k*28+4,-132);g.lineTo(k*28+18,-122);g.lineTo(k*28+4,-112);g.fill();g.restore()}
    g.fillStyle='#cbb584';g.fillRect(-106,-106,212,212);g.fillStyle=c;g.fillRect(-98,-98,196,196);g.fillStyle=d;for(let k=0;k<8;k++){g.save();g.rotate(k*PI/4+PI/8);g.beginPath();g.ellipse(0,-42,15,30,0,0,7);g.fill();g.restore()}g.restore()};
    for(const[x,y,a]of[[0,0,0],[512,0,0],[0,512,0],[512,512,0],[256,256,1]])a?feld(x,y,'#7d8182','#4b4f55'):feld(x,y,'#7b5a53','#9a7d74');korn(g,w,h,4000,.09)}),roughness:.5},[.85,.85]);
mat('bord',{map:cv(256,128,(g,w,h)=>{g.fillStyle='#4a3a3c';g.fillRect(0,0,w,h);g.fillStyle='#c4a973';g.fillRect(0,40,w,88);g.fillStyle='#5d6a70';g.fillRect(0,50,w,60);for(let x=0;x<4;x++){g.fillStyle='#c9b07c';g.beginPath();g.arc(x*64+32,80,24,0,7);g.fill();g.fillStyle='#3e3a40';g.beginPath();g.arc(x*64+32,80,17,0,7);g.fill();g.fillStyle='#d5c090';g.beginPath();g.arc(x*64+32,80,7,0,7);g.fill()}g.fillStyle='#2f2b35';for(let x=0;x<16;x++)g.fillRect(x*16,114,9,9);korn(g,w,h,2000,.12)}),roughness:.5},[.7,.35]);mat('ocker',{color:'#b89a68',roughness:1});mat('schild',{color:'#1f4f8a'});
const tafel=(n,a,b)=>mat(n,{map:cv(512,230,(g,w,h)=>{g.fillStyle='#2b333d';g.fillRect(0,0,w,h);g.fillStyle='#d6d98a';g.font='700 58px sans-serif';g.fillText(a,26,92);g.font='400 46px sans-serif';g.fillText(b,26,160)})});tafel('wcd','Toilette Damen','WC dámy');tafel('wch','Toilette Herren','WC páni');
mat('backstein',{map:cv(256,256,(g,w,h)=>{g.fillStyle='#8a5a48';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<5;x++){const q=rnd()*26|0;g.fillStyle=`rgb(${132+q},${60+q},${44+q})`;g.fillRect(x*64+(y%2)*32,y*16,61,13)}}),roughness:1},[1.1,1.1]);
mat('patina',{color:'#3f8a74',roughness:.6});mat('himmel',{color:'#e6eef5',emissive:'#dbe7f3',emissiveIntensity:.85});mat('bordeaux',{map:cv(256,256,(g,w,h)=>{g.fillStyle='#6d1524';g.fillRect(0,0,w,h);wolke(g,w,h,10,.05);korn(g,w,h,2500,.05)})},[2,2]);
mat('anthrazit',{color:'#33383c',roughness:.8});mat('museum',{color:'#e9e4da'});mat('fell',{color:'#8a6238',roughness:1,flatShading:true});mat('felldunkel',{color:'#3a281b',roughness:1,flatShading:true});mat('stahl',{color:'#aab0b4',metalness:.85,roughness:.28});
mat('parkett',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#a8793f';g.fillRect(0,0,w,h);for(let c=0;c<8;c++)for(let i=-2;i<18;i++){const q=rnd()*38|0;g.save();g.translate(c*64,i*32);g.transform(1,c%2?-.5:.5,0,1,0,c%2?32:0);g.fillStyle=`rgb(${150+q},${104+q},${56+q*.7|0})`;g.fillRect(0,0,64,31);g.restore()}korn(g,w,h,6000,.07)}),roughness:.35},[1.5,1.5]);
mat('schach',{map:cv(128,128,(g)=>{g.fillStyle='#b99a55';g.fillRect(0,0,128,128);g.fillStyle='#26221d';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64)}),roughness:.5},[.6,.6]);
mat('blauzimmer',{map:cv(512,768,(g,w,h)=>{const Y=m=>h-m/3.5*h;g.fillStyle='#2f4a5a';g.fillRect(0,0,w,h);for(let r=0;r<9;r++)for(let c=0;c<5;c++){const x=c*128+(r%2)*64,y=60+r*58;lilie(g,x,y,.62,'#466577');lilie(g,x+64,y+26,.3,'#8a7a45')}g.fillStyle='#b98f3e';g.fillRect(0,Y(3.32),w,22);g.fillStyle='#6b2f25';g.fillRect(0,Y(3.28),w,8);g.fillStyle='#5a2f1d';g.fillRect(0,Y(1.75),w,h);for(let x=0;x<4;x++){g.fillStyle='#3c1e12';g.fillRect(x*128+8,Y(1.62),112,Y(.95)-Y(1.62));g.fillRect(x*128+8,Y(.85),112,Y(.2)-Y(.85));g.fillStyle='#74402a';g.fillRect(x*128+16,Y(1.58),96,Y(1.0)-Y(1.58));g.fillRect(x*128+16,Y(.8),96,Y(.25)-Y(.8))}g.fillStyle='#8a5233';g.fillRect(0,Y(1.8),w,14)})},[1.9,3.5]);
mat('granit',{map:cv(256,256,(g,w,h)=>{g.fillStyle='#a08e74';g.fillRect(0,0,w,h);korn(g,w,h,9000,.25)}),roughness:.9},[.8,.8]);mat('stein',{map:cv(256,256,(g,w,h)=>{g.fillStyle='#8b8371';g.fillRect(0,0,w,h);wolke(g,w,h,14,.12);korn(g,w,h,5000,.14)}),roughness:.95},[1.2,1.2]);
mat('kantd',{color:'#4a4038',roughness:.9});mat('platte',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#3d3d40';g.fillRect(0,0,w,h);wolke(g,w,h,30,.05);korn(g,w,h,5000,.07);g.fillStyle='#6d675c';for(const y of[0,256])g.fillRect(0,y,w,4);g.fillRect(90,0,4,256);g.fillRect(346,256,4,256)}),roughness:.45},[1.6,1.6]);
mat('mosaik',{map:cv(256,256,(g,w,h)=>{g.fillStyle='#77756f';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const q=42+rnd()*16|0;g.fillStyle=`rgb(${q},${q+2},${q+8})`;g.fillRect(i*32+1.5,j*32+1.5,29,29)}}),roughness:.4},[.6,.6]);
mat('kachel',{color:'#b9b6bd',roughness:.3});mat('schiefpl',{map:cv(512,512,(g,w,h)=>{g.fillStyle='#8d8c86';g.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=rnd()*w,y=rnd()*h,q=78+rnd()*34|0;g.fillStyle=`rgb(${q},${q+2},${q+4})`;g.strokeStyle='#a7a498';g.lineWidth=4;g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.28+rnd()*.5,r=44+rnd()*40;g.lineTo(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r)}g.closePath();g.fill();g.stroke()}})},[2.6,2.6]);
mat('teppich',{map:cv(512,896,(g,w,h)=>{const R=(m,c)=>{g.fillStyle=c;g.fillRect(m,m,w-2*m,h-2*m)};R(0,'#861a20');R(10,'#2a2036');R(18,'#a89070');R(30,'#641a22');for(let i=0;i<14;i++)for(const[x,y]of[[62,64+i*59],[w-62,64+i*59]]){g.fillStyle='#a88a68';g.beginPath();g.ellipse(x,y,22,24,0,0,7);g.fill();g.fillStyle='#5a1c2a';g.beginPath();g.ellipse(x,y,12,14,0,0,7);g.fill()}for(let i=0;i<7;i++)for(const y of[62,h-62]){g.fillStyle='#a88a68';g.beginPath();g.ellipse(80+i*59,y,24,20,0,0,7);g.fill()}R(98,'#c9b08c');R(106,'#231a33');R(114,'#7a1a26');for(let y=170;y<h-120;y+=92)for(let x=150;x<w-110;x+=70){g.save();g.translate(x,y+((x-150)/70%2)*46);g.rotate(PI/4);g.fillStyle='#2a2140';g.fillRect(-26,-26,52,52);g.fillStyle='#c8a77f';g.fillRect(-17,-17,34,34);g.fillStyle='#8f2430';g.fillRect(-9,-9,18,18);g.restore()}korn(g,w,h,15000,.16)}),roughness:1},[1,1]);
mat('boden',{map:img('boden.jpg'),roughness:1});mat('rasen',{color:'#59663c',roughness:1,vertexColors:false});mat('hang',{color:'#6b6a43',roughness:1});mat('weg',{color:'#8a8478',roughness:1});mat('laub',{color:'#5a6833',roughness:1,flatShading:true});mat('laub2',{color:'#a86a2e',roughness:1,flatShading:true});mat('stamm',{color:'#54463a'});
mat('dachrot',{color:'#8a4333'});mat('efeu',{color:'#3d5a2c',roughness:1,flatShading:true});mat('olive',{color:'#8c7f58',roughness:.9});mat('stern',{color:'#ffd873',emissive:'#ffb52e',emissiveIntensity:.9});
for(const n of['portrait','tafel1','tafel2','bild','uhr','schilde'])mat(n,{map:img(n+'.jpg'),roughness:.55});
mat('wappen',{map:img('wappen.png'),transparent:true,alphaTest:.4,roughness:.9});
mat('schatten',{map:cv(128,128,(g)=>{const q=g.createRadialGradient(64,64,8,64,64,64);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const landschaft=(a,b,c)=>cv(256,192,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=rnd()*h;g.fillStyle=y<80?a:y<120?b:c;g.globalAlpha=.35;g.fillRect(rnd()*w,y,20+rnd()*60,3+rnd()*9)}g.globalAlpha=1;g.fillStyle=b;g.beginPath();g.moveTo(0,110);g.quadraticCurveTo(80,60,150,100);g.quadraticCurveTo(210,70,256,95);g.lineTo(256,192);g.lineTo(0,192);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(0,150);g.quadraticCurveTo(130,110,256,150);g.lineTo(256,192);g.lineTo(0,192);g.fill();for(let i=0;i<300;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,230'},.13)`;g.fillRect(rnd()*w,rnd()*h,12,3)}});
mat('b1',{map:landschaft('#8ea3ac','#4d6340','#7f8a4a')});mat('b2',{map:landschaft('#c9b98e','#6d6a3f','#b38a3a')});mat('b3',{map:landschaft('#6d7f90','#3a4a42','#5d4a35')});mat('b4',{map:landschaft('#3c77b8','#d7c9a6','#c79a54')});

mat('zink',{color:'#7d8c99',roughness:.45,metalness:.4});mat('roetlich',{map:M.putz.map,color:'#b08a75',roughness:1},[3,3]);
mat('gruen',{color:'#2f5b41',roughness:.45,metalness:.25});

/* ---------- Gemeinsame Bauteile (NICHT ändern; eigene Helfer im eigenen Abschnitt anlegen) ---------- */
/* Geländer in grünem Eisen mit Holzhandlauf */
function gel(p,q){const L=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.max(1,Math.round(L/1.1)),at=(t,h)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+h,p[2]+(q[2]-p[2])*t],g='gruen';
  if(!M.gruen)mat('gruen',{color:'#2f5b41',roughness:.45,metalness:.25});
  stab('mittel',at(0,.98),at(1,.98),.045,8);for(const h of[.12,.3,.7,.88])stab(g,at(0,h),at(1,h),.011,5);for(let i=0;i<=n;i++){const t=i/n;stab(g,at(t,-.05),at(t,.95),i===0||i===n?.026:.012,6)}
  for(let i=0;i<n;i++){const t0=(i+.12)/n,t1=(i+.88)/n,N=16;let v=null;for(let k=0;k<=N;k++){const a=k/N*2*PI,t=(t0+t1)/2+(t1-t0)/2*Math.cos(a),h=.5+.33*Math.sin(a),w=at(t,h);if(v)stab(g,v,w,.01,4);v=w}for(const t of[t0,t1])kugel('gold',...at(t,.5),.018,1,5)}}
/* Sandsteinbrüstung mit schwarzem Handlauf */
function bruest(a,b,y,seg=true){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=-Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.max(1,Math.round(L/1.1));mit(pos((a[0]+b[0])/2,y,(a[1]+b[1])/2,r),()=>{box('sand',0,0,0,L+.06,.14,.3);box('sand',0,.62,0,L+.06,.2,.36);for(let i=0;i<=n;i++){box('sand',-L/2+L*i/n,.14,0,.3,.48,.28);stab('eisen',[-L/2+L*i/n,.82,0],[-L/2+L*i/n,1.05,.06],.018)}for(let i=0;i<n;i++)stab('eisen',[-L/2+L*(i+.5)/n,.1,0],[-L/2+L*(i+.5)/n,.66,0],.014);for(const[h,z]of[[1.07,.07],[.98,.03],[.92,0]])box('eisen',0,h,z,L+.05,.03,.035)});if(seg)sperr(...a,...b,y-.5,y+1.2)}
function stern(x,y,z,r,m){mit(pos(x,y,z),()=>{const n=22;for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,a=i*2.39996,s=Math.sqrt(1-v*v),d=new Vector3(s*Math.cos(a),v,s*Math.sin(a)),Q=new THREE.Quaternion().setFromUnitVectors(new Vector3(0,1,0),d);mit(new Matrix4().compose(d.clone().multiplyScalar(r*.25),Q,new Vector3(1,1,1)),()=>dreh(m,0,0,0,[[r*.17,0],[.001,r*(.6+.25*(i%3)/2)]],4))}})}
const dekofenster=(x,y,z,r,w,h,o={})=>mit(pos(x,y,z,r),()=>{const f=o.f||'sand',k=o.k||.13;for(const s of[-1,1])box(f,s*(w/2+k/2),-k,.03,k,h+2*k,.12);box(f,0,-k,.05,w,k,.16);if(o.rund){const n=12;for(let i=0;i<n;i++){const p=q=>[-Math.cos(q)*w/2,h+(o.sp?Math.sqrt(Math.max(0,1-((1+Math.abs(Math.cos(q)))/2)**2))/.866:Math.sin(q))*w*o.rund],a=PI*i/n,b=PI*(i+1)/n,[u,v]=p(a),[s,t]=p(b);fl(o.g||'fenster',[[u,0,.05],[s,0,.05],[s,t,.05],[u,v,.05]]);fl(f,[[u,v,.1],[s,t,.1],[s*1.22,t+.13,.1],[u*1.22,v+.13,.1]])}}else{box(f,0,h,.03,w,k,.12);box('fenster',0,0,0,w,h,.08)}
  if(!o.nackt){box(o.m||'rahmen',0,0,.05,.05,h,.05);box(o.m||'rahmen',0,h*.62,.05,w,.05,.05)}});
/* Haus aus Kartenpunkten: a-b außen, c-d hofseitig */
function haus(P,o){const p=P.map(q=>px(...q)),y0=o.y0??-6,e=o.e,f=o.f||e,[a,b,c,d]=p;
  const cenx=(a[0]+b[0]+c[0]+d[0])/4,cenz=(a[1]+b[1]+c[1]+d[1])/4;
  const S=(u,v,m,seite)=>{let L=Math.hypot(v[0]-u[0],v[1]-u[1]);const ux=(v[0]-u[0])/L,uz=(v[1]-u[1])/L;let nx=uz,nz=-ux;if((u[0]-cenx)*nx+(u[1]-cenz)*nz<0){nx=-nx;nz=-nz}
    const z=(seite==='a'&&o.za)||o.zonen||[[y0,e,m]];const off=(o.tor||[]).filter(t=>t.seite===seite);
    for(const[lo,hi,mm]of z){const M2=mm||m;let s=0;for(const t of off){const tl=t.s-t.w/2,tr=t.s+t.w/2;const Q=(s0,s1,q0,q1)=>s1>s0&&q1>q0&&fl(M2,[[u[0]+ux*s0,q0,u[1]+uz*s0],[u[0]+ux*s1,q0,u[1]+uz*s1],[u[0]+ux*s1,q1,u[1]+uz*s1],[u[0]+ux*s0,q1,u[1]+uz*s0]],[[s0/rep[M2][0],q0/rep[M2][1]],[s1/rep[M2][0],q0/rep[M2][1]],[s1/rep[M2][0],q1/rep[M2][1]],[s0/rep[M2][0],q1/rep[M2][1]]]);Q(s,tl,lo,hi);if(lo<0)Q(tl,tr,lo,Math.min(0,hi));Q(tl,tr,Math.max(lo,t.h),hi);s=tr}
      const Q=(s0,s1)=>fl(M2,[[u[0]+ux*s0,lo,u[1]+uz*s0],[u[0]+ux*s1,lo,u[1]+uz*s1],[u[0]+ux*s1,hi,u[1]+uz*s1],[u[0]+ux*s0,hi,u[1]+uz*s0]],[[s0/rep[M2][0],lo/rep[M2][1]],[s1/rep[M2][0],lo/rep[M2][1]],[s1/rep[M2][0],hi/rep[M2][1]],[s0/rep[M2][0],hi/rep[M2][1]]]);Q(s,L)}
    if(y0<3){let s=0;for(const t of off){sperr(u[0]+ux*s,u[1]+uz*s,u[0]+ux*(t.s-t.w/2),u[1]+uz*(t.s-t.w/2),-1,4);s=t.s+t.w/2}sperr(u[0]+ux*s,u[1]+uz*s,v[0],v[1],-1,4)}
    const r=Math.atan2(nx,nz);for(const w of(o.fen||[]).filter(w=>w.seite===seite)){const n=w.n;for(let i=0;i<n;i++){const s=(w.von||.0)*L+((w.bis||1)-(w.von||0))*L*(i+.5)/n;if(off.some(t=>Math.abs(t.s-s)<t.w/2+.8&&w.y<t.h+.4))continue;dekofenster(u[0]+ux*s+nx*.02,w.y,u[1]+uz*s+nz*.02,r,w.w||.95,w.h||1.4,w.o||{f:'sandhell'})}}
    return{ux,uz,nx,nz,L}};
  S(a,b,o.m1||o.m,'a');S(c,d,o.m2||o.m,'h');S(b,c,o.m,'x');S(d,a,o.m,'y');
  if(!o.nd)gruppe('dach',()=>{const M1=[(a[0]+d[0])/2,(a[1]+d[1])/2],M2=[(b[0]+c[0])/2,(b[1]+c[1])/2],l=[M2[0]-M1[0],M2[1]-M1[1]],ll=Math.hypot(...l),H=o.d??5,w0=o.w0||0,w1=o.w1||0,R1=[M1[0]+l[0]*w0/ll,M1[1]+l[1]*w0/ll],R2=[M2[0]-l[0]*w1/ll,M2[1]-l[1]*w1/ll],k=.45,aus=(q,m)=>{const dx=q[0]-m[0],dz=q[1]-m[1],n=Math.hypot(dx,dz);return[q[0]+dx/n*k,q[1]+dz/n*k]},A1=aus(a,M1),D1=aus(d,M1),B1=aus(b,M2),C1=aus(c,M2),y=e-.25;
    fl('schiefer',[[A1[0],y,A1[1]],[B1[0],y,B1[1]],[R2[0],e+H,R2[1]],[R1[0],e+H,R1[1]]]);fl('schiefer',[[C1[0],y,C1[1]],[D1[0],y,D1[1]],[R1[0],e+H,R1[1]],[R2[0],e+H,R2[1]]]);
    for(const[p,q,r,w]of[[d,a,R1,w0],[b,c,R2,w1]])fl(w?'schiefer':o.mg||o.m,[[p[0],w?y:e,p[1]],[q[0],w?y:e,q[1]],[r[0],e+H,r[1]]]);
    if(o.gaube)for(const[u,v,W0]of[[a,b,1],[d,c,-1]]){const n=o.gaube;for(let i=0;i<n;i++){const t=(i+.5)/n,s=.38,q=[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t],m=[R1[0]+(R2[0]-R1[0])*t,R1[1]+(R2[1]-R1[1])*t],g=[q[0]+(m[0]-q[0])*s,q[1]+(m[1]-q[1])*s],r=Math.atan2(q[0]-m[0],q[1]-m[1]);mit(pos(g[0],e+H*s,g[1],r),()=>{box('rahmen',0,-.1,.15,1.1,.95,.25);box('fenster',0,.02,.29,.8,.7,.03);fl('schiefer',[[-.75,.85,.6],[.75,.85,.6],[.75,1.55,-1.7],[-.75,1.55,-1.7]]);for(const x of[-.6,.6])fl('schiefer',[[x,-.2,.2],[x,.88,.2],[x,1.5,-1.6]])})}}});
  gruppe('decke',()=>{if(o.deckel)fl('putz',[a,b,c,d].map(q=>[q[0],e-.1,q[1]]))})}
const fas=(p,q,f)=>{const a=px(...p),b=px(...q),L=Math.hypot(b[0]-a[0],b[1]-a[1]);mit(pos(a[0],0,a[1],-Math.atan2(b[1]-a[1],b[0]-a[0])),()=>f(L))};
const tuerS=(x,y,w,h,g,f='sandhell')=>dekofenster(x,y,.02,0,w,h,{f,rund:.72,sp:1,g,nackt:1,k:.2}),leuchte=(x,y)=>box('eisen',x,y,.18,.3,.14,.25),
 bankh=(x,z)=>mit(pos(x,0,z),()=>{for(const k of[0,.14,.28])box('kante',0,.42,k-.14,1.5,.04,.1);for(const k of[.58,.74])box('kante',0,k,-.24,1.5,.1,.03);for(const s of[-.6,.6])box('eisen',s,0,-.05,.05,.8,.36);klotz(0,0,1.5,.5,0,1)});
const turm=(cx,cy,a,b,r,h,dach,m,F)=>{const[x,z]=px(cx,cy);mit(pos(x,0,z,r),()=>{const X=a/2,Z=b/2;for(const[u,v]of[[[-X,Z],[X,Z]],[[X,Z],[X,-Z]],[[X,-Z],[-X,-Z]],[[-X,-Z],[-X,Z]]])fl(m,[[u[0],-8,u[1]],[v[0],-8,v[1]],[v[0],h,v[1]],[u[0],h,u[1]]]);klotz(0,0,a,b,-1,4);dach(X,Z,h);for(let k=0;k<4;k++)mit(pos(0,0,0,k*PI/2),()=>{const d=(k%2?X:Z)+.02;for(const[s,y]of F||[[-1.7,h-2.6],[1.9,h-3.6],[-1.7,h-5.6],[1.9,h-7],[0,h-10.4],[-1,2]])dekofenster(s,y,d,0,.8,1.1,sh)})})};
const pyr=(prof)=>(X,Z,h)=>gruppe('dach',()=>{for(let i=0;i<prof.length-1;i++){const[a,p]=prof[i],[b,q]=prof[i+1];const E=(k,y)=>[[-X*k,y,Z*k],[X*k,y,Z*k],[X*k,y,-Z*k],[-X*k,y,-Z*k]],u=E(a,h+p),v=E(b,h+q);for(let j=0;j<4;j++)fl('schiefer',[u[j],u[(j+1)%4],v[(j+1)%4],v[j]])}});
function schalen(x,z,r){mit(pos(x,0,z,r),()=>{const S=[[.2,.455],[-.12,.45],[-.2,.5],[-.215,.7],[-.26,.88]];for(let i=0;i<4;i++){const[a,b]=S[i],[c,d]=S[i+1];fl('schwarz',[[-.21,b,a],[.21,b,a],[.21,d,c],[-.21,d,c]]);for(const s of[-1,1])fl('kante',[[s*.21,b,a],[s*.21,d,c],[s*.215,d-.016,c],[s*.215,b-.016,a]])}for(const s of[-1,1]){stab('chrom',[s*.15,.445,.14],[s*.21,.01,.22],.011);stab('chrom',[s*.15,.445,-.12],[s*.21,.01,-.25],.011)}})}
const innF=(x,z,r,w=1.1,h=1.7,y=.85)=>mit(pos(x,y,z,r),()=>{box('himmel',0,0,.01,w,h,.02);for(const s of[-1,1])box('rahmen',s*(w/2),-.05,.03,.09,h+.1,.09);box('rahmen',0,h,.03,w+.09,.09,.09);box('rahmen',0,0,.04,.06,h,.06);box('rahmen',0,h*.62,.04,w,.06,.06);box('rahmen',0,-.09,.12,w+.25,.07,.3)}),
 rahmenB=(m,x,y,z,r,w,h,g='gold')=>mit(pos(x,y,z,r),()=>{box(g,0,-h/2,0,w,h,.05);fl(m,[[-w/2+.06,-h/2+.06,.032],[w/2-.06,-h/2+.06,.032],[w/2-.06,h/2-.06,.032],[-w/2+.06,h/2-.06,.032]],E1)}),
 vitrine=(x,z,r,a,c,h,f)=>mit(pos(x,0,z,r),()=>{box('anthrazit',0,0,0,a,.75,c);mit(pos(0,.76,0),()=>{if(f)f()});gruppe('glas',()=>box('glas',0,.75,0,a-.02,h,c-.02));for(const i of[-1,1])for(const k of[-1,1])box('eisen',i*(a/2-.012),.75,k*(c/2-.012),.02,h,.02);klotz(0,0,a,c,0,1.5)});

/* ####### Abschnitt saal ####### */
if(teil('saal'))try{
/* =====================  RATSSAAL (gemessen)  ===================== */
mit(SAAL,()=>{
  fl('diele',[[A[0],0,A[1]],[D[0],0,D[1]],[C[0],0,C[1]],[B[0],0,B[1]]],[[0,0],[0,6.6],[7.5,6.8],[6.6,0]]);boden([A,B,C,D],0);boden([[2.97,.1],[4.21,.1],[4.21,-.6],[2.97,-.6]],0);boden([[8.36,.1],[9.36,.1],[9.36,-.6],[8.36,-.6]],0);
  const F=(s,w,h=1.52)=>({s,w,y:.82,h,r:.13,lm:'weiss',auf:fensterEin()});
  /* Eingangswand */
  wand(A,B,0,HM+.05,.5,'saalwand','treppwand',[{s:2.97,w:1.24,y:0,h:2.4,auf:tuerEin({zwei:1,auf:1,m:'dunkel',m2:'holz'}),lm:'dunkel'},{s:8.36,w:1,y:0,h:2.25,auf:tuerEin({m:'holz',auf:1.45}),lm:'holz'}],{bm:'dunkel'});
  /* Hofseite: 4 Fenster */
  wand(B,C,0,3.5,.65,'saalwand','bruch',[F(1.35,1.16),F(3.91,1.21),F(6.17,1.17),F(8.19,1.17)],{ea:.5,eb:.65});
  wand([rechtsX(zA),zA],[rechtsX(zB),zB],3.5,HM+.05,.65,'olive','bruch',[.18,.98,2.16,2.96].map(s=>({s,w:.72,y:4.05,h:1.05,lm:'olive',auf:fensterEin({amber:1,q:0,brett:0})})),{frei:1});
  /* Wand zur Wendeltreppe */
  wand(C,D,0,HM+.05,.65,'saalwand','bruch',[{s:12.85-6.85,w:.82,y:0,h:2.12,auf:tuerEin({m:'holz',auf:-1.5}),lm:'holz'}],{ea:.65,eb:.65,bm:'diele'});
  /* Talseite: 5 Fenster + Tür */
  wand(D,A,0,3.3,.65,'saalwand','bruch',[F(.37,1.14),F(1.91,1.14),{s:4.17,w:1.25,y:0,h:2.36,r:.13,fest:1,lm:'weiss',auf:(f,t)=>{fensterEin({q:.8,brett:0})(f,t);box('rahmen',0,0,-t+.14,f.w,.86,.08)}},F(5.77,1.14),F(8.07,1.14),F(9.62,1.14)],{ea:.65,eb:.5});
  /* Außen: Sandsteinrahmen */
  /* Säule 32 x 32 cm */
  const arm=(x,z,r,l=.56)=>mit(pos(x,0,z,r),()=>{const n=7;for(let i=0;i<n;i++){const a=i/n*PI/2,b=(i+1)/n*PI/2,p=t=>[.13+l*(1-Math.cos(t)),2.18+(HB-2.2)*Math.sin(t)];const[u,v]=p(a),[s,t]=p(b);for(const w of[-.06,.06])fl('mittel',[[u,v,w],[s,t,w],[s,HB,w],[u,HB,w]].map(q=>[q[0],q[1],q[2]]));fl('gold',[[u,v,.065],[s,t,.065],[s,t,-.065],[u,v,-.065]]);for(const w of[-.066,.066])fl('gold',[[u,v,w],[s,t,w],[s-.035,t+.035,w],[u-.035,v+.035,w]])}});
  const saeule=(x,z,lampe,nach,ost)=>{schatten(x,0,z,.95,.95);box('dunkel',x,0,z,.42,.2,.42);box('mittel',x,.2,z,.34,.74,.34);for(const[i,k]of[[-1,-1],[1,-1],[1,1],[-1,1]])box('mittel',x+i*.155,.2,z+k*.155,.07,.2,.07);
    box('holz',x,.94,z,.42,.34,.42);box('gold',x,.93,z,.43,.02,.43);box('gold',x,1.27,z,.43,.02,.43);for(let k=0;k<4;k++)mit(pos(x,0,z,k*PI/2),()=>{box('rot',0,.985,.211,.29,.25,.012);fl('mittel',[[-.08,1.2,.222],[-.09,1.1,.222],[0,1.0,.222],[.09,1.1,.222],[.08,1.2,.222]]);for(const s of[-1,1]){box('tuerkis',s*.13,1.55,.135,.022,.22,.03);box('orange',s*.13,1.77,.135,.022,.18,.03)}for(const[a,b]of[[0,.05],[-.035,-.01],[.035,-.01]])kugel('gold',a,2.09+b,.17,.03,1,6)});
    box('mittel',x,1.29,z,.29,.72,.29);box('mittel',x,2.01,z,.34,.14,.34);box('holz',x,2.15,z,.38,.05,.38);box('mittel',x,2.2,z,.26,HB-2.2,.26);
    for(const r of nach)arm(x,z,r);klotz(x,z,.42,.42,0,2.6);
    if(ost!==undefined){const s=ost;box('holz',x+s*.22,HB-.02,z,.34,.2,.2);dreh('dunkel',x+s*.2,HB+.18,z,[[.1,0],[.07,.05],[.08,.3],[.065,.62],[.1,.68]],10);for(const y of[.06,.32,.6])dreh('gold',x+s*.2,HB+.18+y,z,[[.085,0],[.095,.02],[.085,.04]],10);
      if(lampe){stab('eisen',[x+s*.33,HB,z],[x+s*.33,HB-.1,z],.02);dreh('eisen',x+s*.33,HB-.16,z,[[.03,.08],[.05,0]],8);kugel('birne',x+s*.33,HB-.24,z,.055,1.45,10)}}};
  zl.forEach((z,i)=>saeule(xl(z),z,i!==6,[PI/2,-PI/2,PI],1));zr.forEach((z,i)=>saeule(xr(z),z,i!==4,i===1?[-PI/2,PI/2,0]:[PI/2,-PI/2,0],-1));
  /* Wandpfeiler */
  for(const[x,z]of[[1.19,.06],[xl(11.2),untenZ(1.37)-.06],[9.95,.05],[xr(11.5),untenZ(10.1)-.06]]){box('mittel',x,0,z,.32,HB,.12);box('holz',x,.94,z,.4,.34,.16)}
  /* Balken mit vergoldeten Ringen */
  const balken=(fx,z0,z1,s)=>{const x=(fx(z0)+fx(z1))/2,r=Math.atan2(fx(z1)-fx(z0),z1-z0);box('holz',x,HB,(z0+z1)/2,.3,.09,z1-z0,r);box('dunkel',x+s*.05,HB+.09,(z0+z1)/2,.16,.13,z1-z0,r);for(let z=z0+.07;z<z1;z+=.13)box('gold',fx(z)+s*.135,HB+.105,z,.035,.1,.045);box('holz',x,HB+.22,(z0+z1)/2,.32,.06,z1-z0,r);
    /* Voute mit Wappenfeldern */gitter('decke',4,8,(u,v)=>{const a=v*PI/2,z=z0+(z1-z0)*u;return[fx(z)+s*(.14+.36*(1-Math.cos(a))),HB+.28+(HC-HB-.28)*Math.sin(a),z]},(u,v)=>[u*(z1-z0)/.9,v]);box('holz',x+s*.5,HC-.06,(z0+z1)/2,.2,.18,z1-z0,r)};
  balken(xl,0,11.3,1);balken(xr,0,zA,-1);balken(xr,zB,11.55,-1);
  /* freier Mittelteil Hofseite: nur Zierbalken an der Wand */
  box('holz',rechtsX(5.4)-.09,HB,(zA+zB)/2,.2,.09,zB-zA);for(let z=zA+.07;z<zB;z+=.13)box('gold',rechtsX(z)-.17,HB+.1,z,.035,.1,.045);box('dunkel',rechtsX(5.4)-.1,HB+.09,(zA+zB)/2,.14,.13,zB-zA);box('dunkel',rechtsX(5.4)-.14,HB+.24,(zA+zB)/2,.3,.42,zB-zA);for(let z=zA+.15;z<zB;z+=.24)box('holz',rechtsX(z)-.3,HB+.3,z,.08,.24,.1);box('holz',rechtsX(5.4)-.2,HB+.66,(zA+zB)/2,.42,.07,zB-zA);
  /* Büste */mit(pos(rechtsX(5.4)-.22,HB+.73,(zA+zB)/2,-PI/2),()=>{box('dunkel',0,-.12,0,.3,.2,.26);dreh('weiss',0,.08,0,[[.09,0],[.05,.05],[.2,.12],[.21,.2],[.07,.27],[.06,.33]],12);kugel('weiss',0,.44,0,.095,1.3,10)});
  /* Wappenschilde */
  const sch=(k,x,y,z,s,r)=>mit(pos(x,y,z).multiply(new Matrix4().makeRotationZ(s*.5)).multiply(new Matrix4().makeRotationY(s*PI/2)),()=>fl('schilde',[[-.17,-.17,0],[.17,-.17,0],[.17,.17,0],[-.17,.17,0]],[[k/7,0],[(k+1)/7,0],[(k+1)/7,1],[k/7,1]]));
  [[0,8.8],[1,7.05],[2,5.44],[3,3.82],[4,2.1]].forEach(([k,z])=>sch(k,xl(z)+.27,3.4,z,1));[[5,2],[6,8.8]].forEach(([k,z])=>sch(k,xr(z)-.27,3.4,z,-1));
  /* Decken */
  gruppe('decke',()=>{
    fl('decke',[[-.05,HA,0],[xl(0)+.16,HA,0],[xl(11.4)+.16,HA,11.4],[D[0],HA,D[1]+.2]]);for(let z=.4;z<11.2;z+=1.08)box('dunkel',(linksX(z)+xl(z))/2,HA-.069,z,xl(z)-linksX(z),.09,.14);
    for(const[a,b]of[[0,zA],[zB,11.6]]){fl('decke',[[xr(a)-.16,HA,a],[rechtsX(a)+.02,HA,a],[rechtsX(b)+.02,HA,b],[xr(b)-.16,HA,b]]);for(let z=a+.55;z<b-.2;z+=1.05)box('dunkel',(rechtsX(z)+xr(z))/2,HA-.069,z,rechtsX(z)-xr(z),.09,.14)}
    const yl=HC+.1,k1=CX-1.75,k2=CX+1.75;
    fl('decke',[[xl(0)+.45,yl,0],[xl(11.4)+.45,yl,11.5],[k1,HM,11.5],[k1,HM,0]]);
    for(const[a,b]of[[0,zA],[zB,11.6]])fl('decke',[[xr(a)-.45,yl,a],[xr(b)-.45,yl,b],[k2,HM,b],[k2,HM,a]]);
    fl('decke',[[k1,HM,0],[k1,HM,11.6],[k2,HM,11.6],[k2,HM,0]]);fl('decke',[[k2,HM,zA],[k2,HM,zB],[rechtsX(zB),HM,zB],[rechtsX(zA),HM,zA]]);
    for(const z of[zA,zB])fl('decke',[[xr(z)-.45,yl,z],[rechtsX(z),yl,z],[rechtsX(z),HM,z],[k2,HM,z]]),fl('decke',[[xr(z)-.6,HA-.05,z],[rechtsX(z),HA-.05,z],[rechtsX(z),yl+.02,z],[xr(z)-.45,yl+.02,z]]);
    const spar=(x0,y0,x1,y1,z)=>{const l=Math.hypot(x1-x0,y1-y0),r=Math.atan2(y1-y0,x1-x0);mit(pos(x0,y0,z).multiply(new Matrix4().makeRotationZ(r)),()=>{box('holz',l/2,-.13,0,l,.13,.17);box('dunkel',l/2,-.17,0,l,.05,.09)})};
    const zz=[.1,...zl,2.08,5.44,8.8].filter(z=>z<10.9).concat(11.3);
    for(const z of zz){spar(xl(z)+.45,yl,k1,HM,z);if(z<=zA||z>=zB)spar(xr(z)-.45,yl,k2,HM,z);const e=(z>zA&&z<zB)?rechtsX(z):k2;box('holz',(k1+e)/2,HM-.134,z,e-k1,.134,.17)}
    for(const x of[k1,k2])box('holz',x,HM-.17,5.7,.17,.17,11.4);for(const x of[k2+1.3,k2+2.6])box('holz',x,HM-.134,(zA+zB)/2,.15,.134,zB-zA)});
  /* Heizkörper */
  for(const[x,z,r]of[[.45,.12,0],[10.62,.12,0],[-.35,untenZ(-.35)-.12,PI],[10.75,untenZ(10.75)-.12,PI]])mit(pos(x,0,z,r),()=>{for(let i=0;i<13;i++)box('heizung',-.45+i*.075,.42,0,.05,2.05,.07);box('heizung',0,.42,-.03,1,2.05,.03)});
  /* Bilder, Tafeln, Uhr */
  const bild=(m,x,y,z,w,h,r,d=.06)=>mit(pos(x,y,z,r),()=>{box('dunkel',0,-h/2,0,w,h,d);fl(m,[[-w/2,-h/2,d/2+.006],[w/2,-h/2,d/2+.006],[w/2,h/2,d/2+.006],[-w/2,h/2,d/2+.006]],E1)});
  bild('tafel1',4.95,1.72,.04,.62,1.18,0);bild('portrait',6.28,1.68,.04,1.22,1.36,0);bild('tafel2',7.62,1.68,.04,.62,1.18,0);
  bild('bild',7.35,1.72,untenZ(7.35)-.05,1.22,1.62,PI);
  mit(pos(rechtsX(5.65)-.012,1.93,5.645,-PI/2),()=>fl('wappen',[[-.52,-.67,0],[.52,-.67,0],[.52,.67,0],[-.52,.67,0]],E1));
  /* Kronleuchter */
  mit(pos(CX,2.72,5.44),()=>{const R=.92,ecke=(k,r,y)=>[Math.cos(k*PI/3+.52)*r,y,Math.sin(k*PI/3+.52)*r];stab('eisen',[0,.6,0],[0,2.85,0],.025);
    dreh('eisen',0,0,0,[[.001,0],[.03,.05],[.02,.1],[.1,.16],[.02,.2]],10);dreh('laterne',0,.2,0,[[.06,0],[.14,.12],[.14,.42],[.1,.5]],6);dreh('eisen',0,.7,0,[[.02,0],[.2,.05],[.2,.1],[.06,.16]],10);
    for(let k=0;k<6;k++){const p=ecke(k,R,1.05),q=ecke(k+1,R,1.05),m=[(p[0]+q[0])/2,(p[2]+q[2])/2],l=Math.hypot(q[0]-p[0],q[2]-p[2]),r=-Math.atan2(q[2]-p[2],q[0]-p[0]);mit(pos(m[0],1.0,m[1],r),()=>{box('eisen',0,0,0,l,.05,.04);box('eisen',0,.22,0,l,.04,.04);box('rot',0,.05,0,l,.17,.015);for(let i=0;i<7;i++)mit(pos(-l/2+(i+.5)*l/7,.135,0),()=>{for(const z of[-.012,.012])box('gold',0,-.03,z,.06,.06,.006)})});
      stab('eisen',[p[0],.95,p[2]],[p[0],1.4,p[2]],.02);stab('eisen',[p[0],1.24,p[2]],ecke(k,.18,2.1),.014);stab('eisen',[p[0],1.0,p[2]],ecke(k,.14,.8),.016);
      const birne=(a,r,y,r0,y0)=>{const e=[Math.cos(a)*r,y,Math.sin(a)*r];stab('eisen',[Math.cos(a)*r0,y0,Math.sin(a)*r0],[e[0]*.97,y+.22,e[2]*.97],.011,5);stab('eisen',[e[0]*.97,y+.22,e[2]*.97],[e[0],y+.1,e[2]],.011,5);zyl('eisen',e[0],y+.06,e[2],.035,.04,8);kugel('glaskugel',e[0],y,e[2],.058,1.35,10)};
      const a=k*PI/3+.52;birne(a-.13,R+.3,1.2,R,1.3);birne(a+.13,R+.3,1.2,R,1.3);birne(a,R+.22,.92,R,1.05);birne(a+.52,.42,.62,.12,.8);if(k%2){birne(a,.4,1.95,.1,2.1)}birne(a+.52,.5,1.55,.15,1.75)}
    dreh('eisen',0,2.0,0,[[.05,0],[.15,.05],[.15,.28],[.05,.36]],6);dreh('gold',0,2.1,0,[[.152,0],[.152,.12]],6)});
  /* ----- Möbel aus dem Plan: baueBurg.moebel = [{t,x,y,w,l,a,n,alt,tuch}], x|y = Saalkoordinaten, a = Drehung in Grad ----- */
  mat('platzhalter',{color:'#4a8ec9',transparent:true,opacity:.38,roughness:.6});mat('klapp',{color:'#efece4',roughness:.5});
  const stuhl=(x,z,r)=>mit(pos(x,0,z,r),()=>{schatten(0,0,0,.75,.75);const S=[[.2,.455],[.17,.47],[-.12,.45],[-.19,.47],[-.22,.55],[-.215,.7],[-.27,.9]];for(let i=0;i<S.length-1;i++){const[a,b]=S[i],[c,d]=S[i+1],w=.21-(i>4?.015:0);fl('schwarz',[[-w,b,a],[w,b,a],[w,d,c],[-w,d,c]]);for(const s of[-1,1])fl('kante',[[s*w,b,a],[s*w,d,c],[s*(w+.004),d-.014,c-.004],[s*(w+.004),b-.014,a-.004]])}fl('kante',[[-.195,.9,-.27],[.195,.9,-.27],[.195,.905,-.285],[-.195,.905,-.285]]);
      for(const s of[-1,1]){stab('chrom',[s*.15,.445,.14],[s*.21,.015,.24],.011);stab('chrom',[s*.15,.445,-.12],[s*.21,.015,-.26],.011);stab('chrom',[s*.15,.445,.14],[s*.15,.445,-.12],.011,5)}});
  const sessel=(x,z,r)=>mit(pos(x,0,z,r),()=>{schatten(0,0,0,.8,.8);box('holz',0,.38,0,.45,.07,.45);box('polster',0,.44,0,.4,.05,.4);for(const a of[-.19,.19])for(const b of[-.19,.19])box('holz',a,0,b,.05,.4,.05);box('holz',0,.45,-.21,.45,.75,.05);box('polster',0,.55,-.185,.29,.55,.02);for(const a of[-.22,.22]){box('holz',a,.62,0,.05,.04,.42);box('holz',a,.4,.19,.05,.24,.05)}});
  /* Tafel und alte Holztische: Breite Bt entlang x, Länge L entlang z */
  const tafel=(Bt,L,tuch)=>{schatten(0,0,0,Bt+1,L+.9);box('mittel',0,.74,0,Bt,.06,L);if(tuch)box('gruentuch',0,.8,0,Bt-.26,.004,L-.26);box('holz',0,.57,0,Bt-.3,.17,L-.4);
    const n=Math.max(1,Math.round((L-1.1)/.65)+1);for(const s of[-1,1])for(let i=0;i<n;i++){const z=n>1?-L/2+.55+i*(L-1.1)/(n-1):0;box('mittel',s*(Bt/2-.145),.6,z,.02,.11,Math.min(.5,L*.5));kugel('gold',s*(Bt/2-.13),.655,z-.13,.014,1,5);kugel('gold',s*(Bt/2-.13),.655,z+.13,.014,1,5)}
    const fx=Math.min(.5,Math.max(.12,Bt/2-.27));for(const z of(L>3?[-L/2+.42,0,L/2-.42]:[-L/2+.32,L/2-.32])){for(const s of[-1,1])dreh('holz',s*fx,0,z,[[.1,0],[.1,.1],[.075,.13],[.09,.18],[.055,.22],[.055,.48],[.09,.52],[.07,.57]],12);box('dunkel',0,.1,z,fx*1.8,.1,.09);box('mittel',0,.2,z,.1,.37,.06)}box('dunkel',0,.12,0,.12,.07,Math.max(.2,L-.9));klotz(0,0,Bt,L,0,.9)};
  const altTisch=(a,c)=>{schatten(0,0,0,a+.5,c+.5);box('tisch',0,.72,0,a,.07,c);box('holz',0,.52,0,Math.max(.2,a-.18),.2,Math.max(.2,c-.17));for(const x of[-1,1])for(const z of[-1,1])dreh('dunkel',x*Math.max(.1,a/2-.26),0,z*Math.max(.1,c/2-.225),[[.05,0],[.08,.04],[.06,.1],[.13,.18],[.13,.26],[.07,.32],[.12,.38],[.12,.46],[.08,.52]],14);klotz(0,0,a,c,0,.9)};
  const klappTisch=(a,c)=>{schatten(0,0,0,a+.3,c+.3);box('klapp',0,.72,0,a,.03,c);box('anthrazit',0,.69,0,a-.04,.03,c-.04);const ix=Math.max(.04,a/2-.09),iz=Math.max(.04,c/2-.07);for(const x of[-ix,ix]){for(const z of[-iz,iz])box('schwarz',x,0,z,.035,.69,.035);box('schwarz',x,.1,0,.03,.03,iz*2)}klotz(0,0,a,c,0,.9)};
  const rundTisch=(a,c,alt)=>{schatten(0,0,0,a+.4,c+.4);const steh=!alt&&Math.max(a,c)<=.85,h=steh?1.08:.72;mit(new Matrix4().makeScale(a/1.2,1,c/1.2),()=>{dreh(alt?'tisch':'klapp',0,h,0,[[0,0],[.56,0],[.6,.03],[.6,.07],[0,.08]],28)});
    if(alt){dreh('dunkel',0,0,0,[[Math.min(a,c)*.35,0],[Math.min(a,c)*.35,.07],[0,.08]],10);for(const x of[-1,1])dreh('holz',x*a*.21,.07,0,[[.07,0],[.05,.08],[.06,.3],[.05,.55],[.08,.64]],10)}
    else{dreh('chrom',0,0,0,[[Math.min(a,c)*.32,0],[Math.min(a,c)*.3,.03],[.04,.05],[.035,h-.02],[.12,h]],16)}klotz(0,0,a*.8,c*.8,0,steh?1.2:.9)};
  const altBank=(l,b)=>{const h=.5;schatten(0,0,0,l+.4,b+.4);box('tisch',0,h-.05,0,l,.05,b);for(const s of[-1,1]){box('dunkel',s*(l/2-.28),.05,0,.07,h-.1,b*.5);box('dunkel',s*(l/2-.28),0,0,.09,.06,b*.85)}box('dunkel',0,h*.4,0,Math.max(.1,l-.6),.08,.05);klotz(0,0,l,b,0,h+.2)};
  const zeltBank=(l,b)=>{schatten(0,0,0,l+.3,b+.3);box('hellholz',0,.43,0,l,.035,b);for(const s of[-1,1]){const x=s*(l/2-.3);for(const z of[-b/2+.02,b/2-.02])box('gruen',x,0,z,.03,.43,.03);box('gruen',x,.2,0,.03,.03,b)}klotz(0,0,l,b,0,.65)};
  const fluegel=(a,c)=>{const kx=a/1.52,kz=c/1.94;schatten(0,0,0,a+1,c+.2);const U=[[-.76,.97],[.76,.97],[.76,.1],[.42,-.45],[.05,-.97],[-.76,-.97]].map(p=>[p[0]*kx,p[1]*kz]);for(let i=0;i<6;i++){const p=U[i],q=U[(i+1)%6];fl('schwarz',[[p[0],.6,p[1]],[q[0],.6,q[1]],[q[0],1.02,q[1]],[p[0],1.02,p[1]]]);sperr(...p,...q,0,1.2)}fl('schwarz',U.map(p=>[p[0],1.02,p[1]]));for(const[x,z]of[[-.6,.8],[.6,.8],[-.4,-.75]]){box('schwarz',x*kx,.06,z*kz,.11,.56,.11);box('eisen',x*kx,0,z*kz,.16,.06,.16)}};
  const uhr=(a,c)=>{box('holz',0,0,0,a,2.2,c);box('mittel',0,2.2,0,a+.12,.09,c+.06);box('mittel',0,0,.02,a+.08,.14,c+.04);fl('uhr',[[-a/2,.12,c/2+.005],[a/2,.12,c/2+.005],[a/2,2.18,c/2+.005],[-a/2,2.18,c/2+.005]],E1);klotz(0,0,a+.03,c+.02,0,2)};
  const Ml=Array.isArray(baueBurg.moebel)?baueBurg.moebel:(()=>{const L=[{t:'tisch',x:6.2,y:6.05,w:1.54,l:5.63,a:1.7,tuch:1,alt:1}],k=Math.cos(-.03),q=Math.sin(-.03);for(let i=0;i<9;i++){const z=-2.52+i*.63;for(const sd of[-1,1])L.push({t:'stuhl',x:6.2+sd*1.12*k+z*q,y:6.05-sd*1.12*q+z*k,w:.45,l:.5,a:sd<0?-88.3:91.7})}return L})();
  for(const m of Ml){if(!m||![m.x,m.y,m.w,m.l,m.a].every(Number.isFinite))continue;let r=-m.a*PI/180;const w=m.w,l=m.l,alt=!!(m.alt||m.tuch);
    if(m.t==='stuhl'){stuhl(m.x,m.y,r);klotz(m.x,m.y,.3,.3,0,.9,r)}
    else if(m.t==='sessel'){sessel(m.x,m.y,r);klotz(m.x,m.y,.4,.4,0,.9,r)}
    else if(m.t==='uhr'){if(Math.sin(r)*(5.2-m.x)+Math.cos(r)*(5.7-m.y)<0)r+=PI;mit(pos(m.x,0,m.y,r),()=>uhr(w,l))}
    else{const quer=w>l;mit(pos(m.x,0,m.y,r),()=>{
      if(m.t==='tisch'){if(alt&&m.tuch)quer?mit(pos(0,0,0,PI/2),()=>tafel(l,w,1)):tafel(w,l,1);else if(alt)altTisch(w,l);else klappTisch(w,l)}
      else if(m.t==='rund')rundTisch(w,l,alt);
      else if(m.t==='bank'){if(alt)quer?altBank(w,l):mit(pos(0,0,0,PI/2),()=>altBank(l,w));else quer?zeltBank(w,l):mit(pos(0,0,0,PI/2),()=>zeltBank(l,w))}
      else if(m.t==='fluegel')fluegel(w,l);
      else{box('platzhalter',0,0,0,w,1,l);klotz(0,0,w,l,0,1)}})}}
});
/* --- Verzeichnis: Sprungziele, Raum, Maße --- */
mit(SAAL,()=>{
  raum('Ratssaal','gemessen',[[-1.7,-.3],[11.5,-.3],[11.6,11.9],[-1.9,11.4]],-.5,3,{hell:.62,belichtung:1,lampen:[[3.2,2.9,5.6,13],[8.2,2.9,3,9],[8.2,2.9,8.8,9]],ort:'Ratssaal',karte:'#e8b64c'});
  ort('Ratssaal',[9.1,0,9.3],[2.2,1.25,1.2],'Gemessen: 11,15 m und 11,59 m, Mitte 5,58 m hoch');
  ort('Wappenseite',[2.6,0,5.4],[11,2.1,5.5],'Vier Fenster zum Hof');
  const y=.06,g=(a,b,x,h=y)=>mass([a[0],h,a[1]],[b[0],h,b[1]],x),v=(x,z,h0,h1,q)=>mass([x,h0,z],[x,h1,z],q);
  g(A,B,'11,15 m');g(B,C,'11,59 m');g(C,D,'12,85 m');g(D,A,'11,23 m');
  v(3.9,5.9,0,5.576,'5,58 m');v(.25,5.5,0,2.946,'2,95 m');v(xl(5.44),5.44,0,2.806,'2,81 m');
  const q=(a,b,x)=>g([xl(a),a],[xl(b),b],x,.1),r=(a,b,x)=>g([xr(a),a],[xr(b),b],x,.1);
  q(zl[0]+.16,zl[1]-.16,'2,23 m');q(zl[2]+.16,zl[3]-.16,'2,00 m');q(zl[4]+.16,zl[5]-.16,'2,23 m');
  r(zr[0]+.16,zr[1]-.16,'2,24 m');r(zr[1]+.16,zr[2]-.16,'3,91 m');r(zr[2]+.16,zr[3]-.16,'2,25 m');
  g([2.97,.02],[4.21,.02],'1,24 m',2.45);g([8.36,.02],[9.36,.02],'1,00 m',2.32);
});

}catch(e){teilFehler('saal',e)}finally{G='raum';T=new Matrix4();stack.length=0}
/* ####### Abschnitt treppenhaus ####### */
if(teil('treppenhaus'))try{
/* =====================  TREPPENHAUS (Geländer gemessen, Rest nach Foto) ===================== */
mit(SAAL,()=>{const Hx=-HF,ob=3.3,o={fuss:-HF,frei:0};
  const schm=[0,1,2,3,4].map(i=>({s:.75+i*1.42,w:.52,y:.95,h:1.25,r:.1,auf:fensterEin({q:0,k:.05})}));
  wand([0,-.5],[0,zS],Hx,ob,.65,'treppwand','bruch',schm,o);
  const nische=y=>({s:3,w:1.8,y,h:1.95,r:.22,lm:'treppwand'});
  wand([0,zS],[5.2,zS],-HF,-4.4,.3,'treppwand',null,[nische(-6.6)],o);wand([0,zS],[5.2,zS],-4.4,0,.3,'treppwand',null,[],o);
  wand([0,zS],[5.2,zS],0,ob,.6,'treppwand','bruch',[{s:.1,w:.88,y:.1,h:2.05,r:.12,lm:'treppwand',auf:tuerEin({m:'dunkel',auf:-1.5,rahmen:0})},{s:3.0,w:1.05,y:.95,h:1.75,lm:'treppwand',auf:fensterEin({q:.66})}],o);
  });
mit(SAAL,()=>{
  /* gerundete Ecke + Westwand */
  const n=10;for(let i=0;i<n;i++){const a=-PI/2+i/n*PI/2,b=-PI/2+(i+1)/n*PI/2,p=[5.2+Math.cos(a)*1.8,-6.2+Math.sin(a)*1.8],q=[5.2+Math.cos(b)*1.8,-6.2+Math.sin(b)*1.8];wand(p,q,-HF,3.3,.3,'treppwand',null,[],{fuss:-HF})}
  wand([xi,-6.2],[xi,-.5],-HF,3.3,.3,'treppwand',null,[{s:4.15,w:1.2,y:-HF,h:2.2,r:.25,lm:'putz'}],{fuss:-HF,bm:'stein'});
  gruppe('decke',()=>fl('weiss',[[0,3.2,-.5],[0,3.2,zS],[xi,3.2,zS],[xi,3.2,-.5]]));
  /* Wand unter dem Saal */
  wand([0,-.5],[xi,-.5],-HF,0,.1,'treppwand',null,[{s:1.0,w:1.2,y:-4.4,h:2.25,lm:'dunkel'}],{fuss:-HF});mit(pos(1.6,-4.4,-.62),()=>{for(const x of[-.68,.68])box('dunkel',x,0,0,.14,2.35,.08);box('dunkel',0,2.25,0,1.5,.16,.1)});
  const steps=13,dz=3.8/steps,dh=2.2/steps;
  for(const T0 of[0,-4.4]){const y=T0;
    /* Geschossböden: Streifen am Saal + Gang an der Talseite */
    for(const P of[[[0,-.5],[xi,-.5],[xi,-2.4],[0,-2.4]],[[0,-2.4],[2.1,-2.4],[2.1,zS],[0,zS]]]){fl('fliese',P.map(p=>[p[0],y,p[1]]).reverse());fl('weiss',P.map(p=>[p[0],y-.3,p[1]]));boden(P,y)}
    box('granit',(2.1+xi)/2,y-.3,-2.43,xi-2.1,.31,.12);box('granit',2.13,y-.3,-5.2,.12,.31,5.6);
    for(const[a,b,c,d]of[[0,-.5,xi,-.85],[1.75,-2.05,xi,-2.4],[0,zS+.35,2.1,zS]])fl('bord',[[a,y+.004,b],[c,y+.004,b],[c,y+.004,d],[a,y+.004,d]],[[a/.7,b<d?0:1],[c/.7,b<d?0:1],[c/.7,b<d?1:0],[a/.7,b<d?1:0]]);for(const[a,c]of[[0,.35],[2.1,1.75]])fl('bord',[[a,y+.005,-2.4],[a,y+.005,zS],[c,y+.005,zS],[c,y+.005,-2.4]],[[0,1],[8,1],[8,0],[0,0]]);
    /* Läufe */
    for(let i=0;i<steps;i++){box('granit',5.7,y-dh*(i+1)-.02,-2.4-dz*(i+.5),2.6,dh+.02,dz+.03);box('granit',3.2,y-2.2-dh*(i+1)-.02,-6.2+dz*(i+.5),2.2,dh+.02,dz+.03);box('kantd',5.7,y-dh*(i+1)-.012,-2.4-dz*(i+1)-.018,2.58,dh*.72,.012);box('kantd',3.2,y-2.2-dh*(i+1)-.012,-6.2+dz*(i+1)+.018,2.18,dh*.72,.012);box('kantd',5.7,y-dh*i-.016,-2.4-dz*(i+1)+.012,2.58,.018,.05);box('kantd',3.2,y-2.2-dh*i-.016,-6.2+dz*(i+1)-.012,2.18,.018,.05)}
    fl('weiss',[[4.4,y-.26,-2.4],[xi,y-.26,-2.4],[xi,y-2.46,-6.2],[4.4,y-2.46,-6.2]]);fl('weiss',[[2.1,y-2.46,-6.2],[4.3,y-2.46,-6.2],[4.3,y-4.4,-2.7],[2.1,y-4.4,-2.7]]);
    boden([[4.4,-2.38],[xi,-2.38],[xi,-6.22],[4.4,-6.22]],(x,z)=>y+Math.max(-2.2,Math.min(0,(z+2.4)/3.8*2.2)));boden([[2.1,-2.38],[4.35,-2.38],[4.35,-6.22],[2.1,-6.22]],(x,z)=>y-2.2-Math.max(0,Math.min(2.2,(z+6.2)/3.8*2.2)));
    /* Zwischenpodest */
    const Z=[[2.1,-6.2],[xi,-6.2],[xi,zS],[2.1,zS]];fl('fliese',Z.map(p=>[p[0],y-2.2,p[1]]).reverse());fl('weiss',Z.map(p=>[p[0],y-2.45,p[1]]));boden(Z,y-2.2);box('granit',4.5,y-2.46,-6.24,4.8,.27,.1);
    if(T0){/* WC-Nische 1,80 breit mit Fenster, Tür links */
    mit(pos(0,y-2.2,0),()=>{fl('fliese',[[3,0,zS],[4.8,0,zS],[4.8,0,-9.7],[3,0,-9.7]]);boden([[3,zS+.02],[4.8,zS+.02],[4.8,-9.7],[3,-9.7]],0);
      wand([3,-9.7],[4.8,-9.7],0,2.9,.3,'treppwand','bruch',[{s:.3,w:1.2,y:.85,h:1.55,r:.35,sp:1,auf:fensterEin({q:.55})}]);wand([4.8,-9.7],[4.8,zS],0,2.9,.2,'treppwand',null);wand([3,zS],[3,-9.7],0,2.9,.2,'treppwand',null,[{s:.35,w:.85,y:0,h:2.02,auf:tuerEin({m:'dunkel',auf:-1.5,g:.07}),lm:'dunkel'}]);fl('weiss',[[3,2.88,zS],[4.8,2.88,zS],[4.8,2.88,-9.7],[3,2.88,-9.7]]);
      for(let i=0;i<14;i++)box('weiss',4.7,.25,-9.3+i*.06,.1,1.7,.045);
      /* WC */const a=1.05,b=2.8,c=-9.75,d=-8.1;fl('mosaik',[[a,.005,d],[3,.005,d],[3,.005,c],[a,.005,c]]);boden([[a,d],[3.02,d],[3.02,c],[a,c]],0);
      wand([a,c],[b,c],0,2.15,.1,'putz',null);wand([b,d],[a,d],0,2.15,.1,'putz',null);wand([a,d],[a,c],0,2.15,.1,'putz','bruch');fl('weiss',[[a,2.15,d],[b,2.15,d],[b,2.15,c],[a,2.15,c]]);
      box('kachel',a+.95,0,c+.08,1.8,1.15,.16);box('chrom',a+1.05,1.2,c+.03,1.3,.85,.02);mit(pos(a+.5,0,c+.42),()=>{mit(new Matrix4().makeScale(.75,1,1),()=>{dreh('keramik',0,.18,0,[[.08,0],[.2,.12],[.25,.22],[.25,.25],[0,.26]],18);dreh('weiss',0,.44,0,[[.255,0],[.255,.025],[0,.035]],18)});box('keramik',0,.2,-.2,.22,.2,.2);box('weiss',0,.92,-.25,.24,.17,.02)});
      mit(pos(a+1.35,0,c+.36),()=>{dreh('keramik',0,.68,0,[[.1,0],[.22,.08],[.25,.17],[.21,.17],[.1,.08],[0,.07]],18);stab('chrom',[0,.68,0],[0,.45,0],.02);stab('chrom',[0,.45,0],[0,.45,-.2],.02);stab('chrom',[0,.85,-.2],[0,.97,-.08],.02)});box('sandhell',a+.13,0,d-.35,.2,.5,.35)});
    /* Schilder WC 30 x 11 cm */mit(pos(2.6,y-.62,zS+.012),()=>fl(T0?'wcd':'wch',[[-.1275,-.0575,0],[.1275,-.0575,0],[.1275,.0575,0],[-.1275,.0575,0]],E1));mit(pos(5.0,y-.62,zS+.012),()=>fl(T0?'wcd':'wch',[[-.15,-.055,0],[.15,-.055,0],[.15,.055,0],[-.15,.055,0]],E1));
    }else{for(const[m,x,w,h]of[['b2',3.1,.95,.7],['b3',4.6,.75,.95]])mit(pos(x,y-.75,zS+.03),()=>{box('dunkel',0,-h/2,0,w,h,.05);fl(m,[[-w/2+.05,-h/2+.05,.032],[w/2-.05,-h/2+.05,.032],[w/2-.05,h/2-.05,.032],[-w/2+.05,h/2-.05,.032]],E1)})}
    /* Geländer: oben 2,17 m + 4,50 m, Läufe je ca. 5 m */
    if(!T0)gel([2.1,y,-2.4],[2.1,y,-6.9]);if(!T0)gel([2.1,y,-2.4],[4.27,y,-2.4]);gel([4.35,y,-2.4],[4.35,y-2.2,-6.2]);gel([4.35,y-2.2,-6.2],[4.35,y-4.4,-2.4]);
    if(!T0){sperr(2.1,-2.4,2.1,-6.9,y-.2,y+1.1);sperr(2.1,-6.9,2.1,zS,y-.2,y+1.1)}
    {const u=y-4.4,ob=y-.3;wand([2.1,-2.4],[2.1,zS],u,ob,.22,'treppwand',null,[{s:3.75,w:.95,y:u+2.9,h:.7,r:.3,lm:'putz'}],{fuss:u});wand([1.88,zS],[1.88,-2.4],u,ob,.02,'treppwand',null,[{s:.9,w:.95,y:u+2.9,h:.7,r:.3,lm:'putz'}],{fuss:u,frei:1});wand([0,-2.4],[2.1,-2.4],u,ob,.22,'treppwand',null,[{s:.3,w:1.4,y:u,h:1.75,r:1.0,sp:1,lm:'treppwand'}],{fuss:u});wand([2.1,-2.62],[0,-2.62],u,ob,.02,'treppwand',null,[{s:.4,w:1.4,y:u,h:1.75,r:1.0,sp:1,lm:'treppwand'}],{fuss:u,frei:1})}if(!T0)sperr(2.1,-2.4,4.3,-2.4,y-.2,y+1.1);sperr(4.37,-2.7,4.37,-6.1,y-2.6,y+.6);if(!T0)gel([2.1,y,-6.9],[2.1,y,zS]);
  }
  /* Erdgeschoss */
  const E=[[0,-.5],[xi,-.5],[xi,zS],[0,zS]];fl('fliese',E.map(p=>[p[0],-HF+.012,p[1]]).reverse());boden(E,-HF);
  box('mittel',.35,-HF+.38,-4.5,.45,.05,1.6);box('mittel',.12,-HF+.43,-4.5,.05,.5,1.6);for(const z of[-5.1,-3.9])box('dunkel',.35,-HF,z,.4,.38,.06);
  /* Ausgang zum Hof */
  fl('stein',[[xi,-HF+.005,-2.05],[xi,-HF+.005,-.85],[12,-HF+.005,-.85],[12,-HF+.005,-2.05]].reverse());boden([[xi-.05,-2.05],[12.2,-2.05],[12.2,-.85],[xi-.05,-.85]],-HF);wand([xi+.3,-2.05],[11.8,-2.05],-HF,-HF+2.5,.1,'putz',null);wand([11.8,-.85],[xi+.3,-.85],-HF,-HF+2.5,.1,'putz',null);fl('putz',[[xi,-HF+2.45,-2.05],[12,-HF+2.45,-2.05],[12,-HF+2.45,-.85],[xi,-HF+2.45,-.85]]);
  /* Garderobe, Stapelstühle, Bilder */
  mit(pos(1.0,0,-1.1,0),()=>{for(const x of[-.7,.7])stab('eisen',[x,0,0],[x,1.6,0],.018);stab('eisen',[-.75,1.6,0],[.75,1.6,0],.018);for(let i=0;i<11;i++)stab('hellholz',[-.6+i*.12,1.42,-.2],[-.6+i*.12,1.42,.2],.012,5);klotz(0,0,1.5,.4,0,1.6)});
  for(const z of[-3.7,-4.5,-5.3])mit(pos(.35,0,z,PI/2),()=>{for(let i=0;i<7;i++){box('schwarz',0,.45+i*.07,0,.42,.015,.42);box('schwarz',0,.5+i*.07,-.22,.42,.42,.02)}for(const x of[-.18,.18])for(const s of[-.2,.2])stab('chrom',[x,0,s],[x,.95,s],.011);klotz(0,0,.45,.5,0,1.2)});
  const bild=(m,x,y,z,w,h,r)=>mit(pos(x,y,z,r),()=>{box('dunkel',0,-h/2,0,w,h,.05);fl(m,[[-w/2+.05,-h/2+.05,.032],[w/2-.05,-h/2+.05,.032],[w/2-.05,h/2-.05,.032],[-w/2+.05,h/2-.05,.032]],E1)});
  bild('b4',xi-.05,.75,-4,1.1,1.5,-PI/2);bild('b2',xi-.05,-3,-3.4,.8,.6,-PI/2);bild('b1',xi-.05,-7.0,-4.6,.9,.7,-PI/2);bild('b3',2.2,-6.7,-.55,1.2,.8,PI);bild('b1',3.6,-6.7,-.55,.7,.9,PI);bild('b2',5.2,-2.6,-.55,1.1,.75,PI);bild('b3',4,-2.5,-.55,.6,.45,PI);bild('b1',2.9,-2.7,-.55,.8,.6,PI);bild('b2',.05,-7,-6.4,.9,.7,PI/2);bild('b1',.05,-2.6,-3.4,.9,.6,PI/2);bild('b3',.05,-2.6,-4.8,.7,.9,PI/2);
  for(const y of[2.7,-1.7,-6.1])mit(pos(1.2,y,-2),()=>{stab('chrom',[-.15,0,0],[.15,0,0],.012);kugel('birne',-.17,-.03,0,.045);kugel('birne',.17,-.03,0,.045);stab('chrom',[0,0,0],[0,.45,0],.006)});
  /* ----- Balkon am Bergfried ----- */
  const Bk=[],r0=[.95,-11.2];for(let i=0;i<=9;i++){const a=PI+ .25 + i/9*1.35;Bk.push([1.4+Math.cos(a)*3.0,-8.5+Math.sin(a)*2.9])}
  const fb=[[1.0,-8.55],[-.68,-8.55],...Bk.slice(1),[2.6,-11.6],[2.6,-9.95],[1.0,-9.95]];const zent=[.2,-9.7];for(let i=0;i<fb.length;i++){const p=fb[i],q=fb[(i+1)%fb.length];fl('stein',[[zent[0],.1,zent[1]],[q[0],.1,q[1]],[p[0],.1,p[1]]]);fl('sand',[[zent[0],-.35,zent[1]],[p[0],-.35,p[1]],[q[0],-.35,q[1]]]);fl('sand',[[p[0],-.35,p[1]],[q[0],-.35,q[1]],[q[0],.1,q[1]],[p[0],.1,p[1]]])}
  boden(fb.concat([[1.0,-7.9],[.05,-7.9]]).slice(0),.1);boden([[.05,-7.85],[1.05,-7.85],[1.05,-9.2],[.05,-9.2]],.1);
  const bru=[[-.68,-8.55],...Bk.slice(1),[2.6,-11.6]];for(let i=0;i<bru.length-1;i++)bruest(bru[i],bru[i+1],.1);
  gruppe('dach',()=>{fl('schiefer',fb.map(p=>[p[0]*1.08,2.75,p[1]+(p[1]<-9?-.25:0)]))});stern(1.6,2.1,-10.3,.42,'kante');
});
/* --- Verzeichnis --- */
mit(SAAL,()=>{
  const P=[[-.1,-.3],[7.1,-.3],[7.1,-8.1],[-.1,-8.1]],L={hell:.8,belichtung:.95,lampen:[[1.1,2.6,-2,6],[4,-1.2,-5,7],[3.5,-5.6,-3,7]],karte:'#c98672'};
  raum('Treppenhaus oben','Geländer gemessen, Rest geschätzt',P,-1.5,1,{...L,ort:'Treppenhaus oben'});
  raum('Zwischenpodest oben','geschätzt',P,-3.6,-1.5,{...L,ort:'Treppenhaus oben'});
  raum('1. Stock','geschätzt',P,-6,-3.6,{...L,ort:'Treppe unten'});
  raum('Zwischenpodest unten','geschätzt',P,-8,-6,{...L,ort:'Treppe unten'});
  raum('Erdgeschoss','geschätzt',P,-9.5,-8,{...L,ort:'Treppe unten'});
  raum('Ausgang zum Hof','geschätzt',[[7.1,-3],[12.2,-3],[12.2,0],[7.1,0]],-9.5,-7,{...L,ort:'Treppe unten'});
  raum('WC Damen','geschätzt nach Fotos',[[1,-8.1],[5,-8.1],[5,-10],[1,-10]],-7.5,-5.5,{...L,ort:'WC',prio:1});
  raum('Balkon','geschätzt nach Fotos',[[-2.5,-8.1],[2.7,-8.1],[2.7,-12.3],[-2.5,-12.3]],-.5,1,{ort:'Balkon',prio:1});
  ort('Treppenhaus oben',[1.1,0,-1.4],[6.2,-.1,-7.6],'Geländer 2,17 m und 4,50 m gemessen, Rest geschätzt');
  ort('Treppe unten',[1.0,-8.8,-6.9],[4.6,-6.6,-2.2],'Geschätzt nach Fotos');
  ort('WC',[2.75,-6.6,-8.75],[1.2,-5.9,-9.6],'Geschätzt nach Fotos');
  ort('Balkon',[.62,.1,-8.9],[-14,-3,-14],'Am Bergfried, geschätzt nach Fotos');
  mass([2.1,1,-2.4],[2.1,1,-6.9],'4,50 m');mass([2.1,1,-2.4],[4.27,1,-2.4],'2,17 m');
});

}catch(e){teilFehler('treppenhaus',e)}finally{G='raum';T=new Matrix4();stack.length=0}
/* ####### Abschnitt kueche ####### */
if(teil('kueche'))try{
/* =====================  KÜCHE neben dem Treppenhaus (Lage und Maße geschätzt nach Fotos)  ===================== */
mat('kgelb',{color:'#e2a614',roughness:.5});mat('kstahl',{color:'#b8bdc1',roughness:.32,metalness:.75});mat('kplatte',{color:'#5f5b55',roughness:.55});
mat('buche',{color:'#d9b784',roughness:.6});mat('kwand',{color:'#efe8d6',roughness:.9});mat('klapp2',{color:'#efece4',roughness:.5});
mit(SAAL,()=>{const x0=7.3,x1=11.15,z0=-.5,z1=-5.6,h=3.0;
  /* Boden, Decke, Wände (innen liegt rechts von a->b) */
  fl('diele',[[x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0]],[[0,0],[0,3.2],[2.4,3.2],[2.4,0]]);boden([[x0,z0+.03],[x1,z0+.03],[x1,z1],[x0,z1]],0);
  gruppe('decke',()=>fl('weiss',[[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]]));
  wand([x0,z0],[x0,z1],0,h,.3,'kwand',null);
  wand([x0,z1],[x1,z1],0,h,.4,'kwand','bruch');
  wand([x1,z1],[x1,z0],0,h,.5,'kwand','bruch',[.55,2.0,3.45].map(s=>({s,w:1.1,y:.85,h:1.5,r:.08,lm:'kwand',auf:fensterEin()})));
  fl('kwand',[[x0,2.25,z0-.006],[x1,2.25,z0-.006],[x1,h,z0-.006],[x0,h,z0-.006]]);
  for(const[a,b]of[[x0,8.36],[9.36,x1]])fl('kwand',[[a,0,z0-.006],[b,0,z0-.006],[b,2.25,z0-.006],[a,2.25,z0-.006]]);
  box('dunkel',(x0+x1)/2,0,z1+.012,x1-x0,.1,.02);box('dunkel',x0+.012,0,(z0+z1)/2,.02,.1,z0-z1);
  /* Heizkörper unter den Fenstern */
  for(const z of[z1+1.1,z1+2.55,z1+4.0])mit(pos(x1-.06,0,z,-PI/2),()=>{for(let i=0;i<11;i++)box('heizung',-.4+i*.08,.12,0,.055,.6,.08)});

  /* ---- Küchenzeile an der Nordwand: Kühlschrank, Hochschrank, Unterschränke mit Backofen und Spüle, Spülmaschine ---- */
  const zf=z1+.6,zm=z1+.3;let x=x0+.05;
  const griffS=(gx,gy,hh=.16)=>box('chrom',gx,gy,zf+.03,.014,hh,.014),griffW=(gx,gy,b=.16)=>box('chrom',gx,gy,zf+.03,b,.014,.014),fuge=(gx,gy,b,hh)=>box('anthrazit',gx,gy,zf+.001,b,hh,.004);
  box('kplatte',x+.575,0,zm-.02,1.15,.1,.56);box('kgelb',x+.3,.1,zm,.6,1.36,.6);box('kgelb',x+.875,.1,zm,.55,1.36,.6);box('kplatte',x+.575,1.46,zm,1.16,.03,.6);
  fuge(x+.3,1.0,.6,.006);fuge(x+.6,.1,.006,1.36);griffS(x+.55,1.1);griffS(x+.55,.7);griffS(x+.67,.8,.2);
  box('kstahl',x+.82,1.49,zm,.48,.28,.36);box('schwarz',x+.75,1.52,zm+.181,.3,.2,.004);box('buche',x+.3,1.49,zm,.42,.2,.32);box('klapp2',x+.3,1.69,zm,.4,.16,.3);
  x+=1.15;
  box('kplatte',x+1.1,0,zm-.02,2.2,.1,.56);box('kgelb',x+.5,.1,zm,1.0,.78,.6);box('kgelb',x+1.9,.1,zm,.6,.78,.6);
  fuge(x+.5,.72,1.0,.006);griffW(x+.5,.8,.22);griffS(x+.93,.45);fuge(x+1.0,.1,.006,.78);griffS(x+1.67,.45);
  box('kstahl',x+1.3,.1,zm,.6,.78,.6);box('schwarz',x+1.3,.16,zf+.002,.54,.5,.006);box('kstahl',x+1.3,.6,zf+.02,.46,.02,.03);box('schwarz',x+1.3,.72,zf+.002,.56,.13,.006);for(const k of[-.2,-.1,.1,.2])zyl('kstahl',x+1.3+k,.785,zf+.005,.016,.02,8);
  box('kstahl',x+2.5,0,zm,.6,.86,.6);box('anthrazit',x+2.5,.72,zf+.002,.58,.12,.004);box('chrom',x+2.5,.66,zf+.03,.44,.02,.02);
  box('kplatte',x+1.4,.88,zm+.01,2.82,.04,.63);box('kwand',x+1.4,.92,z1+.01,2.82,.5,.012);
  box('schwarz',x+1.3,.92,zm,.56,.008,.5);box('kstahl',x+1.92,.915,zm+.02,.48,.01,.4);box('anthrazit',x+1.92,.9,zm+.02,.4,.02,.32);
  stab('chrom',[x+1.92,.92,zm-.19],[x+1.92,1.32,zm-.19],.012);stab('chrom',[x+1.92,1.32,zm-.19],[x+1.92,1.28,zm-.04],.012);
  for(const k of[.18,.42]){box('schwarz',x+k,.92,zm-.08,.19,.3,.22);box('anthrazit',x+k,.92,zm+.06,.13,.14,.12)}
  dreh('schwarz',x+.78,.92,zm-.06,[[.07,0],[.075,.17],[.05,.2],[0,.2]],10);
  for(const k of[2.28,2.52,2.76])dreh('kstahl',x+k,.92,zm-.08,[[.11,0],[.11,.3],[.1,.34],[.04,.37],[0,.37]],14);
  box('gruen',x+2.1,.92,z1+.05,.3,.4,.015);box('hellholz',x+2.33,.92,z1+.06,.24,.34,.018);
  klotz((x0+x1)/2,zm,x1-x0-.06,.64,0,1.6);

  /* ---- Zwei Buchenschränke für Gläser und Geschirr an der Wand zum Treppenhaus ---- */
  for(const zc of[-2.75,-3.8])mit(pos(x0+.24,0,zc,PI/2),()=>{box('buche',0,0,0,1.0,2.28,.46);for(const q of[-.25,.25]){box('anthrazit',q+(q<0?.25:-.25)*.99,.5,.231,.004,1.76,.004)}box('anthrazit',0,.49,.231,1.0,.004,.004);box('anthrazit',0,.07,.231,1.0,.004,.004);
    for(const q of[-.04,.04])box('schwarz',q,1.2,.24,.012,.16,.02);dreh('kstahl',0,.32,.235,[[.016,0],[.016,.01],[0,.01]],8);box('schwarz',0,.2,.245,.18,.025,.02);klotz(0,0,1.0,.48,0,2.2)});

  /* ---- Wagen mit den Klapptischen an der Südwand ---- */
  mit(pos(x0+.5,0,-1.3),()=>{box('schwarz',0,.12,0,.78,.05,1.5);for(const a of[-.32,.32])for(const b of[-.62,.62])zyl('anthrazit',a,0,b,.05,.1,8);
    for(let i=0;i<9;i++){box('klapp2',-.32+i*.08,.17,0,.03,.78,1.6);box('schwarz',-.32+i*.08+.025,.24,0,.02,.6,.04)}
    for(const b of[-.72,.72]){box('schwarz',-.38,.17,b,.03,1.0,.03);box('schwarz',.38,.17,b,.03,1.0,.03)}stab('schwarz',[-.38,1.15,-.72],[-.38,1.15,.72],.014);klotz(0,0,.86,1.66,0,1.3)});

  /* ---- Gestapelte Stühle vor den Fenstern ---- */
  const schale=(y,z,beine)=>{const S=[[.2,.455],[.17,.47],[-.12,.45],[-.19,.47],[-.22,.55],[-.215,.7],[-.27,.9]];for(let i=0;i<S.length-1;i++){const[a,b]=S[i],[c,d]=S[i+1],w=.21-(i>4?.015:0);fl('schwarz',[[-w,b+y,a+z],[w,b+y,a+z],[w,d+y,c+z],[-w,d+y,c+z]]);for(const s of[-1,1])fl('kante',[[s*w,b+y,a+z],[s*w,d+y,c+z],[s*(w+.004),d+y-.014,c+z-.004],[s*(w+.004),b+y-.014,a+z-.004]])}
    for(const s of[-1,1]){stab('chrom',[s*.15,.445+y,.14+z],[s*.21,.015+y,.24+z],.011,5);if(beine)stab('chrom',[s*.15,.445+y,-.12+z],[s*.21,.015+y,-.26+z],.011,5)}};
  for(let k=0;k<7;k++)mit(pos(x1-.42,0,-1.0-k*.6,-PI/2),()=>{schatten(0,0,0,.7,.7);const n=k%3===1?6:8;for(let i=0;i<n;i++)schale(i*.052,-i*.028,i===0)});
  klotz(x1-.42,-2.8,.62,4.3,0,1.5);

  raum('Küche','nach Fotos geschätzt',[[x0,z0+.1],[x1,z0+.1],[x1,z1],[x0,z1]],-.5,3,{hell:.78,belichtung:1,lampen:[[9.2,2.7,-3,7]],ort:'Küche',karte:'#d9a514'});
  ort('Küche',[9.0,0,-1.5],[8.6,1.1,-5.5],'Lage und Maße nach Fotos geschätzt');
});

}catch(e){teilFehler('kueche',e)}finally{G='raum';T=new Matrix4();stack.length=0}
/* ---------- Netze erzeugen ---------- */
const gr={};let tri=0;for(const k in batches){const[g,m]=k.split('|'),b=batches[k];if(!b.i.length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));q.setIndex(b.i);tri+=b.i.length/3;const o=new THREE.Mesh(q,M[m]);o.name=g+'_'+m;const nos=['glas','schatten'].includes(m);o.castShadow=!nos&&g!=='umfeld';o.receiveShadow=!nos&&m!=='rasen';if(m==='schatten')o.renderOrder=1;if(!gr[g]){gr[g]=new THREE.Group();gr[g].name=g;root.add(gr[g])}gr[g].add(o)}
return{umr,root,gr,M,floors,segs,innen,SAAL,VT,HF,tri,px,orte,raeume,masse,fehler,OBERHOF,UNTERHOF}}

