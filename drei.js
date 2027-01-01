/* Ratssaal in 3D.
   Liest das Aufmaß aus window.RATSSAAL (steht in index.html) und zeigt die Möbel des Planers.
   Saal: gemessen. Treppenhaus: Geländer 2,17 m und 4,50 m gemessen, Rest geschätzt. Küche: nach Fotos geschätzt. */
(function(){
'use strict';
const T=window.THREE,R=window.RATSSAAL;
if(!T||!R)return;
const{A,B,C,D,WAENDE,SAEULEN,ZA,ZB,xl,xr,untenY,rechtsX,FL}=R;
const H=3.2, PI=Math.PI, rad=g=>g*PI/180;
const TX=7, TZ=-8, KX0=7.3, KX1=11.8, KZ=-6;          /* Treppenhaus bis x=7, z=-8; Küche daneben */

/* ---------- Netze aus vielen Quadern zusammensetzen ---------- */
function Bau(){this.p=[];this.n=[];this.uv=[];this.i=[]}
Bau.prototype.nimm=function(g,uvH){const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,o=this.p.length/3;
  for(let k=0;k<P.count;k++){this.p.push(P.getX(k),P.getY(k),P.getZ(k));this.n.push(N.getX(k),N.getY(k),N.getZ(k));
    if(uvH)this.uv.push((P.getX(k)+P.getZ(k))*.5,P.getY(k)/uvH);else if(U)this.uv.push(U.getX(k),U.getY(k));else this.uv.push(0,0)}
  if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(g.index.getX(k)+o);else for(let k=0;k<P.count;k++)this.i.push(o+k);
  g.dispose();return this};
Bau.prototype.box=function(cx,cy,cz,sx,sy,sz,ry,uvH){const g=new T.BoxGeometry(sx,sy,sz);if(ry)g.rotateY(ry);g.translate(cx,cy,cz);return this.nimm(g,uvH)};
Bau.prototype.zyl=function(cx,cy,cz,r,h,sx,sz){const g=new T.CylinderGeometry(r,r,h,24);if(sx||sz)g.scale(sx||1,1,sz||1);g.translate(cx,cy,cz);return this.nimm(g)};
Bau.prototype.geo=function(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setIndex(this.i);return g};
Bau.prototype.netz=function(mat,ohneSchatten){const m=new T.Mesh(this.geo(),mat);m.castShadow=!ohneSchatten;m.receiveShadow=true;return m};

/* Wandstück von a nach b (Grundriss x|z), Dicke t nach außen n, Höhe h0..h1, mit Öffnungen {s,w,y0,y1} */
function wandstueck(bau,a,b,t,n,h0,h1,oe,uvH){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],w=Math.atan2(-u[1],u[0]);
  const st=(s0,s1,y0,y1)=>{if(s1-s0<.005||y1-y0<.005)return;const m=(s0+s1)/2;bau.box(a[0]+u[0]*m+n[0]*t/2,(y0+y1)/2,a[1]+u[1]*m+n[1]*t/2,s1-s0,y1-y0,t,w,uvH)};
  let s=0;for(const o of (oe||[]).slice().sort((x,y)=>x.s-y.s)){st(s,o.s,h0,h1);st(o.s,o.s+o.w,h0,Math.max(h0,o.y0));st(o.s,o.s+o.w,o.y1,h1);s=o.s+o.w}st(s,L,h0,h1);return{u,w,L}}

/* ---------- Farben und gemalte Flächen ---------- */
const lam=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
function leinwand(b,h,mal){const k=document.createElement('canvas');k.width=b;k.height=h;mal(k.getContext('2d'),b,h);const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;if('colorSpace'in t)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function dielen(){return leinwand(256,256,(g,b,h)=>{let s=7;const z=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<8;i++){const v=z();g.fillStyle='rgb('+(118+v*34|0)+','+(78+v*24|0)+','+(48+v*16|0)+')';g.fillRect(i*32,0,32,h);g.fillStyle='rgba(40,22,10,.55)';g.fillRect(i*32,0,1.5,h);g.fillRect(i*32,z()*h|0,32,1.5)}})}
function streifen(){return leinwand(8,320,(g,b,h)=>{const y=m=>h-m/H*h,f=(m0,m1,c)=>{g.fillStyle=c;g.fillRect(0,y(m1),b,y(m0)-y(m1)+1)};
  f(0,H,'#dcbc78');f(0,.16,'#4a3122');f(.16,.7,'#c9a462');f(.7,.76,'#8b5a3a');f(1.18,1.36,'#8b5a3a');f(1.36,1.4,'#e9d29a');f(2.0,2.16,'#8b5a3a');f(2.16,2.2,'#e9d29a');f(2.95,3.02,'#8b5a3a')})}
let M=null;
function materialien(){const d=dielen();d.repeat.set(1/1.6,1/1.6);
  M={boden:lam(0xffffff,{map:d}),saal:lam(0xffffff,{map:streifen()}),fuss:lam(0x3a2a20),putz:lam(0xe9e3d3),kueche:lam(0xe8dfc9),fliese:lam(0xcfc9bb),granit:lam(0x9a9a96),
    holz:lam(0x8a5a32),holzd:lam(0x4e3220),holzh:lam(0xd6b684),buche:lam(0xd9b98a),tuch:lam(0x4f7358),weiss:lam(0xf1efe8),schwarz:lam(0x1d2126),chrom:lam(0xb9c0c6),
    gelb:lam(0xe2a913),stahl:lam(0xaab0b4),arbeits:lam(0x6f6a62),gruen:lam(0x2f5a43),husse:lam(0x5a6670),gold:lam(0xc7a03c),rot:lam(0x9c2f2b),
    glas:lam(0xa9cfe2,{transparent:true,opacity:.42,depthWrite:false}),frei:lam(0x4a8ec9,{transparent:true,opacity:.35,depthWrite:false})}}

/* ---------- Szene ---------- */
let ren,sz,kam,licht,moebelGruppe,waende=[],flaeche,wartet=false,teile={};
const blick={t:new T.Vector3(5.1,.5,5.5),az:.3,po:.8,d:26};
const ORTE={saal:{t:[5.1,.5,5.5],az:.3,po:.8,k:1},oben:{t:[5.1,0,3.2],az:0,po:.02,k:1.15},treppe:{t:[3.6,-1.2,-4.2],az:-2.45,po:.86,k:.62},kueche:{t:[9.5,.4,-3.2],az:2.5,po:.82,k:.5}};

function wandGruppe(n,m){const g=new T.Group();g.userData={n,m};sz.add(g);waende.push(g);return g}
function fenster(bau,glas,a,u,n,t,o){const mx=a[0]+u[0]*(o.s+o.w/2)+n[0]*t/2,mz=a[1]+u[1]*(o.s+o.w/2)+n[1]*t/2,w=Math.atan2(-u[1],u[0]),h=o.y1-o.y0,my=(o.y0+o.y1)/2;
  glas.box(mx,my,mz,o.w,h,.02,w);
  for(const dy of[-h/2+.03,h/2-.03,h*.18])bau.box(mx,my+dy,mz,o.w,.06,.08,w);
  for(const dx of[-o.w/2+.03,0,o.w/2-.03])bau.box(mx+u[0]*dx,my,mz+u[1]*dx,.06,h,.08,w)}
function tuerblatt(bau,h0,dir,b,h,y0){const w=Math.atan2(-dir[1],dir[0]);bau.box(h0[0]+dir[0]*b/2,(y0||0)+h/2,h0[1]+dir[1]*b/2,b,h,.05,w)}

function baueSaal(){
  /* Boden als 25 cm dicke Platte mit Dielenbild */
  const f=new T.Shape();[A,B,C,D].forEach((p,i)=>i?f.lineTo(p[0],-p[1]):f.moveTo(p[0],-p[1]));
  const g=new T.ExtrudeGeometry(f,{depth:.25,bevelEnabled:false});g.rotateX(-PI/2);g.translate(0,-.25,0);
  const boden=new T.Mesh(g,[M.boden,M.fuss]);boden.receiveShadow=true;sz.add(boden);
  /* Wände */
  WAENDE.forEach((Wd,i)=>{const{a,b,u,n,t}=Wd,e0=WAENDE[(i+3)%4].t,e1=WAENDE[(i+1)%4].t,a2=[a[0]-u[0]*e0,a[1]-u[1]*e0],b2=[b[0]+u[0]*e1,b[1]+u[1]*e1];
    const oe=Wd.oe.map(o=>{const tuer=o.art!=='fenster'||o.hoch;return{s:o.s+e0,w:o.w,y0:tuer?0:.82,y1:tuer?(o.art==='doppel'?2.4:o.hoch?2.36:2.2):2.34,o}});
    const sockel=new Bau();wandstueck(sockel,a2,b2,t,n,-.25,.1);sz.add(sockel.netz(M.fuss));
    const gr=wandGruppe(n,[(a[0]+b[0])/2,(a[1]+b[1])/2]),wb=new Bau(),rb=new Bau(),gb=new Bau(),tb=new Bau();
    wandstueck(wb,a2,b2,t,n,.1,H,oe,H);
    for(const q of oe){const o=q.o;if(o.art==='fenster'){fenster(rb,gb,a2,u,n,t,q);if(o.hoch){const mx=a2[0]+u[0]*(q.s+q.w/2)+n[0]*t/2,mz=a2[1]+u[1]*(q.s+q.w/2)+n[1]*t/2;tb.box(mx,.45,mz,q.w,.9,.06,Math.atan2(-u[1],u[0]))}continue}
      const aus=o.auf>0,seite=aus?n:[-n[0],-n[1]],p1=[a2[0]+u[0]*q.s+(aus?n[0]*t:0),a2[1]+u[1]*q.s+(aus?n[1]*t:0)],p2=[p1[0]+u[0]*q.w,p1[1]+u[1]*q.w],k=Math.cos(1.25),s=Math.sin(1.25);
      if(o.art==='doppel'){tuerblatt(tb,p1,[u[0]*k+seite[0]*s,u[1]*k+seite[1]*s],q.w/2,q.y1-.04);tuerblatt(tb,p2,[-u[0]*k+seite[0]*s,-u[1]*k+seite[1]*s],q.w/2,q.y1-.04)}
      else tuerblatt(tb,p1,[u[0]*k+seite[0]*s,u[1]*k+seite[1]*s],q.w,q.y1-.04)}
    gr.add(wb.netz(M.saal));if(rb.p.length)gr.add(rb.netz(M.holzd));if(tb.p.length)gr.add(tb.netz(M.holzd));if(gb.p.length){const m=gb.netz(M.glas,true);m.receiveShadow=false;gr.add(m)}
    /* Wappen an der Hofseite, Gemälde an der Wand zur Wendeltreppe */
    if(i===1){const z=5.645,x=rechtsX(z)-.03,s=new Bau().box(x,1.93,z,.04,1.34,1.04),r=new Bau().box(x-.02,2.32,z,.04,.42,.7);gr.add(s.netz(M.gold,true));gr.add(r.netz(M.rot,true))}
    if(i===2){const x=7.35,z=untenY(x)-.04,w=Math.atan2(-u[1],u[0]);gr.add(new Bau().box(x,1.72,z,1.36,1.76,.05,w).netz(M.gold,true));gr.add(new Bau().box(x,1.72,z-.02,1.16,1.56,.05,w).netz(M.holzd,true))}
  });
  /* Säulen und Längsbalken */
  const s=new Bau(),d=new Bau();
  for(const[x,z]of SAEULEN){d.box(x,.1,z,.42,.2,.42);s.box(x,1.5,z,.32,2.6,.32);d.box(x,1.1,z,.4,.34,.4);d.box(x,2.83,z,.44,.14,.44)}
  const balken=(fx,z0,z1)=>{const x0=fx(z0),x1=fx(z1),L=Math.hypot(x1-x0,z1-z0);d.box((x0+x1)/2,2.98,(z0+z1)/2,L,.16,.26,Math.atan2(-(z1-z0),x1-x0))};
  balken(xl,0,11.3);balken(xr,0,ZA);balken(xr,ZB,11.55);
  sz.add(s.netz(M.holz));sz.add(d.netz(M.holzd));
}

function baueTreppenhaus(){
  const boden=new Bau(),stufe=new Bau(),gel=new Bau(),unten=new Bau();
  boden.box(TX/2,-.15,-1.45,TX,.3,1.9);boden.box(1.05,-.15,(-2.4+TZ)/2,2.1,.3,-TZ-2.4);       /* Streifen am Saal, Gang an der Talseite */
  boden.box((2.1+TX)/2,-2.2-.125,(-6.2+TZ)/2,TX-2.1,.25,-TZ-6.2);                              /* Zwischenpodest */
  unten.box(TX/2,-4.5,(TZ-.5)/2,TX,.2,-TZ-.5);                                                   /* 1. Stock */
  const n=13,dz=3.8/n,dh=2.2/n;
  for(let i=0;i<n;i++){stufe.box(5.7,-dh*(i+1)-.14,-2.4-dz*(i+.5),2.6,.28,dz+.02);stufe.box(3.2,-2.2-dh*(i+1)-.14,-6.2+dz*(i+.5),2.2,.28,dz+.02)}
  /* Geländer: 4,50 m und 2,17 m gemessen */
  const lauf=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),w=Math.atan2(-(z1-z0),x1-x0),k=Math.max(2,Math.round(L/.14));gel.box((x0+x1)/2,1.0,(z0+z1)/2,L,.06,.07,w);gel.box((x0+x1)/2,.08,(z0+z1)/2,L,.04,.05,w);for(let i=0;i<=k;i++)gel.box(x0+(x1-x0)*i/k,.54,z0+(z1-z0)*i/k,.022,.9,.022)};
  lauf(2.1,-2.4,2.1,-6.9);lauf(2.1,-2.4,4.27,-2.4);
  sz.add(boden.netz(M.fliese));sz.add(stufe.netz(M.granit));sz.add(unten.netz(M.fliese));sz.add(gel.netz(M.gruen));
  /* Wände: Talseite mit fünf Schlitzfenstern, Nordwand, Wand zur Küche */
  const sockel=new Bau();
  const wand=(a,b,t,nrm,oe,h0)=>{const gr=wandGruppe(nrm,[(a[0]+b[0])/2,(a[1]+b[1])/2]),wb=new Bau(),rb=new Bau(),gb=new Bau(),r=wandstueck(wb,a,b,t,nrm,.1,H,oe);
    wandstueck(sockel,a,b,t,nrm,h0,.1);for(const o of oe||[])if(o.y0>0)fenster(rb,gb,a,r.u,nrm,t,o);
    gr.add(wb.netz(M.putz));if(rb.p.length)gr.add(rb.netz(M.holzd));if(gb.p.length){const m=gb.netz(M.glas,true);m.receiveShadow=false;gr.add(m)}return gr};
  wand([0,-.5],[0,TZ-.4],.65,[-1,0],[0,1,2,3,4].map(i=>({s:.75+i*1.42,w:.52,y0:.95,y1:2.2})),-4.6);
  wand([-.65,TZ],[TX+.3,TZ],.4,[0,-1],[{s:.75,w:.88,y0:0,y1:2.05},{s:3.65,w:1.05,y0:.95,y1:2.7}],-4.6);
  wand([TX,-.5],[TX,TZ],.3,[1,0],[],-4.6);
  sockel.box(TX/2,-2.35,-.25,TX,4.5,.5);                                                         /* Wand unter dem Saal */
  sz.add(sockel.netz(M.putz));
}

function baueKueche(){
  const boden=new Bau().box((KX0+KX1)/2,-.125,(KZ-.5)/2,KX1-KX0,.25,-KZ-.5,0,0);sz.add(boden.netz(M.holz));
  const sockel=new Bau();
  const wand=(a,b,t,nrm,oe)=>{const gr=wandGruppe(nrm,[(a[0]+b[0])/2,(a[1]+b[1])/2]),wb=new Bau(),rb=new Bau(),gb=new Bau(),r=wandstueck(wb,a,b,t,nrm,.1,H,oe);
    wandstueck(sockel,a,b,t,nrm,-.25,.1);for(const o of oe||[])fenster(rb,gb,a,r.u,nrm,t,o);
    gr.add(wb.netz(M.kueche));if(rb.p.length)gr.add(rb.netz(M.holzd));if(gb.p.length){const m=gb.netz(M.glas,true);m.receiveShadow=false;gr.add(m)}};
  wand([KX0,KZ],[KX1+.5,KZ],.4,[0,-1],[]);
  wand([KX1,KZ],[KX1,-.5],.5,[1,0],[.7,2.3,3.9].map(s=>({s,w:1.0,y0:.85,y1:2.25})));
  sz.add(sockel.netz(M.fuss));
  /* Küchenzeile an der Nordwand: Kühlschrank, Hochschrank, Unterschränke mit Herd und Spüle, Spülmaschine */
  const z=KZ+.32,gelb=new Bau(),stahl=new Bau(),ap=new Bau(),dunkel=new Bau(),buche=new Bau(),weiss=new Bau(),schwarz=new Bau(),chrom=new Bau();
  let x=KX0+.25;
  gelb.box(x+.6,.75,z,1.2,1.5,.6);stahl.box(x+.85,1.66,z,.5,.28,.38);x+=1.2;               /* Kühl- und Hochschrank, Mikrowelle */
  gelb.box(x+1.2,.44,z,2.4,.88,.6);ap.box(x+1.5,.9,z,3.0,.04,.62);dunkel.box(x+1.2,.5,z+.31,.58,.6,.02);dunkel.box(x+1.2,.925,z,.56,.01,.5);   /* Unterschränke, Platte, Backofen, Kochfeld */
  stahl.box(x+2.0,.925,z,.5,.012,.4);stahl.box(x+2.7,.43,z,.6,.86,.6);                         /* Spüle, Spülmaschine */
  for(const dx of[.3,.55])dunkel.box(x+dx,1.08,z-.05,.18,.3,.22);stahl.box(x+1.75,1.1,z-.08,.2,.36,.2);stahl.box(x+2.45,1.1,z-.08,.2,.36,.2);   /* Kaffeemaschinen, Heißwasserbehälter */
  /* Zwei Buchenschränke für Gläser und Geschirr an der Wand zum Treppenhaus */
  for(const zs of[-2.1,-3.15])buche.box(KX0+.27,1.1,zs,.5,2.2,1.0);
  /* Gestapelte Stühle und der Wagen mit den Klapptischen vor den Fenstern */
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){const sx=KX1-.5-j*.6,sz2=-4.6+i*.62;schwarz.box(sx,.95,sz2,.45,1.0,.5);chrom.box(sx,.24,sz2,.42,.46,.46)}
  weiss.box(KX1-.75,.75,-1.55,.8,1.1,1.7);schwarz.box(KX1-.75,.14,-1.55,.84,.1,1.74);
  for(const[b,m]of[[gelb,M.gelb],[stahl,M.stahl],[ap,M.arbeits],[dunkel,M.schwarz],[buche,M.buche],[weiss,M.weiss],[schwarz,M.schwarz],[chrom,M.chrom]])sz.add(b.netz(m));
}

function schild(text,x,y,z){const k=document.createElement('canvas');k.width=512;k.height=112;const g=k.getContext('2d');g.font='600 54px "IBM Plex Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  const b=Math.min(500,g.measureText(text).width+56);g.fillStyle='rgba(22,29,36,.82)';g.fillRect(256-b/2,10,b,92);g.fillStyle='#fff';g.fillText(text,256,58);
  const t=new T.CanvasTexture(k);if('colorSpace'in t)t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(4.4,.96,1);s.position.set(x,y,z);s.renderOrder=20;sz.add(s);return s}

/* ---------- Möbel aus dem Plan ---------- */
function stuhlTeile(){if(teile.stuhl)return teile.stuhl;const s=new Bau(),l=new Bau();s.box(0,.45,.02,.42,.03,.42);s.box(0,.69,-.215,.42,.46,.03);for(const x of[-.18,.18])for(const z of[-.17,.19])l.box(x,.22,z,.022,.44,.022);
  return teile.stuhl={s:s.geo(),l:l.geo()}}
function sesselTeil(){if(teile.sessel)return teile.sessel;const b=new Bau();b.box(0,.42,0,.5,.08,.5);b.box(0,.78,-.22,.5,.66,.06);for(const x of[-.22,.22]){b.box(x,.6,.02,.06,.06,.44);for(const z of[-.21,.21])b.box(x,.3,z,.06,.6,.06)}return teile.sessel=b.geo()}
function netz(geo,mat,geteilt){const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.userData.geteilt=!!geteilt;return m}
function moebelStueck(m){const g=new T.Group(),w=m.w,l=m.l,alt=!!(m.alt||m.tuch);g.position.set(m.x,0,m.y);g.rotation.y=-rad(m.a);
  if(m.t==='stuhl'){const t=stuhlTeile();g.add(netz(t.s,M.schwarz,1),netz(t.l,M.chrom,1));g.scale.set(w/.45,1,l/.5)}
  else if(m.t==='sessel'){g.add(netz(sesselTeil(),M.holzd,1));g.scale.set(w/.5,1,l/.5);const p=new Bau().box(0,.47,.01,.4,.04,.4).box(0,.8,-.185,.34,.5,.02);g.add(netz(p.geo(),M.rot))}
  else if(m.t==='tisch'){const b=new Bau();
    if(alt){b.box(0,.77,0,w,.07,l).box(0,.64,0,Math.max(.1,w-.24),.18,Math.max(.1,l-.24));const ix=Math.max(.05,w/2-.2),iz=Math.max(.05,l/2-.3);for(const x of[-ix,ix])for(const z of(l>3.5?[-iz,0,iz]:[-iz,iz]))b.box(x,.275,z,.14,.55,.14);g.add(netz(b.geo(),M.holzd));
      if(m.tuch)g.add(netz(new Bau().box(0,.812,0,Math.max(.1,w-.26),.012,Math.max(.1,l-.26)).geo(),M.tuch))}
    else{b.box(0,.74,0,w,.035,l);g.add(netz(b.geo(),M.weiss));const f=new Bau(),ix=Math.max(.03,w/2-.07),iz=Math.max(.03,l/2-.07);for(const x of[-ix,ix])for(const z of[-iz,iz])f.box(x,.36,z,.04,.72,.04);g.add(netz(f.geo(),M.schwarz))}}
  else if(m.t==='rund'){const steh=!alt&&Math.max(w,l)<=.85,h=steh?1.1:.75,b=new Bau().zyl(0,h,0,1,.045,w/2,l/2);g.add(netz(b.geo(),alt?M.holzd:M.weiss));
    const f=new Bau().zyl(0,h/2,0,.05,h,1,1).zyl(0,.02,0,Math.min(w,l)*.3,.04,1,1);g.add(netz(f.geo(),alt?M.holzd:M.schwarz))}
  else if(m.t==='bank'){const b=new Bau().box(0,.45,0,w,.05,l);const lang=w>=l,e=(lang?w:l)/2-.25;for(const s of[-e,e])lang?b.box(s,.215,0,.06,.43,l*.8):b.box(0,.215,s,w*.8,.43,.06);g.add(netz(b.geo(),alt?M.holzd:M.holzh))}
  else if(m.t==='fluegel'){const f=new T.Shape();FL.forEach((p,i)=>i?f.lineTo(p[0]*w,-p[1]*l):f.moveTo(p[0]*w,-p[1]*l));const e=new T.ExtrudeGeometry(f,{depth:.38,bevelEnabled:false});e.rotateX(-PI/2);e.translate(0,.66,0);g.add(netz(new Bau().nimm(e).geo(),M.husse));
    const b=new Bau();for(const[x,z]of[[-.38,.38],[.38,.38],[-.25,-.38]])b.box(x*w,.33,z*l,.1,.66,.1);g.add(netz(b.geo(),M.schwarz))}
  else if(m.t==='uhr'){g.add(netz(new Bau().box(0,1.12,0,w,2.24,l).box(0,2.28,0,w+.1,.1,l+.06).geo(),M.holz));g.add(netz(new Bau().box(0,1.82,l/2+.006,.3,.3,.012).geo(),M.weiss))}
  else g.add(netz(new Bau().box(0,.5,0,w,1,l).geo(),M.frei));
  return g}
function setzeMoebel(liste){if(!sz)return;if(moebelGruppe){moebelGruppe.traverse(o=>{if(o.isMesh&&!o.userData.geteilt)o.geometry.dispose()});sz.remove(moebelGruppe)}
  moebelGruppe=new T.Group();for(const m of liste||[])try{moebelGruppe.add(moebelStueck(m))}catch(e){}sz.add(moebelGruppe);male()}

/* ---------- Kamera und Bedienung ---------- */
function stelle(){const s=Math.sin(blick.po);kam.position.set(blick.t.x+blick.d*s*Math.sin(blick.az),blick.t.y+blick.d*Math.cos(blick.po),blick.t.z+blick.d*s*Math.cos(blick.az));kam.lookAt(blick.t);
  for(const g of waende){const n=g.userData.n,m=g.userData.m;g.visible=(kam.position.x-m[0])*n[0]+(kam.position.z-m[1])*n[1]<0}}
function male(){if(wartet||!ren)return;wartet=true;requestAnimationFrame(()=>{wartet=false;stelle();ren.render(sz,kam)})}
function passAbstand(k){const a=kam.aspect,hf=2*Math.atan(Math.tan(rad(kam.fov/2))*a),b=17.5/(2*Math.tan(hf/2)),h=17/(2*Math.tan(rad(kam.fov/2)));return Math.max(9,Math.min(70,Math.max(b,h)*1.16*(k||1)))}
function groesse(){if(!ren)return;const el=ren.domElement.parentElement,b=Math.max(50,el.clientWidth),h=Math.max(50,el.clientHeight);ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.setSize(b,h,false);kam.aspect=b/h;kam.updateProjectionMatrix();if(blick.frisch)blick.d=passAbstand(blick.k);male()}
function ort(name){const o=ORTE[name]||ORTE.saal;blick.t.set(o.t[0],o.t[1],o.t[2]);blick.az=o.az;blick.po=o.po;blick.k=o.k;blick.frisch=true;blick.d=passAbstand(o.k);male()}
function zoom(f){blick.d=Math.max(4,Math.min(80,blick.d/f));blick.frisch=false;male()}
function schiebe(dx,dy){const k=blick.d*.0016,c=Math.cos(blick.az),s=Math.sin(blick.az);blick.t.x+=(-dx*c-dy*s)*k;blick.t.z+=(dx*s-dy*c)*k;blick.t.x=Math.max(-4,Math.min(14,blick.t.x));blick.t.z=Math.max(-10,Math.min(14,blick.t.z))}
function bedienung(el){const Z=new Map();let alt=null;
  const mitte=()=>{const[a,b]=[...Z.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}};
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}Z.set(e.pointerId,{x:e.clientX,y:e.clientY,schieb:e.button===2||e.shiftKey});alt=Z.size===2?mitte():null});
  el.addEventListener('pointermove',e=>{const p=Z.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;blick.frisch=false;
    if(Z.size===1){if(p.schieb)schiebe(dx,dy);else{blick.az-=dx*.006;blick.po=Math.max(.02,Math.min(1.38,blick.po-dy*.005))}}
    else if(Z.size===2){const m=mitte();if(alt){blick.d=Math.max(4,Math.min(80,blick.d*alt.d/m.d));schiebe(m.x-alt.x,m.y-alt.y)}alt=m}
    male()});
  const weg=e=>{Z.delete(e.pointerId);alt=null};el.addEventListener('pointerup',weg);el.addEventListener('pointercancel',weg);
  el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)))},{passive:false});
  el.addEventListener('contextmenu',e=>e.preventDefault())}

function hintergrund(farbe){if(ren){ren.setClearColor(new T.Color(farbe||'#e4e8eb'),1);male()}}
function start(leinwandEl,opt){if(ren)return true;
  try{ren=new T.WebGLRenderer({canvas:leinwandEl,antialias:true,powerPreference:'high-performance'})}catch(e){ren=null;return false}
  if('outputColorSpace'in ren)ren.outputColorSpace=T.SRGBColorSpace;
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  sz=new T.Scene();kam=new T.PerspectiveCamera(38,1,.5,200);
  sz.add(new T.HemisphereLight(0xffffff,0x9a8a74,2.3));
  licht=new T.DirectionalLight(0xfff1d8,2.4);licht.position.set(-9,22,13);licht.target.position.set(5,0,2.5);licht.castShadow=true;
  const k=licht.shadow.camera;k.left=-15;k.right=15;k.top=16;k.bottom=-16;k.near=2;k.far=60;licht.shadow.mapSize.set(2048,2048);licht.shadow.bias=-.0006;licht.shadow.normalBias=.03;
  sz.add(licht,licht.target);
  materialien();baueSaal();baueTreppenhaus();baueKueche();
  schild('Ratssaal',5.1,3.9,5.6);schild('Treppenhaus',3.5,3.9,-4.4);schild('Küche',9.6,3.9,-3.3);
  bedienung(leinwandEl);hintergrund(opt&&opt.farbe);blick.frisch=true;blick.k=1;groesse();
  return true}

window.Ratssaal3D={start,moebel:setzeMoebel,groesse,zoom,ort,hintergrund,male};
})();
