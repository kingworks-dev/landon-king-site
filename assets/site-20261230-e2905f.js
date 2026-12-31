(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* menu */
const m=$('.menu'),nav=$('#nav');
if(m){const set=o=>{m.setAttribute('aria-expanded',o);nav.classList.toggle('open',o)};
  m.onclick=()=>set(m.getAttribute('aria-expanded')!=='true');
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);m.focus()}});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)})}

/* the two-color puzzle */
const net=$('.net');
if(net){
  const NS='http://www.w3.org/2000/svg',FEW={5:0,6:2,7:4,8:8},BEST={5:'0101110001',6:'011100011101010',7:'001101101010011110001',8:'1101100000111001101011001000'};
  const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  let n=6,P=[],E=[],c=net.dataset.c.split('').map(Number),at=0,touched=false;
  const out=$('#count'),say=$('#say');
  const geo=()=>{P=[...Array(n)].map((_,i)=>{const a=-Math.PI/2+(n%2?0:Math.PI/n)+i*2*Math.PI/n;return[300+252*Math.cos(a),300+252*Math.sin(a)]});
    E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j])};
  const col=(i,j)=>c[E.findIndex(e=>e[0]===Math.min(i,j)&&e[1]===Math.max(i,j))];
  const tri=()=>{const o=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){const a=col(i,j);if(a===col(i,k)&&a===col(j,k))o.push([a,i,j,k])}return o};
  const label=q=>`Line between person ${E[q][0]+1} and person ${E[q][1]+1}: ${c[q]?'red':'blue'}`;
  function build(){geo();net.classList.remove('draw');net.innerHTML='';
    const T=el('g',{class:'tris'}),L=el('g',{class:'ink'}),D=el('g',{});
    E.forEach(([i,j],q)=>{const g=el('g',{role:'button',tabindex:q===at?0:-1,'data-q':q});
      g.append(el('line',{x1:P[i][0],y1:P[i][1],x2:P[j][0],y2:P[j][1]}));L.append(g)});
    P.forEach(p=>D.append(el('circle',{cx:p[0],cy:p[1],r:19})));
    net.append(T,L,D);paint()}
  function paint(){
    $$('g[data-q]',net).forEach((g,q)=>{g.firstChild.setAttribute('class',c[q]?'r':'b');g.setAttribute('aria-label',label(q))});
    const t=tri(),T=$('.tris',net);T.innerHTML='';
    t.forEach(([a,...v])=>T.append(el('polygon',{class:a?'r':'b',points:v.map(i=>P[i].map(x=>x.toFixed(1))).join(' ')})));
    out.textContent=t.length;const f=FEW[n];
    say.innerHTML=t.length===f?`one-color triangle${t.length===1?'':'s'}. <strong>That is the fewest possible with ${n} people.</strong> For groups of eight, <a href="#eight">nobody knows the fewest</a>.`
      :`one-color triangle${t.length===1?'':'s'} with ${n} people. The fewest possible is ${f}.`;
    $$('[data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n))}
  const flip=q=>{c[q]^=1;at=q;touched=true;paint();$$('g[data-q]',net).forEach((g,i)=>g.setAttribute('tabindex',i===q?0:-1))};
  const near=e=>{const b=net.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*600,y=(e.clientY-b.top)/b.height*600;let best=-1,bd=30*600/Math.max(b.width,1)*b.width/600;bd=26*600/b.width;
    E.forEach(([i,j],q)=>{const[ax,ay]=P[i],[bx,by]=P[j],dx=bx-ax,dy=by-ay,t=Math.max(.06,Math.min(.94,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))),d=Math.hypot(x-ax-t*dx,y-ay-t*dy);if(d<bd){bd=d;best=q}});return best};
  net.addEventListener('click',e=>{const q=near(e);if(q>=0)flip(q)});
  net.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const q=near(e);$$('g[data-q]',net).forEach((g,i)=>g.classList.toggle('hot',i===q));net.style.cursor=q<0?'':'pointer'});
  net.addEventListener('pointerleave',()=>$$('.hot',net).forEach(g=>g.classList.remove('hot')));
  net.addEventListener('keydown',e=>{const g=e.target.closest('[data-q]');if(!g)return;const q=+g.dataset.q;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();flip(q)}
    const s={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(s){e.preventDefault();at=(q+s+E.length)%E.length;$$('g[data-q]',net).forEach((h,i)=>h.setAttribute('tabindex',i===at?0:-1));$(`[data-q="${at}"]`,net).focus()}});
  const mix=()=>{let k=0;do{c=E.map(()=>Math.random()<.5?1:0)}while(tri().length<=FEW[n]+1&&k++<40)};
  $$('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;at=0;geo();mix();build()});
  $('#mix').onclick=()=>{mix();paint()};
  $('#best').onclick=()=>{c=BEST[n].split('').map(Number);paint()};
  const sz=$('#sizes');sz.hidden=true;const more=()=>sz.hidden=false;['click','keydown'].forEach(t=>$('.game').addEventListener(t,e=>{if(t==='click'||e.key==='Enter'||e.key===' ')more()}));
  build();net.removeAttribute('role');net.setAttribute('role','group');
  if(!still){$$('line',net).forEach((l,i)=>{l.setAttribute('pathLength',1);l.style.setProperty('--i',i)});net.classList.add('draw');
    setTimeout(()=>{net.classList.remove('draw');$$('line',net).forEach(l=>l.removeAttribute('pathLength'))},1900)}
}

/* the film, the match video and the record list */
$$('.film').forEach(f=>{const v=$('video',f),p=$('.play',f);v.controls=false;const s=()=>{v.controls=true;p.remove();v.play();v.focus()};p.onclick=s;v.addEventListener('play',()=>{v.controls=true;p.remove()},{once:true})});
$$('[data-yt]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const f=document.createElement('iframe');
  f.className='yt';f.title='Match 10, 2025 Central Illinois Regional, video by FIRST';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
  f.referrerPolicy='strict-origin-when-cross-origin';f.src=`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?start=${a.dataset.s}&autoplay=1&rel=0`;a.replaceWith(f);f.focus()}));
if(!still&&'IntersectionObserver'in window){
  $$(innerWidth>860?'.last3,.pix':'.last3').forEach(l=>{l.classList.add('wait');const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();l.classList.remove('wait')}},{threshold:.2});o.observe(l.parentElement)});
  /* the scene stays put while the light changes over it */
  $$('.curtain').forEach(c=>{const P=$$('.pane',c);let on=false,q=0;c.classList.add('one');
    const paint=()=>{q=0;const r=c.getBoundingClientRect(),h=P[1].offsetHeight,p=Math.max(0,-r.top/h);
      P.forEach((x,i)=>{x.style.setProperty('--o',i?Math.min(1,Math.max(0,(p-i+.7)/.4)).toFixed(3):1);x.classList.toggle('on',i===Math.min(2,Math.max(0,Math.floor(p+.5))))})};
    const s=()=>{if(on&&!q)q=requestAnimationFrame(paint)};
    addEventListener('scroll',s,{passive:true});addEventListener('resize',s);
    new IntersectionObserver(e=>{on=e[0].isIntersecting;paint();c.classList.toggle('live',on)}).observe(c)})}

/* the live estimate; 1.17 is the spread of one draw, measured over 320,000 draws */
const go=$('#run');
if(go){
  const line=$('#runline'),num=$('#est'),note=$('#estnote'),MAX=60000,V=.612537781578;let w,pts;
  const X=n=>90+n/MAX*790,Y=v=>20+(.66-Math.min(.66,Math.max(.56,v)))/.1*300;
  const stop=t=>{if(w)w.terminate();w=0;go.textContent='Run it again';if(t)note.textContent=t};
  go.onclick=()=>{
    if(w){stop('Stopped. Press again for a fresh run.');return}
    if(!window.Worker){note.textContent='This browser cannot run the estimate.';return}
    pts=[];go.textContent='Stop';w=new Worker(go.dataset.w);
    w.onerror=()=>stop('The estimate could not start in this browser.');
    w.onmessage=({data:d})=>{pts.push([d.n,d.mean]);line.setAttribute('points',pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' '));
      num.textContent=d.mean.toFixed(3);
      note.textContent=`Running average after ${d.n.toLocaleString('en-US')} random draws, give or take about ${(2*1.17/Math.sqrt(d.n)).toFixed(3)}.`;
      if(d.n>=MAX)stop(`Finished: ${d.n.toLocaleString('en-US')} random draws, give or take about ${(2*1.17/Math.sqrt(d.n)).toFixed(3)}. The paper's exact value is ${V}.`)};
    w.postMessage(MAX)};
  addEventListener('pagehide',()=>w&&w.terminate());
  if(!still&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();if(!w&&!pts)go.onclick()}},{threshold:.1});o.observe($('.chart'))}
}

/* short clips play only while on screen */
$$('video[data-loop]').forEach(v=>{if(still||!('IntersectionObserver'in window)){v.controls=true;return}
  v.muted=true;v.controls=true;new IntersectionObserver(e=>e[0].isIntersecting?v.play().catch(()=>{}):v.pause(),{threshold:.5}).observe(v)});
})();
