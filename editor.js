/* The maker: tabs, choices, undo, and the Send tab's links. */
/* ================= editor ================= */
const TABS=[['theme','Theme'],['colour','Colours'],['words','Words'],['style','Style'],['send','Send']];let tab='theme';
const btn=(cls,on,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-pressed',on);b.onclick=fn;return b};
$('tabs').replaceChildren(...TABS.map(([id,l])=>{const b=document.createElement('button');b.type='button';b.id='t-'+id;b.role='tab';b.setAttribute('aria-controls','p-'+id);b.textContent=l;b.onclick=()=>go(id);return b}));
function go(id){tab=id;TABS.forEach(([k])=>{$('p-'+k).hidden=k!==id;$('t-'+k).setAttribute('aria-selected',k===id)});const f=FRESH[id];$('fresh').hidden=!f;if(f)$('fresh-t').textContent=f[0];if(id==='send')$('link').value=$('try').href=cardURL()}
let raf=0,need='';const past=[];let lastKey='',lastT=0;
/* what: 'build' re-cuts the paper, 'text' only re-inks the pages */
function change(o,what='build'){const key=Object.keys(o).join(),t=performance.now();if(key!==lastKey||t-lastT>1200){past.push(JSON.stringify(S));if(past.length>60)past.shift()}lastKey=key;lastT=t;put_(o,what)}
function put_(o,what){Object.assign(S,o);need=need==='build'||what==='build'?'build':'text';unready();$('undo').disabled=!past.length;if(!raf)raf=requestAnimationFrame(()=>{raf=0;const n=need;need='';n==='build'?build():redraw();save()});if(tab==='send')$('link').value=$('try').href=cardURL()}
const save=()=>{try{localStorage.setItem('popup-card',JSON.stringify(S))}catch{}};
function thumb(draw){const[c,g]=cv(5,7,36.8);draw(g);return c}
function reveal(row,el){if(el)row.scrollLeft=Math.max(0,el.offsetLeft-row.clientWidth/2+el.clientWidth/2)}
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
 if(tab==='send')$('link').value=$('try').href=cardURL()}
const FOCUS={to:'cover',from:'letter',title:'cover',inside:'open',msg:'letter',greet:'letter',sign:'letter',num:'open'};
for(const k in FOCUS){$(k).addEventListener('focus',()=>{if(st.view!==FOCUS[k])view(FOCUS[k])});$(k).addEventListener('input',()=>{if(k==='num')$(k).value=$(k).value.replace(/\D/g,'');change({[k]:$(k).value},k==='num'?'build':'text')});$(k).addEventListener('change',sync);if(k!=='msg')$(k).addEventListener('keydown',e=>{if(e.key==='Enter')$(k).blur()})}
document.querySelectorAll('#occ button').forEach(b=>b.onclick=()=>{const o=b.dataset.o,old=WORDS[S.o],nw=WORDS[o];if(o===S.o)return;const n={o};
 for(const k of['title','inside']){const i=old[k].indexOf(S[k]);if(i>=0)n[k]=nw[k][i]}const m=old.msg.findIndex(q=>q[1]===S.msg);if(m>=0)n.msg=nw.msg[m][1];if(S.sign===NAMES[S.o].sign)n.sign=NAMES[o].sign;
 if(S.tune===(S.o==='b'?'bday':'canon'))n.tune=o==='b'?'bday':'canon';if(S.conf===(S.o==='b'?'confetti':'hearts'))n.conf=o==='b'?'confetti':'hearts';if(theme().for!==o)n.theme=o==='a'?'hearts':'cake';if(S.pal===0&&!S.cols&&o==='a')n.pal=5;else if(S.pal===5&&!S.cols&&o==='b')n.pal=0;
 change(n);view('open');sync();$('themes').scrollLeft=0});
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>view(b.dataset.v));
const any=n=>Math.floor(Math.random()*n);
/* "New ..." redraws only what the open tab is about. Each pick comes from a shuffled pile, so nothing repeats until the pile runs out. */
const piles={};
function draw_(key,list,not){let p=piles[key];if(!p?.length){p=piles[key]=[...list];for(let i=p.length;i>1;){const j=any(i--);[p[i],p[j]]=[p[j],p[i]]}}const i=p.findIndex(x=>x!==not);return i<0?p.pop():p.splice(i,1)[0]}
const FRESH={
 theme:['New theme',()=>{change({theme:draw_('theme'+S.o,THEMES.filter(t=>t.for===S.o).map(t=>t.id),S.theme),cover:draw_('cover',COVERS.map(c=>c.id),S.cover)})}],
 colour:['New colours',()=>change({pal:draw_('pal',PALETTES.map((_,i)=>i),S.pal),cols:null})],
 words:['New words',()=>{const W=WORDS[S.o];change({title:draw_('title'+S.o,W.title,S.title),inside:draw_('inside'+S.o,W.inside,S.inside),msg:draw_('msg'+S.o,W.msg.map(q=>q[1]),S.msg)},'text')}],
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
