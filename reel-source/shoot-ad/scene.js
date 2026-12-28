import * as T from 'three';
const W=1000,H=960;
const cv=document.getElementById('c');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const S=new T.Scene();S.fog=new T.Fog(0x2a3566,60,230);
const cam=new T.PerspectiveCamera(58,W/H,.05,1200);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,mix=(a,b,t)=>a+(b-a)*t;
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,...o});
const E=(c,i=1.5)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i});
const C={gold:0xd9a441,navy:0x0b1f4d,sky:0x28a0dc,white:0xfff6e8,coral:0xf0604d,red:0xc4152c,mari:0xff9a1f};
const mesh=(g,m,p,par=S,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,s=40)=>new T.CylinderGeometry(a,b,h,s),sph=(r,s=24)=>new T.SphereGeometry(r,s,s*.7|0);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// sky
S.add(new T.Mesh(new T.SphereGeometry(400,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 p;void main(){float h=normalize(p).y;vec3 a=vec3(1.,.62,.28),b=vec3(.62,.30,.42),c=vec3(.12,.17,.42),d=vec3(.02,.05,.17);
vec3 k=mix(a,b,smoothstep(-.02,.10,h));k=mix(k,c,smoothstep(.07,.26,h));k=mix(k,d,smoothstep(.22,.65,h));gl_FragColor=vec4(k,1.);}`})));
// lights
S.add(new T.HemisphereLight(0x8fa6ff,0x4a3030,1.15));
const sun=new T.DirectionalLight(0xffb56b,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;S.add(sun,sun.target);
const glowT=tex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const glow=(c,s,p,par=S,op=.8)=>{const o=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));o.scale.setScalar(s);o.position.set(...p);par.add(o);return o};
// centres
const B=V(0,0,0),Wd=V(72,0,-22),O=V(144,0,0);const sets=[B,Wd,O];
// ground + roads
const gt=tex(256,256,(g)=>{g.fillStyle='#1d2747';g.fillRect(0,0,256,256);g.fillStyle='#2b3763';g.fillRect(34,34,188,188);g.fillStyle='#e8b45a';for(let i=0;i<4;i++){g.fillRect(i*64+20,0,24,3);g.fillRect(0,i*64+20,3,24)}});
gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set(50,50);
const gr=mesh(new T.PlaneGeometry(600,600),M(0xffffff,{map:gt,roughness:.9}),[72,-.02,0]);gr.rotation.x=-Math.PI/2;gr.castShadow=false;
// buildings
const winT=(n)=>tex(256,512,(g)=>{g.fillStyle='#000';g.fillRect(0,0,256,512);for(let y=0;y<12;y++)for(let x=0;x<5;x++){const r=rnd();if(r<.5)continue;g.fillStyle=r>.9?'#bfe3ff':r>.7?'#ffcf7a':'#b87a34';g.fillRect(14+x*49,12+y*42,30,22)}});
const cols=[0x33426f,0x46568a,0x6a5a7c,0x27345f];
for(let k=0;k<4;k++){const w=winT(k);const side=M(cols[k],{emissive:0xffffff,emissiveMap:w,emissiveIntensity:1.1,roughness:.8}),top=M(cols[k],{roughness:.9});
 const L=[];for(let i=-15;i<30;i++)for(let j=-16;j<16;j++){const x=i*12+6,z=j*12+6;const r=rnd(),q=rnd(),q2=rnd();if((r*4|0)!==k)continue;const d=Math.min(...sets.map(s=>Math.hypot(x-s.x,z-s.z)));if(d<25)continue;let h=5+q*q*24;if(d<42)h=4+q*6;if(Math.hypot(x+34,z-40)<22)h=5;L.push([x,z,h,6.5+q2*2.5])}
 const im=new T.InstancedMesh(box(1,1,1),[side,side,top,top,side,side],L.length);const m=new T.Matrix4();L.forEach((l,i)=>{m.makeScale(l[3],l[2],l[3]);m.setPosition(l[0],l[2]/2,l[1]);im.setMatrixAt(i,m)});im.receiveShadow=true;im.frustumCulled=false;S.add(im)}
// tiny street lamps
{const p=[];for(let i=-15;i<30;i++)for(let j=-16;j<16;j++){const x=i*12,z=j*12;if(sets.some(s=>Math.hypot(x-s.x,z-s.z)<19))continue;p.push(x,1.6,z)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));S.add(new T.Points(g,new T.PointsMaterial({map:glowT,color:0xffb95e,size:3.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))}
// people
const skin=[0xc98a5e,0xdba377,0xb0734a,0xe3b088];const folk=[];
function person(par,x,z,ry,c,o={}){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);const sk=M(skin[folk.length%4]),cm=M(c);
 if(o.skirt){mesh(cyl(.2,.72,1.15,28),cm,[0,.58,0],g);mesh(new T.TorusGeometry(.7,.05,8,32),M(C.gold,{metalness:.5,roughness:.35}),[0,.06,0],g).rotation.x=Math.PI/2;mesh(new T.CapsuleGeometry(.23,.35,6,16),cm,[0,1.25,0],g)}
 else{mesh(new T.CapsuleGeometry(.27,o.long?.85:.6,6,16),cm,[0,o.long?1.0:1.12,0],g);for(const s of[-1,1])mesh(cyl(.1,.09,.75,12),M(o.leg||0x18254d),[s*.13,.37,0],g)}
 const hd=new T.Group();hd.position.y=1.93;g.add(hd);mesh(sph(.25),sk,[0,0,0],hd);
 mesh(new T.SphereGeometry(.275,24,14,0,7,0,1.65),M(0x1a1110),[0,.03,-.035],hd).rotation.x=-.35;
 for(const s of[-1,1])mesh(sph(.028,8),M(0x111111),[s*.09,.0,.24],hd,false);
 if(o.hat){mesh(new T.ConeGeometry(.17,.42,20),M(o.hat),[0,.42,0],hd);mesh(sph(.06,10),M(C.white),[0,.64,0],hd)}
 if(o.turban){mesh(new T.TorusGeometry(.2,.11,10,24),M(o.turban),[0,.14,0],hd).rotation.x=Math.PI/2-.15;mesh(sph(.2),M(o.turban),[0,.2,0],hd)}
 if(o.veil){const v=mesh(new T.SphereGeometry(.33,24,16,0,7,0,1.75),M(o.veil,{side:2}),[0,.02,-.08],hd);v.rotation.x=-.5;mesh(cyl(.26,.42,1.1,20,1),M(o.veil,{side:2}),[0,-.62,-.2],hd)}
 const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.28,1.5,0);g.add(a);mesh(new T.CapsuleGeometry(.075,.5,4,10),cm,[0,-.27,0],a);mesh(sph(.09,10),sk,[0,-.62,0],a);return a});
 const f={g,arms,hd,ph:rnd()*6,mode:o.mode||'cheer'};folk.push(f);return f}
// platform + festoon lights
const bulbs=[];
function plaza(c,col,ring){const g=new T.Group();g.position.copy(c);S.add(g);mesh(cyl(12,12.4,.3,72),M(col,{roughness:.85}),[0,-.13,0],g,false);const t=mesh(new T.TorusGeometry(12,.13,10,90),E(ring,1.2),[0,.05,0],g,false);t.rotation.x=Math.PI/2;return g}
function festoon(g,n,r,h,a0,a1){const P=[];for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);const x=Math.cos(a)*r,z=Math.sin(a)*r;P.push([x,z]);mesh(cyl(.07,.09,h,10),M(0x16244f),[x,h/2,z],g)}
 for(let i=0;i<n;i++)for(let k=0;k<=8;k++){const u=k/8,x=mix(P[i][0],P[i+1][0],u),z=mix(P[i][1],P[i+1][1],u),y=h-1.1*4*u*(1-u);mesh(sph(.1,10),E(0xffd48a,3),[x,y,z],g,false);const s=glow(0xffb655,1,[x,y,z],g,.7);bulbs.push([s,rnd()*6])}}
// ---- birthday
const bd=plaza(B,0x31508f,C.sky);festoon(bd,7,10.6,5.4,Math.PI*.95,Math.PI*2.05);
mesh(cyl(2.7,2.7,.16),M(C.white),[0,1.1,0],bd);mesh(cyl(2.6,2.95,1.05,48,1),M(C.sky,{side:2}),[0,.56,0],bd);
const flames=[];
{const cake=[[1.65,1,C.white,1.68],[1.2,.85,0xf7b7c0,2.6],[.75,.75,C.white,3.4]];for(const[r,h,c,y]of cake){mesh(cyl(r,r,h,56),M(c,{roughness:.5}),[0,y,0],bd);
 const n=Math.round(r*13);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,l=.18+.2*Math.abs(Math.sin(i*2.3));const d=mesh(new T.CapsuleGeometry(.1,l,4,10),M(C.gold,{metalness:.25,roughness:.35}),[Math.cos(a)*r,y+h/2-l/2-.03,Math.sin(a)*r],bd);}
 mesh(cyl(r+.05,r+.05,.08,56),M(C.gold,{metalness:.25,roughness:.35}),[0,y+h/2,0],bd)}
 for(let i=0;i<7;i++){const a=i/6*Math.PI*2,r=i==6?0:.5,x=Math.cos(a)*r,z=Math.sin(a)*r;mesh(cyl(.05,.05,.55,10),M([C.sky,C.coral,C.gold][i%3]),[x,4.1,z],bd);const f=mesh(sph(.08,10),E(0xffc24d,4),[x,4.48,z],bd,false);f.scale.y=1.8;flames.push([f,glow(0xff9d3a,1.3,[x,4.5,z],bd,.9),i])}}
const bal=[];{const bc=[C.gold,C.sky,C.white,C.coral,0x2f57c9];for(let i=0;i<34;i++){const s=i%2?1:-1,x=s*(4.6+rnd()*3.6),z=-1.5-rnd()*5.5,y=3.6+rnd()*4;const g=new T.Group();g.position.set(x,y,z);bd.add(g);const b=mesh(sph(.62),M(bc[i%5],{roughness:.22,metalness:.05}),[0,0,0],g);b.scale.y=1.18;mesh(new T.ConeGeometry(.1,.16,10),b.material,[0,-.78,0],g);mesh(cyl(.012,.012,2.6,5),M(0xffffff),[0,-2.1,0],g,false);bal.push([g,y,rnd()*6])}}
[[-3.9,2.2,C.coral],[4.1,2.5,C.gold],[3.3,3.6,C.sky],[-3.2,3.6,C.white]].forEach(([x,z,c],i)=>{const h=.8+.25*(i%2);const g=new T.Group();g.position.set(x,h/2,z);g.rotation.y=i;bd.add(g);mesh(box(1.1,h,1.1),M(c),[0,0,0],g);const rb=M(i%2?C.navy:C.gold);mesh(box(1.13,h+.02,.2),rb,[0,0,0],g);mesh(box(.2,h+.02,1.13),rb,[0,0,0],g);for(const s of[-1,1]){const t=mesh(new T.TorusGeometry(.17,.05,8,18),rb,[s*.16,h/2+.13,0],g);t.rotation.y=.4*s}});
[[-3.6,-.3],[-2.9,-2.3],[-1,-3.5],[1,-3.5],[2.9,-2.3],[3.6,-.3]].forEach(([x,z],i)=>person(bd,x,z,Math.atan2(-x,-z)*.55,[C.coral,C.gold,C.sky,0x7d4bb5,C.white,0x2fa57a][i],{hat:[C.gold,C.sky,C.coral][i%3]}));
// ---- wedding
const wd=plaza(Wd,0x3f5a4a,C.gold);festoon(wd,7,10.6,5.4,Math.PI*.95,Math.PI*2.05);
mesh(cyl(4.5,4.8,.4,8),M(C.white),[0,.2,-1],wd).rotation.y=Math.PI/8;
mesh(box(2,.05,9),M(C.red),[0,.06,7.2],wd);
const mari=[];const pil=[[-2.8,1.6],[2.8,1.6],[2.8,-3.6],[-2.8,-3.6]];
for(const[x,z]of pil){mesh(cyl(.2,.24,5,20),M(C.gold,{metalness:.35,roughness:.35}),[x,2.9,z],wd);for(let k=0;k<26;k++){const a=k*.75;mari.push([x+Math.cos(a)*.27,.6+k*.18,z+Math.sin(a)*.27,.15])}}
for(let i=0;i<4;i++){const a=pil[i],b=pil[(i+1)%4];for(let s=0;s<3;s++)for(let k=0;k<=16;k++){const u=(s+k/16)/3,v=k/16;mari.push([mix(a[0],b[0],u),5.25-.85*4*v*(1-v),mix(a[1],b[1],u),.14])}
 for(let s=1;s<6;s++)for(let k=0;k<5;k++)if(i!=0)mari.push([mix(a[0],b[0],s/6),5-k*.27,mix(a[1],b[1],s/6),.11])}
mesh(box(6.3,.28,5.9),M(C.gold,{metalness:.35,roughness:.35}),[0,5.45,-1],wd);
{const pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push(new T.Vector2(2.7*Math.cos(u*Math.PI/2)*(1+.12*Math.sin(u*Math.PI)),2.3*Math.pow(u,1.25)))}const d=mesh(new T.LatheGeometry(pts,48),M(C.red,{side:2,roughness:.5}),[0,5.55,-1],wd);for(let k=0;k<12;k++){const q=pts.filter((_,i)=>i%2==0);for(const p of q)mari.push([Math.cos(k*Math.PI/6)*p.x,5.6+p.y,-1+Math.sin(k*Math.PI/6)*p.x,.075])}}
mesh(sph(.24),M(C.gold,{metalness:.4,roughness:.25}),[0,8.05,-1],wd);mesh(new T.ConeGeometry(.12,.6,16),M(C.gold,{metalness:.4,roughness:.25}),[0,8.5,-1],wd);
for(const[x,z]of pil){const cu=mesh(new T.PlaneGeometry(1.1,4.6,14,1),M(0xfff0dc,{side:2}),[x*.86,3,z+(z>0?-.15:.15)],wd);const p=cu.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*16)*.09);cu.geometry.computeVertexNormals()}
{const im=new T.InstancedMesh(sph(1,10),M(0xffffff,{roughness:.8}),mari.length);const m=new T.Matrix4(),c=new T.Color();mari.forEach((a,i)=>{m.makeScale(a[3],a[3],a[3]);m.setPosition(a[0],a[1],a[2]);im.setMatrixAt(i,m);im.setColorAt(i,c.set(i%5==0?0xffd23f:C.mari))});im.castShadow=true;wd.add(im)}
mesh(box(1.1,.4,1.1),M(0x9a4a2c),[0,.6,-1.9],wd);const fire=[0,1,2].map(i=>glow([0xff7a1f,0xffb23d,0xfff0b0][i],[2.6,1.7,.8][i],[0,1.1+i*.05,-1.9],wd,.95));
const br=person(wd,-.62,.5,.55,C.red,{skirt:1,veil:0xe0263e,mode:'hold'}),gm=person(wd,.62,.5,-.55,0xf3e2bd,{long:1,turban:C.red,leg:0xf3e2bd,mode:'hold'});br.g.position.y=gm.g.position.y=.4;
for(const f of[br,gm]){for(let k=0;k<18;k++){const a=k/17*Math.PI*2;mesh(sph(.065,8),M(k%2?C.mari:C.white),[Math.sin(a)*.2,1.38+Math.cos(a)*.24-.08,.27+.03*Math.cos(a)],f.g)}}
[[-3.2,4.6,C.sky,0],[-4.6,3.4,0x7d4bb5,1],[-3.4,6.6,C.gold,1],[3.2,4.6,0x2fa57a,1],[4.6,3.4,C.coral,0],[3.4,6.6,C.navy,0],[-5.9,5,C.coral,1],[5.9,5,C.gold,1]].forEach(([x,z,c,s])=>person(wd,x,z,x<0?Math.PI*.62:-Math.PI*.62,c,{skirt:s,long:!s,leg:0xf3e2bd}));
// ---- opening
const op=plaza(O,0x4a4a63,C.gold);
const wall=M(0xf6ead6);mesh(box(9.4,5.6,4),wall,[0,2.8,-4.4],op);mesh(box(9.8,.4,4.4),M(C.navy),[0,5.75,-4.4],op);
const sg=tex(1024,220,(g,w,h)=>{g.fillStyle='#0b1f4d';g.fillRect(0,0,w,h);g.strokeStyle='#d9a441';g.lineWidth=12;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#ffdf9a';g.font='800 150px BC';g.textAlign='center';g.textBaseline='middle';g.fillText('GRAND OPENING',w/2,h/2+8)});
mesh(box(8.4,1.7,.25),[0,0,0,0,1,0].map(q=>q?new T.MeshStandardMaterial({map:sg,emissive:0xffffff,emissiveMap:sg,emissiveIntensity:.9}):M(C.navy)),[0,5.4,-2.3],op);
const gls=new T.MeshStandardMaterial({color:0xffd89a,emissive:0xffb95c,emissiveIntensity:.95,roughness:.2});
for(const s of[-1,1]){mesh(box(2.9,2.6,.1),gls,[s*2.9,1.9,-2.38],op);mesh(box(3.1,.12,.2),M(C.navy),[s*2.9,.55,-2.34],op);for(let k=0;k<3;k++){mesh(box(2.5,.07,.1),M(C.navy),[s*2.9,1.2+k*.75,-2.3],op);for(let q=0;q<5;q++)mesh(k%2?sph(.17,12):box(.3,.4,.15),M([C.sky,C.coral,C.navy,C.gold,0x2fa57a][(q+k)%5]),[s*2.9-1+q*.5,1.44+k*.75,-2.28],op,false)}}
mesh(box(2,3.1,.12),M(C.navy),[0,1.55,-2.36],op);mesh(box(1.6,2.7,.14),gls,[0,1.5,-2.34],op);
for(let i=0;i<14;i++){const a=mesh(box(.68,.1,1.7),M(i%2?C.white:C.sky),[-4.42+i*.68,3.9,-1.6],op);a.rotation.x=.42;mesh(cyl(.34,.34,.1,20),M(i%2?C.white:C.sky),[-4.42+i*.68,3.52,-.82],op).rotation.x=Math.PI/2}
mesh(box(2.4,.05,11),M(C.red),[0,.06,4],op);
for(let s of[-1,1]){mesh(cyl(.1,.1,1.6,16),M(C.gold,{metalness:.5,roughness:.25}),[s*3,.8,2.2],op);mesh(sph(.2),M(C.gold,{metalness:.5,roughness:.25}),[s*3,1.7,2.2],op);mesh(cyl(.35,.4,.1,24),M(C.gold),[s*3,.07,2.2],op)}
const rib=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*3,1.4,2.2);op.add(g);const m=mesh(new T.PlaneGeometry(3,.32,24,1),M(0xe11d38,{side:2,roughness:.4}),[-s*1.5,0,0],g);return{g,m,s,b:m.geometry.attributes.position.array.slice()}});
const bow=new T.Group();bow.position.set(0,1.4,2.3);op.add(bow);for(const s of[-1,1]){const t=mesh(new T.TorusGeometry(.3,.11,10,24),M(0xe11d38,{roughness:.4}),[s*.33,.08,0],bow);t.scale.set(1.15,.75,1);const q=mesh(box(.17,.75,.05),M(0xe11d38),[s*.2,-.42,0],bow);q.rotation.z=s*.35}mesh(sph(.16),M(0xb3122a),[0,0,.05],bow);
const sci=new T.Group();sci.position.set(.95,1.45,2.75);op.add(sci);const bl=[-1,1].map(s=>{const g=new T.Group();sci.add(g);const gm=M(C.gold,{metalness:.45,roughness:.25});const b=mesh(new T.ConeGeometry(.12,1.25,4),M(0xdfe7f5,{metalness:.5,roughness:.2}),[-.6,0,0],g);b.rotation.z=Math.PI/2;b.scale.z=.35;const h=mesh(new T.TorusGeometry(.2,.055,10,24),gm,[.55,-s*.12,0],g);mesh(box(.45,.09,.07),gm,[.2,-s*.03,0],g);return[g,s]});
person(op,1.75,2.95,-1.2,C.navy,{long:1,mode:'cut'});person(op,-1.75,3.1,1.0,C.gold,{skirt:1,mode:'clap'});
[[-4.4,4,C.coral],[-5.4,2,C.sky],[-4.7,6,0x2fa57a],[4.4,4,C.gold],[5.4,2,0x7d4bb5],[4.7,6,C.coral]].forEach(([x,z,c],i)=>person(op,x,z,x<0?1.3:-1.3,c,{skirt:i%2}));
for(const s of[-1,1])for(let i=0;i<30;i++){const u=i/29,c=[C.gold,C.white,C.sky][i%3];const y=.4+u*5.6,x=s*(5.35+Math.sin(i*2.4)*.32);const b=mesh(sph(.36+.1*Math.sin(i*5)),M(c,{roughness:.25}),[x,y,-1.7+Math.cos(i*2.4)*.35],op)}
// point lights
const pl=sets.map(c=>{const p=new T.PointLight(0xffb765,90,26,1.8);p.position.set(c.x,6.5,c.z+5);S.add(p);return p});
// particles
function flakes(par,n,cs,petal){const im=new T.InstancedMesh(petal?new T.CircleGeometry(.1,8):new T.PlaneGeometry(.16,.24),new T.MeshStandardMaterial({side:2,roughness:.6,emissive:0x333333}),n);const d=[],c=new T.Color();for(let i=0;i<n;i++){d.push([rnd(),rnd(),rnd(),rnd(),rnd()]);im.setColorAt(i,c.set(cs[i%cs.length]))}im.frustumCulled=false;par.add(im);return{im,d}}
const fb=flakes(bd,260,[C.gold,C.sky,C.white,C.coral]),fw=flakes(wd,320,[0xf43f5e,0xff8fa3,C.mari,0xffd23f],1),fo=flakes(op,360,[C.gold,C.sky,C.white,C.red]);
const D=new T.Object3D();
const fall=(f,t)=>{f.d.forEach((d,i)=>{const h=10,v=1.1+d[3];const y=h-((d[1]*h+t*v)%h);D.position.set((d[0]-.5)*17+Math.sin(t*1.5+i)*.4,y,(d[2]-.5)*15+Math.cos(t+i)*.3);D.rotation.set(t*3*d[3]+i,t*2.4+i*2,i);D.scale.setScalar(1);D.updateMatrix();f.im.setMatrixAt(i,D.matrix)});f.im.instanceMatrix.needsUpdate=true};
const burst=(f,t)=>{f.d.forEach((d,i)=>{const s=i%2?1:-1;const k=Math.max(0,t);const vx=-s*(1+d[0]*6),vy=7+d[1]*7,vz=(d[2]-.3)*5,dr=(1-Math.exp(-1.6*k))/1.6;D.position.set(s*5+vx*dr,Math.max(.06,.6+(vy+3)*dr-1.9*k),1+vz*dr);D.rotation.set(k*5*d[3]+i,k*4+i,i);D.scale.setScalar(t>0?1:0);D.updateMatrix();f.im.setMatrixAt(i,D.matrix)});f.im.instanceMatrix.needsUpdate=true};
// fireworks
const FW=[[-24,84,12.1,C.gold],[22,92,12.5,C.sky],[-2,106,13.0,0xff6b81],[30,80,13.35,C.gold],[-28,98,13.75,0xffffff],[8,86,14.1,C.sky],[-12,102,14.4,C.gold],[16,100,14.8,0xff6b81]].map(([o,y,t0,c])=>{const x=20+.382*o,z=-52-.924*o;y-=20;const n=170,dir=[];for(let i=0;i<n;i++){const u=rnd()*2-1,a=rnd()*6.283,q=Math.sqrt(1-u*u),s=.82+rnd()*.25;dir.push([q*Math.cos(a)*s,u*s,q*Math.sin(a)*s])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3*6),3));const cc=new Float32Array(n*18);g.setAttribute('color',new T.BufferAttribute(cc,3));const p=new T.Points(g,new T.PointsMaterial({map:glowT,size:3.4,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));p.frustumCulled=false;S.add(p);return{x,y,z,t0,c:new T.Color(c),dir,p}});
// ---- drone
const dr=new T.Group();S.add(dr);const props=[];
{const bw=M(0xf3f5fa,{roughness:.32}),nv=M(C.navy,{roughness:.4}),gd=M(C.gold,{metalness:.4,roughness:.3});
 const b=mesh(sph(.62,40),bw,[0,0,0],dr);b.scale.set(1.05,.42,1.35);const t=mesh(sph(.5,32),nv,[0,.1,-.05],dr);t.scale.set(.95,.42,1.25);
 for(const[x,z]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const a=mesh(new T.CapsuleGeometry(.075,1.15,6,14),bw,[x*.72,.05,z*.6],dr);a.rotation.set(0,Math.atan2(-z*.6,x*.72),Math.PI/2);
  mesh(cyl(.15,.13,.3,24),nv,[x*1.22,.12,z*1.02],dr);mesh(cyl(.155,.155,.05,24),gd,[x*1.22,.22,z*1.02],dr);
  const pr=new T.Group();pr.position.set(x*1.22,.31,z*1.02);dr.add(pr);for(const s of[0,1]){const q=mesh(box(.72,.014,.09),M(0x1a2340),[s?.36:-.36,0,0],pr);q.rotation.x=s?.2:-.2}
  const disc=mesh(new T.CircleGeometry(.74,48),new T.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.13,side:2,depthWrite:false}),[x*1.22,.32,z*1.02],dr,false);disc.rotation.x=-Math.PI/2;props.push(pr);
  mesh(sph(.05,10),E(z>0?0x33ff88:0xff3b3b,4),[x*1.22,-.06,z*1.02],dr,false);glow(z>0?0x33ff88:0xff3b3b,.55,[x*1.22,-.07,z*1.04],dr,.9)}
 mesh(box(.3,.16,.2),nv,[0,-.24,.66],dr);mesh(box(.52,.44,.42),nv,[0,-.42,.78],dr);
 let c=mesh(cyl(.19,.19,.16,40),M(0x111418,{roughness:.3}),[0,-.42,1.04],dr);c.rotation.x=Math.PI/2;c=mesh(new T.TorusGeometry(.185,.022,12,48),gd,[0,-.42,1.12],dr);
 const l=mesh(sph(.16,32),new T.MeshStandardMaterial({color:0x0a1c3f,emissive:0x0f4f8f,emissiveIntensity:.5,roughness:.05,metalness:.3}),[0,-.42,1.07],dr);l.scale.z=.55;glow(0x9fd8ff,.16,[-.06,-.35,1.18],dr,1);
 for(const s of[-1,1]){const g=mesh(new T.CapsuleGeometry(.035,.5,4,8),bw,[s*.42,-.42,-.1],dr);g.rotation.z=s*.25;}}
const DP=V(-34,31,40);
// ---- camera
const orb=(c,a,r,h,ly,lx=0)=>({p:V(c.x+Math.sin(a)*r,h,c.z+Math.cos(a)*r),l:V(c.x+lx,ly,c.z)});
const shot={ // each a function of unclamped local time
 b:t=>orb(B,mix(-.62,.5,(t-2.9)/3.1),mix(17.5,14.5,(t-2.9)/3.1),mix(11,6.2,(t-2.9)/3.1),4.3),
 w:t=>orb(Wd,mix(.62,-.42,(t-5.9)/3.1),mix(19,16,(t-5.9)/3.1),mix(5,9.5,(t-5.9)/3.1),5),
 o:t=>orb(O,mix(-.5,.34,(t-8.9)/3.1),mix(19.5,15,(t-8.9)/3.1),mix(9.5,4.6,(t-8.9)/3.1),4.3),
 a:t=>{const k=(t-12)/3;return{p:V(mix(196,214,k),mix(44,58,k),mix(36,44,k)),l:V(mix(70,62,k),mix(12,22,k),mix(-24,-27,k))}}};
const blend=(A,Bb,u,up)=>{const e=io(u);const p=A.p.clone().lerp(Bb.p,e);p.y+=Math.sin(Math.PI*e)*up;return{p,l:A.l.clone().lerp(Bb.l,e)}};
function camAt(t){
 if(t<3){const dolly=ss(2.05,2.95,t),e=dolly*dolly;const lens=dr.localToWorld(V(0,-.42,1.2));const from=V(DP.x+mix(-1.1,.5,t/2.4),DP.y+mix(-.9,.1,t/2.4),DP.z+mix(8.2,6.9,ss(0,2.2,t)));
  const p=from.lerp(lens.clone().add(V(0,0,.12)),e);const l=V(DP.x,DP.y+1.15,DP.z).lerp(lens,ss(1.9,2.5,t));if(e>.9)l.z-=1;return{p,l,roll:0}}
 const seg=[[shot.b,shot.w,5.55,6.3,26],[shot.w,shot.o,8.55,9.3,26],[shot.o,shot.a,11.55,12.6,0]];
 for(const[a,b,t0,t1,up]of seg)if(t>=t0&&t<t1){const u=(t-t0)/(t1-t0);return{...blend(a(t),b(t),u,up),roll:-Math.sin(Math.PI*u)*.16}}
 const f=t<5.8?shot.b:t<8.8?shot.w:t<11.8?shot.o:shot.a;return{...f(t),roll:0}}
function draw(t,cc,ff){
 dr.visible=t<3;dr.position.set(DP.x+Math.sin(t*1.7)*.12,DP.y+Math.sin(t*2.6)*.13-(1-ss(-.6,.7,t))*1.4,DP.z);dr.rotation.set(.05+Math.sin(t*2.1)*.03,Math.sin(t*1.3)*.16*(1-ss(1.8,2.4,t)),Math.sin(t*1.9)*.05);dr.updateMatrixWorld(true);props.forEach((p,i)=>p.rotation.y=t*(i%2?47:-47)+i);
 const c=cc||camAt(t);cam.position.copy(c.p);cam.up.set(0,1,0);cam.lookAt(c.l);cam.rotateZ(c.roll||0);cam.updateMatrixWorld();
 const f=ff||t<3?ff||DP:t<5.95?B:t<8.95?Wd:O;sun.target.position.copy(f);sun.position.set(f.x-26,f.y+26,f.z+30);sun.target.updateMatrixWorld();
 S.fog.near=t<3||t>11.8?90:45;S.fog.far=t>11.8?330:230;
 bulbs.forEach(([s,p])=>s.material.opacity=.55+.25*Math.sin(t*5+p));
 bal.forEach(([g,y,p])=>{g.position.y=y+Math.sin(t*1.8+p)*.22;g.rotation.z=Math.sin(t*1.4+p)*.08});
 flames.forEach(([f,s,i])=>{const k=1+.2*Math.sin(t*19+i*2);f.scale.y=1.8*k;s.scale.setScalar(1.3*k)});
 fire.forEach((s,i)=>s.scale.setScalar([2.6,1.7,.8][i]*(1+.14*Math.sin(t*17+i*2))));
 const cutT=10.0,q=t-cutT;
 folk.forEach(f=>{const b=Math.abs(Math.sin(t*Math.PI*2+(f.ph>3?0:.3)));const[a0,a1]=f.arms;if(f.mode=='cheer'){f.g.position.y=b*.16;const w=Math.sin(t*9+f.ph)*.18;a0.rotation.set(0,0,-2.55+w);a1.rotation.set(0,0,2.55+w)}
  else if(f.mode=='clap'){const w=.25+.2*Math.sin(t*20);a0.rotation.set(-1.35,0,w);a1.rotation.set(-1.35,0,-w)}else if(f.mode=='cut'){a0.rotation.set(-1.3,0,-.1);a1.rotation.set(-1.3,0,-.25)}else{a0.rotation.set(-.8,0,.1);a1.rotation.set(-.8,0,-.1);f.hd.rotation.z=Math.sin(t*2+f.ph)*.05}});
 const open=q<0?.32+.1*Math.sin(t*9):.02+.3*ss(.15,.5,q);bl.forEach(([g,s])=>g.rotation.z=s*open);
 rib.forEach(({g,m,s,b})=>{const k=Math.max(0,q);const an=q>0?1.45*(1-Math.exp(-4.5*k)*Math.cos(9*k)):0;g.rotation.z=s*an;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=b[i*3],u=(1.5-s*x)/3;p.setY(i,b[i*3+1]-(q>0?0:.16*Math.sin(u*Math.PI/2)));p.setZ(i,Math.sin(u*9+t*7)*.07*(q>0?1:.3)*u)}p.needsUpdate=true;m.geometry.computeVertexNormals()});
 bow.position.y=q>0?Math.max(.45,1.24-4.9*q*q):1.24;bow.rotation.z=q>0?Math.min(1.2,q*4):0;
 fall(fb,t);fall(fw,t);burst(fo,q);
 FW.forEach(({x,y,z,t0,c,dir,p})=>{const k=t-t0;p.visible=k>0&&k<2.2;if(!p.visible)return;const P=p.geometry.attributes.position.array,K=p.geometry.attributes.color.array;let n=0;for(const d of dir)for(let j=0;j<6;j++){const kk=Math.max(0,k-j*.045),r=19*(1-Math.exp(-2.6*kk));P[n]=x+d[0]*r;P[n+1]=y+d[1]*r-2.4*kk*kk;P[n+2]=z+d[2]*r;const f=Math.pow(1-k/2.2,1.3)*(1-j/6)*1.1;K[n]=c.r*f+(k<.2?.4:0);K[n+1]=c.g*f+(k<.2?.4:0);K[n+2]=c.b*f+(k<.2?.4:0);n+=3}p.geometry.attributes.position.needsUpdate=p.geometry.attributes.color.needsUpdate=true});
 R.render(S,cam)}
const out=document.createElement('canvas');out.width=W;out.height=H;const g2=out.getContext('2d');
window.shoot=(t,n)=>{for(let i=0;i<n;i++){draw(Math.max(0,t+(i/n-.5)/30*.6));g2.globalAlpha=1/(i+1);g2.drawImage(cv,0,0)}return out.toDataURL('image/jpeg',.94)};
window.drone=(t)=>{S.children.forEach(c=>{if(!c.isLight&&c!==dr)c.visible=false});S.fog.near=500;S.fog.far=900;dr.visible=true;dr.position.set(0,0,0);dr.rotation.set(.12,-.45,.06);props.forEach((p,i)=>p.rotation.y=t*(i%2?47:-47)+i);sun.target.position.set(0,0,0);sun.position.set(-10,20,26);cam.position.set(0,.6,8.2);cam.up.set(0,1,0);cam.lookAt(0,-.1,0);R.setClearColor(0,0);R.render(S,cam);return cv.toDataURL('image/png')};

const L3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
window.foot=(k,i)=>{const T=i/30;let p,l,t;cam.fov=46;
 if(k=='b'){t=3.4+T;const q=T/4;p=[Math.sin(mix(-.5,.45,q))*mix(13.5,11,q),mix(5.2,4.4,q),Math.cos(mix(-.5,.45,q))*mix(13.5,11,q)];l=[0,3.1,0]}
 if(k=='w'){t=6.3+T*.6;const q=T/4,a=mix(.5,-.35,q),R=mix(13.5,10.5,q);p=[Wd.x+Math.sin(a)*R,mix(3.6,4.4,q),Wd.z+Math.cos(a)*R];l=[Wd.x,mix(3.5,3.0,q),Wd.z]}
 if(k=='o'){t=9.0+T*.55;if(T>1.5)t=9.825+(T-1.5);const q=io(cl((T-1.5)/2.35)),a=mix(-.22,.75,q),R=mix(14.5,31,q);p=[O.x+Math.sin(a)*R+T*.25*(1-q),mix(3.0,29,q),O.z+Math.cos(a)*R];l=[O.x-mix(0,6,q),mix(3.4,0,q),O.z-mix(0,7,q)]}
 const c0=camAt;cam.updateProjectionMatrix();draw(t,{p:V(...p),l:V(...l),roll:0},k=='o'?O:null);S.fog.near=90;S.fog.far=300;R.render(S,cam);return cv.toDataURL('image/jpeg',.93)};
window.drone2=(i)=>{S.children.forEach(c=>{if(!c.isLight&&c!==dr)c.visible=false});S.fog.near=500;S.fog.far=900;pl.forEach(p=>p.visible=false);dr.visible=true;dr.position.set(0,0,0);const a=i/120*Math.PI*2;dr.rotation.set(.14+.05*Math.sin(a*2),-.35+.4*Math.sin(a),.07*Math.sin(a+1));props.forEach((p,j)=>p.rotation.y=(j%2?1:-1)*a*22+j);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();sun.color.set(0xffe2bd);sun.intensity=3.2;sun.position.set(-10,20,26);cam.fov=28;cam.updateProjectionMatrix();cam.position.set(0,.7,7.6);cam.up.set(0,1,0);cam.lookAt(0,-.12,0);R.setClearColor(0,0);R.render(S,cam);return cv.toDataURL('image/png')};
window.ready=true
