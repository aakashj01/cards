/* Renders every tune in card.js to AAC, looped, cut and faded to each video length in film.js.
   Run after changing TUNES:  node tools/bake-music.js   (needs playwright and ffmpeg) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..'),LEN={story:15,quick:7};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 const src=fs.readFileSync(root+'/card.js','utf8'),cut=(a,z)=>src.slice(src.indexOf(a),src.indexOf(z,src.indexOf(a)));
 await p.evaluate(s=>{(0,eval)(s.replace(/^(const|let) /gm,'var '))},cut('const N=(s)','function audio(')+cut('function ping(','let song=')+cut('function score(','function chime('));
 for(const id of await p.evaluate(()=>Object.keys(TUNES)))for(const[k,len]of Object.entries(LEN)){
  const pcm=await p.evaluate(async({id,len})=>{const o=new OfflineAudioContext(1,44100*len,44100),g=o.createGain();g.connect(o.destination);g.gain.setValueAtTime(1,len-1.6);g.gain.linearRampToValueAtTime(0,len-.05);let t=.25;while(t<len)t=score(g,id,t)+.5;
   const d=(await o.startRendering()).getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));const i=new Int16Array(d.length);d.forEach((v,j)=>i[j]=v/m*.8*32767);const u=new Uint8Array(i.buffer);let s='';for(let j=0;j<u.length;j+=8192)s+=String.fromCharCode(...u.subarray(j,j+8192));return btoa(s)},{id,len});
  execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','44100','-ac','1','-i','-','-c:a','aac','-b:a','80k','-f','adts',`${root}/music/${id}-${k}.aac`],{input:Buffer.from(pcm,'base64')})}
 await b.close()})();
