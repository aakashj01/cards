/* The maker: tabs, choices, undo, and the Send tab's links. */
/* ================= editor ================= */
const TABS=[['theme','Theme'],['colour','Colours'],['words','Words'],['style','Style'],['send','Send']];let tab='theme';
const btn=(cls,on,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-pressed',on);b.onclick=fn;return b};
$('tabs').replaceChildren(...TABS.map(([id,l])=>{const b=document.createElement('button');b.type='button';b.id='t-'+id;b.role='tab';b.setAttribute('aria-controls','p-'+id);b.textContent=l;b.onclick=()=>go(id);return b}));
function go(id){tab=id;TABS.forEach(([k])=>{$('p-'+k).hidden=k!==id;$('t-'+k).setAttribute('aria-selected',k===id)});const f=FRESH[id];$('fresh').hidden=!f;if(f)$('fresh-t').textContent=f[0];if(id==='send'){$('link').value=$('try').href=cardURL();stale();studio()}}
let raf=0,need='';const past=[];let lastKey='',lastT=0;
/* what: 'build' re-cuts the paper, 'text' only re-inks the pages */
function change(o,what='build'){const key=Object.keys(o).join(),t=performance.now();if(key!==lastKey||t-lastT>1200){past.push(JSON.stringify(S));if(past.length>60)past.shift()}lastKey=key;lastT=t;put_(o,what)}
function put_(o,what){Object.assign(S,o);need=need==='build'||what==='build'?'build':'text';unready();stale();$('undo').disabled=!past.length;if(!raf)raf=requestAnimationFrame(()=>{raf=0;const n=need;need='';n==='build'?build():redraw();save()});if(tab==='send')$('link').value=$('try').href=cardURL()}
const save=()=>{try{localStorage.setItem('popup-card',JSON.stringify(S))}catch{}};
function thumb(draw){const[c,g]=cv(5,7,36.8);draw(g);return c}
function reveal(row,el){if(el)row.scrollLeft=Math.max(0,el.offsetLeft-row.clientWidth/2+el.clientWidth/2)}
/* themes made for two stay out of Birthday; classic and Indian ones take turns so neither hides at the end */
const FOR_TWO=['hearts','city','arch','mandap','elephants','chai','scooter'];
const themesFor=o=>occ(o).also?[...THEMES.filter(t=>t.for===o),...occ(o).also.map(id=>THEMES.find(t=>t.id===id))]:[o,o==='b'?'a':'b'].flatMap(w=>{const l=THEMES.filter(t=>t.for===w&&(o==='a'||!FOR_TWO.includes(t.id))),A=l.filter(t=>!t.desi),B=l.filter(t=>t.desi);return Array.from({length:Math.max(A.length,B.length)},(_,i)=>[A[i],B[i]]).flat().filter(Boolean)});
/* the tunes that suit each occasion, best first; the rest wait behind "All tunes" */
const SUITS={b:['bday','desi','fellow','uke','masti','dhol','joy'],a:['canon','march','piano','sarangi','green','shehnai','sitar','santoor','danube'],ny:['auld','countdown','danube','masti','joy'],re:['parade','tiranga','subah','bansuri'],ho:['holi','dholak','masti','dhol','desi'],ei:['rubab','sufi','sarangi','santoor'],ra:['sitar','jhoola','uke','shehnai','dholak'],in:['tiranga','parade','subah','bansuri'],di:['deepavali','aarti','shehnai','santoor','sufi','masti'],xm:['jingle','silent','deck','green','joy']};
let allTunes=false;
const tuneList=()=>{const on=SUITS[S.o],l=allTunes?[...on,...TUNE.map(q=>q[0]).filter(k=>!on.includes(k)&&k!=='none')]:on.includes(S.tune)||S.tune==='none'?on:[...on,S.tune];return[...l,'none'].map(k=>TUNE.find(q=>q[0]===k))};
/* a festival's own colours come first */
const first=(list,hit)=>occ(S.o).also?[...list.filter(hit),...list.filter(q=>!hit(q))]:list;
const palOf=o=>PALETTES.findIndex(q=>q.name===occ(o).pal);
$('occ').replaceChildren(...OCC.map(([k,q])=>{const b=btn('chip',false,()=>occasion(k));b.dataset.o=k;b.textContent=q.name;return b}));
function sync(){const p=pal();
 document.querySelectorAll('#occ button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===S.o));
 {const r=$('themes'),x=r.scrollLeft,list=themesFor(S.o);
 r.replaceChildren(...list.map(t=>{const b=btn('pick',t.id===S.theme,()=>{change({theme:t.id});if(st.view!=='open')view('open');sync()});b.append(thumb(g=>{const bg=ground(t,p);paint(g,p,-2.5,0,5,7,bg);rays(g,0,3.5,soft(p,bg,t.dark?.08:.28),22);at(g,0,3.5,1.25,0,()=>t.motif(g,p))}),t.name);return b}));r.scrollLeft=x}
 const cx=$('covers').scrollLeft;$('covers').replaceChildren(...COVERS.map(c=>{const b=btn('pick',c.id===S.cover,()=>{change({cover:c.id},'text');view('cover');sync()});b.append(thumb(g=>drawCover(g,theme(),p,c)),c.name);return b}));$('covers').scrollLeft=cx;
 $('pals').replaceChildren(...first(PALETTES.map((q,i)=>[q,i]),e=>e[1]===palOf(S.o)).map(([q,i])=>{const b=btn('pal',i===S.pal&&!S.cols,()=>{change({pal:i,cols:null,...FLAT});sync()});const s=document.createElement('span');for(const k of['sky','a','b','c','d']){const e=document.createElement('i');e.style.background=q[k];s.append(e)}b.append(s,q.name);return b}));
 $('cols').replaceChildren(...ROLES.map(([k,l],i)=>{const w=document.createElement('label'),n=document.createElement('input');n.type='color';n.id='c-'+k;n.value=p[k];n.oninput=()=>{const c=S.cols?[...S.cols]:ROLES.map(()=>'');c[i]=n.value;change({cols:c})};n.onchange=sync;w.append(n,l);return w}));
 const row=(id,arr,key,val,fn)=>{const r=$(id),x=r.scrollLeft;r.replaceChildren(...arr.map((q,i)=>{const v=val(q,i),b=btn('chip',S[key]===v,()=>{change({[key]:v},'text');fn?.(v);sync()});b.textContent=q[1];if(key==='tf'||key==='mf'){b.classList.add('f');b.style.fontFamily=`"${q[0]}"`;b.style.fontWeight=q[2]===600?600:400}return b}));r.scrollLeft=x};
 row('tf',TF,'tf',(q,i)=>i,()=>{fonts();if(S.num)change({});if(st.view==='letter')view('open')});row('mf',MF,'mf',(q,i)=>i,()=>{fonts();view('letter')});row('foil',FOIL,'foil',q=>q[0]);row('conf',CONF,'conf',q=>q[0],()=>{if(st.open<1)view('open');burst()});row('light',LIGHT,'light',q=>q[0],lights);row('tune',tuneList(),'tune',q=>q[0],v=>v==='none'?hush():sing(v));
 {const b=btn('chip more-t',false,()=>{allTunes=!allTunes;sync();$('tune').scrollLeft=0});b.removeAttribute('aria-pressed');b.setAttribute('aria-expanded',allTunes);b.textContent=allTunes?'Show fewer':`All ${TUNE.length-1} tunes`;$('tune').append(b);$('tune').classList.toggle('wrap',allTunes)}
 for(const k of['to','from','title','inside','msg','greet','sign','num'])if($(k).value!==S[k])$(k).value=S[k];$('num-f').hidden=!occ(S.o).num;$('num-l').textContent=occ(S.o).num||'';
 words();colours(p);
 if(tab==='send')$('link').value=$('try').href=cardURL()}
/* ---- the message writer ---- */
let ask={made:''};for(const[o]of OCC)ask[o]={who:o==='b'?'friend':o==='a'?'couple':WHO[o][0][0],tone:'warm'};
try{const q=JSON.parse(localStorage.getItem('popup-ask'));for(const[o]of OCC)if(q?.[o]&&WHO[o].some(w=>w[0]===q[o].who))ask[o]={who:q[o].who,tone:tonesFor(o,q[o].who).includes(q[o].tone)?q[o].tone:'warm'};if(typeof q?.made==='string')ask.made=q.made}catch{}
const keepAsk=()=>{try{localStorage.setItem('popup-ask',JSON.stringify(ask))}catch{}};
const shown={o:''},decks={};
/* the next n suggestions from a shuffled pile; the pile is refilled only once it is used up */
function deal(k,n,not){const{who,tone}=ask[S.o],id=[k,S.o,who,k==='msg'?tone:''].join(),fresh=()=>k==='msg'?messages(S.o,who,tone):shuffled(headsFor(S.o,who,k)),out=[];let guard=0;while(out.length<n&&guard++<400){if(!decks[id]?.length)decks[id]=fresh();const x=decks[id].shift();if(x!==not&&!out.includes(x))out.push(x)}return out}
function words(){const a=ask[S.o];if(shown.o!==S.o){shown.o=S.o;shown.title=deal('title',5);shown.inside=deal('inside',5);shown.msg=deal('msg',3,S.msg)}
 const chips=(id,list,on,fn)=>{const r=$(id),x=r.scrollLeft;r.replaceChildren(...list.map(([v,l])=>{const b=btn('chip',v===on,()=>fn(v));b.textContent=l;return b}));r.scrollLeft=x};
 const retone=()=>{keepAsk();shown.msg=deal('msg',3,S.msg);shown.title=deal('title',5);shown.inside=deal('inside',5);words()};
 chips('who',WHO[S.o],a.who,v=>{a.who=v;if(!tonesFor(S.o,v).includes(a.tone))a.tone='warm';retone()});chips('tone',tonesFor(S.o,a.who).map(t=>[t,TONES[t]]),a.tone,v=>{a.tone=v;retone()});
 for(const k of['title','inside'])$('i-'+k).replaceChildren(...shown[k].map(q=>{const b=btn('chip',S[k]===q,()=>{change({[k]:q},'text');view(FOCUS[k]);sync()});b.textContent=q;return b}));
 $('i-msg').replaceChildren(...shown.msg.map(q=>{const b=btn('idea',S.msg===q,()=>{ask.made=q;keepAsk();change({msg:q},'text');view('letter');sync()});b.textContent=q;return b}))}
document.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{const k=b.dataset.more;shown[k]=deal(k,k==='msg'?3:5,S[k]);words();if(k!=='msg')$('i-'+k).scrollLeft=0});

/* ---- colour wheel and gradients ---- */
const FLAT={sky2:'',desk2:''},wheel={h:340,s:.6,v:1,match:'near',mood:'light',from:''},ROLE=k=>ROLES.findIndex(r=>r[0]===k);let side='sky';
const setRole=(k,c)=>{const l=S.cols?[...S.cols]:ROLES.map(()=>'');l[ROLE(k)]=c;return l};
function spin(){const c=hsv(wheel.h,wheel.s,wheel.v),cols=makeSet(c,wheel.match,wheel.mood);wheel.from=cols[1];const n={cols};if(S.sky2){const[l,ch,h]=toLch(cols[0]);n.sky2=lch(Math.max(.2,l-.12),Math.max(ch,.1)*1.2,h+45)}if(S.desk2){const[l,ch,h]=toLch(cols[6]);n.desk2=lch(Math.max(.2,l-.12),ch,h+40)}change(n);dial()}
function dial(){const a=(wheel.h-90)*Math.PI/180,c=hsv(wheel.h,wheel.s,wheel.v),k=$('knob');k.style.left=50+Math.cos(a)*wheel.s*50+'%';k.style.top=50+Math.sin(a)*wheel.s*50+'%';k.style.background=c;$('wheel').style.setProperty('--dim',1-wheel.v);$('wheel').setAttribute('aria-valuenow',Math.round(wheel.h));$('wheel').setAttribute('aria-valuetext','Hue '+Math.round(wheel.h)+', strength '+Math.round(wheel.s*100)+'%');$('glow').value=Math.round(wheel.v*100);$('glow').style.setProperty('--c',hsv(wheel.h,wheel.s,1))}
function colours(p){if(wheel.from!==p.a){[wheel.h,wheel.s,wheel.v]=toHsv(p.a);wheel.v=Math.max(.35,wheel.v);wheel.from=p.a}dial();
 const chips=(id,list,on,fn)=>$(id).replaceChildren(...list.map(([v,l])=>{const b=btn('chip',v===on,()=>fn(v));b.textContent=l;return b}));
 chips('match',MATCH,wheel.match,v=>{wheel.match=v;spin();sync()});chips('mood',MOOD,wheel.mood,v=>{wheel.mood=v;spin();sync()});
 document.querySelectorAll('#side button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===side));const k2=side+'2',kS=side+'S',on=!!S[k2],css=(a,b,s=S[kS])=>s==='glow'?`radial-gradient(${b},${a})`:`linear-gradient(${s==='diag'?'135deg':'180deg'},${a},${b})`;
 const x=$('grads').scrollLeft,none=btn('grad',!on,()=>{change({[k2]:''});sync()}),dot=(bg)=>{const i=document.createElement('i');i.style.background=bg;return i};none.append(dot(p[side]),'Plain');
 $('grads').replaceChildren(none,...GRADS.map(([n,a,b])=>{const e=btn('grad',on&&p[side]===a&&S[k2]===b,()=>{change({cols:setRole(side,a),[k2]:b});if(side==='sky'&&st.view==='letter')view('open');sync()});e.append(dot(css(a,b)),n);return e}));$('grads').scrollLeft=x;
 $('g-more').hidden=!on;chips('gstyle',[['down','Top to bottom'],['diag','Corner to corner'],['glow','Glow']],S[kS],v=>{change({[kS]:v});sync()});$('g1').value=p[side];$('g2').value=S[k2]||p[side]}
{const w=$('wheel'),pick=e=>{const b=w.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;wheel.h=(Math.atan2(y,x)*180/Math.PI+450)%360;wheel.s=Math.min(1,Math.hypot(x,y));spin()};let on=false;
 w.onpointerdown=e=>{on=true;try{w.setPointerCapture(e.pointerId)}catch{}pick(e)};w.onpointermove=e=>{if(on)pick(e)};w.onpointerup=w.onpointercancel=()=>{if(on){on=false;sync()}};
 w.onkeydown=e=>{const d={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(!d)return;e.preventDefault();wheel.h=(wheel.h+d[0]+360)%360;wheel.s=cl(wheel.s+d[1]);spin();sync()};
 $('glow').oninput=e=>{wheel.v=e.target.value/100;spin()};$('glow').onchange=()=>sync();
 $('g1').oninput=e=>change({cols:setRole(side,e.target.value)});$('g2').oninput=e=>change({[side+'2']:e.target.value});$('g1').onchange=$('g2').onchange=()=>sync();
 document.querySelectorAll('#side button').forEach(b=>b.onclick=()=>{side=b.dataset.s;sync()})}
const FOCUS={to:'cover',from:'letter',title:'cover',inside:'open',msg:'letter',greet:'letter',sign:'letter',num:'open'};
for(const k in FOCUS){$(k).addEventListener('focus',()=>{if(st.view!==FOCUS[k])view(FOCUS[k])});$(k).addEventListener('input',()=>{if(k==='num')$(k).value=$(k).value.replace(/\D/g,'');change({[k]:$(k).value},k==='num'?'build':'text')});$(k).addEventListener('change',sync);if(k!=='msg')$(k).addEventListener('keydown',e=>{if(e.key==='Enter')$(k).blur()})}
/* Switching occasion swaps only what still has the old occasion's usual look or words; anything you chose yourself stays. */
function occasion(o){const old=S.o;if(o===old)return;const A=occ(old),Z=occ(o),n={o};
 for(const k of['title','inside'])if(HEADS[old][k].includes(S[k])||S[k]===def()[k])n[k]=HEADS[o][k][0];if(S.msg===ask.made||S.msg===def().msg)n.msg=ask.made=messages(o,ask[o].who,ask[o].tone)[0];if(S.sign===A.sign)n.sign=Z.sign;
 if(S.tune===A.tune)n.tune=Z.tune;if(S.tune==='desi'&&o!=='b')n.tune=o==='a'?'shehnai':Z.tune;if(S.conf===A.conf)n.conf=Z.conf;
 if(theme().for!==o)n.theme=Z.theme;if(S.pal===palOf(old)&&!S.cols)n.pal=palOf(o);
 if(o==='ny')n.num=String(NEXT_NY);else if(!Z.num||!A.num||old==='ny')n.num='';
 keepAsk();change(n);shown.o='';view('open');sync();$('themes').scrollLeft=$('tune').scrollLeft=0;reveal($('occ'),$('occ').querySelector('[aria-pressed=true]'))}
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>view(b.dataset.v));
const any=n=>Math.floor(Math.random()*n);
/* "New ..." redraws only what the open tab is about. Each pick comes from a shuffled pile, so nothing repeats until the pile runs out. */
const piles={};
function draw_(key,list,not){let p=piles[key];if(!p?.length){p=piles[key]=[...list];for(let i=p.length;i>1;){const j=any(i--);[p[i],p[j]]=[p[j],p[i]]}}const i=p.findIndex(x=>x!==not);return i<0?p.pop():p.splice(i,1)[0]}
const FRESH={
 theme:['New theme',()=>{change({theme:draw_('theme'+S.o,(occ(S.o).also?themesFor(S.o):THEMES.filter(t=>t.for===S.o)).map(t=>t.id),S.theme),cover:draw_('cover',COVERS.map(c=>c.id),S.cover)})}],
 colour:['New colours',()=>change({pal:draw_('pal',PALETTES.map((_,i)=>i),S.pal),cols:null,...FLAT})],
 words:['New words',()=>{const n={title:deal('title',1,S.title)[0],inside:deal('inside',1,S.inside)[0],msg:deal('msg',1,S.msg)[0]};ask.made=n.msg;keepAsk();change(n,'text')}],
 style:['New style',()=>{change({tf:draw_('tf',TF.map((_,i)=>i),S.tf),mf:draw_('mf',MF.map((_,i)=>i),S.mf),foil:draw_('foil',FOIL.map(q=>q[0]),S.foil),conf:draw_('conf',CONF.slice(0,5).map(q=>q[0]),S.conf)})}]};
$('fresh').onclick=()=>{const f=FRESH[tab];if(!f)return;f[1]();fonts();if(st.view==='letter'&&tab!=='words')view('open');sync();for(const id of['themes','covers','tf','mf','foil','conf']){const r=$(id);reveal(r,r.querySelector('[aria-pressed=true]'))}};
$('undo').onclick=()=>{const p=past.pop();if(!p)return;lastKey='';put_(clean(JSON.parse(p)),'build');fonts();lights();sync()};
$('preview').onclick=play;
const linkSay=t=>{$('link-status').textContent=t};
$('copy').onclick=async()=>{const u=$('link').value=cardURL();try{await navigator.clipboard.writeText(u);linkSay('Link copied. Paste it into any chat.')}catch{$('link').focus();$('link').select();linkSay('Press and hold the link above to copy it.')}};
$('share').hidden=!navigator.share;$('share').onclick=async()=>{try{await navigator.share({title:S.to.trim()?'A card for '+S.to.trim():'A card for you',url:cardURL()})}catch(e){if(e.name!=='AbortError')linkSay('Sharing didn’t open. Copy the link instead.')}};

/* ================= start ================= */
/* links sent before cards had their own page */
if(/^#card-/.test(location.hash)&&decode(location.hash))location.replace(new URL('c/',location.href.split('#')[0]).href+location.hash);
else{let s=null;try{s=JSON.parse(localStorage.getItem('popup-card'))}catch{}S=clean(s);begin();go('theme');build();size();sync();fonts();setTimeout(()=>{if(mode==='edit'&&st.open<.1)view('open')},350)}
window.cardApp={encode,decode,view,play,next,st,cardURL,get S(){return S},set:(o)=>{change(o);sync()},isBusy:()=>tweens.length>0};
