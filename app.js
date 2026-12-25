{
const $=i=>document.getElementById(i),T3=THREE;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ================= choices ================= */
const TF=[['Shrikhand','Shrikhand'],['Chango','Chango'],['Pacifico','Pacifico'],['Great Vibes','Great Vibes'],['Abril Fatface','Abril'],['Limelight','Limelight'],['Fredoka','Fredoka',600],['Caveat Brush','Brush'],['Bungee','Bungee'],['Cormorant Garamond','Cormorant','italic 600']];
const MF=[['Caveat','Caveat',600],['Kalam','Kalam'],['Patrick Hand','Patrick'],['Homemade Apple','Apple ink'],['Cormorant Garamond','Garamond',600],['Nunito','Nunito',600]];
const FOIL=[['none','Paper ink'],['gold','Gold foil'],['silver','Silver foil'],['rose','Rose foil']];
const CONF=[['confetti','Confetti'],['hearts','Hearts'],['stars','Stars'],['petals','Petals'],['snow','Snow'],['none','Nothing']];
const LIGHT=[['day','Daylight'],['golden','Golden hour'],['night','Lamplight']];
const TUNE=[['bday','Happy Birthday'],['canon','Canon in D'],['march','Wedding March'],['joy','Ode to Joy'],['elise','Für Elise'],['none','No music']];
const WORDS={
b:{title:['Happy Birthday','Hip hip hooray!','Another trip around the sun','Party time!','You’re how old?','Born to sparkle'],inside:['Make a wish!','Hooray for you!','Today is yours','Cake first','Let’s celebrate','Best day ever'],
msg:[['Warm','I hope today brings you everything you’ve been hoping for, and a slice of cake big enough to share. The world is so much better with you in it.'],['Funny','You’re not getting older, you’re getting more expensive to put candles on for. Eat the cake. Take the nap. Answer to nobody today.'],['Best friend','Thank you for every late-night call, terrible joke and perfect piece of advice. Here’s to another year of getting into trouble together.'],['Family','Watching you become who you are has been one of the great joys of my life. I’m so proud of you, today and every day.'],['For a child','You are kind, clever and very, very good at being you. I hope your day is full of balloons, games and far too much icing!'],['Short','Wishing you a day as brilliant as you are.']]},
a:{title:['Happy Anniversary','Still my favourite','Here’s to us','Two of a kind','Better together','To the happy couple'],inside:['To many more','Always you','Love looks good on you','Then, now, always','Cheers to you two','My favourite story'],
msg:[['To my love','Of all the days I’ve lived, the best ones have you in them. Thank you for the laughter, the patience and the quiet mornings. I’d choose you again, every time.'],['To a couple','You two make love look easy, though we know it takes heart, humour and a lot of shared snacks. Wishing you many more years of happiness together.'],['To parents','Thank you for showing us what love looks like on ordinary days. Everything good in our family started with the two of you.'],['Funny','Another year, and you still haven’t traded me in. I promise to keep stealing the blanket and to love you more than ever.'],['First year','One whole year of being officially us! Here’s to the adventures we’ve had and all the ones we haven’t planned yet.'],['Short','Here’s to the two of you, today and always.']]}};
const NAMES={b:{sign:'Lots of love,'},a:{sign:'With all my love,'}};
const def=()=>({o:'b',theme:'cake',cover:'pic',pal:0,cols:null,tf:0,mf:0,foil:'none',conf:'confetti',light:'day',tune:'bday',to:'Maya',from:'Sam',title:WORDS.b.title[0],inside:WORDS.b.inside[0],msg:WORDS.b.msg[0][1],greet:'Dear',sign:'Lots of love,',num:''});
let S=def();
const theme=()=>THEMES.find(t=>t.id===S.theme)||THEMES[0];
const pal=()=>{const b=PALETTES[S.pal]||PALETTES[0],o={};for(const[k]of ROLES)o[k]=b[k];o.desk=deskFrom(b);if(S.cols)ROLES.forEach(([k],i)=>{if(S.cols[i])o[k]=S.cols[i]});return o};

/* ================= card <-> link ================= */
const B62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ix=(l,v)=>Math.max(0,l.findIndex(q=>(q.id??q[0])===v));
function encode(){const u=[1,S.o==='a'?1:0,ix(THEMES,S.theme),ix(COVERS,S.cover),S.pal,S.tf,S.mf,ix(FOIL,S.foil),ix(CONF,S.conf),ix(LIGHT,S.light),ix(TUNE,S.tune)];
 const s=[u.map(n=>n.toString(36)).join(''),S.cols?S.cols.map(c=>c?c.slice(1):'').join(','):'',S.to,S.from,S.title,S.inside,S.msg,S.greet,S.sign,S.num].join('\u001f');
 let n=1n;for(const b of new TextEncoder().encode(s))n=n*256n+BigInt(b);let o='';while(n>0n){o=B62[Number(n%62n)]+o;n/=62n}return'card-'+o}
function decode(h){try{const m=/^#?card-([0-9A-Za-z]{8,4000})$/.exec(h);if(!m)return null;let n=0n;for(const c of m[1])n=n*62n+BigInt(B62.indexOf(c));const by=[];while(n>1n){by.unshift(Number(n%256n));n/=256n}
 const f=new TextDecoder().decode(new Uint8Array(by)).split('\u001f');if(f.length!==10)return null;const u=[...f[0]].map(c=>parseInt(c,36));if(u[0]!==1)return null;const g=(l,i)=>{const q=l[u[i]]||l[0];return q.id??q[0]};
 return clean({o:u[1]?'a':'b',theme:g(THEMES,2),cover:g(COVERS,3),pal:u[4],tf:u[5],mf:u[6],foil:g(FOIL,7),conf:g(CONF,8),light:g(LIGHT,9),tune:g(TUNE,10),cols:f[1]?f[1].split(',').map(c=>c?'#'+c:''):null,to:f[2],from:f[3],title:f[4],inside:f[5],msg:f[6],greet:f[7],sign:f[8],num:f[9]})}catch{return null}}
function clean(x){const d=def(),o={...d};if(!x||typeof x!=='object')return o;for(const k in d)if(typeof d[k]==='string'&&typeof x[k]==='string')o[k]=x[k].slice(0,400);
 o.o=x.o==='a'?'a':'b';const has=(l,k)=>{if(!l.some(q=>(q.id??q[0])===o[k]))o[k]=d[k]};has(THEMES,'theme');has(COVERS,'cover');has(FOIL,'foil');has(CONF,'conf');has(LIGHT,'light');has(TUNE,'tune');
 for(const[k,l]of[['pal',PALETTES],['tf',TF],['mf',MF]])o[k]=Number.isInteger(x[k])&&l[x[k]]?x[k]:0;
 o.cols=Array.isArray(x.cols)?ROLES.map((_,i)=>/^#[0-9a-f]{6}$/i.test(x.cols[i])?x.cols[i]:''):null;return o}
const cardURL=()=>location.origin+location.pathname+'#'+encode();

/* ================= lettering on canvases (y-up units) ================= */
const fnt=(list,i,px)=>{const f=list[i];return`${f[2]||400} ${px}px "${f[0]}", Georgia, serif`};
const FOILS={gold:['#8a5a12','#f6d983','#c08a26','#fff0b5','#a87318'],silver:['#6d7580','#eef2f6','#9aa3ae','#ffffff','#7d8691'],rose:['#99504c','#f9cdbf','#c97d74','#ffe6dc','#a85e58']};
/* foil turns deeper on pale paper so it stays legible */
const foil=c=>FOILS[S.foil]?lum(c)<.2?FOILS[S.foil].map(k=>dk(k,.38)):FOILS[S.foil]:c;
function wrap(g,text,w){const out=[];for(const para of text.split('\n')){let l='';for(const word of para.split(/\s+/)){const t=l?l+' '+word:word;if(l&&g.measureText(t).width>w){out.push(l);l=word}else l=t}out.push(l)}return out}
/* Fits text in a w x h box centred on x,y. Sizes are hundredths of a unit so every browser hints them well. */
function put(g,text,x,y,w,h,font,col,{max=2.4,lh=1.06,align='center',top=false}={}){
 if(!text.trim())return 0;g.save();g.translate(x,y);g.scale(.01,-.01);w*=100;h*=100;let size=max*100,ls;
 for(;size>8;size*=.95){g.font=font(size);ls=wrap(g,text,w);if(ls.length*size*lh<=h&&ls.every(l=>g.measureText(l).width<=w))break}
 g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=col;if(Array.isArray(col)){const k=g.createLinearGradient(-w/2,-h/2,w/2,h/2);col.forEach((c,i)=>k.addColorStop(i/(col.length-1),c));g.fillStyle=k}
 const H=ls.length*size*lh,y0=top?0:-H/2,ax=align==='left'?-w/2:align==='right'?w/2:0;ls.forEach((l,i)=>g.fillText(l,ax,y0+size*lh*(i+.5)+size*.33));g.restore();return H/100}
const kit=()=>({title:(x,y,w,h,col,big)=>put(g_,S.title,x,y,w,h,s=>fnt(TF,S.tf,s),foil(col),{max:big?2.4:1.15,lh:big?.98:1.08}),
 name:(x,y,w,h,col)=>S.to.trim()&&put(g_,'for '+S.to,x,y,w,h,s=>fnt(MF,S.mf,s),col,{max:.5}),
 number:(x,y,w,h,col)=>put(g_,S.num,x,y,w,h,s=>fnt(TF,S.tf,s),foil(col),{max:2})});
let g_;
const cv=(w,h,s)=>{const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const g=c.getContext('2d');g.setTransform(s,0,0,-s,c.width/2,c.height);return[c,g]};
const reset=(c,g,h)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);const s=c.height/h;g.setTransform(s,0,0,-s,c.width/2,c.height)};
function drawCover(g,t=theme(),p=pal(),c=COVERS.find(k=>k.id===S.cover)){g_=g;g.save();c.draw(g,p,t,kit(),S);g.restore()}
function drawBack(g){const t=theme(),p=pal();g.save();t.back(g,p);g.restore();const bg=t.dark&&lum(p.sky)>.2?p.d:p.sky;
 const bunt=t.id==='cake'||t.id==='pets';put(g,S.inside,0,bunt?5.55:5.95,4.4,bunt?1:1.35,s=>fnt(TF,S.tf,s),foil(readable(bg,p.d,p.paper)),{max:.95})}
function drawLetter(g){const p=pal();R(g,-2.5,0,5,7,p.paper);const ink=readable(p.paper,p.d);R(g,-2.5,3.5,5,3.5,mix(p.paper,p.c,.22));R(g,-2.5,3.47,5,.05,mix(p.paper,p.c,.5));
 const hello=[S.greet,S.to].map(s=>s.trim()).filter(Boolean).join(' ');const f=s=>fnt(MF,S.mf,s);
 if(hello)put(g,hello+',',0,3.0,4.3,.44,f,ink,{max:.42,align:'left'});put(g,S.msg,0,2.7,4.3,1.72,f,ink,{max:.36,lh:1.2,align:'left',top:true});
 if(S.sign.trim())put(g,S.sign,0,.76,4.3,.3,f,ink,{max:.32,align:'right'});if(S.from.trim())put(g,S.from,0,.38,4.3,.46,s=>fnt(TF,S.tf,s),readable(p.paper,p.a,p.d),{max:.42,align:'right'})}

/* ================= scene ================= */
let R3;try{R3=new T3.WebGLRenderer({canvas:$('gl'),antialias:true,preserveDrawingBuffer:false})}catch(e){$('fail').textContent='This browser can’t draw 3D right now. Close other tabs or update iOS, then open the page again.';throw e}
R3.outputEncoding=T3.sRGBEncoding;R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;
const col=h=>new T3.Color(h).convertSRGBToLinear();
const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(26,1,.5,120);scene.background=new T3.Color('#46beb8');
const hemi=new T3.HemisphereLight(0xffffff,0xffffff,.6),sun=new T3.DirectionalLight(0xffffff,.6),lamp=new T3.PointLight(0xffc27a,0,14,1.4);
sun.position.set(-5,11,9);sun.target.position.set(0,1.5,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:8,bottom:-8,near:1,far:34});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;
lamp.position.set(0,2.6,4.6);scene.add(hemi,sun,sun.target,lamp);
const floor=new T3.Mesh(new T3.PlaneGeometry(80,80),new T3.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-.16;floor.receiveShadow=true;scene.add(floor);
const card=new T3.Group();scene.add(card);
const tex=c=>{const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());return t};
const PX=190;
const[coverC,coverG]=cv(5,7,PX),[backC,backG]=cv(5,7,PX),[letC,letG]=cv(5,7,PX),coverT=tex(coverC),backT=tex(backC),letT=tex(letC);
const lam=(o)=>new T3.MeshLambertMaterial(o),plane=new T3.PlaneGeometry(5,7);
const edgeM=lam({color:0xffffff}),backM=lam({map:backT}),letM=lam({map:letT}),coverM=lam({map:coverT});
const shell=(back)=>{const m=new T3.Mesh(new T3.BoxGeometry(5,7,.05),edgeM);m.position.set(0,3.5,back?-.035:.135);m.castShadow=m.receiveShadow=true;return m};
const backP=new T3.Mesh(plane,backM);backP.position.set(0,3.5,-.004);backP.receiveShadow=true;
const front=new T3.Group();const letP=new T3.Mesh(plane,letM);letP.rotation.x=Math.PI;letP.position.set(0,3.5,.104);letP.receiveShadow=true;const covP=new T3.Mesh(plane,coverM);covP.position.set(0,3.5,.166);covP.receiveShadow=true;front.add(shell(false),letP,covP);card.add(shell(true),backP,front);

/* tissue texture: the little diamonds of honeycomb paper */
const tissue=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=3;for(const o of[-64,0,64]){g.beginPath();g.moveTo(o,0);g.lineTo(o+64,64);g.moveTo(o+64,0);g.lineTo(o,64);g.stroke()}const t=tex(c);t.wrapS=t.wrapT=T3.RepeatWrapping;return t})();
let pops=[],bin=[],flames=[],lit=false,smoke=[];
const keep=o=>{bin.push(o);return o};
/* One tissue leaf: a half outline from the spine to the rim, two-sided, shaded like the solid it unfolds into. */
function leafGeo(rows,cols){const pos=[],nor=[],clr=[],uv=[],idx=[],K=[0,.5,.84,1];const n=rows.length;
 for(const side of[1,-1]){const b=pos.length/3;rows.forEach((r,j)=>{const a=rows[Math.max(0,j-1)],z=rows[Math.min(n-1,j+1)];let nx=z[0]-a[0],ny=-(z[1]-a[1]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const c=col(cols[r[2]]),ri=r[3]||0;
  K.forEach((k,i)=>{const x=ri+(r[1]-ri)*k,s=[.4,.66,.9,1.06][i];pos.push(x,r[0],0);nor.push(nx,ny,side*.25);clr.push(c.r*s,c.g*s,c.b*s);uv.push(x*2.6,r[0]*1.5)})});
  for(let j=0;j<n-1;j++)for(let i=0;i<3;i++){const q=b+j*4+i;side>0?idx.push(q,q+1,q+5,q,q+5,q+4):idx.push(q,q+5,q+1,q,q+4,q+5)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nor,3));g.setAttribute('color',new T3.Float32BufferAttribute(clr,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(idx);return keep(g)}
function honey(h,p){const N=h.vanes||60,G=new T3.Group(),sets=[],M=o=>keep(h.glow?new T3.MeshBasicMaterial(o):lam(o));
 const add=(rows,cols,on)=>{const ids=[...Array(N).keys()].filter(on),m=new T3.InstancedMesh(leafGeo(rows,cols),M({vertexColors:true,map:tissue}),ids.length);m.castShadow=!h.glow;m.frustumCulled=false;G.add(m);sets.push([m,ids])};
 const stripe=i=>Math.floor(i/(N/12))%2===0;
 if(h.alt){add(h.rows,h.cols(p),stripe);add(h.rows,h.alt(p),i=>!stripe(i))}else add(h.rows,h.cols(p),()=>true);
 const mat4=new T3.Matrix4();
 const yTop=Math.max(...h.rows.map(r=>r[0])),yBot=Math.min(...h.rows.map(r=>r[0]));
 const stick=(w,l,c,y,x=0)=>{const m=new T3.Mesh(keep(new T3.PlaneGeometry(w,l)),keep(lam({color:col(c),side:T3.DoubleSide})));m.position.set(x,y,0);m.castShadow=true;G.add(m);return m};
 if(h.string||h.rod){const len=h.y+yBot+(h.rod?.25:0)+.07;if(len>.05)stick(h.rod==2?.12:h.rod?.045:.03,len,h.rod==2?mix(p.b,p.d,.5):h.rod?lt(p.sky,.3):p.d,yBot-len/2+(h.rod?.25:0))}
 if(h.string)stick(.14,.1,dk(h.cols(p)[0],.15),yBot-.03);
 if(h.tent)for(let i=0;i<5;i++)stick(.06*h.tent,(1.1+(i%2)*.4)*h.tent,p.paper,yBot-(.5+(i%2)*.2)*h.tent,(i-2)*.24*h.tent);
 if(h.crown)for(let i=-2;i<3;i++){const s=stick(.1,.5-Math.abs(i)*.08,mix(p.c,'#2f7d4e',.5),yTop+.16-Math.abs(i)*.04,i*.1);s.rotation.z=-i*.32}
 if(h.basket){const s=h.basket;const b=new T3.Mesh(keep(new T3.BoxGeometry(.42*s,.32*s,.4*s)),keep(lam({color:col(mix(p.b,p.d,.45))})));b.position.y=-1.42*s;b.castShadow=true;G.add(b);G.userData.basket=b;for(const x of[-1,1])stick(.025,.36*s,p.d,-1.1*s,x*.19*s)}
 G.userData.unfold=t=>{for(const[m,ids]of sets){ids.forEach((id,k)=>{const half=N/2,s=id<half?0:Math.PI,j=(id%half+.5)/half-.5;mat4.makeRotationY(s+j*Math.PI*Math.max(t*(h.fan||1),.004));m.setMatrixAt(k,mat4)});m.instanceMatrix.needsUpdate=true}if(G.userData.basket)G.userData.basket.scale.z=Math.max(.02,t)};
 return G}
function sheet(w,h,draw,s=PX){const[c,g]=cv(w,h,s);draw(g);const t=keep(tex(c)),G=new T3.Group(),geo=keep(new T3.PlaneGeometry(w,h)),mk=(k)=>keep(lam({map:t,alphaTest:.32,side:T3.DoubleSide,color:k}));
 const a=new T3.Mesh(geo,mk(0xffffff)),b=new T3.Mesh(geo,mk(0xb0a8b0));a.position.set(0,h/2-.07,.012);b.position.set(0,h/2-.07,-.012);a.castShadow=true;a.receiveShadow=true;G.add(a,b);return G}
function candle(x,y,p,c){const G=new T3.Group();const b=new T3.Mesh(keep(new T3.BoxGeometry(.075,.42,.03)),keep(lam({color:col(c)})));b.position.y=.21;b.castShadow=true;const f=new T3.Mesh(keep(new T3.ShapeGeometry((()=>{const s=new T3.Shape();s.moveTo(0,0);s.bezierCurveTo(.13,.1,.07,.22,0,.36);s.bezierCurveTo(-.07,.22,-.13,.1,0,0);return s})())),keep(new T3.MeshBasicMaterial({color:col('#ffb52e'),side:T3.DoubleSide})));f.position.y=.43;const i=new T3.Mesh(f.geometry,keep(new T3.MeshBasicMaterial({color:col('#fff3c4'),side:T3.DoubleSide})));i.scale.set(.5,.55,1);i.position.z=.006;f.add(i);G.add(b,f);G.position.set(x,y,0);flames.push(f);return G}
function build(){for(const q of pops)card.remove(q.g);bin.forEach(o=>o.dispose());bin=[];pops=[];flames=[];const t=theme(),p=pal();
 t.layers.forEach((l,i)=>{const g=sheet(5,l.h,c=>l.draw(c,p));pops.push({g,d:l.d,y:0,off:.02+i*.012});card.add(g);
  for(const x of[-1.1,1.1]){const s=new T3.Group(),m=new T3.Mesh(keep(new T3.PlaneGeometry(.3,l.d)),keep(lam({color:col(mix(p.paper,p.c,.22)),side:T3.DoubleSide})));m.position.y=l.d/2;s.add(m);s.position.set(x,Math.min(.3,l.h*.25),.01);pops.push({g:s,strut:1});card.add(s)}});
 t.honey.forEach((h,i)=>{const g=honey(h,p);pops.push({g,d:h.d,x:h.x,y:h.y,off:.05+i*.006,h:1});card.add(g);
  if(t.candles){const topper=S.num.trim();const cs=[p.a,p.b,p.c];const spots=topper?[[-.8,1.5],[.8,1.5],[-1.12,.82],[1.12,.82]]:[[-.36,2.14],[0,2.14],[.36,2.14],[-.8,1.5],[.8,1.5]];spots.forEach(([x,y],k)=>g.add(candle(x,y,p,cs[k%3])));
   if(topper){const n=sheet(1.7,1.15,c=>{const f=s=>fnt(TF,S.tf,s);c.save();c.lineJoin='round';put(c,S.num,0,.62,1.5,1,f,p.a,{max:1});c.restore()},260);n.position.set(0,2.16,.02);g.add(n);const st=new T3.Mesh(keep(new T3.PlaneGeometry(.05,.4)),keep(lam({color:col(p.d),side:T3.DoubleSide})));st.position.y=2.2;g.add(st)}}});
 lit=!!flames.length;edgeM.color=col(mix(p.paper,p.sky,.12));buildEnv();lights();pose();redraw();wake()}
function redraw(){reset(coverC,coverG,7);drawCover(coverG);reset(backC,backG,7);drawBack(backG);reset(letC,letG,7);drawLetter(letG);coverT.needsUpdate=backT.needsUpdate=letT.needsUpdate=true;drawEnv();wake()}
function lights(){const p=pal();let d=p.desk;const m=S.light;lamp.intensity=0;
 if(m==='day'){hemi.color.set('#fff');hemi.groundColor.set('#efe6ea');hemi.intensity=.6;sun.color.set('#fff');sun.intensity=.62;sun.position.set(-5,11,9);floor.material.opacity=.15}
 else if(m==='golden'){hemi.color.set('#ffe9d2');hemi.groundColor.set('#f4b48c');hemi.intensity=.5;sun.color.set('#ffb765');sun.intensity=.85;sun.position.set(-9,8,8);floor.material.opacity=.22;d=mix(d,'#e8874a',.28)}
 else{hemi.color.set('#aab6ff');hemi.groundColor.set('#4a3a6a');hemi.intensity=.38;sun.color.set('#c9d2ff');sun.intensity=.2;sun.position.set(5,12,8);lamp.intensity=1.05;floor.material.opacity=.45;d=mix(d,'#120d2a',.66)}
 scene.background=new T3.Color(d);const st=document.documentElement.style;st.setProperty('--stage',d);st.setProperty('--onstage',readable(d,'#1a1016','#ffffff'))}

/* ================= envelope ================= */
const env=new T3.Group();env.visible=false;scene.add(env);const flap=new T3.Group();const[envC,envG]=cv(5.5,7.5,130),envT=tex(envC),[flC,flG]=cv(5.5,4.4,130),flT=tex(flC);const envBack=lam({color:0xffffff}),envIn=lam({color:0xffffff});
{const b=new T3.Mesh(new T3.PlaneGeometry(5.5,7.5),envBack);b.position.set(0,3.6,-.14);b.castShadow=true;const f=new T3.Mesh(new T3.PlaneGeometry(5.5,7.5),lam({map:envT,alphaTest:.5,side:T3.DoubleSide}));f.position.set(0,3.6,.26);f.castShadow=true;f.receiveShadow=true;const k=new T3.Mesh(new T3.PlaneGeometry(5.5,4.4),lam({map:flT,alphaTest:.5,side:T3.DoubleSide}));k.position.set(0,-2.2,0);k.castShadow=true;flap.add(k);flap.position.set(0,7.35,.3);env.add(b,f,flap)}
function buildEnv(){const p=pal(),c=mix(p.paper,p.b,.16);envBack.color=col(mix(p.a,p.paper,.1));envBack.side=T3.DoubleSide;env.userData.c=c}
function drawEnv(){const p=pal(),c=mix(p.paper,p.b,.16),g=envG;reset(envC,g,7.5);P(g,[-2.75,0,2.75,0,2.75,7.4,0,3.6,-2.75,7.4],c);g.strokeStyle=dk(c,.12);g.lineWidth=.035;g.beginPath();g.moveTo(-2.75,0);g.lineTo(-.35,3.3);g.moveTo(2.75,0);g.lineTo(.35,3.3);g.stroke();
 put(g,S.to.trim()?'For '+S.to:'For you',0,1.35,3.9,1,s=>fnt(MF,S.mf,s),readable(c,p.d),{max:.8});envT.needsUpdate=true;
 const h=flG;reset(flC,h,4.4);B(h,'M-2.75 4.4L2.75 4.4L.35 .75Q0 .3 -.35 .75Z',dk(c,.05));C(h,0,1.05,.62,p.a);C(h,0,1.05,.5,dk(p.a,.12));if(S.num.trim())put(h,S.num,0,1.05,.8,.6,s=>fnt(TF,S.tf,s),p.paper,{max:.6});else heart(h,0,1.03,.28,p.paper);flT.needsUpdate=true}

/* ================= motion ================= */
const st={open:0,env:1,view:'open',yaw:0,pitch:0,zoom:1};let tweens=[],busy=0,last=0,mode='edit',film=null;
const wake=(ms=1400)=>{busy=Math.max(busy,performance.now()+ms)};
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const tween=(key,to,ms,fn=ease)=>new Promise(res=>{tweens=tweens.filter(t=>t.key!==key||(t.res(),false));tweens.push({key,from:st[key],to,t0:performance.now(),ms:calm?1:ms,fn,res});wake(ms+1500)});
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function pose(){const o=st.open,th=o*Math.PI/2,s=Math.sin(th),c=Math.cos(th),un=ease(cl((o-.3)/.7));front.rotation.x=th;
 for(const q of pops){if(q.strut){q.g.rotation.x=th;q.g.visible=o>.02;continue}q.g.position.set(q.x||0,q.d*c-q.off*s*0+q.y,q.d*s+q.off*c);if(q.h)q.g.userData.unfold(un)}
 flames.forEach(f=>f.visible=lit&&o>.6);
 const e=st.env;env.visible=e<.999;const fl=ease(cl(e/.35)),up=ease(cl((e-.3)/.35)),aw=ease(cl((e-.62)/.38));flap.rotation.x=-fl*Math.PI*.98;flap.position.z=.3-.42*fl;card.position.y=env.visible?up*(1-aw)*5.2:0;card.position.z=env.visible?aw*0+.05:0;env.position.set(0,-aw*17,-aw*1.5)}
const VIEWS={cover:{t:[0,3.5,0],yaw:-.2,pitch:.1,w:5.9,h:8.2},open:{t:[0,2.42,2.7],yaw:-.15,pitch:.62,w:7,h:10.1},letter:{t:[0,0,5.15],yaw:0,pitch:1.24,w:5.35,h:3.85},env:{t:[0,3.9,0],yaw:-.12,pitch:.08,w:6.8,h:10.4}};
const now={t:[0,3,1],yaw:-.6,pitch:.4,w:7,h:10};
function camera(dt){const v=VIEWS[st.view],k=calm?1:1-Math.exp(-dt*4.2);let moving=0;for(let i=0;i<3;i++){const d=v.t[i]-now.t[i];now.t[i]+=d*k;moving+=Math.abs(d)}for(const q of['w','h']){const d=v[q]-now[q];now[q]+=d*k;moving+=Math.abs(d)}
 for(const q of['yaw','pitch']){const d=v[q]+st[q]-now[q];now[q]+=d*k;moving+=Math.abs(d)}if(moving>.004)wake(120);
 const tan=Math.tan(cam.fov*Math.PI/360),dist=Math.max(now.h/2/tan,now.w/2/tan/cam.aspect)/st.zoom,pi=cl(now.pitch,-.05,1.5);cam.position.set(now.t[0]+Math.sin(now.yaw)*Math.cos(pi)*dist,now.t[1]+Math.sin(pi)*dist,now.t[2]+Math.cos(now.yaw)*Math.cos(pi)*dist);cam.lookAt(...now.t)}
function size(){const b=$('stage').getBoundingClientRect();if(film||!b.width)return;R3.setPixelRatio(Math.min(devicePixelRatio||1,2.5));R3.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;
 /* keep the card clear of the buttons */const top=mode==='edit'?52:20,bot=mode==='edit'?64:110;cam.setViewOffset(b.width,b.height+0,0,(bot-top)/2,b.width,b.height);VIEWS.pad=b.height/Math.max(80,b.height-top-bot);cam.updateProjectionMatrix();wake()}
const baseCam=camera;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;if(document.hidden&&!film)return;const flick=lit&&st.open>.6;if(t>busy&&!flick&&!film&&!tweens.length&&!bits.live)return;step(t,dt)}
function step(t,dt){if(tweens.length){tweens=tweens.filter(w=>{const u=cl((t-w.t0)/w.ms);st[w.key]=w.from+(w.to-w.from)*w.fn(u);if(u>=1){w.res();return false}return true});pose()}
 flames.forEach((f,i)=>{if(f.visible)f.scale.set(1+Math.sin(t*.013+i*2)*.1,1+Math.sin(t*.017+i)*.13,1)});
 confetti(dt,t);puffs(dt);const z=st.zoom;st.zoom=z/(film?1.04:VIEWS.pad||1);baseCam(dt);st.zoom=z;R3.render(scene,cam)}

/* ---- things that fall ---- */
const MAX=190,bits={live:0,p:[]},bitM=new T3.MeshBasicMaterial({side:T3.DoubleSide});let bitMesh=null;const dum=new T3.Object3D();
function shape(kind){const s=new T3.Shape();if(kind==='hearts'){s.moveTo(0,-.12);s.bezierCurveTo(-.07,-.06,-.14,0,-.14,.055);s.bezierCurveTo(-.14,.13,-.03,.14,0,.07);s.bezierCurveTo(.03,.14,.14,.13,.14,.055);s.bezierCurveTo(.14,0,.07,-.06,0,-.12)}
 else if(kind==='stars'){for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.055:.13;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}}
 else if(kind==='petals'){s.moveTo(0,-.12);s.bezierCurveTo(.12,-.03,.08,.1,0,.12);s.bezierCurveTo(-.08,.1,-.12,-.03,0,-.12)}
 else if(kind==='snow')s.absarc(0,0,.055,0,6.3);else{s.moveTo(-.055,-.09);s.lineTo(.055,-.09);s.lineTo(.055,.09);s.lineTo(-.055,.09)}return new T3.ShapeGeometry(s,6)}
function clearBits(){if(bitMesh){scene.remove(bitMesh);bitMesh.geometry.dispose();bitMesh.dispose();bitMesh=null}bits.live=0;bits.p=[]}
function burst(){clearBits();if(S.conf==='none'||calm)return;const p=pal(),k=S.conf,cs=(k==='snow'?['#ffffff',p.paper]:k==='petals'?[p.a,lt(p.a,.35),lt(p.a,.6)]:k==='hearts'?[p.a,p.b,lt(p.a,.4)]:k==='stars'?[p.b,p.paper,lt(p.b,.4)]:[p.a,p.b,p.c,p.paper]).map(col);
 bitMesh=new T3.InstancedMesh(shape(k),bitM,MAX);bitMesh.frustumCulled=false;const soft=k==='snow'||k==='petals';
 for(let i=0;i<MAX;i++){const a=Math.random()*6.28,v=1+Math.random()*3.2;bits.p.push(soft?{x:(Math.random()-.5)*9,y:6+Math.random()*9,z:-1+Math.random()*8,vx:0,vy:-.7-Math.random()*.6,vz:0}:{x:(Math.random()-.5)*2,y:1.2+Math.random(),z:1+Math.random()*2,vx:Math.cos(a)*v,vy:5+Math.random()*6.5,vz:Math.sin(a)*v+.6});Object.assign(bits.p[i],{r:Math.random()*6,s:(Math.random()-.5)*9,w:Math.random()*6,k:.8+Math.random()*.7,soft});bitMesh.setColorAt(i,cs[i%cs.length])}
 scene.add(bitMesh);bits.live=1}
function confetti(dt,t){if(!bits.live||!bitMesh)return;let alive=0;bits.p.forEach((b,i)=>{if(!b.rest){alive++;if(!b.soft){b.vy-=7.5*dt;b.vx*=1-1.1*dt;b.vz*=1-1.1*dt;if(b.vy<-1.7)b.vy=-1.7}b.x+=(b.vx+Math.sin(t*.002+b.w)*.35)*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=b.s*dt;
   if(b.y<-.13){b.rest=1;b.y=-.13+i*.0002;if(Math.abs(b.x)<2.7&&b.z>-.3&&b.z<7.2)b.k=0}}
  dum.position.set(b.x,b.y,b.z);b.rest?dum.rotation.set(-Math.PI/2,0,b.r):dum.rotation.set(b.r,b.w,b.r*.7);dum.scale.setScalar(Math.max(b.k,.0001));dum.updateMatrix();bitMesh.setMatrixAt(i,dum.matrix)});bitMesh.instanceMatrix.needsUpdate=true;if(!alive)bits.live=0}
const puffG=new T3.CircleGeometry(.1,16);
function puffs(dt){smoke=smoke.filter(s=>{s.l-=dt;s.m.position.y+=dt*.7;s.m.position.x+=Math.sin(s.l*5+s.o)*dt*.15;s.m.scale.addScalar(dt*1.3);s.m.material.opacity=Math.max(0,s.l*.4);if(s.l<=0){scene.remove(s.m);s.m.material.dispose();return false}wake(100);return true})}
function blow(){lit=false;const v=new T3.Vector3();flames.forEach((f,i)=>{f.getWorldPosition(v);for(let k=0;k<3;k++){const m=new T3.Mesh(puffG,new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4,depthWrite:false}));m.position.set(v.x,v.y+.1+k*.12,v.z+.05);scene.add(m);smoke.push({m,l:1.1+k*.25,o:i+k})}});pose();chime();burst();wake(4000)}

/* ================= music box ================= */
let ac=null,bus=null,tap=null,timer=0;
const N=(s)=>s.split(' ').map(q=>{const[n,d]=q.split(':');return[n,+(d||1)]});
const TUNES={bday:[.42,N('G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4:2 F5:.75 F5:.25 E5 C5 D5 C5:3')],canon:[.3,N('F5:2 E5:2 D5:2 C5:2 A4:2 G4:2 A4:2 C5:2 F5 A5 C6 A5 E5 G5 C6 G5 D5 F5 A5 F5 C5 E5 A5 E5 F5:4')],march:[.36,N('C5:1.5 F5:.75 F5:.25 F5:3 C5:1.5 G5:.75 E5:.25 F5:3 C5:1.5 F5:.75 A5:.25 A5:2 F5:.75 E5:.25 D5:1.5 E5:.5 F5:3')],joy:[.36,N('E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:3')],elise:[.23,N('E5 D#5 E5 D#5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 G#4 B4 C5:3 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 C5 B4 A4:4')]};
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const hz=n=>440*2**((SEMI[n[0]]+(n[1]==='#'?1:0)+(+n.at(-1)+1)*12-69)/12);
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();bus=ac.createGain();bus.gain.value=.5;bus.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
function ping(f,t,v=.3,out=bus){for(const[m,g,d]of[[1,1,1.5],[2.0,.32,.8],[4.1,.14,.3]]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*g,t+.006);e.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(e).connect(out);o.start(t);o.stop(t+d+.05)}}
let song=null;
function hush(){if(song){const s=song;song=null;try{s.gain.setTargetAtTime(0,ac.currentTime,.08)}catch{}setTimeout(()=>s.disconnect(),600)}}
function sing(id=S.tune){hush();if(id==='none'||!audio())return;song=ac.createGain();song.connect(bus);let t=ac.currentTime+.08;const[b,ns]=TUNES[id];for(const[n,d]of ns){const f=hz(n);ping(f*2,t,.24,song);if(d>=1)ping(f/2*1,t,.09,song);t+=d*b}}
function chime(){if(!audio())return;['C5','E5','G5','C6'].forEach((n,i)=>ping(hz(n)*2,ac.currentTime+.03+i*.07,.16))}

/* ================= view + gestures ================= */
function view(v,quiet){st.view=v;st.yaw=st.pitch=0;st.zoom=1;if(v==='cover'){clearBits();tween('open',0,1100)}else if(st.open<1){tween('open',1,mode==='edit'?1300:2200).then(()=>{if(mode==='edit'||quiet)return})}document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));wake()}
const pts=new Map();let g0=null;const gl=$('gl');
gl.addEventListener('pointerdown',e=>{if(film)return;try{gl.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);g0={x:e.clientX,y:e.clientY,t:performance.now(),yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,d:0,multi:pts.size>1||g0?.multi&&pts.size>1};if(pts.size>1){const[a,b]=[...pts.values()];g0.d=Math.hypot(a[0]-b[0],a[1]-b[1])}});
gl.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!g0)return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1){const[a,b]=[...pts.values()];st.zoom=cl(g0.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/(g0.d||1),.7,3.2)}else if(!g0.multi){st.yaw=cl(g0.yaw-(e.clientX-g0.x)*.008,-1.15,1.3);const v=VIEWS[st.view];st.pitch=cl(g0.pitch+(e.clientY-g0.y)*.006,.02-v.pitch,1.45-v.pitch)}wake()});
const up=e=>{if(!pts.delete(e.pointerId)||!g0)return;const tapd=e.type==='pointerup'&&!g0.multi&&Math.hypot(e.clientX-g0.x,e.clientY-g0.y)<9&&performance.now()-g0.t<500;if(!pts.size){g0=null}else g0.multi=true;if(tapd)hit()};
gl.addEventListener('pointerup',up);gl.addEventListener('pointercancel',up);
gl.addEventListener('wheel',e=>{e.preventDefault();st.zoom=cl(st.zoom*Math.exp(-e.deltaY*.0015),.7,3.2);wake()},{passive:false});
gl.addEventListener('keydown',e=>{const k=e.key;if(k==='Enter'||k===' '){e.preventDefault();hit()}else if(k==='ArrowLeft'||k==='ArrowRight'){st.yaw=cl(st.yaw+(k==='ArrowLeft'?-.15:.15),-1.15,1.3);wake()}});
function hit(){if(film||tweens.some(t=>t.key==='open'||t.key==='env'))return;if(mode==='play')return next();if(st.open>.9&&lit&&st.view==='open')return blow();if(st.open>.5&&st.view==='letter')return view('open');view(st.open>.5?'cover':'open')}

/* ================= playing the card ================= */
let stage=0,guest=false;
const hint=(t,acts=[])=>{$('hint').textContent=t;$('acts').replaceChildren(...acts.map(([l,f,hot])=>{const b=document.createElement('button');b.type='button';b.textContent=l;if(hot)b.className='hot';b.onclick=f;return b}))};
const leave=()=>guest?[]:[['Back to editing',stop]];
function play(){mode='play';document.body.classList.add('playing');$('play').hidden=false;hush();clearBits();tweens=[];st.open=0;st.env=0;st.view='env';st.yaw=st.pitch=0;st.zoom=1;lit=!!flames.length;stage=0;pose();size();hint('Tap the envelope to open it',leave());}
async function next(){if(stage===0){stage=1;audio();hint('');tween('env',1,3000);setTimeout(()=>{if(mode==='play'&&!film)st.view='cover',wake()},calm?0:1900);await new Promise(r=>setTimeout(r,calm?20:3050));if(mode==='play'&&stage===1&&!film)hint('Now tap the card',leave())}
 else if(stage===1&&st.env>=1){stage=2;hint('');sing();view('open');setTimeout(()=>{if(stage===2)burst()},calm?0:1250);await new Promise(r=>setTimeout(r,calm?20:2400));if(mode==='play'&&stage===2&&!film)inside()}
 else if(stage===2){if(lit&&st.view==='open'){blow();inside()}else flip()}}
const flip=()=>{view(st.view==='letter'?'open':'letter');inside()};
const inside=()=>hint(lit&&st.view==='open'?'Tap the cake to blow out the candles':'',[[st.view==='letter'?'See the pop-up':'Read the letter',flip,1],['Play again',play],...leave()]);
function stop(){mode='edit';hush();document.body.classList.remove('playing');$('play').hidden=true;st.env=1;clearBits();lit=!!flames.length;tweens=[];pose();size();sync();view('open')}

/* ================= picture and video ================= */
let ready=null;const say=t=>{$('msg-status').textContent=t};
const fname=x=>`${(S.o==='a'?'anniversary':'birthday')}-card${S.to.trim()?'-for-'+S.to.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,''):''}.${x}`;
async function deliver(blob,name){const file=new File([blob],name,{type:blob.type});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return'Shared.'}catch(e){if(e.name==='AbortError')return''}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return'Saved to your downloads.'}
function filmSize(on){film=on?film||{}:null;if(on){R3.setPixelRatio(1);R3.setSize(720,1280,false);cam.clearViewOffset();cam.aspect=720/1280;cam.updateProjectionMatrix()}else size()}
const settle=()=>{const v=VIEWS[st.view];now.t=[...v.t];now.w=v.w;now.h=v.h;now.yaw=v.yaw+st.yaw;now.pitch=v.pitch+st.pitch};
async function photo(){if(film)return;say('');const keepv={...st};tweens=[];film={};st.open=1;st.view='open';st.yaw=st.pitch=0;st.zoom=1;pose();filmSize(true);R3.setSize(1080,1920,false);settle();step(performance.now(),0);const blob=await new Promise(r=>$('gl').toBlob(r,'image/png'));filmSize(false);Object.assign(st,keepv,{open:1,view:'open'});pose();view('open');say('');say(await deliver(blob,fname('png')))}
async function video(){if(film)return;if(ready){const r=ready;say(await deliver(r.blob,fname(r.ext)));return}
 const type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t));
 if(!type||!gl.captureStream)return say('This browser can’t film the card. Save a picture or copy the link instead.');
 say('');hush();clearBits();tweens=[];const snd=S.tune!=='none'&&audio();film={};$('views').hidden=true;$('bar').hidden=true;$('rec').hidden=false;st.open=0;st.env=0;st.view='env';st.yaw=st.pitch=0;st.zoom=1;lit=!!flames.length;pose();filmSize(true);settle();step(performance.now(),0);
 let err=null,rec,stream;const chunks=[];try{stream=gl.captureStream(30);if(snd){tap=ac.createMediaStreamDestination();bus.connect(tap);tap.stream.getAudioTracks().forEach(t=>stream.addTrack(t))}
  rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:6e6});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);const done=new Promise((r,j)=>{rec.onstop=r;rec.onerror=e=>j(e.error||e)});rec.start(1000);
  const T0=performance.now(),TOT=15500,wait=ms=>new Promise(r=>setTimeout(r,Math.max(0,ms-(performance.now()-T0)))),bar=setInterval(()=>$('rec-p').value=(performance.now()-T0)/TOT,200);
  try{await wait(700);tween('env',1,2800);await wait(2500);st.view='cover';await wait(5000);if(snd)sing();st.view='open';tween('open',1,2200);await wait(6200);burst();await wait(8000);st.yaw=.45;await wait(9600);st.yaw=-.1;if(lit){await wait(10400);blow()}await wait(11600);st.yaw=0;st.view='letter';await wait(TOT)}finally{clearInterval(bar)}
  rec.stop();await done}catch(e){err=e}
 if(tap){try{bus.disconnect(tap)}catch{}tap=null}stream?.getTracks().forEach(t=>t.stop());hush();$('rec').hidden=true;$('views').hidden=false;$('bar').hidden=false;st.env=1;st.open=1;clearBits();lit=!!flames.length;filmSize(false);pose();view('open');
 if(err||!chunks.length)return say('Filming stopped early. Keep this page on screen and try again.');const ext=type.includes('mp4')?'mp4':'webm';ready={blob:new Blob(chunks,{type:type.split(';')[0]}),ext};$('video').textContent='Save the video';say('Your video is ready.')}

/* ================= editor ================= */
const TABS=[['theme','Theme'],['colour','Colours'],['words','Words'],['style','Style'],['send','Send']];let tab='theme';
const btn=(cls,on,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-pressed',on);b.onclick=fn;return b};
$('tabs').replaceChildren(...TABS.map(([id,l])=>{const b=document.createElement('button');b.type='button';b.id='t-'+id;b.role='tab';b.setAttribute('aria-controls','p-'+id);b.textContent=l;b.onclick=()=>go(id);return b}));
function go(id){tab=id;TABS.forEach(([k])=>{$('p-'+k).hidden=k!==id;$('t-'+k).setAttribute('aria-selected',k===id)});if(id==='send')$('link').value=cardURL()}
let raf=0,need='';
/* what: 'build' re-cuts the paper, 'text' only re-inks the pages */
function change(o,what='build'){Object.assign(S,o);need=need==='build'||what==='build'?'build':'text';ready=null;$('video').textContent='Make a video';say('');if(!raf)raf=requestAnimationFrame(()=>{raf=0;const n=need;need='';n==='build'?build():redraw();save()});if(tab==='send')$('link').value=cardURL()}
const save=()=>{try{localStorage.setItem('popup-card',JSON.stringify(S))}catch{}};
function thumb(draw){const[c,g]=cv(5,7,36.8);draw(g);return c}
function scrollTo(row,el){if(el)row.scrollLeft=Math.max(0,el.offsetLeft-row.clientWidth/2+el.clientWidth/2)}
function sync(){const p=pal();
 document.querySelectorAll('#occ button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===S.o));
 const list=[...THEMES].sort((a,b)=>(b.for===S.o)-(a.for===S.o)),keepX=$('themes').scrollLeft;
 $('themes').replaceChildren(...list.map(t=>{const b=btn('pick',t.id===S.theme,()=>{change({theme:t.id});if(st.view!=='open')view('open');sync()});b.append(thumb(g=>{const bg=t.dark&&lum(p.sky)>.2?p.d:p.sky;R(g,-2.5,0,5,7,bg);rays(g,0,3.5,mix(bg,p.paper,t.dark?.08:.28),22);at(g,0,3.5,1.25,0,()=>t.motif(g,p))}),t.name);return b}));$('themes').scrollLeft=keepX;
 const cx=$('covers').scrollLeft;$('covers').replaceChildren(...COVERS.map(c=>{const b=btn('pick',c.id===S.cover,()=>{change({cover:c.id},'text');view('cover');sync()});b.append(thumb(g=>drawCover(g,theme(),p,c)),c.name);return b}));$('covers').scrollLeft=cx;
 $('pals').replaceChildren(...PALETTES.map((q,i)=>{const b=btn('pal',i===S.pal&&!S.cols,()=>{change({pal:i,cols:null});sync()});const s=document.createElement('span');for(const k of['sky','a','b','c','d']){const e=document.createElement('i');e.style.background=q[k];s.append(e)}b.append(s,q.name);return b}));
 $('cols').replaceChildren(...ROLES.map(([k,l],i)=>{const w=document.createElement('label'),n=document.createElement('input');n.type='color';n.id='c-'+k;n.value=p[k];n.oninput=()=>{const c=S.cols?[...S.cols]:ROLES.map(()=>'');c[i]=n.value;change({cols:c})};n.onchange=sync;w.append(n,l);return w}));
 const row=(id,arr,key,val,fn)=>{const r=$(id),x=r.scrollLeft;r.replaceChildren(...arr.map((q,i)=>{const v=val(q,i),b=btn('chip',S[key]===v,()=>{change({[key]:v},'text');fn?.(v);sync()});b.textContent=q[1];if(key==='tf'||key==='mf'){b.classList.add('f');b.style.fontFamily=`"${q[0]}"`;b.style.fontWeight=q[2]===600?600:400}return b}));r.scrollLeft=x};
 row('tf',TF,'tf',(q,i)=>i,()=>{fonts();if(S.num)change({});if(st.view==='letter')view('open')});row('mf',MF,'mf',(q,i)=>i,()=>{fonts();view('letter')});row('foil',FOIL,'foil',q=>q[0]);row('conf',CONF,'conf',q=>q[0],()=>{if(st.open<1)view('open');burst()});row('light',LIGHT,'light',q=>q[0],lights);row('tune',TUNE,'tune',q=>q[0],v=>v==='none'?hush():sing(v));
 for(const k of['to','from','title','inside','msg','greet','sign','num'])if($(k).value!==S[k])$(k).value=S[k];$('num-l').textContent=S.o==='a'?'Years together':'Age';
 const W=WORDS[S.o];for(const k of['title','inside','msg'])$('i-'+k).replaceChildren(...W[k].map(q=>{const v=k==='msg'?q[1]:q;const b=btn('chip',S[k]===v,()=>{change({[k]:v},'text');view(FOCUS[k]);sync()});b.textContent=k==='msg'?q[0]:q;return b}));
 if(tab==='send')$('link').value=cardURL()}
const FOCUS={to:'cover',from:'letter',title:'cover',inside:'open',msg:'letter',greet:'letter',sign:'letter',num:'open'};
for(const k in FOCUS){$(k).addEventListener('focus',()=>{if(st.view!==FOCUS[k])view(FOCUS[k])});$(k).addEventListener('input',()=>{if(k==='num')$(k).value=$(k).value.replace(/\D/g,'');change({[k]:$(k).value},k==='num'?'build':'text')});$(k).addEventListener('change',sync);if(k!=='msg')$(k).addEventListener('keydown',e=>{if(e.key==='Enter')$(k).blur()})}
document.querySelectorAll('#occ button').forEach(b=>b.onclick=()=>{const o=b.dataset.o,old=WORDS[S.o],nw=WORDS[o];if(o===S.o)return;const n={o};
 for(const k of['title','inside']){const i=old[k].indexOf(S[k]);if(i>=0)n[k]=nw[k][i]}const m=old.msg.findIndex(q=>q[1]===S.msg);if(m>=0)n.msg=nw.msg[m][1];if(S.sign===NAMES[S.o].sign)n.sign=NAMES[o].sign;
 if(S.tune===(S.o==='b'?'bday':'canon'))n.tune=o==='b'?'bday':'canon';if(S.conf===(S.o==='b'?'confetti':'hearts'))n.conf=o==='b'?'confetti':'hearts';if(theme().for!==o)n.theme=o==='a'?'hearts':'cake';if(S.pal===0&&!S.cols&&o==='a')n.pal=5;else if(S.pal===5&&!S.cols&&o==='b')n.pal=0;
 change(n);view('open');sync();$('themes').scrollLeft=0});
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>view(b.dataset.v));
const any=n=>Math.floor(Math.random()*n);
$('shuffle').onclick=()=>{const l=THEMES.filter(t=>t.for===S.o&&t.id!==S.theme);change({theme:l[any(l.length)].id,pal:(S.pal+1+any(PALETTES.length-1))%PALETTES.length,cols:null,cover:COVERS[any(COVERS.length)].id,tf:any(TF.length),mf:any(MF.length)});fonts();if(st.view==='letter')view('open');sync();const r=$('themes');scrollTo(r,r.querySelector('[aria-pressed=true]'))};
$('preview').onclick=play;$('photo').onclick=photo;$('video').onclick=video;
$('copy').onclick=async()=>{const u=$('link').value=cardURL();try{await navigator.clipboard.writeText(u);say('Link copied.');$('copy').textContent='Link copied';setTimeout(()=>$('copy').textContent='Copy link',2200)}catch{$('link').focus();$('link').select();$('copy').textContent='Press and hold the link above'}};
/* web fonts arrive late: re-ink the pages once they have */
function fonts(){const s=S.title+S.inside+S.to+S.from+S.msg+S.num+'for0123456789';Promise.all([document.fonts.load(fnt(TF,S.tf,40),s),document.fonts.load(fnt(MF,S.mf,40),s)]).then(()=>{S.num.trim()?build():redraw();if(tab==='theme'&&mode==='edit')sync()}).catch(()=>{})}

/* ================= start ================= */
function arrive(){const c=decode(location.hash);if(!c)return false;S=c;guest=true;build();play();fonts();return true}
function start(d){let s=d?.S;if(!s)try{s=JSON.parse(localStorage.getItem('popup-card'))}catch{}S=clean(s);if(d?.tab&&TABS.some(t=>t[0]===d.tab))tab=d.tab;$('fail').hidden=true;go(tab);new ResizeObserver(size).observe($('stage'));requestAnimationFrame(frame);
 if(!arrive()){build();size();sync();fonts();setTimeout(()=>{if(mode==='edit'&&st.open<.1)view('open')},350)}
 addEventListener('hashchange',arrive);document.addEventListener('visibilitychange',()=>{if(document.hidden&&!film)hush();else wake()})}
start();
window.cardApp={encode,decode,view,play,next,st,get S(){return S},set:(o)=>{change(o);sync()},isBusy:()=>tweens.length>0,errors:0};
}
