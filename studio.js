/* GIFs and stickers. The card GIF films the 3D card opening and closing in a loop; stickers are flat art cut out with a white edge. */

/* ---- a small GIF writer: one shared palette, only changed pixels stored ---- */
function gifPalette(images,extra=[]){const n=new Map();for(const d of images)for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const k=(d[i]>>2)<<12|(d[i+1]>>2)<<6|d[i+2]>>2;n.set(k,(n.get(k)||0)+1)}
 const all=[...n].map(([k,c])=>[(k>>12)*4+2,(k>>6&63)*4+2,(k&63)*4+2,Math.sqrt(c)]),keep=extra.map(hex);
 const span=b=>{const lo=[255,255,255],hi=[0,0,0];let w=0;for(const p of b){w+=p[3];for(let i=0;i<3;i++){if(p[i]<lo[i])lo[i]=p[i];if(p[i]>hi[i])hi[i]=p[i]}}const s=hi.map((v,i)=>(v-lo[i])*[.8,1,.6][i]),ax=s.indexOf(Math.max(...s));return{b,ax,w,score:s[ax]*Math.sqrt(w)}};
 let boxes=[span(all)];while(boxes.length<255-keep.length){let m=0;boxes.forEach((q,i)=>{if(q.score>boxes[m].score)m=i});const q=boxes[m];if(q.b.length<2||q.score<=0)break;q.b.sort((x,y)=>x[q.ax]-y[q.ax]);let a=0,i=0;while(i<q.b.length-1&&a+q.b[i][3]<q.w/2)a+=q.b[i++][3];i=Math.max(1,i);boxes.splice(m,1,span(q.b.slice(0,i)),span(q.b.slice(i)))}
 return[...keep,...boxes.filter(q=>q.b.length).map(({b,w})=>[0,1,2].map(i=>Math.round(b.reduce((s,p)=>s+p[i]*p[3],0)/w)))]}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v-7.5)*.55);
function gifWriter(w,h,pal,cs,clear){let buf=new Uint8Array(1<<20),n=0;const CLEAR=255,lut=new Int16Array(1<<18).fill(-1),keys=new Int32Array(16384),vals=new Uint16Array(16384);let prev=null;
 const need=k=>{if(n+k>buf.length){const b=new Uint8Array(Math.max(buf.length*2,n+k));b.set(buf);buf=b}},by=(...a)=>{need(a.length);for(const v of a)buf[n++]=v},u16=v=>by(v&255,v>>8);
 by(...[...'GIF89a'].map(c=>c.charCodeAt()));u16(w);u16(h);by(0xf7,CLEAR,0);for(let i=0;i<256;i++)by(...(pal[i]||[0,0,0]));by(0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt()),3,1,0,0,0);
 const near=k=>{const r=(k>>12)*4+2,g=(k>>6&63)*4+2,b=(k&63)*4+2;let m=0,best=1e9;for(let i=0;i<pal.length;i++){const p=pal[i],a=r-p[0],c=g-p[1],d=b-p[2],e=a*a*2+c*c*4+d*d*1.5;if(e<best){best=e;m=i}}return lut[k]=m};
 const c8=v=>v<0?0:v>255?255:v|0;
 function lzw(px){by(8);let size=9,next=258,acc=0,bits=0,start=n;by(0);let left=0;
  const byte=b=>{if(left===255){buf[start]=255;start=n;by(0);left=0}by(b);left++},emit=c=>{acc|=c<<bits;bits+=size;while(bits>=8){byte(acc&255);acc>>>=8;bits-=8}};
  keys.fill(0);emit(256);let cur=px[0];for(let i=1;i<px.length;i++){const c=px[i],key=(cur<<8|c)+1;let q=(cur*31^c*977)&16383;while(keys[q]&&keys[q]!==key)q=q+1&16383;if(keys[q]===key){cur=vals[q];continue}emit(cur);if(next<4096){keys[q]=key;vals[q]=next;if(next===1<<size&&size<12)size++;next++}else{emit(256);keys.fill(0);size=9;next=258}cur=c}
  emit(cur);emit(257);if(bits)byte(acc&255);buf[start]=left;if(left)by(0)}
 return{add(d){const ix=new Uint8Array(w*h);let x0=w,y0=h,x1=-1,y1=-1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const j=i*4;let v=CLEAR;if(d[j+3]>=128){const t=clear?0:BAYER[(y&3)<<2|x&3],k=(c8(d[j]+t)>>2)<<12|(c8(d[j+1]+t)>>2)<<6|c8(d[j+2]+t)>>2;v=lut[k];if(v<0)v=near(k)}ix[i]=v;if(clear?v!==CLEAR:!prev||prev[i]!==v){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
   if(x1<0)x0=y0=x1=y1=0;const W=x1-x0+1,H=y1-y0+1,px=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y+y0)*w+x+x0;px[y*W+x]=!clear&&prev&&prev[i]===ix[i]?CLEAR:ix[i]}prev=ix;
   by(0x21,0xf9,4,(clear?2:1)<<2|1);u16(cs);by(CLEAR,0,0x2c);u16(x0);u16(y0);u16(W);u16(H);by(0);lzw(px)},
  end(){by(0x3b);return new Blob([buf.subarray(0,n)],{type:'image/gif'})}}}

/* ---- the card, opening and closing for ever ---- */
const LOOP={w:400,h:500,cs:7,n:74,burst:1.25};
function loopPose(t,len){const up=glide(cl((t-.25)/1.7)),dn=glide(cl((t-(len-1.55))/1.5)),o=up*(1-dn);st.env=1;st.open=o;pose();const a=spot([0,'cover',{yaw:.02}]),z=spot([0,'open',{yaw:.12+.26*Math.sin((t/len-.25)*6.283),y:.12,w:.2,h:1.15}]),q=a.map((v,i)=>v+(z[i]-v)*o);now.t=q.slice(0,3);[now.yaw,now.pitch,now.w,now.h]=q.slice(3)}
async function cardGif(){const{w,h,cs,n,burst:at0}=LOOP,dt=cs/100,len=n*dt,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';const grab=()=>{g.drawImage($('gl'),0,0,w,h);return g.getImageData(0,0,w,h).data};
 cancel=false;hush();$('views').hidden=$('bar').hidden=true;$('rec').hidden=false;$('rec-t').textContent='Making your GIF. Keep this page open.';$('rec-p').value=0;rollIn(w*2,h*2);
 try{const look=[];for(const t of[0,.9,1.3,2.4,len-.8]){loopPose(t,len);shoot(t);look.push(grab().slice())}const p=pal(),out=gifWriter(w,h,gifPalette(look,[p.a,p.b,p.c,p.paper]),cs,false);
  for(let i=0;i<n;i++){if(cancel)return null;const t=i*dt;if(i===Math.round(at0/dt))burst(rnd(7),true);if(t>len-1.7)bits.p.forEach(b=>b.k*=.82);loopPose(t,len);confetti(dt,t*1000);shoot(t);out.add(grab());$('rec-p').value=(i+1)/n;await new Promise(r=>setTimeout(r,0))}return out.end()}
 finally{$('rec').hidden=true;$('views').hidden=$('bar').hidden=false;rollOut()}}

/* ---- stickers ---- */
const paper2=()=>{const p=pal();return{...p,paper:mix(p.paper,p.sky,.24)}};
/* where a theme's picture really sits, so every one fills the sticker */
function artBox(t,p){const s=24,c=document.createElement('canvas');c.width=c.height=9*s;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(s,0,0,-s,4.5*s,4.5*s);t.motif(g,p);const d=g.getImageData(0,0,9*s,9*s).data;let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let y=0,i=3;y<9*s;y++)for(let x=0;x<9*s;x++,i+=4)if(d[i]>40){if(x<a)a=x;if(x>b)b=x;if(y<e)e=y;if(y>f)f=y}return{x:(a+b)/2/s-4.5,y:4.5-(e+f)/2/s,w:(b-a+1)/s,h:(f-e+1)/s}}
const layerA=document.createElement('canvas'),layerB=document.createElement('canvas');
/* u: place in the loop, 0 to 1; null for a still */
function sticker(g,size,{show,words,u=null,box}){const p=paper2(),t=theme(),a=layerA.getContext('2d'),b=layerB.getContext('2d'),w=u===null?0:Math.sin(u*6.283),hop=u===null?0:Math.abs(Math.sin(u*6.283));for(const c of[layerA,layerB]){c.width=c.height=size}
 const pic=show!=='words',txt=show!=='pic'&&words.trim(),P_=(fn)=>{a.save();a.setTransform(size,0,0,-size,0,size);fn();a.restore()};
 if(pic)P_(()=>{const W=txt?.74:.84,H=txt?.52:.82,k=Math.min(W/box.w,H/box.h);a.translate(.5,(txt?.64:.5)+hop*.018);a.rotate(w*.06);a.scale(k*(1-hop*.012),k*(1+hop*.02));a.translate(-box.x,-box.y);t.motif(a,p)});
 if(txt)P_(()=>{const c=[p.a,p.c,p.d].find(c=>contrast('#ffffff',c)>=3.2)||INK;a.translate(.5,pic?.2:.5);a.rotate(-w*.025);const s=1+.03*w;a.scale(s/10,s/10);put(a,words,0,0,8.7,pic?2.6:7,q=>fnt(TF,S.tf,q),foil(c),{max:pic?1.7:3.4,lh:1})});
 [[.1,.86,.05,0],[.9,.9,.062,.3],[.93,.5,.045,.62],[.065,.46,.05,.8],[.5,.95,.035,.5]].forEach(([x,y,r,o],i)=>{if(show==='words'&&i===4)return;const k=u===null?[.9,1,.8,.9,0][i]:Math.max(0,Math.sin((u+o)*6.283));if(k>.12)P_(()=>S.o==='a'?heart(a,x,y,r*.62*k,i%2?p.a:p.b,(i-2)*.12):star(a,x,y,r*k,i%2?p.b:p.a,i%2?5:4,i%2?.46:.32,(i-2)*.1))});
 const r=size*.022;for(let i=0;i<30;i++)b.drawImage(layerA,Math.cos(i/30*6.283)*r,Math.sin(i/30*6.283)*r);b.globalCompositeOperation='source-in';b.fillStyle='#fff';b.fillRect(0,0,size,size);b.globalCompositeOperation='source-over';
 g.clearRect(0,0,size,size);if(u===null){g.save();g.shadowColor='rgba(20,10,20,.32)';g.shadowBlur=size*.012;g.shadowOffsetY=size*.005;g.drawImage(layerB,0,0);g.restore()}else g.drawImage(layerB,0,0);g.drawImage(layerA,0,0)}
async function stickerFile(moving){const size=moving?400:512,c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:moving}),o={show:made.show,words:$('st-words').value,box:artBox(theme(),paper2())};
 await document.fonts.load(fnt(TF,S.tf,40),o.words||'A').catch(()=>{});if(!moving){sticker(g,size,o);return new Promise(r=>c.toBlob(r,'image/png'))}
 const N=32,shots=[];for(let i=0;i<N;i++){sticker(g,size,{...o,u:i/N});shots.push(g.getImageData(0,0,size,size).data);if(i%4===3)await new Promise(r=>setTimeout(r,0))}
 const out=gifWriter(size,size,gifPalette([0,5,11,16,22].map(i=>shots[i]),['#ffffff']),5,true);for(const d of shots){out.add(d);await new Promise(r=>setTimeout(r,0))}return out.end()}

/* ---- the panel ---- */
const made={kind:'gif',show:'both',blob:null,busy:false,own:false},MAKE={gif:['Make the GIF','Your GIF is ready.'],move:['Make the sticker','Your moving sticker is ready.'],still:['Make the sticker','Your sticker is ready.']};
const stickerWords=()=>{const t=S.title.trim(),n=S.to.trim();return(n&&/birthday$|mubarak$/i.test(t)&&(t+n).length<40?t+' '+n:t)||n||'Hooray!'};
/* called whenever the card or the options change: the old file no longer matches */
function stale(){if(!made.own&&$('st-words').value!==stickerWords())$('st-words').value=stickerWords();if(!made.blob)return;URL.revokeObjectURL($('made').src);$('made').removeAttribute('src');$('made').hidden=true;made.blob=null;$('make').textContent=MAKE[made.kind][0];$('make-status').textContent=''}
function studio(){document.querySelectorAll('#makes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===made.kind));$('st-opts').hidden=made.kind==='gif';$('st-field').hidden=made.show==='pic';document.querySelectorAll('#st-show button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===made.show));$('make').textContent=MAKE[made.kind][0]}
document.querySelectorAll('#makes button').forEach(b=>b.onclick=()=>{if(made.busy)return;made.kind=b.dataset.k;stale();studio()});
document.querySelectorAll('#st-show button').forEach(b=>b.onclick=()=>{if(made.busy)return;made.show=b.dataset.v;stale();studio()});
$('st-words').oninput=e=>{made.own=!!e.target.value.trim();if(made.own)stale()};$('st-words').onblur=()=>stale();
$('make').onclick=async()=>{if(film||made.busy)return;const say=t=>{$('make-status').textContent=t},k=made.kind;if(made.blob)return say(await deliver(made.blob,fname(k==='still'?'png':'gif').replace('-card',k==='gif'?'-card':'-sticker')));
 made.busy=true;say(k==='gif'?'':'Cutting it out…');const was=JSON.stringify([S,made.show,$('st-words').value]);let blob=null;try{blob=k==='gif'?await cardGif():await stickerFile(k==='move')}catch(e){console.warn(e);say('That didn’t work this time. Keep this page on screen and try again.');made.busy=false;return}made.busy=false;
 if(!blob)return say('GIF cancelled.');if(was!==JSON.stringify([S,made.show,$('st-words').value]))return say('The card changed while this was being made. Tap again for the new one.');
 made.blob=blob;const i=$('made');i.src=URL.createObjectURL(blob);i.hidden=false;i.className=k==='gif'?'':'cut';$('make').textContent='Save or send it';say(MAKE[k][1])};
