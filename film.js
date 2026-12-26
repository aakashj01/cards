/* Pictures and videos. A video is drawn one frame at a time on its own clock and then joined,
   so it comes out smooth however slow the phone is, and every theme gets the same timing. */
const say=t=>{$('msg-status').textContent=t};
const fname=x=>`${S.o==='a'?'anniversary':'birthday'}-card${S.to.trim()?'-for-'+S.to.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,''):''}.${x}`;
async function deliver(blob,name){const file=new File([blob],name,{type:blob.type});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return'Shared.'}catch(e){if(e.name==='AbortError')return''}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return'Saved to your downloads.'}

/* ---- storyboards: seconds from the start ---- */
const FPS=30;
const BOARDS={
 story:{len:15,env:[.5,4],open:[4.6,7],burst:5.9,cam:[[0,'env',{yaw:-.05}],[1.4,'env',{yaw:-.02}],[2.6,'env',{y:1.5,h:2.4,w:.8}],[4.3,'cover',{yaw:.04}],[4.8,'cover',{yaw:.07}],[7.2,'open',{yaw:-.1}],[9.7,'open',{yaw:.42,w:-.5,h:-.7}],[11.2,'letter',{}],[15,'letter',{w:-.12,h:-.1}]]},
 quick:{len:7,env:null,open:[.7,3],burst:2,cam:[[0,'cover',{yaw:-.08}],[.9,'cover',{yaw:0}],[3.1,'open',{yaw:-.1}],[7,'open',{yaw:.42,w:-.5,h:-.7}]]}};
const KINDS={story:{board:'story',w:1080,h:1920},quick:{board:'quick',w:1080,h:1920},square:{board:'story',w:1080,h:1080,room:1.22}};
const glide=u=>u*u*u*(u*(u*6-15)+10);
const spot=([,v,o])=>{const V=VIEWS[v];return[V.t[0],V.t[1]+(o.y||0),V.t[2],V.yaw+(o.yaw||0),V.pitch,V.w+(o.w||0),V.h+(o.h||0)]};
/* puts the whole scene exactly where it belongs at second t */
function scenePose(b,t){st.env=b.env?cl((t-b.env[0])/(b.env[1]-b.env[0])):1;st.open=glide(cl((t-b.open[0])/(b.open[1]-b.open[0])));pose();
 let i=b.cam.findIndex(k=>k[0]>t);if(i<0)i=b.cam.length-1;const A=b.cam[Math.max(0,i-1)],Z=b.cam[i],u=glide(cl((t-A[0])/(Z[0]-A[0]||1))),a=spot(A),z=spot(Z),q=a.map((v,k)=>v+(z[k]-v)*u);
 now.t=q.slice(0,3);[now.yaw,now.pitch,now.w,now.h]=q.slice(3)}
function rollIn(w,h,room=1.05){tweens=[];clearBits();smoke.forEach(s=>scene.remove(s.m));smoke=[];film={};lit=!!flames.length;st.yaw=st.pitch=0;st.zoom=1/room;R3.setPixelRatio(1);R3.setSize(w,h,false);cam.clearViewOffset();cam.aspect=w/h;cam.updateProjectionMatrix()}
function rollOut(){film=null;clearBits();lit=!!flames.length;Object.assign(st,{env:1,open:1,zoom:1,yaw:0,pitch:0});pose();size();view('open')}
const shoot=t=>{flicker(t*1000);aim();R3.render(scene,cam)};

async function photo(){if(film)return;say('');rollIn(1080,1920);scenePose(BOARDS.quick,3.1);shoot(3.1);const blob=await new Promise(r=>$('gl').toBlob(r,'image/png'));rollOut();$('photo-status').textContent=await deliver(blob,fname('png'))}

/* ---- encoding ---- */
const script=src=>new Promise((r,j)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=()=>{s.remove();j(Error('load'))};document.head.append(s)});
async function codecFor(w,h){for(const[codec,mux]of[['avc1.640028','avc'],['avc1.4d0028','avc'],['avc1.42e028','avc'],['vp09.00.40.08','vp9']]){const cfg={codec,width:w,height:h,bitrate:7e6,framerate:FPS,...(mux==='avc'?{avc:{format:'avc'}}:{})};try{if((await VideoEncoder.isConfigSupported(cfg)).supported)return{cfg,mux}}catch{}}return null}
/* The music is a ready-made AAC track, already cut and faded to the video's length. */
async function soundtrack(kind){if(S.tune==='none')return null;const r=await fetch(`music/${S.tune}-${KINDS[kind].board}.aac`);if(!r.ok)throw Error('load');const d=new Uint8Array(await r.arrayBuffer()),out=[];
 for(let i=0;i+7<d.length&&d[i]===255;){const n=(d[i+3]&3)<<11|d[i+4]<<3|d[i+5]>>5;if(n<8)break;out.push(d.slice(i+(d[i+1]&1?7:9),i+n));i+=n}return out}
let kind='story',ready=null,cancel=false;
const KIND_LABEL={story:'full story',quick:'quick reveal',square:'square video'};
function unready(){if(!ready)return;URL.revokeObjectURL($('clip').src);$('clip').removeAttribute('src');$('clip').load();$('clip').hidden=true;ready=null;$('video').textContent='Make the video';say('')}
async function video(){if(film)return;if(ready){say(await deliver(ready.blob,fname('mp4')));return}
 if(!window.VideoEncoder||!window.VideoFrame)return say('This browser is too old to make videos. Update iOS to 16.4 or later, or send the link instead.');
 const K=KINDS[kind],b=BOARDS[K.board],total=b.len*FPS;let enc=null,fail=null,lock=null;cancel=false;hush();say('');
 $('views').hidden=$('bar').hidden=true;$('rec').hidden=false;$('rec-t').textContent='Making your video. Keep this page open.';$('rec-p').value=0;rollIn(K.w,K.h,K.room);
 try{const[c,snd]=await Promise.all([codecFor(K.w,K.h),soundtrack(kind),window.Mp4Muxer||script('mp4-muxer.js')]);if(!c)throw Error('codec');try{lock=await navigator.wakeLock?.request('screen')}catch{}
  const target=new Mp4Muxer.ArrayBufferTarget(),mux=new Mp4Muxer.Muxer({target,fastStart:'in-memory',video:{codec:c.mux,width:K.w,height:K.h,frameRate:FPS},...(snd?{audio:{codec:'aac',numberOfChannels:1,sampleRate:44100}}:{})});
  enc=new VideoEncoder({output:(ch,m)=>mux.addVideoChunk(ch,m),error:e=>{fail=e}});enc.configure(c.cfg);
  if(snd)snd.forEach((d,i)=>{const us=n=>Math.round(n*1024/44100*1e6);if(us(i)<b.len*1e6)mux.addAudioChunkRaw(d,'key',us(i),us(i+1)-us(i),i?undefined:{decoderConfig:{codec:'mp4a.40.2',numberOfChannels:1,sampleRate:44100,description:new Uint8Array([0x12,0x08])}})});
  const dt=1/FPS,burstAt=Math.round(b.burst*FPS);
  for(let i=0;i<total;i++){if(cancel)throw Error('cancel');if(fail)throw fail;const t=i*dt;if(i===burstAt)burst(rnd(7),true);scenePose(b,t);confetti(dt,t*1000);shoot(t);
   const f=new VideoFrame($('gl'),{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%(FPS*2)===0});f.close();$('rec-p').value=(i+1)/total;
   do await new Promise(r=>setTimeout(r,0));while(enc.encodeQueueSize>5&&!fail)}
  await enc.flush();if(fail)throw fail;enc.close();enc=null;mux.finalize();ready={blob:new Blob([target.buffer],{type:'video/mp4'}),iphone:c.mux==='avc'}}
 catch(e){fail=e;try{enc?.close()}catch{}}
 lock?.release?.().catch?.(()=>{});$('rec').hidden=true;$('views').hidden=$('bar').hidden=false;rollOut();
 if(!ready)return say(fail?.message==='cancel'?'Video cancelled.':fail?.message==='codec'?'This browser can’t make videos. Try Safari, or send the link instead.':fail?.message==='load'?'The music or video tools didn’t load. Check your connection and try again.':'The video stopped partway. Keep this page on screen and try again.');
 const v=$('clip');v.src=URL.createObjectURL(ready.blob);v.hidden=false;v.style.aspectRatio=K.w+'/'+K.h;$('video').textContent='Save or send the video';say(ready.iphone?'Your '+KIND_LABEL[kind]+' is ready.':'Your '+KIND_LABEL[kind]+' is ready, but this browser’s format may not play on iPhones. Make it in Safari or Chrome instead.')}
document.querySelectorAll('#kinds button').forEach(b=>b.onclick=()=>{unready();kind=b.dataset.k;document.querySelectorAll('#kinds button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('video').onclick=video;$('photo').onclick=photo;$('rec-x').onclick=()=>{cancel=true};
