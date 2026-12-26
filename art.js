/* Artwork for the pop-up cards.
   Everything is drawn in card units with y pointing UP: a page is 5 wide (x -2.5..2.5) and 7 tall.
   A palette is {sky,a,b,c,d,paper}: backdrop, main, second, accent, deep, light. */
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t=.2)=>mix(c,'#000000',t),lt=(c,t=.25)=>mix(c,'#ffffff',t);
const lum=c=>{const[r,g,b]=hex(c).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const readable=(bg,...c)=>c.find(k=>contrast(bg,k)>=4)||(lum(bg)>.3?'#1a1016':'#ffffff');
const rnd=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

/* ---- drawing helpers ---- */
const C=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const E=(g,x,y,rx,ry,f,rot=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()};
const R=(g,x,y,w,h,f,r=0)=>{g.fillStyle=f;g.beginPath();r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
const P=(g,pts,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
const B=(g,d,f,x=0,y=0,s=1,rot=0,sx=1)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s*sx,s);g.fillStyle=f;g.fill(new Path2D(d));g.restore()};
const L=(g,d,col,w,x=0,y=0,s=1)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d));g.restore()};
const at=(g,x,y,s,rot,fn)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);fn();g.restore()};
const grad=(g,y0,y1,a,b)=>{const k=g.createLinearGradient(0,y0,0,y1);k.addColorStop(0,a);k.addColorStop(1,b);return k};
const star=(g,x,y,r,f,n=5,k=.45,rot=0)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<n*2;i++){const a=Math.PI/2+rot+i*Math.PI/n,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
const HEART='M0 -1C-.5 -.55 -1.1 -.1 -1.1 .42C-1.1 .85 -.8 1.05 -.52 1.05C-.27 1.05 -.08 .9 0 .66C.08 .9 .27 1.05 .52 1.05C.8 1.05 1.1 .85 1.1 .42C1.1 -.1 .5 -.55 0 -1Z';
const heart=(g,x,y,s,f,rot=0)=>B(g,HEART,f,x,y,s,rot);
const leaf=(g,x,y,s,f,rot=0)=>{B(g,'M0 0C.34 .25 .34 .75 0 1C-.34 .75 -.34 .25 0 0Z',f,x,y,s,rot);at(g,x,y,s,rot,()=>L(g,'M0 .08L0 .82','rgba(0,0,0,.18)',.03))};
const flower=(g,x,y,r,f,m,n=6)=>{for(let i=0;i<n;i++){const a=i/n*6.283;E(g,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.5,r*.36,i%2?f:lt(f,.14),a)}C(g,x,y,r*.3,m)};
const rose=(g,x,y,r,f)=>{for(let i=0;i<6;i++){const a=i/6*6.283;C(g,x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.48,r*.54,i%2?f:dk(f,.1))}C(g,x,y,r*.62,lt(f,.12));L(g,'M-.4 .1C-.3 .5 .4 .5 .4 0C.4 -.4 -.2 -.45 -.2 -.05C-.2 .2 .15 .22 .15 0',dk(f,.25),.12,x,y,r)};
const cloud=(g,x,y,s,f)=>at(g,x,y,s,0,()=>{C(g,-.62,.22,.32,f);C(g,-.15,.42,.46,f);C(g,.42,.3,.38,f);R(g,-.95,-.1,1.75,.42,f,.2)});
const hills=(g,y,amp,f,k=1.3,ph=0,h2)=>{g.fillStyle=h2?grad(g,y+amp,0,f,h2):f;g.beginPath();g.moveTo(-2.5,-1);for(let x=-2.5;x<=2.51;x+=.1)g.lineTo(x,y+Math.sin(x*k+ph)*amp);g.lineTo(2.5,-1);g.fill()};
const rays=(g,x,y,f,n=18,R0=9)=>{g.fillStyle=f;for(let i=0;i<n;i++){const a=i/n*6.283,b=a+Math.PI/n;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*R0,y+Math.sin(a)*R0);g.lineTo(x+Math.cos(b)*R0,y+Math.sin(b)*R0);g.fill()}};
const bunting=(g,p,y=6.95,n=9)=>{const cs=[p.a,p.b,p.c,p.paper];const f=x=>y-.42+.42*(x/2.5)**2;for(let i=0;i<n;i++){const x=-2.5+(i+.5)*5/n,w=5/n*.4;P(g,[x-w,f(x-w),x+w,f(x+w),x,f(x)-.42],cs[i%4])}g.strokeStyle=p.d;g.lineWidth=.03;g.beginPath();for(let x=-2.5;x<=2.5;x+=.1)g.lineTo(x,f(x));g.stroke()};
const gift=(g,x,w,h,f,r)=>{R(g,x-w/2,0,w,h,f,.04);R(g,x-w/2,h-.2,w,.2,dk(f,.12),.03);R(g,x-.08,0,.16,h,r);E(g,x-.18,h+.12,.2,.11,r,-.5);E(g,x+.18,h+.12,.2,.11,r,.5);C(g,x,h+.06,.08,dk(r,.15))};
const balloon=(g,x,y,r,f)=>{L(g,`M${x} ${y-r*1.15}Q${x+.12} ${y-r-1} ${x} ${y-r-2.4}`,'#8d7787',.04);E(g,x,y,r,r*1.18,f);P(g,[x-.08,y-r*1.32,x+.08,y-r*1.32,x,y-r*1.12],dk(f,.15));E(g,x-r*.36,y+r*.45,r*.16,r*.28,lt(f,.5),-.5)};
const hat=(g,x,y,s,a,b,rot=0)=>at(g,x,y,s,rot,()=>{P(g,[-.36,0,.36,0,0,.95],a);P(g,[-.25,.29,.25,.29,.16,.52,-.16,.52],b);C(g,0,.97,.13,b)});
const grass=(g,y,f,seed=3)=>{const r=rnd(seed);for(let x=-2.5;x<2.5;x+=.16)P(g,[x,0,x+.2,0,x+.1+(r()-.5)*.2,y*(.6+r()*.4)],f);R(g,-2.5,0,5,y*.45,f)};
const stars=(g,f,n,y0,seed=7)=>{const r=rnd(seed);for(let i=0;i<n;i++){const x=-2.4+r()*4.8,y=y0+r()*(5.35-y0);r()>.75?star(g,x,y,.09,f,4,.3):C(g,x,y,.018+r()*.025,f)}};
/* the chosen backdrop gradient; sky is where it starts, sky2 where it ends */
const paint=(g,p,x,y,w,h,flat=p.sky,r=0)=>{let k=flat;if(p.sky2){k=p.skyS==='glow'?g.createRadialGradient(0,3,.2,0,3,4.7):p.skyS==='diag'?g.createLinearGradient(-2.5,7,2.5,0):g.createLinearGradient(0,7,0,0);const[a,b]=p.skyS==='glow'?[p.sky2,p.sky]:[p.sky,p.sky2];k.addColorStop(0,a);k.addColorStop(1,b)}R(g,x,y,w,h,k,r)};
const tint=(p,flat,down,diag,glow)=>p.sky2?mix(p.sky,p.sky2,p.skyS==='glow'?glow:p.skyS==='diag'?diag:down):flat;
const soft=(p,flat,t)=>p.sky2?p.paper+Math.round(t*255).toString(16).padStart(2,'0'):mix(flat,p.paper,t);
const ground=(t,p)=>t.dark&&!p.sky2&&lum(p.sky)>.2?p.d:p.sky;
const sky=(g,p,t=.35)=>{if(p.sky2)return paint(g,p,-2.5,0,5,7);g.fillStyle=grad(g,7,0,p.sky,lum(p.sky)<.15?mix(p.sky,p.a,t):lt(p.sky,t+.1));g.fillRect(-2.5,0,5,7)};
const pine=(g,x,y,s,f)=>at(g,x,y,s,0,()=>{R(g,-.06,0,.12,.3,dk(f,.4));for(let i=0;i<3;i++)P(g,[-.42+i*.1,.22+i*.3,.42-i*.1,.22+i*.3,0,.8+i*.3],i%2?lt(f,.08):f)});
const coral=(g,x,s,f)=>L(g,'M0 0L0 .9M0 .3Q.4 .45 .42 .95M0 .5Q-.35 .6 -.4 1.15M.3 .55Q.62 .6 .68 .85M-.28 .68Q-.6 .66 -.68 .9M0 .9L.08 1.3',f,.15,x,.02,s);
const fish=(g,x,y,s,f,b,dir=1)=>at(g,x,y,s,0,()=>{g.scale(dir,1);P(g,[-.4,0,-.8,.28,-.72,0,-.8,-.28],dk(f,.12));E(g,0,0,.5,.3,f);R(g,-.1,-.26,.13,.52,b,.06);C(g,.27,.07,.05,'#1a1016')});

/* ---- characters ---- */
const rocket=(g,p)=>{B(g,'M-.32 -1Q0 -2.4 .32 -1Z',p.b);B(g,'M-.17 -1Q0 -1.8 .17 -1Z',p.paper);B(g,'M.46 -.2Q1.05 -.6 1 -1.35L.4 -.95ZM-.46 -.2Q-1.05 -.6 -1 -1.35L-.4 -.95Z',p.a);const bod='M0 1.75C.68 1.1 .74 -.2 .45 -1.05L-.45 -1.05C-.74 -.2 -.68 1.1 0 1.75Z';B(g,bod,p.paper);g.save();g.clip(new Path2D(bod));R(g,-1,1.02,2,1,p.a);R(g,-1,-1.1,2,.28,p.a);g.fillStyle='rgba(0,0,0,.09)';g.fillRect(.18,-2,1,4);g.restore();C(g,0,.42,.32,p.d);C(g,0,.42,.23,p.c);E(g,-.07,.5,.08,.05,p.paper,.6);heart(g,0,-.3,.14,p.a)};
const whale=(g,p)=>{const b='M-1.8 0C-1.85 1.05 -.6 1.3 .35 .85C.9 .55 1.15 .35 1.45 .72C1.28 1.05 1.1 1.35 1.15 1.65C1.45 1.65 1.7 1.45 1.8 1.18C1.98 1.42 2.2 1.5 2.42 1.42C2.38 1.08 2.1 .85 1.86 .7C1.75 -.35 .9 -.95 -.3 -.95C-1.2 -.95 -1.8 -.6 -1.8 0Z';B(g,b,p.a);g.save();g.clip(new Path2D(b));E(g,-.6,-1.05,1.9,.72,p.paper);for(let i=0;i<6;i++)L(g,`M${-1.6+i*.38} -.5L${-1.45+i*.38} -1`,mix(p.paper,p.a,.35),.03);g.restore();C(g,-1.18,.08,.09,p.d);C(g,-1.15,.11,.03,'#fff');L(g,'M-1.72 -.2Q-1.4 -.4 -1.05 -.22',dk(p.a,.35),.05);B(g,'M-.35 -.35Q.05 -1.15 .55 -.95Q.3 -.5 .1 -.25Z',dk(p.a,.18));L(g,'M-.75 1.1Q-.75 1.6 -1.1 1.7M-.75 1.1Q-.75 1.6 -.4 1.7M-.75 1.15L-.75 1.85',p.paper,.09);E(g,-1.35,-.18,.13,.08,p.b)};
const dino=(g,p)=>{const f=p.a,s=dk(f,.16);B(g,'M.6 1.25C1.5 1.25 1.7 .7 2.3 .62C1.9 .2 1 .4 .5 .7Z',f);R(g,-.45,0,.36,.9,s,.12);R(g,.72,0,.36,.9,s,.12);L(g,'M-.55 1.15C-1.1 1.6 -.85 2.2 -1.15 2.62',f,.5);E(g,.2,1.05,1,.62,f);R(g,-.75,0,.4,.95,f,.14);R(g,.42,0,.4,.95,f,.14);E(g,-1.36,2.68,.42,.27,f,.1);C(g,-1.32,2.78,.055,p.d);L(g,'M-1.68 2.6Q-1.5 2.5 -1.32 2.55',p.d,.035);E(g,-1.2,2.6,.08,.05,p.b);[[-.1,1.35,.14],[.3,1.45,.17],[.72,1.25,.12],[.12,1.08,.1],[1.25,.86,.09]].forEach(q=>C(g,...q,p.c));hat(g,-1.18,2.86,.62,p.b,p.paper,-.2)};
const lion=(g,p)=>{for(let i=0;i<14;i++){const a=i/14*6.283;E(g,Math.cos(a)*.92,Math.sin(a)*.92,.36,.25,i%2?p.a:dk(p.a,.14),a)}const f=mix(p.b,'#ffd27a',.65);C(g,-.62,.66,.24,f);C(g,.62,.66,.24,f);C(g,0,0,.88,f);C(g,-.32,.16,.09,p.d);C(g,.32,.16,.09,p.d);C(g,-.29,.2,.03,'#fff');C(g,.35,.2,.03,'#fff');E(g,-.17,-.28,.25,.2,p.paper);E(g,.17,-.28,.25,.2,p.paper);B(g,'M-.14 -.05L.14 -.05L0 -.22Z',p.d);L(g,'M0 -.2L0 -.34M0 -.34Q-.12 -.46 -.24 -.38M0 -.34Q.12 -.46 .24 -.38',p.d,.04);E(g,-.55,-.1,.13,.08,p.a);E(g,.55,-.1,.13,.08,p.a);hat(g,0,.8,.75,p.c,p.paper,.12)};
const cat=(g,p,f=p.d)=>{B(g,'M-.72 0C-.85 1 -.5 1.35 0 1.35C.5 1.35 .85 1 .72 0Z',f);L(g,'M.6 .2Q1.35 .2 1.15 .95',f,.17);E(g,0,.42,.36,.42,p.paper);P(g,[-.62,1.9,-.55,2.62,-.12,2.28],f);P(g,[.62,1.9,.55,2.62,.12,2.28],f);P(g,[-.5,2.1,-.48,2.45,-.25,2.28],p.b);P(g,[.5,2.1,.48,2.45,.25,2.28],p.b);E(g,0,1.75,.7,.6,f);[-.27,.27].forEach(x=>{E(g,x,1.82,.13,.15,p.c);E(g,x,1.82,.045,.12,'#14101a')});E(g,0,1.52,.27,.18,p.paper);P(g,[-.07,1.63,.07,1.63,0,1.55],p.a);L(g,'M.35 1.56L.8 1.62M.35 1.5L.8 1.46M-.35 1.56L-.8 1.62M-.35 1.5L-.8 1.46',p.paper,.025);R(g,-.42,1.12,.84,.13,p.a,.06);C(g,0,1.1,.1,p.c);hat(g,0,2.25,.75,p.a,p.paper,-.08)};
const dog=(g,p)=>{const f=mix(p.b,p.paper,.25),e=mix(p.b,p.d,.55);B(g,'M-.75 0C-.85 1 -.5 1.4 0 1.4C.5 1.4 .85 1 .75 0Z',f);L(g,'M-.6 .3Q-1.2 .4 -1.12 .95',f,.18);E(g,0,.45,.38,.45,p.paper);E(g,0,1.82,.68,.62,f);B(g,'M-.5 2.35C-1.05 2.3 -1.05 1.5 -.85 1.25C-.6 1.2 -.55 1.7 -.4 2Z',e);B(g,'M.5 2.35C1.05 2.3 1.05 1.5 .85 1.25C.6 1.2 .55 1.7 .4 2Z',e);E(g,.27,1.95,.23,.26,e);C(g,-.25,1.92,.085,'#14101a');C(g,.25,1.92,.085,'#14101a');C(g,-.22,1.95,.03,'#fff');C(g,.28,1.95,.03,'#fff');E(g,0,1.58,.33,.25,p.paper);E(g,0,1.7,.13,.09,'#14101a');L(g,'M0 1.62L0 1.5M-.16 1.46Q0 1.38 .16 1.46','#14101a',.04);E(g,0,1.36,.1,.12,p.a);R(g,-.42,1.13,.84,.13,p.c,.06);hat(g,0,2.36,.75,p.c,p.paper,.08)};
const bird=(g,f,w,b,dir=1)=>{g.save();g.scale(dir,1);B(g,'M-.75 -.1L-1.5 -.55L-1.3 -.15L-.6 .25Z',dk(f,.15));B(g,'M-.85 0C-.7 .75 .1 .5 .28 .72C.5 1.05 1.02 .95 1 .52C1 -.25 .3 -.62 -.25 -.52C-.6 -.45 -.85 -.25 -.85 0Z',f);B(g,'M-.75 .05C-.3 .5 .3 .3 .35 -.1C0 -.45 -.6 -.35 -.75 .05Z',w);P(g,[.97,.62,1.27,.5,.97,.42],b);C(g,.7,.62,.065,'#14101a');E(g,.55,.44,.1,.06,lt(w,.2));g.restore()};
const flute=(g,p)=>{R(g,-.035,-1.15,.07,.9,p.paper);E(g,0,-1.17,.36,.07,p.paper);const cup='M-.33 1.2C-.42 .2 -.3 -.25 0 -.35C.3 -.25 .42 .2 .33 1.2Z';B(g,cup,lt(p.sky,.55));g.save();g.clip(new Path2D(cup));R(g,-1,-1,2,1.78,p.b);R(g,-1,.72,2,.09,lt(p.b,.5));[[-.1,.1],[.1,.35],[-.05,.55],[.15,-.02],[.02,.28],[-.18,.42]].forEach(q=>C(g,...q,.035,p.paper));g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-.27,-.1,.08,1.4);g.restore()};
const couple=(g,p)=>{R(g,-1.35,0,.1,.85,p.d);R(g,1.25,0,.1,.85,p.d);B(g,'M-.78 .3C-.85 1.2 -.6 1.42 -.36 1.42C-.1 1.42 .05 1.2 0 .3Z',p.a);B(g,'M0 .3C0 1.25 .15 1.55 .42 1.55C.72 1.55 .92 1.25 .85 .3Z',p.c);C(g,-.24,1.72,.27,mix(p.d,'#6b3a20',.5));E(g,-.38,1.45,.24,.38,mix(p.d,'#6b3a20',.5));C(g,.3,1.86,.26,dk(p.d,.2));for(let i=0;i<3;i++)R(g,-1.45,.38+i*.22,2.9,.15,mix(p.b,p.d,.25),.05);heart(g,.03,2.55,.2,p.a)};
const castle=(g,p)=>{const w=p.paper,t=(x,y,W,h)=>{R(g,x-W/2,0,W,h,w);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+W*.15,0,W*.35,h);P(g,[x-W*.68,h,x+W*.68,h,x,h+W*1.7],p.a);L(g,`M${x} ${h+W*1.7}l0 .25`,p.d,.03);P(g,[x,h+W*1.7+.25,x+.24,h+W*1.7+.16,x,h+W*1.7+.07],p.c);E(g,x,h-.35,.07,.12,p.d)};t(-.72,0,.46,1.3);t(.72,0,.46,1.3);t(0,0,.62,1.75);R(g,-.75,0,1.5,.85,w);for(let i=0;i<6;i++)R(g,-.75+i*.26,.82,.16,.16,w);B(g,'M-.2 0L-.2 .3Q0 .6 .2 .3L.2 0Z',p.d)};
const lantern=(g,p,f=p.a)=>{B(g,'M-.5 -.7C-.95 -.2 -.95 .45 -.5 .85L.5 .85C.95 .45 .95 -.2 .5 -.7Z',f);for(const x of[-.45,0,.45])L(g,`M${x*.8} -.7Q${x*1.7} .1 ${x*.8} .85`,lt(f,.3),.05);R(g,-.52,.82,1.04,.16,p.b,.05);R(g,-.52,-.84,1.04,.16,p.b,.05);L(g,'M0 .98L0 1.5M-.2 -.84L-.2 -1.35M0 -.84L0 -1.5M.2 -.84L.2 -1.35',p.b,.05)};
const airBalloon=(g,p,a=p.a,b=p.b)=>{const e='M0 1.55C-1.05 1.55 -1.25 .55 -.85 -.1C-.6 -.5 -.3 -.75 -.24 -.95L.24 -.95C.3 -.75 .6 -.5 .85 -.1C1.25 .55 1.05 1.55 0 1.55Z';B(g,e,a);g.save();g.clip(new Path2D(e));E(g,0,.3,.72,1.6,b);E(g,0,.3,.28,1.6,a);R(g,-2,.3,4,.22,p.c);g.restore();L(g,'M-.2 -.95L-.16 -1.3M.2 -.95L.16 -1.3',p.d,.03);R(g,-.22,-1.6,.44,.34,mix(p.b,p.d,.45),.06)};
const cakeArt=(g,p)=>{E(g,0,-1.32,1.5,.13,p.paper);const T=(y,w,h,f,i)=>{R(g,-w,y,w*2,h,f,.08);R(g,-w,y+h-.24,w*2,.24,i,.1);for(let x=-w+.14;x<w-.05;x+=.3)R(g,x-.09,y+h-.24-.18*(1+Math.sin(x*9))/1.4,.2,.3,i,.09)};T(-1.3,1.2,.85,p.a,p.paper);T(-.45,.85,.75,p.b,p.paper);T(.3,.5,.6,p.c,p.paper);for(const x of[-.28,0,.28]){R(g,x-.04,.9,.08,.4,p.a);B(g,'M0 0C.11 .1 .06 .2 0 .32C-.06 .2 -.11 .1 0 0Z',p.b,x,1.32)}C(g,-.8,-1.02,.07,p.c);C(g,-.3,-1.02,.07,p.b);C(g,.3,-1.02,.07,p.c);C(g,.8,-1.02,.07,p.b)};
const arch=(g,p,top)=>{L(g,`M-1.75 0L-1.75 ${top-1.75}C-1.75 ${top+.5} 1.75 ${top+.5} 1.75 ${top-1.75}L1.75 0`,p.paper,.16);const r=rnd(11),leafc=mix(p.c,'#3f8a55',.7);for(let k=0;k<2;k++)for(let i=0;i<=30;i++){const t=i/30;let x,y;const h=top-1.75;if(t<.28){x=-1.75;y=h*t/.28}else if(t>.72){x=1.75;y=h*(1-t)/.28}else{const a=Math.PI*(1-(t-.28)/.44);x=Math.cos(a)*1.75;y=h+Math.sin(a)*1.68}x+=(r()-.5)*.22;y+=(r()-.5)*.2;if(y<.1)continue;if(!k){leaf(g,x,y,.42,r()>.5?leafc:dk(leafc,.16),r()*6.28);leaf(g,x,y,.4,lt(leafc,.12),r()*6.28)}else if(i%2){const s=.17+r()*.14;(i%4>1?rose:flower)(g,x,y,s,[p.a,p.b,p.paper][i%3],p.c)}}};

/* ---- honeycomb profiles: rows of [y, outer radius, colour index, inner radius] ---- */
const ball=(r,sy=1,ci=0)=>Array.from({length:15},(_,i)=>{const a=-Math.PI/2+i/14*Math.PI;return[Math.sin(a)*r*sy,Math.max(.01,Math.cos(a)*r),ci]});
const party=r=>Array.from({length:17},(_,i)=>{const u=i/16,a=-Math.PI/2+u*Math.PI;return[Math.sin(a)*r*1.18,Math.max(.03,Math.cos(a)*r*(1-.16*(1-u))),0]});
const heartRows=s=>{const X=t=>16*Math.sin(t)**3,Y=t=>13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);let tp=0;for(let t=0;t<2;t+=.01)if(Y(t)>Y(tp))tp=t;const solve=(a,b,y)=>{const up=Y(b)>Y(a);for(let i=0;i<30;i++){const m=(a+b)/2;(Y(m)<y)===up?a=m:b=m}return X((a+b)/2)};const o=[];for(let i=0;i<=26;i++){const y=-17+i/26*(Y(tp)+17-.01);o.push([y*s/17,Math.max(.01,solve(tp,Math.PI,y)*s/17),0,y>5?solve(0,tp,y)*s/17:0])}return o};
const airRows=s=>[[-1,.24],[-.8,.32],[-.5,.56],[-.1,.85],[.3,1.02],[.65,1.03],[.95,.92],[1.2,.72],[1.4,.45],[1.52,.18],[1.55,.02]].map(q=>[q[0]*s,q[1]*s,0]);
const cakeRows=[[0,1.34,0],[.05,1.34,0],[.08,1.24,1],[.55,1.24,1],[.56,1.28,0],[.76,1.26,0],[.82,1.16,0],[.84,.92,2],[1.24,.92,2],[1.25,.96,0],[1.44,.94,0],[1.5,.86,0],[1.52,.6,3],[1.88,.6,3],[1.89,.64,0],[2.07,.62,0],[2.13,.54,0],[2.14,.01,0]];
const lanternRows=s=>[[-.95,.42,1],[-.8,.45,1],[-.8,.5,0],[-.5,.78,0],[-.1,.95,0],[.3,.92,0],[.65,.7,0],[.85,.5,0],[.85,.45,1],[1,.42,1]].map(q=>[q[0]*s,q[1]*s,q[2]]);
const volcanoRows=[[0,1.5,0],[.5,1.15,0],[1,.85,0],[1.5,.6,0],[1.5,.64,1],[1.85,.5,1],[1.95,.36,1],[1.75,.12,1]];
const jellyRows=[[-.42,.62,1,.3],[-.3,.74,1,.25],[-.1,.8,0],[.2,.72,0],[.45,.52,0],[.62,.28,0],[.68,.02,0]];
const deskFrom=p=>mix(p.c,p.paper,.12);

/* ---- themes ----
   back: paints the standing page. layers: paper cut-outs at distance d from the fold. honey: tissue shapes. motif: cover art, about 3.2 units tall. */
const THEMES=[
{id:'cake',name:'Birthday cake',for:'b',candles:true,motif:cakeArt,
 back(g,p){sky(g,p);rays(g,0,2,soft(p,p.sky,.3),20);bunting(g,p)},
 layers:[{d:.8,h:4.3,draw(g,p){[[-1.95,3.3,.4,p.a],[-1.3,3.65,.42,p.c],[-1.7,2.5,.36,p.b],[1.95,3.4,.4,p.c],[1.35,3.7,.4,p.b],[1.75,2.55,.36,p.a]].forEach(q=>balloon(g,...q))}},
  {d:3,h:1.35,draw(g,p){gift(g,-1.95,.8,.75,p.c,p.paper);gift(g,1.9,.85,.62,p.a,p.b);gift(g,-1.35,.5,.42,p.b,p.a);gift(g,1.25,.46,.45,p.c,p.paper)}}],
 honey:[{d:1.9,x:0,y:0,vanes:96,rows:cakeRows,cols:p=>[p.paper,p.a,p.b,p.c]}]},
{id:'balloons',name:'Balloons',for:'b',motif(g,p){balloon(g,-.75,.35,.62,p.a);balloon(g,.75,.3,.6,p.c);balloon(g,0,.85,.68,p.b)},
 back(g,p){sky(g,p,.5);C(g,1.5,4.3,.55,lt(p.b,.35));cloud(g,-1.5,4.4,.75,p.paper);cloud(g,1.2,3.6,.6,p.paper);cloud(g,-.3,2.6,.5,lt(p.sky,.6))},
 layers:[{d:.55,h:2,draw(g,p){hills(g,1.35,.3,mix(p.c,p.sky,.35),1.5,1)}},{d:2.9,h:1.4,draw(g,p){hills(g,.5,.16,p.c,1.8,0);const r=rnd(5);for(let i=0;i<11;i++){const x=-2.2+i*.44,y=.42+Math.sin(x*1.8)*.16;L(g,`M${x} ${y}L${x} ${y+.35}`,dk(p.c,.3),.03);flower(g,x,y+.42+r()*.12,.17,[p.a,p.b,p.paper][i%3],p.d)}}}],
 honey:[{d:1,x:-1.45,y:3.1,rows:party(.68),cols:p=>[p.a],string:1},{d:1.1,x:1.45,y:3.35,rows:party(.66),cols:p=>[p.b],string:1},{d:1.6,x:0,y:3.75,rows:party(.74),cols:p=>[p.c],alt:p=>[p.paper],string:1},{d:2.3,x:-.75,y:2.05,rows:party(.52),cols:p=>[p.b],string:1},{d:2.2,x:.85,y:2.05,rows:party(.54),cols:p=>[p.a],alt:p=>[lt(p.a,.4)],string:1}]},
{id:'space',name:'Outer space',for:'b',motif(g,p){at(g,0,.1,1,-.35,()=>rocket(g,p));star(g,-1.2,.9,.16,p.b,4,.3);star(g,1.25,-.5,.13,p.b,4,.3)},
 back(g,p){const q=lum(p.sky)>.2?{...p,sky:p.d}:p;if(p.sky2)sky(g,p);else{g.fillStyle=grad(g,7,0,q.sky,mix(q.sky,p.a,.55));g.fillRect(-2.5,0,5,7)}stars(g,p.paper,90,.8);C(g,-1.7,4.7,.32,p.c);E(g,-1.7,4.7,.62,.09,p.b,.35)},dark:true,
 layers:[{d:1.1,h:4.6,draw(g,p){at(g,-.75,2.45,1.1,-.16,()=>rocket(g,p));[[-1.6,.15,.4],[-1.05,.3,.5],[-.45,.2,.42],[-.75,.02,.6]].forEach(q=>C(g,...q,p.paper));R(g,-2,0,1.95,.3,p.paper,.1)}},
  {d:2.9,h:1.5,draw(g,p){const f=mix(p.b,p.paper,.35);hills(g,.45,.12,f,1.4,2);[[-1.6,.25,.2],[-.6,.2,.14],[.5,.22,.22],[1.7,.3,.16]].forEach(([x,y,r])=>{E(g,x,y,r*1.3,r*.6,dk(f,.2));E(g,x+.02,y-.03,r*1.1,r*.45,dk(f,.1))});R(g,1.22,.5,.05,.9,p.paper);R(g,1.27,1,.58,.4,p.a);heart(g,1.56,1.2,.12,p.paper)}}],
 honey:[{d:1.2,x:1.3,y:3.2,rows:ball(.8).map((r,i)=>[r[0],r[1],i%4>1?1:0]),cols:p=>[p.a,p.c],rod:1},{d:2.1,x:1.55,y:1.7,rows:ball(.36),cols:p=>[p.b],rod:1},{d:.9,x:-1.9,y:3.9,rows:ball(.3),cols:p=>[p.c],rod:1}]},
{id:'sea',name:'Under the sea',for:'b',motif(g,p){at(g,-.15,-.1,.82,0,()=>whale(g,p))},
 back(g,p){sky(g,p,.2);g.save();g.globalAlpha=.25;for(let i=0;i<5;i++)P(g,[-2+i*1.1,7,-1.5+i*1.1,7,-2.5+i*1.2,0,-3.6+i*1.2,0],p.paper);g.restore();const r=rnd(4);for(let i=0;i<22;i++){const x=-2.3+r()*4.6,y=.8+r()*4,s=.04+r()*.09;g.strokeStyle=p.paper;g.lineWidth=.025;g.beginPath();g.arc(x,y,s,0,7);g.stroke()}},
 layers:[{d:1,h:4.3,draw(g,p){at(g,-.1,2.2,1.08,0,()=>whale(g,p));L(g,'M-.4 0Q-.6 .5 -.35 1.3',mix(p.a,p.sky,.4),.1);fish(g,1.6,1.1,.6,p.b,p.paper,-1)}},
  {d:2.9,h:1.9,draw(g,p){const s=mix(p.b,p.paper,.45);L(g,'M-2.2 0Q-2.5 .6 -2.15 1Q-1.95 1.3 -2.2 1.7M2.3 0Q2 .5 2.3 1Q2.45 1.3 2.2 1.75',dk(p.c,.15),.17);coral(g,-1.45,.95,p.a);coral(g,1.55,1.05,p.b);coral(g,.95,.62,p.a);fish(g,-.35,.95,.5,p.c,p.paper);hills(g,.22,.07,s,3,0);star(g,.2,.24,.17,p.a)}}],
 honey:[{d:1.7,x:1.55,y:3.5,rows:jellyRows,cols:p=>[p.b,p.paper],tent:1,rod:1},{d:2.2,x:-1.75,y:2.75,rows:jellyRows.map(r=>r.map((v,i)=>i==2?v:v*.65)),cols:p=>[p.a,p.paper],tent:.65,rod:1},{d:2.3,x:.05,y:.36,rows:ball(.38),cols:p=>[p.b]}]},
{id:'jungle',name:'Jungle party',for:'b',motif(g,p){const l=mix(p.c,'#2f8a55',.74);for(let i=0;i<8;i++)leaf(g,0,-.1,1.65,i%2?l:dk(l,.18),i/8*6.283+.2);at(g,0,-.15,.98,0,()=>lion(g,p))},
 back(g,p){sky(g,p);C(g,0,3.3,1.55,lt(p.b,.4));const l=mix(p.c,p.sky,.45);for(let i=0;i<5;i++){leaf(g,-2.6,4.6,1.7,i%2?l:dk(l,.08),-1.2-i*.45);leaf(g,2.6,4.6,1.7,i%2?l:dk(l,.08),1.2+i*.45)}},
 layers:[{d:.75,h:4.6,draw(g,p){const l=mix(p.c,'#2f8a55',.74);for(const s of[-1,1]){L(g,`M${s*1.75} 0Q${s*1.4} 1.6 ${s*1.75} 3.2`,mix(p.b,p.d,.5),.22);for(let i=0;i<7;i++)leaf(g,s*1.75,3.25,1.15,i%2?l:dk(l,.15),-2.4+i*.8)}}},
  {d:1.9,h:3.4,draw(g,p){const l=mix(p.c,'#2f8a55',.74);at(g,0,1.55,1.05,0,()=>lion(g,p));for(let i=0;i<9;i++)leaf(g,-1.6+i*.4,-.15,1.05,i%2?l:dk(l,.2),(4-i)*.2)}},
  {d:3.05,h:1.1,draw(g,p){const l=mix(p.c,'#2f8a55',.74);for(let i=0;i<16;i++){const x=-2.4+i*.32;if(Math.abs(x)<.5)continue;leaf(g,x,-.1,.95,i%2?lt(l,.12):dk(l,.25),-x*.18+(i%3-1)*.25)}flower(g,-1.7,.62,.28,p.a,p.b);flower(g,1.75,.6,.3,p.a,p.b);flower(g,1.15,.4,.2,p.paper,p.b)}}],
 honey:[{d:2.4,x:-1.75,y:1.15,rows:ball(.42,1.3),cols:p=>[p.b],crown:1,rod:1},{d:2.4,x:1.75,y:1.05,rows:ball(.45),cols:p=>[p.a],rod:1}]},
{id:'dino',name:'Dino bash',for:'b',motif(g,p){at(g,-.15,-1.45,.92,0,()=>dino(g,p))},
 back(g,p){sky(g,p);C(g,-1.4,4,.6,lt(p.b,.3));cloud(g,1.5,4.6,.55,p.paper);hills(g,1.7,.35,mix(p.a,p.sky,.6),1.6,.6);L(g,'M-.4 4.6Q-.2 4.85 0 4.6Q.2 4.85 .4 4.6',p.d,.05)},
 layers:[{d:.6,h:2.2,draw(g,p){hills(g,.9,.25,mix(p.c,p.sky,.35),1.9,2);for(const x of[-2.1,-1.6,2.1])pine(g,x,.7,.95,mix(p.c,p.d,.25))}},
  {d:2.1,h:3.8,draw(g,p){at(g,-.25,0,1,0,()=>dino(g,p))}},
  {d:3.05,h:1,draw(g,p){grass(g,.6,mix(p.c,p.d,.18));[-2.05,1.95].forEach(x=>{for(let i=0;i<5;i++)leaf(g,x,.05,.85,i%2?p.c:lt(p.c,.15),(i-2)*.5)});E(g,1.1,.34,.2,.27,p.paper);C(g,1.05,.4,.04,p.a);C(g,1.17,.27,.05,p.b)}}],
 honey:[{d:1.35,x:1.15,y:0,rows:volcanoRows,cols:p=>[mix(p.d,p.b,.3),p.b]}]},
{id:'pets',name:'Party pets',for:'b',motif(g,p){at(g,-.72,-1.35,.88,0,()=>cat(g,p));at(g,.78,-1.35,.88,0,()=>dog(g,p))},
 back(g,p){sky(g,p,.4);for(let y=0;y<9;y++)for(let x=0;x<7;x++){const X=-2.4+x*.8+(y%2)*.4,Y=.4+y*.6;if(Y<5.2)C(g,X,Y,.07,mix(p.sky,p.a,.4))}bunting(g,p)},
 layers:[{d:1.6,h:3.5,draw(g,p){at(g,-1.05,0,1.08,0,()=>cat(g,p));at(g,1.1,0,1.08,0,()=>dog(g,p))}},
  {d:3,h:1.05,draw(g,p){gift(g,-1.95,.6,.5,p.c,p.paper);gift(g,2,.62,.6,p.a,p.paper);B(g,'M-.5 .02L.5 .02L.36 .34L-.36 .34Z',p.a,.0,0);L(g,'M-.12 .5L.12 .5',p.paper,.16);[-.2,.2].forEach(x=>{C(g,x,.56,.09,p.paper);C(g,x,.44,.09,p.paper)});C(g,-1.3,.2,.2,p.b);L(g,'M-1.48 .25Q-1.3 .12 -1.12 .25',p.paper,.04)}}],
 honey:[{d:.8,x:0,y:3.8,rows:party(.6),cols:p=>[p.a],string:1},{d:.7,x:-1.75,y:3.95,rows:party(.5),cols:p=>[p.b],string:1},{d:.7,x:1.8,y:3.95,rows:party(.5),cols:p=>[p.c],string:1}]},
{id:'castle',name:'Rainbow castle',for:'b',motif(g,p){[p.a,p.b,p.c,p.paper].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=.25;g.beginPath();g.arc(0,-.7,1.6-i*.24,0,Math.PI);g.stroke()});at(g,0,-1.2,.62,0,()=>castle(g,p));cloud(g,-1.3,-1.15,.62,p.paper);cloud(g,1.35,-1.15,.62,p.paper)},
 back(g,p){sky(g,p,.45);cloud(g,-1.4,4.6,.6,p.paper);cloud(g,1.6,4.2,.5,p.paper);star(g,.2,4.75,.14,p.b);star(g,-2,3.6,.1,p.b);star(g,2.1,5,.1,p.b)},
 layers:[{d:.7,h:3.9,draw(g,p){[p.a,p.b,p.c,p.paper,mix(p.a,p.c,.5)].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=.33;g.beginPath();g.arc(0,1.35,2.28-i*.31,-.05,Math.PI+.05);g.stroke()});for(const s of[-1,1]){R(g,s*1.7-.8,0,1.6,1.4,p.paper,.3);cloud(g,s*1.75,1.15,.8,p.paper)}}},
  {d:1.7,h:3.4,draw(g,p){at(g,0,.3,1,0,()=>castle(g,p));hills(g,.42,.1,mix(p.c,p.sky,.2),1.6,1.5)}},
  {d:3,h:1.1,draw(g,p){R(g,-2.5,0,5,.3,p.paper);[[-2,.6],[-1.1,.45],[1.1,.45],[2,.6]].forEach(([x,s])=>cloud(g,x,.2,s,p.paper));star(g,-1.5,.35,.14,p.b);star(g,1.55,.35,.14,p.a)}}],
 honey:[{d:1.7,x:-1.75,y:3,rows:heartRows(.55),cols:p=>[p.a],vanes:36,fan:.42,string:1},{d:1.7,x:1.75,y:3,rows:party(.5),cols:p=>[p.b],string:1}]},
{id:'hearts',name:'Big heart',for:'a',motif(g,p){heart(g,0,-.05,1.5,p.a);heart(g,0,0,1.14,lt(p.a,.18));heart(g,0,.03,.78,p.paper);heart(g,0,.05,.44,p.a);heart(g,-1.35,.95,.24,p.b,.3);heart(g,1.4,-.9,.24,p.b,-.3)},
 back(g,p){sky(g,p);for(let i=6;i>0;i--)heart(g,0,2.6,i*.52,i%2?mix(p.sky,p.paper,.3):mix(p.sky,p.b,.28))},
 layers:[{d:.7,h:4.4,draw(g,p){for(const s of[-1,1])[[1.95,3.9,.24],[1.5,3.3,.18],[2.05,2.9,.2],[1.7,2.2,.24],[2.1,1.5,.18],[1.6,1.1,.2]].forEach(([x,y,r],i)=>{L(g,`M${s*x} 0L${s*x} ${y}`,mix(p.d,p.sky,.35),.045);heart(g,s*x,y,r,[p.b,p.a,p.c][i%3],s*.15)})}},
  {d:2.9,h:1.15,draw(g,p){const l=mix(p.c,'#3f8a55',.7);for(let i=0;i<14;i++)leaf(g,-2.4+i*.37,-.05,.8,i%2?l:dk(l,.2),(i%3-1)*.5);[[-2.1,.5,.3],[-1.55,.35,.26],[-1.05,.55,.24],[-.5,.32,.24],[.05,.46,.27],[.6,.32,.23],[1.1,.54,.26],[1.6,.36,.27],[2.12,.52,.3]].forEach(([x,y,r],i)=>rose(g,x,y,r,[p.a,p.b,p.paper][i%3]))}}],
 honey:[{d:1.7,x:0,y:2.35,rows:heartRows(1.5),cols:p=>[p.a],vanes:44,fan:.42,rod:1}]},
{id:'city',name:'City at night',for:'a',motif(g,p){C(g,.55,.75,.75,lt(p.b,.3));[[-1.5,1.6],[-.95,2.3],[-.3,1.5],[.3,1.9],[.95,1.3]].forEach(([x,h],i)=>{R(g,x,-1.5,.55,h,i%2?p.a:mix(p.a,p.d,.45));for(let k=0;k<h/.32-1;k++)for(const q of[.12,.32])if((k+i)%3)R(g,x+q,-1.35+k*.32,.12,.16,p.b)});at(g,0,-1.5,.42,0,()=>couple(g,p))},dark:true,
 back(g,p){const s=lum(p.sky)>.2?p.d:p.sky;if(p.sky2)sky(g,p);else{g.fillStyle=grad(g,7,0,s,mix(s,p.a,.75));g.fillRect(-2.5,0,5,7)}stars(g,p.paper,55,3)},
 layers:[{d:.55,h:4,draw(g,p){const r=rnd(9);let x=-2.5;const f=mix(p.a,p.d,.35);while(x<2.4){const w=.42+r()*.3,h=1.9+r()*1.9;R(g,x,0,w,h,f);if(r()>.6)P(g,[x+w/2-.05,h,x+w/2+.05,h,x+w/2,h+.35],f);for(let y=.4;y<h-.2;y+=.24)for(let q=.09;q<w-.12;q+=.17)if(r()>.55)R(g,x+q,y,.08,.12,p.b);x+=w}}},
  {d:1.5,h:2.6,draw(g,p){const r=rnd(21);let x=-2.5;while(x<2.4){const w=.5+r()*.35,h=(Math.abs(x+.3)<.9?.8:1.3)+r()*.9;R(g,x,0,w,h,mix(p.d,p.a,.22));for(let y=.3;y<h-.2;y+=.3)for(let q=.1;q<w-.14;q+=.2)if(r()>.45)R(g,x+q,y,.1,.15,lt(p.b,.25));x+=w}}},
  {d:2.8,h:2.9,draw(g,p){R(g,-2.5,0,5,.16,mix(p.c,p.d,.6));at(g,0,.08,.98,0,()=>couple(g,p));L(g,'M2 0L2 2.2Q2 2.5 1.72 2.5',p.d,.08);C(g,1.68,2.4,.17,lt(p.b,.4))}}],
 honey:[{d:.95,x:1.3,y:4.1,rows:ball(.62),cols:p=>[lt(p.b,.35)],glow:1,rod:1},{d:2.2,x:-1.9,y:1.35,rows:ball(.55,1.15),cols:p=>[mix(p.c,'#2f8a55',.7)],rod:1}]},
{id:'arch',name:'Garden arch',for:'a',motif(g,p){at(g,0,-1.6,.8,0,()=>arch(g,p,4));at(g,-.48,-.55,.5,0,()=>bird(g,p.a,p.paper,p.b,1));at(g,.52,-.55,.5,0,()=>bird(g,p.c,p.paper,p.b,-1));heart(g,.02,.3,.2,p.a)},
 back(g,p){sky(g,p,.5);cloud(g,-1.3,4.5,.6,p.paper);cloud(g,1.4,4,.7,p.paper);hills(g,1.5,.2,mix(p.c,p.sky,.65),1.3,.4);hills(g,.9,.2,mix(p.c,p.sky,.5),1.7,2)},
 layers:[{d:1,h:4.6,draw(g,p){arch(g,p,4.2)}},
  {d:1.9,h:2.8,draw(g,p){L(g,'M-1.4 .9Q0 1.15 1.4 .9M-.9 .97L-.9 0M.9 .97L.9 0',mix(p.b,p.d,.55),.12);at(g,-.62,1.6,.72,0,()=>bird(g,p.a,p.paper,p.b,1));at(g,.66,1.6,.72,0,()=>bird(g,p.c,p.paper,p.b,-1));heart(g,.02,2.5,.22,p.a)}},
  {d:3,h:1.05,draw(g,p){const l=mix(p.c,'#3f8a55',.7);grass(g,.42,l,8);for(let i=0;i<13;i++){const x=-2.3+i*.385,y=.45+(i%3)*.15;L(g,`M${x} 0L${x} ${y}`,dk(l,.25),.03);flower(g,x,y,.17,[p.a,p.b,p.paper][i%3],p.c)}}}],
 honey:[{d:2.3,x:-1.9,y:1.4,rows:ball(.45),cols:p=>[mix(p.c,'#3f8a55',.7)],rod:2},{d:2.3,x:1.9,y:1.4,rows:ball(.45),cols:p=>[mix(p.c,'#3f8a55',.7)],rod:2}]},
{id:'lanterns',name:'Lantern festival',for:'a',dark:true,motif(g,p){at(g,-.85,.3,.72,0,()=>lantern(g,p,p.a));at(g,.9,.45,.62,0,()=>lantern(g,p,p.c));at(g,.1,-.35,.78,0,()=>lantern(g,p,mix(p.a,p.b,.45)))},
 back(g,p){const s=lum(p.sky)>.2?p.d:p.sky;if(p.sky2)sky(g,p);else{g.fillStyle=grad(g,7,0,s,mix(s,p.a,.85));g.fillRect(-2.5,0,5,7)}stars(g,p.b,50,2);const r=rnd(3);for(let i=0;i<14;i++)at(g,-2.3+r()*4.6,2.6+r()*2.6,.09+r()*.07,0,()=>lantern(g,p,mix(p.b,p.a,.3)))},
 layers:[{d:.6,h:2.9,draw(g,p){const f=mix(p.a,p.d,.5),dome=(x,w,h)=>{R(g,x-w/2,0,w,h,f);B(g,'M-.5 0C-.75 .35 -.35 .6 0 1C.35 .6 .75 .35 .5 0Z',f,x,h,w);B(g,'M-.16 0L-.16 .35Q0 .6 .16 .35L.16 0Z',p.b,x,.2,w*1.1)};R(g,-2.5,0,5,.7,f);dome(0,1.1,1.35);dome(-1.4,.7,1);dome(1.4,.7,1);dome(-2.2,.42,1.4);dome(2.2,.42,1.4)}},
  {d:2.9,h:1.15,draw(g,p){const w=mix(p.a,p.d,.6);R(g,-2.5,0,5,.24,w);for(const[x,s]of[[-1.7,.8],[0,1],[1.7,.8]]){E(g,x,.2,.8*s,.13,mix(p.c,p.d,.3));for(const a of[-1.1,1.1,-.7,.7,-.35,.35,0])leaf(g,x,.12,.8*s,Math.abs(a)>.9?dk(p.a,.05):a?lt(p.a,.2):lt(p.a,.4),a);C(g,x,.32,.09,p.b)}}}],
 honey:[{d:1,x:-1.35,y:3.6,rows:lanternRows(.72),cols:p=>[p.a,p.b],glow:1,rod:1},{d:.9,x:1.4,y:3.9,rows:lanternRows(.68),cols:p=>[p.b,p.a],glow:1,rod:1},{d:1.7,x:.15,y:2.9,rows:lanternRows(.82),cols:p=>[mix(p.a,p.b,.5),p.b],glow:1,rod:1},{d:2.3,x:-1.6,y:1.75,rows:lanternRows(.45),cols:p=>[p.b,p.a],glow:1,rod:1},{d:2.3,x:1.75,y:1.9,rows:lanternRows(.48),cols:p=>[p.a,p.b],glow:1,rod:1}]},
{id:'toast',name:'Champagne toast',for:'a',motif(g,p){at(g,-.62,-.15,1.05,-.2,()=>flute(g,p));at(g,.62,-.15,1.05,.2,()=>flute(g,p));star(g,0,1.5,.24,p.b,4,.3);star(g,-.45,1.62,.12,p.b,4,.3);star(g,.42,1.7,.14,p.b,4,.3)},
 back(g,p){sky(g,p,.1);const k=p.sky2?p.b+'30':mix(p.sky,p.b,.4);for(let y=0;y<9;y++)for(let x=0;x<6;x++){const X=-2.5+x+(y%2)*.5,Y=4.6-y*.55;for(let i=4;i>0;i--)C(g,X,Y,i*.125,i%2?k:soft(p,p.sky,.12))}g.fillStyle=k;g.fillRect(-2.5,5.08,5,.04)},
 layers:[{d:1.7,h:4.3,draw(g,p){at(g,-.72,1.72,1.42,-.17,()=>flute(g,p));at(g,.72,1.72,1.42,.17,()=>flute(g,p));star(g,0,3.85,.3,p.b,4,.28);star(g,-.42,4.02,.14,p.b,4,.3);star(g,.45,4.05,.15,p.b,4,.3)}},
  {d:3,h:1.05,draw(g,p){const l=mix(p.c,'#3f8a55',.7);for(const s of[-1,1]){for(let i=0;i<7;i++)leaf(g,s*(.7+i*.3),.12,.72,i%2?l:dk(l,.2),-s*(.4+(i%3)*.4));rose(g,s*1.15,.36,.28,p.a);rose(g,s*1.7,.5,.34,p.paper);rose(g,s*2.2,.34,.27,p.a)}B(g,'M0 0L-.55 .28L-.55 -.16ZM0 0L.55 .28L.55 -.16Z',p.a,0,.3);C(g,0,.32,.12,dk(p.a,.15))}}],
 honey:[{d:1,x:-1.8,y:3.7,rows:ball(.42),cols:p=>[p.b],rod:1},{d:.9,x:1.85,y:3.4,rows:ball(.5),cols:p=>[p.a],rod:1},{d:1.3,x:-1.95,y:2.3,rows:ball(.3),cols:p=>[p.paper],rod:1},{d:1.3,x:1.95,y:2.1,rows:ball(.27),cols:p=>[p.b],rod:1},{d:.8,x:0,y:4.7,rows:ball(.32),cols:p=>[p.paper],rod:1}]},
{id:'sky',name:'Hot air balloons',for:'a',motif(g,p){at(g,-.45,.1,.98,0,()=>airBalloon(g,p));at(g,1.1,.5,.5,0,()=>airBalloon(g,p,p.c,p.paper));cloud(g,.95,-1,.55,p.paper)},
 back(g,p){sky(g,p,.45);C(g,-.2,2.6,.8,lt(p.b,.35));cloud(g,-1.6,4.7,.55,p.paper);cloud(g,1.7,3.1,.5,p.paper);P(g,[-2.5,0,-2.5,1.9,-1.7,2.9,-.9,1.8,-.2,2.4,.7,1.3,1.6,2.6,2.5,1.6,2.5,0],mix(p.a,p.sky,.55));P(g,[-1.7,2.9,-1.4,2.5,-1.65,2.55,-1.85,2.4,-1.98,2.55],p.paper);P(g,[1.6,2.6,1.87,2.3,1.65,2.33,1.45,2.15,1.35,2.28],p.paper)},
 layers:[{d:.7,h:1.9,draw(g,p){hills(g,1,.28,mix(p.c,p.sky,.3),1.4,2.2);[-2,-1.5,1.3,1.85].forEach((x,i)=>pine(g,x,.75,.72+i%2*.15,mix(p.c,p.d,.35)))}},
  {d:3,h:1.3,draw(g,p){hills(g,.45,.13,mix(p.c,p.d,.12),1.7,.5);[-2.15,-1.65,1.6,2.15].forEach((x,i)=>pine(g,x,.25,.68+i%2*.16,mix(p.c,p.d,.45)));at(g,0,.42,.26,0,()=>{bird(g,p.paper,p.a,p.b)});}}],
 honey:[{d:1.7,x:-.8,y:3.1,rows:airRows(.92),cols:p=>[p.a],alt:p=>[p.b],basket:.92,rod:1},{d:1,x:1.35,y:4,rows:airRows(.66),cols:p=>[p.c],alt:p=>[p.paper],basket:.66,rod:1},{d:2.4,x:1.45,y:1.95,rows:airRows(.5),cols:p=>[p.b],alt:p=>[p.a],basket:.5,rod:1}]},
];

const PALETTES=[
['Sherbet','#ffc9d6','#ff5c8a','#ffb03a','#2bb8b0','#5a1846','#fff8f2'],['Party','#7ccbff','#f9423a','#ffc81f','#1d55d6','#14235a','#ffffff'],
['Mango','#ffc23d','#f2542d','#fff0b8','#0e9594','#562c2c','#fff9ea'],['Peacock','#0f6b78','#12a6a0','#f4b942','#e4467c','#062f3e','#fdf6e9'],
['Rose','#f7d4d0','#c8365b','#f08a9b','#5e8c5a','#4a1228','#fff9f7'],['Velvet','#7a0f2b','#d9264a','#f5b7b1','#e9b44c','#36040f','#fff3ea'],
['Midnight','#141b45','#4a57b8','#e8b84a','#d9687a','#0a0e28','#fbf5e6'],['Lavender','#cdbbf2','#7a55c7','#f49ac1','#ffd166','#33205e','#fbf8ff'],
['Mint','#bfebdd','#17a67f','#ff8f7a','#ffd25e','#0f4539','#fafffb'],['Ocean','#8adceb','#0c7fb0','#ff7d5c','#ffe08a','#0a2f52','#ffffff'],
['Sunset','#ff9a76','#e23e7a','#ffd07b','#6a3fa0','#3a1550','#fff6ee'],['Marigold','#f9a826','#d7263d','#ffdc4a','#1b7f5c','#4b1528','#fff8e3'],
['Meadow','#cfe3b4','#3f7d4e','#e2725b','#f2c14e','#1d3b2a','#fdfdf3'],['Blush','#efe4e6','#c78a9d','#a8b3c2','#e3b9a4','#4c3f4e','#ffffff'],
['Ink','#e6e6e6','#2a2a2a','#9a9a9a','#e4002b','#111111','#ffffff'],['Arcade','#2b0b57','#ff2e88','#19e3ff','#ffe600','#14052e','#fff4ff'],
['Tropic','#ffe06b','#ff4f79','#00b39f','#ff8a00','#0b3b4f','#fffdf2'],['Seventies','#f3c77b','#d9541e','#8c3b1b','#3e8e86','#3b1d12','#fff3dc'],
].map(([name,sky,a,b,c,d,paper])=>({name,sky,a,b,c,d,paper}));
const ROLES=[['sky','Backdrop'],['a','Main'],['b','Second'],['c','Accent'],['d','Deep'],['paper','Paper'],['desk','Table']];

/* ---- cover layouts, drawn on the 5 x 7 front ---- */
const COVERS=[
{id:'pic',name:'Picture',draw(g,p,t,T){const bg=ground(t,p),ti=tint(p,bg,.75,.6,.5);paint(g,p,-2.5,0,5,7,bg);R(g,-2.22,.28,4.44,6.44,p.paper,.12);paint(g,p,-2.1,.4,4.2,6.2,bg,.06);g.save();g.beginPath();g.rect(-2.1,.4,4.2,6.2);g.clip();rays(g,0,3.9,soft(p,bg,t.dark?.07:.25),22);g.restore();at(g,0,4,1.12,0,()=>t.motif(g,p));T.title(0,1.75,3.8,1.5,readable(ti,p.d,p.paper));T.name(0,.76,3.6,.42,readable(ti,p.d,p.paper))}},
{id:'pattern',name:'Pattern',draw(g,p,t,T){const bg=mix(p.a,p.sky,.12);R(g,-2.5,0,5,7,bg);for(let y=0;y<6;y++)for(let x=0;x<5;x++)at(g,-2.5+x*1.25+(y%2)*.62,.55+y*1.2,.29,(x+y)%2?.15:-.15,()=>t.motif(g,{...p,a:mix(p.a,p.paper,.55)}));R(g,-1.9,2.15,3.8,2.7,p.paper,.2);g.strokeStyle=p.a;g.lineWidth=.05;g.strokeRect(-1.74,2.31,3.48,2.38);T.title(0,3.75,3.1,1.35,readable(p.paper,p.a,p.d));T.name(0,2.72,3,.42,readable(p.paper,p.d))}},
{id:'type',name:'Big letters',draw(g,p,t,T){R(g,-2.5,0,5,7,p.b);R(g,-2.5,0,5,1.5,p.a);T.title(0,4.35,4.5,4.4,readable(p.b,p.d,p.paper),1);at(g,1.55,1.5,.55,.1,()=>t.motif(g,{...p,a:mix(p.a,p.paper,.2)}));T.name(-.55,.72,3,.55,readable(p.a,p.paper,p.d))}},
{id:'badge',name:'Badge',draw(g,p,t,T,s){R(g,-2.5,0,5,7,p.c);rays(g,0,4.1,mix(p.c,p.paper,.18),28);star(g,0,4.1,2.12,p.paper,22,.9);C(g,0,4.1,1.76,p.a);if(s.num)T.number(0,4.1,2.6,1.9,readable(p.a,p.paper,p.d));else at(g,0,4.1,.82,0,()=>t.motif(g,{...p,a:mix(p.a,p.paper,.45)}));B(g,'M-2.5 .55L2.5 .55L2.5 2.05L-2.5 2.05Z',p.d);T.title(0,1.3,4.5,1.15,readable(p.d,p.paper));T.name(0,.27,3.8,.36,readable(p.c,p.d,p.paper))}},
];
