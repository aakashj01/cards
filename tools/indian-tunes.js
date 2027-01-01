/* Composes and renders the Indian tunes: every instrument here is synthesised, every melody is original
   (apart from the public-domain Happy Birthday, Auld Lang Syne and Jingle Bells). Writes music/<id>.mp3 for cards and <id>-story/-quick.aac for videos.
   Run:  node tools/indian-tunes.js [id ...]   (needs ffmpeg) */
const path=require('path'),{execFileSync}=require('child_process'),SR=44100,TAU=Math.PI*2;
let seed=5;const rand=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1};
/* sargam: capitals are shuddh, r g d n komal, M tivra; a dot before is the lower octave, ' after is the upper */
const NOTE={S:0,r:1,R:2,g:3,G:4,m:5,M:6,P:7,d:8,D:9,n:10,N:11};
const parse=s=>s.replace(/\|/g,' ').trim().split(/\s+/).map(q=>{const[n,d]=q.split(':');return{semi:n==='-'?null:NOTE[n.replace(/[.']/g,'')]+(n.includes("'")?12:0)-(n[0]==='.'?12:0),d:+(d||1)}});
const beats=l=>l.reduce((a,n)=>a+n.d,0);
const mixIn=(b,t,x,g)=>{const o=Math.round(t*SR);for(let i=0;i<x.length&&o+i<b.length;i++)if(o+i>=0)b[o+i]+=x[i]*g};

/* plucked string with a buzzing bridge: a bright band sweeps down through the harmonics. bend = semitones it slides up from */
function pluck(f,len,{buzz=.9,bright=15,decay=1.3,bend=0,attack=.002}={}){const n=Math.round(len*SR),o=new Float32Array(n),K=Math.min(26,Math.floor(9000/f)),A=new Float64Array(K+1);let ph=0;
 for(let i=0;i<n;i++){const t=i/SR;if(i%64===0){const c=Math.log2(3)+(Math.log2(bright)-Math.log2(3))*Math.exp(-t*3.2);for(let k=1;k<=K;k++){const q=Math.log2(k)-c;A[k]=Math.exp(-t*(decay+.11*k))*(.55/k**1.15+buzz*.34*Math.exp(-q*q/.5)/Math.sqrt(k))}}
  const b=bend?-bend*Math.max(0,1-t/.16)**2:0;ph+=TAU*f*2**((b+.05*Math.sin(TAU*5*t)*Math.min(1,t*2))/12)/SR;const c2=2*Math.cos(ph);let s1=Math.sin(ph),s0=0,v=0;for(let k=1;k<=K;k++){v+=A[k]*s1;const s=c2*s1-s0;s0=s1;s1=s}
  o[i]=v*Math.min(1,t/attack)*Math.min(1,(len-t)/.05)}return o}
/* hammered strings: three slightly detuned courses, quick bright strike */
function hammer(f,len){const n=Math.round(len*SR),o=new Float32Array(n);for(const[det,g]of[[1,1],[1.0016,.8],[.9986,.7]])for(let k=1;k<=9&&f*k<11000;k++){const w=TAU*f*det*k*(1+.00012*k*k)/SR,a=g*[0,1,.62,.5,.3,.24,.16,.12,.09,.06][k],d=2.7+k*.8;let c=Math.cos(w),x=1,y=0,s=Math.sin(w);const e=Math.exp(-d/SR);let q=a;for(let i=0;i<n;i++){o[i]+=y*q;const X=x*c-y*s;y=x*s+y*c;x=X;q*=e}}
 for(let i=0;i<n;i++){const t=i/SR;o[i]=(o[i]+rand()*.5*Math.exp(-t*260))*Math.min(1,(len-t)/.05)}return o}
/* a wind line played in one breath per phrase: pitch glides between notes, vibrato swells on long ones */
function wind(notes,sa,beat,{formant,noise=0,vib=.22,glide=.07,rate=5.4,kmax=22}){const total=beats(notes)*beat,n=Math.round((total+.4)*SR),o=new Float32Array(n);const segs=[];let t=0;for(const q of notes){segs.push([t,t+q.d*beat,q.semi]);t+=q.d*beat}
 let ph=0,semi=segs.find(s=>s[2]!==null)[2],amp=0,si=0,lp=0,bp=0,K=1;const A=new Float64Array(kmax+1);
 for(let i=0;i<n;i++){const t=i/SR;while(si<segs.length-1&&t>=segs[si][1])si++;const[a,b,m]=segs[si],on=m!==null&&t<b,since=t-a;if(on){const target=m;if(amp<.02)semi=target-.6;semi+=(target-semi)*(1-Math.exp(-1/(glide*.45*SR)))}
  const repeat=si>0&&segs[si-1][2]===m,dip=on&&since<.05?(repeat?.35:.78)+(repeat?.65:.22)*since/.05:1,goal=on?dip*(b-a>.9?1-.18*Math.max(0,(since-.25)/(b-a)):.94):0;amp+=(goal-amp)*(1-Math.exp(-1/((on?.018:.05)*SR)));
  const v=vib*Math.min(1,Math.max(0,since-.18)*2.4)*Math.sin(TAU*rate*t),f=sa*2**((semi+v)/12);ph+=TAU*f/SR;if(i%128===0){K=Math.min(kmax,Math.floor(9500/f));for(let k=1;k<=K;k++)A[k]=formant(k*f,k)}
  const c2=2*Math.cos(ph);let s1=Math.sin(ph),s0=0,x=0;for(let k=1;k<=K;k++){x+=A[k]*s1;const s=c2*s1-s0;s0=s1;s1=s}
  let br=0;if(noise){const w=rand();lp+=.35*(w-lp);bp+=.06*(lp-bp);br=(lp-bp)*noise*(1+2.2*Math.exp(-since*22))}o[i]=(x*(1+.05*Math.sin(TAU*rate*t+1))+br)*amp}return o}
const hump=(f,c,w)=>Math.exp(-(((f-c)/w)**2));
const SHEHNAI={formant:(f,k)=>(.16/k+.5*hump(f,1250,520)+.34*hump(f,2700,700)+.1*hump(f,4200,900))*(k%2?1:.8),noise:.05,vib:.26,glide:.06};
const BANSURI={formant:(f,k)=>[0,1,.34,.15,.05,.025,.01][k]||0,noise:.5,vib:.2,glide:.1,rate:4.9,kmax:6};

/* drums */
const drum=(len,fn)=>{const n=Math.round(len*SR),o=new Float32Array(n);const s={};for(let i=0;i<n;i++)o[i]=fn(i/SR,s)*Math.min(1,(len-i/SR)/.02);return o};
const modes=(f,l)=>t=>{let v=0;for(const[r,a,d]of l)v+=a*Math.sin(TAU*f*r*t)*Math.exp(-t*d);return v};
const kit=f=>{const na=modes(f,[[1,.25,16],[2,.8,9],[3,.55,11],[4,.25,16],[5,.12,22]]),tin=modes(f,[[1,.9,5.5],[2,.35,8],[3,.12,12]]);
 const ge=(a=1,up=26)=>drum(.75,(t,s)=>{s.p=(s.p||0)+TAU*(84+up*Math.min(1,t*7)-14*Math.exp(-t*60)*-1)/SR;return a*(Math.sin(s.p)+.4*Math.sin(2*s.p)+.16*Math.sin(3*s.p))*Math.exp(-t*5.2)*Math.min(1,t*500)+rand()*.25*Math.exp(-t*220)});
 const N_=drum(.5,t=>na(t)+rand()*.55*Math.exp(-t*380)),T_=drum(.8,t=>tin(t)+rand()*.2*Math.exp(-t*300)),k=drum(.09,(t,s)=>{s.l=(s.l||0)+.4*(rand()-(s.l||0));return s.l*1.3*Math.exp(-t*60)+.3*Math.sin(TAU*f*1.4*t)*Math.exp(-t*70)}),G=ge();
 return{na:[[N_,.6]],tin:[[T_,.5]],ti:[[k,.5]],ge:[[G,.8]],dha:[[N_,.6],[G,.85]],dhin:[[T_,.5],[G,.8]],ka:[[k,.45]]}};
const TABLA=kit(311);
const DHOL=(()=>{const lo=drum(.55,(t,s)=>{s.p=(s.p||0)+TAU*(62+70*Math.exp(-t*34))/SR;return(Math.sin(s.p)+.55*Math.sin(2.02*s.p)+.25*Math.sin(3.1*s.p))*Math.exp(-t*7.5)+rand()*.5*Math.exp(-t*120)}),hi=drum(.2,(t,s)=>{const w=rand();s.l=(s.l||0)+.55*(w-(s.l||0));return(w-s.l)*1.1*Math.exp(-t*48)+.7*Math.sin(TAU*(410-60*t)*t)*Math.exp(-t*38)+.35*Math.sin(TAU*935*t)*Math.exp(-t*55)}),clap=drum(.16,t=>rand()*(Math.exp(-t*50)+.7*Math.exp(-Math.abs(t-.012)*400)));return{dha:[[lo,1],[hi,.55]],ge:[[lo,.95]],na:[[hi,.6]],n:[[hi,.32]],clap:[[clap,.25]]}})();
/* pattern: bols separated by spaces, one step each; "-" rests */
const play=(b,set,pat,t0,step,t1,g=1,swing=0)=>{const l=pat.replace(/\|/g,' ').trim().split(/\s+/);for(let i=0,t=t0;t<t1-.01;i++,t+=step){const q=l[i%l.length];if(q!=='-')for(const h of q.split('+'))for(const[x,a]of set[h])mixIn(b,t+(i%2?swing*step:0)+rand()*.003,x,a*g*(1+rand()*.07))}};
const drone=(b,sa,t1,g,fifth=7)=>{for(let t=0,i=0;t<t1;i++,t+=.62){const s=[fifth-12,0,0,-12][i%4];mixIn(b,t,pluck(sa*2**(s/12)/1,3.2,{buzz:1.5,bright:18,decay:.85,attack:.012}),g*(i%4===3?1.15:.8))}};
const strings=(b,notes,sa,beat,t0,g,o={})=>{let t=t0,prev=null;for(const q of notes){if(q.semi!==null){const len=Math.min(2.6,q.d*beat+1.1),up=prev!==null&&q.semi>prev&&q.d>=1.5?Math.min(2,q.semi-prev):0;mixIn(b,t,pluck(sa*2**(q.semi/12),len,{...o,bend:o.nobend?0:up}),g*(q.d<1?.82:1));prev=q.semi}t+=q.d*beat}return t};
const chikari=(b,sa,times,g)=>times.forEach(t=>[12,19,24].forEach((s,i)=>mixIn(b,t+i*.016,pluck(sa*2**(s/12),1.1,{buzz:.5,decay:2.4}),g)));
function room(x,wet=.2,size=1){const n=x.length,o=new Float32Array(n);for(const[d,g]of[[1557,.8],[1617,.79],[1491,.81],[1422,.82]].map(q=>[Math.round(q[0]*1.35*size),q[1]])){const y=new Float32Array(n);let l=0;for(let i=0;i<n;i++){const p=i>=d?y[i-d]:0;l+=.55*(p-l);y[i]=x[i]+l*g;o[i]+=y[i]*.25}}for(const d of[225,556]){const y=new Float32Array(n);for(let i=0;i<n;i++){const a=i>=d?o[i-d]:0,b=i>=d?y[i-d]:0;y[i]=-.5*o[i]+a+.5*b}o.set(y)}return x.map((v,i)=>v+o[i]*wet)}
const buffer=s=>new Float32Array(Math.round(s*SR));

const TUNES={
/* Happy Birthday on shehnai and sitar over a dadra (6-beat) tabla, then again with the dhol */
desi(){const bt=.4,sa=293.66,v=parse(".P:.75 .P:.25 .D .P S .N:2 .P:.75 .P:.25 .D .P R S:2 .P:.75 .P:.25 P G S .N .D:2 m:.75 m:.25 G S R S:2"),L=24*bt,t0=.12,b=buffer(t0+2*L+2.6),lead=buffer(b.length/SR);
 mixIn(lead,t0,wind(v,sa*2,bt,SHEHNAI),.3);strings(b,v,sa,bt,t0,.24,{nobend:1});const w=parse(".P:.5 .D:.25 .P:.25 .D .P S .N:1.5 S:.25 .N:.25 .P:.5 .D:.25 .P:.25 .D .P R S:1.5 R:.25 S:.25 .P:.75 .P:.25 P G S .N .D:2 m:.5 P:.25 m:.25 G S R S:3");mixIn(lead,t0+L,wind(w,sa*2,bt,SHEHNAI),.32);strings(b,w,sa,bt,t0+L,.24,{nobend:1});
 play(b,TABLA,'dha dhin na na tin na',t0+bt,bt,t0+L,.62);play(b,TABLA,'ti - ti',t0+bt*1.5,bt,t0+L,.3);play(b,DHOL,'ge n n na n n',t0+L+bt,bt/1,t0+2*L,.62);play(b,DHOL,'n',t0+L+bt*1.5,bt,t0+2*L,.4);for(const x of[0,.5,1])mixIn(b,t0+2*L+x*bt,DHOL.dha[0][0],.6);
 for(const q of[0,4,7])mixIn(b,t0+2*L,pluck(sa*2**(q/12),2.2),.16);return room(b.map((x,i)=>x+lead[i]),.2)},
/* a bright wedding air for shehnai, keherwa (8-beat) tabla */
shehnai(){const bt=.4,sa=293.66*2,v=parse("P:1 D:.5 N:.5 S':2 | N:.5 S':.5 R':1 S':2 | N:1 D:.5 P:.5 D:1 N:1 | P:3 -:1 | G:1 m:.5 P:.5 D:1 P:1 | m:.5 G:.5 R:1 G:2 | R:.5 G:.5 m:.5 G:.5 R:1 .N:1 | S:3 -:1 | S':1.5 N:.5 D:.5 P:.5 D:.5 N:.5 | P:1 m:.5 G:.5 m:2 | G:.5 m:.5 P:.5 D:.5 N:.5 D:.5 P:1 | R:.5 G:.5 R:.5 .N:.5 S:4"),b=buffer(beats(v)*bt+2.4);
 mixIn(b,.1,wind(v,sa,bt,SHEHNAI),.42);/* second shehnai holds the tonic */mixIn(b,.1,wind(parse('S:7.6 -:.4 S:7.6 -:.4 S:7.6 -:.4 S:7.6 -:.4 S:7.6 -:.4 S:7.6'),sa/2,bt,{...SHEHNAI,vib:.05}),.085);
 const e=.1+beats(v)*bt-1.2;play(b,TABLA,'dha ge na tin na ka dhin na',.1,bt/2*1,e,.66);play(b,TABLA,'- ti - - ti ti - ti',.1+bt/4,bt/2,e,.26);drone(b,sa/4,e,.07);mixIn(b,e+.02,TABLA.dha[0][0],.5);mixIn(b,e+.02,TABLA.ge[0][0],.7);return room(b,.24,1.1)},
/* evening raga Yaman on sitar, teentaal */
sitar(){const bt=.36,sa=277.18,v=parse("G:2 R G M:2 P:2 | M D P:2 M G R:2 | .N R G M D N D P | M G R G S:4 | P M G M D:2 N:2 | S':3 N R' N D P | M:.5 D:.5 N:.5 D:.5 P M G M:.5 P:.5 M G | R G:.5 R:.5 .N R S:4"),b=buffer(beats(v)*bt+2.6);strings(b,v,sa,bt,.08,.42);
 drone(b,sa/2,beats(v)*bt+.4,.1);const at=[];for(let i=7;i<64;i+=8)at.push(.08+(i-.5)*bt);chikari(b,sa,at,.075);const e=.08+60*bt;play(b,TABLA,'dha dhin dhin dha dha dhin dhin dha dha tin tin na na dhin dhin dha',.08,bt,e,.62);play(b,TABLA,'- ti - ti ti - - ti',.08+bt/2,bt,e,.2);mixIn(b,e,TABLA.dha[0][0],.5);mixIn(b,e,TABLA.ge[0][0],.65);return room(b,.26,1.2)},
/* a lilting hill tune (raga Pahadi) on santoor, 6-beat */
santoor(){const bt=.27,sa=261.63,v=parse("P D S':2 D S' | R':2 S' D P:2 | G P D:2 P G | R:2 S R G:2 | S R G:2 P:2 | D:2 P D S':2 | D P G R G P | R:2 .D R S:2 | S' R' G':2 R' S' | D S' R':2 S' D | P D S' D P G | P:4 G P | D:2 P G R:2 | G P G R S R | .D:2 S R G R | S:6"),b=buffer(beats(v)*bt+2.8);let t=.08;
 for(const q of v){const f=sa*2**(q.semi/12)*2;if(q.d>=2){const n=Math.round(q.d*bt/.085);for(let i=0;i<n;i++)mixIn(b,t+i*.085,hammer(f,1.3),(i?.1+.05*Math.sin(i/n*3.14):.24))}else{mixIn(b,t,hammer(f,1.6),.24);if(rand()>.35)mixIn(b,t+bt/2,hammer(f/2,1),.09)}t+=q.d*bt}
 const e=t-6*bt;for(let i=0;i*6*bt+.08<e;i++){mixIn(b,.08+i*6*bt,hammer(sa/2,2.4),.2);mixIn(b,.08+i*6*bt+3*bt,hammer(sa*2**(7/12)/2,2),.14)}play(b,TABLA,'dha - na na tin na',.08+12*bt,bt,e,.42);drone(b,sa/2,e,.05);return room(b,.3,1.25)},
/* bhangra: dhol chaal, claps and a tumbi riff */
dhol(){const st=.15,sa=293.66,bar=16*st,t0=.08+4*st,B=9,b=buffer(t0+B*bar+1.6),a=parse("S:1 S:1 g:1 S:2 .n:1 S:2 P:2 m:1 g:2 S:1 .n:1 S:1"),c=parse("P:1 P:1 n:1 P:2 m:1 P:2 S':2 n:1 P:2 m:1 g:1 m:1"),o={buzz:1.1,bright:20,decay:4.2,nobend:1};
 for(const[i,g]of[[0,.55],[1,.6],[2,.7],[3,.8]])mixIn(b,.08+i*st,DHOL.na[0][0],g*.6);[a,a,c,a,a,c,c,a].forEach((l,i)=>strings(b,l,sa*2,st,t0+i*bar,.26,o));
 play(b,DHOL,'dha - n na - n ge - na - n dha - n na n',t0,st,t0+B*bar-bar,.8,.12);play(b,DHOL,'- - - - clap - - - - - - - clap - - -',t0+bar,st,t0+B*bar-bar,1.1);play(b,DHOL,'dha n na n dha n na n dha dha na dha dha dha dha dha',t0+B*bar-bar,st,t0+B*bar,.8);
 for(let i=0;i<B-1;i++)for(const q of[0,6,11])mixIn(b,t0+i*bar+q*st,pluck(sa/4*2**((i%4===2&&q===0?7:0)/12),.6,{buzz:.4,decay:4}),.26);mixIn(b,t0+B*bar,DHOL.dha[0][0],1);mixIn(b,t0+B*bar,DHOL.dha[1][0],.6);mixIn(b,t0+B*bar,pluck(sa*2,1.4,o),.3);return room(b,.12,.7)},
/* monsoon raga Desh on bansuri, slow, with tanpura */
bansuri(){const bt=.52,sa=329.63,v=parse("R:1 m:1 P:3 | N:1 S':3 -:.5 | n:1 D:.5 P:.5 m:.5 G:.5 R:3 -:.5 | m:.5 P:.5 N:1 S':1 R':3 | n:.5 D:.5 P:1 D:.5 m:.5 G:1 R:2 -:.5 | R:.5 G:.5 m:.5 G:.5 R:.5 G:.5 .N:1 S:5"),b=buffer(beats(v)*bt+2.8);mixIn(b,.1,wind(v,sa*1,bt,BANSURI),.5);drone(b,sa/2,beats(v)*bt+.2,.12);
 [0,2,5,7,11,12,14].forEach((s,i)=>mixIn(b,.02+i*.055,hammer(sa*2**(s/12),2),.05));const m=.1+16*bt;[0,2,5,7,11,12,17].forEach((s,i)=>mixIn(b,m+i*.05,hammer(sa*2**(s/12),2),.05));play(b,TABLA,'dhin - na - tin - na ti',.1+9*bt,bt/2*1,.1+(beats(v)-4)*bt,.4);return room(b,.34,1.4)},
/* ---- festivals. Auld Lang Syne and Jingle Bells are old public-domain tunes; the rest are original ---- */
auld(){const bt=.4,sa=261.63,l=".P | S:1.5 S:.5 S G | R:1.5 S:.5 R G | S:1.5 S:.5 G P | D:3 D | P:1.5 G:.5 G S | R:1.5 S:.5 R G | S:1.5 .D:.5 .D .P | S:3 D | P:1.5 G:.5 G S | R:1.5 S:.5 R D | P:1.5 G:.5 G P | D:3 S' | P:1.5 G:.5 G S | R:1.5 S:.5 R G | S:1.5 .D:.5 .D .P | S:4",v=parse(l),b=buffer(beats(v)*bt+2.8);let t=.08;for(const q of v){mixIn(b,t,hammer(sa*2*2**(q.semi/12),2.2),.24);t+=q.d*bt}
 const half=33,w=[];let n=0;for(const q of v){if(n>=half-1)w.push(q);n+=q.d}mixIn(b,.08+(half-1)*bt,wind(w,sa*2,bt,BANSURI),.34);const ch=[[0,4,7],[7,11,14],[0,4,7],[5,9,12],[0,4,7],[7,11,14],[5,9,12],[0,4,7]];for(let i=0;i<16;i++)ch[i%8].forEach((s,k)=>mixIn(b,.08+(1+i*4+k)*bt,hammer(sa*2**(s/12),2),.1));return room(b,.32,1.3)},
parade(){const bt=.44,sa=293.66,v=parse("S G P G | D:1.5 P:.5 G:2 | R m D m | P:3 -:1 | S':1.5 N:.5 D P | D:1.5 P:.5 m G | R m G R | S:3 -:1 | G:.5 m:.5 P S':2 | N:.5 D:.5 N P:2 | m:.5 P:.5 D P m | G:3 -:1 | S' N D P | D:1.5 m:.5 P G | R G .N R | S:4"),b=buffer(beats(v)*bt+2.2);mixIn(b,.1,wind(v,sa*2,bt,{...BANSURI,noise:.25,vib:.08}),.34);mixIn(b,.1,wind(v,sa,bt,{...SHEHNAI,vib:.08,kmax:12}),.24);
 const e=.1+62*bt,sn=drum(.14,t=>rand()*Math.exp(-t*34)*.8+.4*Math.sin(TAU*205*t)*Math.exp(-t*40)),pat=[1,0,.4,.4,.9,0,.4,0,1,.35,.4,.35,.9,0,.5,.5];for(let i=0;.1+i*bt/2<e;i++){const g=pat[i%16];if(g)mixIn(b,.1+i*bt/2,sn,g*.3);if(i%4===0)mixIn(b,.1+i*bt/2,DHOL.ge[0][0],.5)}for(let i=0;i<16;i++)for(const[k,s]of[[0,0],[2,7]])mixIn(b,.1+(i*4+k)*bt,pluck(sa/2*2**(([2,6,14].includes(i)?s?2:7:s)/12),.7,{buzz:.2,decay:4}),.2);mixIn(b,e,DHOL.dha[0][0],.7);return room(b,.16,.9)},
holi(){const bt=.31,sa=293.66,v=parse("S R g:1.5 R:.5 | m g R:2 | R g m:1.5 g:.5 | P m g:2 | P D n:1.5 D:.5 | P m P:2 | m P g m | R:.5 g:.5 R:.5 .n:.5 S:2 | S' n:.5 D:.5 P:2 | n D:.5 P:.5 m:2 | P m:.5 g:.5 R m | g R S:2 | P D n:1.5 D:.5 | P n S':2 | n:.5 D:.5 P g m | R:.5 g:.5 R:.5 .n:.5 S:2"),L=beats(v)*bt,b=buffer(L+2);mixIn(b,.1,wind(v,sa*2,bt,{...SHEHNAI,vib:.18}),.34);strings(b,v,sa*2,bt,.1,.2,{nobend:1,decay:3});
 play(b,DHOL,'dha - n na - n ge na dha - n na ge - na n',.1,bt/2,.1+L-2*bt,.62,.1);play(b,DHOL,'- - clap - - - clap -',.1+32*bt,bt/2,.1+L-2*bt,.9);for(let i=0;i<32;i++)mixIn(b,.1+i*2*bt,pluck(sa/2*2**((i%8===5?5:i%2?7:0)/12),.7,{buzz:.5,decay:3.5}),.17);for(const x of[0,.5,1])mixIn(b,.1+L-2*bt+x*bt,DHOL.dha[0][0],.6);return room(b,.15,.9)},
rubab(){const bt=.4,sa=233.08,o={buzz:.28,bright:10,decay:2.3},v=parse("P:1.5 d:.5 P m | g m P:2 | n:1.5 d:.5 P m | P:3 -:1 | S' n d P | m:1.5 P:.5 g:2 | m g r g | S:3 -:1 | S g m P | d:1.5 P:.5 m:2 | P d n S' | n:.5 d:.5 P:3 | g':1.5 r':.5 S' n | d n P:2 | m:.5 P:.5 m:.5 g:.5 r g | S:4"),b=buffer(beats(v)*bt+2.6);strings(b,v,sa*2,bt,.08,.4,o);/* quick echoes fill the long notes */let t=.08;for(const q of v){if(q.semi!==null&&q.d>=2)for(let i=2;i<q.d*2;i++)mixIn(b,t+i*bt/2,pluck(sa*2*2**(q.semi/12),.8,{...o,decay:4}),i%2?.13:.18);t+=q.d*bt}
 const e=.08+60*bt,lo=drum(.6,(t,s)=>{s.p=(s.p||0)+TAU*(78+30*Math.exp(-t*40))/SR;return Math.sin(s.p)*Math.exp(-t*8)}),hi=drum(.12,t=>rand()*Math.exp(-t*55)*.5+.3*Math.sin(TAU*340*t)*Math.exp(-t*40)),pat='l-hhl-h-';for(let i=0;.08+i*bt/2<e;i++){const c=pat[i%8];if(c!=='-')mixIn(b,.08+i*bt/2,c==='l'?lo:hi,c==='l'?.5:.3)}drone(b,sa/2*2,e,.05);return room(b,.28,1.25)},
deepavali(){const bt=.3,sa=277.18,v=parse("G P N:2 | S' N P:2 | G P G R | S:2 G:2 | P N S':2 | R' S' N P | G R G P | R:2 S:2 | G' R' S':2 | N P N:2 | P R' S' N | P:4 | S' N P G | R G P N | G R .N R | S:4"),b=buffer(beats(v)*bt+2.8);let t=.08;for(const q of v){const f=sa*2*2**(q.semi/12);mixIn(b,t,hammer(f,1.8),.24);if(q.d>=2)for(let i=1;i<q.d*2;i++)mixIn(b,t+i*bt/2,hammer(f*(i%2?2:1),1),.07);t+=q.d*bt}strings(b,v,sa,bt,.08,.17,{nobend:1});
 const e=.08+60*bt,bell=drum(1.2,t=>[[1,1],[2.76,.5],[5.4,.25]].reduce((a,[r,g])=>a+g*Math.sin(TAU*2093*r*t/1.5)*Math.exp(-t*(4+r)),0));for(let i=0;i<15;i++)mixIn(b,.08+i*4*bt,bell,.06);play(b,TABLA,'dha ge na tin na ka dhin na',.08+16*bt,bt/1,e,.5);play(b,TABLA,'- ti - ti ti - ti ti',.08+16*bt+bt/2,bt,e,.2);for(let i=0;i<16;i++)mixIn(b,.08+i*4*bt,hammer(sa/2*2**((i%4===2?7:0)/12),2.2),.17);return room(b,.28,1.2)},
jingle(){const bt=.27,sa=261.63,h="G G G:2 | G G G:2 | G P S:1.5 R:.5 | G:4 | m m m:1.5 m:.5 | m G G G:.5 G:.5 |",v=parse(h+" G R R G | R:2 P:2 |"+h+" P P m R | S:4"),b=buffer(beats(v)*bt+2.6);let t=.08;for(const q of v){const f=sa*2*2**(q.semi/12);mixIn(b,t,hammer(f,1.8),.26);mixIn(b,t,hammer(f*2,1),.06);t+=q.d*bt}
 const jb=drum(.16,t=>[5200,6350,7480,8900].reduce((a,f)=>a+Math.sin(TAU*f*t),0)*.16*Math.exp(-t*30)+rand()*.12*Math.exp(-t*40));for(let i=0;i<124;i++)mixIn(b,.08+i*bt/2,jb,i%4===0?.34:i%2===0?.22:.1);const ch=[0,0,0,0,5,0,2,7,0,0,0,0,5,0,7,0];ch.forEach((r,i)=>{for(const[k,ss]of[[0,[0]],[1,[4,7]],[2,[7]],[3,[4,7]]])for(const s of ss)mixIn(b,.08+(i*4+k)*bt,hammer(sa/2*(k%2?2:1)*2**((r+s-(r===2&&s===4?1:0))/12),1.1),k%2?.06:.15)});return room(b,.26,1.1)}};

/* even loudness: level the busy parts to the same strength, then round off the peaks */
const master=x=>{const y=Float32Array.from(x);let l=0;/* thin the rumble a phone can't play */for(let i=0;i<y.length;i++){l+=.006*(y[i]-l);y[i]-=l*.75}
 const lv=[];for(let i=0,h=0;i+8820<y.length;i+=8820){let e=0,p=0;for(let j=0;j<8820;j++){h+=.12*(y[i+j]-h);const v=y[i+j]-.6*h;e+=v*v}lv.push(Math.sqrt(e/8820))}lv.sort((a,b)=>a-b);const g=.17/lv[Math.floor(lv.length*.7)];
 const n=y.length,f=Math.round(1.2*SR);for(let i=0;i<n;i++){const v=Math.abs(y[i]*g);y[i]=Math.sign(y[i])*(v<.55?v:.55+.35*Math.tanh((v-.55)/.35))*.92}for(let i=0;i<f;i++)y[n-1-i]*=i/f;return y};
const cutTo=(x,s)=>{const n=Math.round(s*SR),y=new Float32Array(n);for(let i=0;i<n;i++)y[i]=(x[i]??x[(i-x.length)%x.length])*.88*Math.min(1,(n-i)/(1.6*SR));return y};
const save=(x,args,file)=>{const i=new Int16Array(x.length);x.forEach((v,k)=>i[k]=Math.max(-1,Math.min(1,v))*32767);execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar',''+SR,'-ac','1','-i','-',...args,path.join(__dirname,'..','music',file)],{input:Buffer.from(i.buffer)})};
if(require.main===module)for(const id of process.argv.length>2?process.argv.slice(2):Object.keys(TUNES)){seed=5;const x=master(TUNES[id]());save(x,['-c:a','libmp3lame','-b:a','80k'],id+'.mp3');for(const[k,s]of[['story',15],['quick',7]])save(cutTo(x,s),['-c:a','aac','-b:a','80k','-f','adts'],`${id}-${k}.aac`);console.log(id,(x.length/SR).toFixed(1)+'s')}
module.exports={TUNES,parse,beats,master,SR};
