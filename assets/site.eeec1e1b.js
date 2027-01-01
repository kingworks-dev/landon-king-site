(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* menu */
const m=$('.menu');if(m){m.addEventListener('toggle',()=>{document.documentElement.style.overflow=m.open?'hidden':''});addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;$('summary',m).focus()}})}
/* films load only when asked for */
$$('[data-yt]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&start=${b.dataset.at||0}&rel=0`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=b.dataset.title;b.closest('.vid').replaceChildren(f);f.focus()}));
$$('[data-mp4]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const v=document.createElement('video');v.controls=true;v.autoplay=true;v.playsInline=true;v.src=b.dataset.mp4;if(b.dataset.vtt){const t=document.createElement('track');t.kind='captions';t.src=b.dataset.vtt;t.srclang='en';t.label='English';v.append(t)}const box=b.closest('.vid')||b.closest('figure').querySelector('.vid');box.replaceChildren(v);if(!box.contains(b)&&b.isConnected)b.remove();v.focus()}));
/* two lifts: one stops on a timer, one on a sensor. The timer robot's lift is thirteen small cut-outs. */
const r=$('#batt');if(r){const im=$('#lifted .car img'),src=$('#lifted .car source'),o=$('#lift-out'),tall=matchMedia('(max-aspect-ratio:1/1)'),keep=[];
 const u=(a,i)=>`/assets/film/lift/${a}-${String(i).padStart(2,'0')}.webp`;
 const put=i=>{src.srcset=u('9x16',i);im.src=u('16x9',i)};
 const set=()=>{const i=+r.value;put(i);o.textContent=i<6?'On a weak battery, three seconds stops short of the pipe.':i>6?'On a full battery, three seconds runs past the pipe.':'At exactly this charge, three seconds happens to be right.'};
 r.addEventListener('input',()=>{r.dataset.used=1;set()});
 new IntersectionObserver(([e],ob)=>{if(!e.isIntersecting)return;ob.disconnect();const a=tall.matches?'9x16':'16x9';for(let i=0;i<13;i++){const k=new Image;k.src=u(a,i);keep.push(k)}},{rootMargin:'500px'}).observe($('#lifted'));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)new IntersectionObserver(([e],ob)=>{if(!e.isIntersecting)return;ob.disconnect();let i=0;const t=setInterval(()=>{if(r.dataset.used||i>3){clearInterval(t);return}put(i++)},130)},{threshold:.6}).observe($('#lifted .liftpic'))}
/* the bridge map */
const mp=$('#map');if(mp){let D=null,sel=null,cur=1,raf=0;const cv=$('canvas',mp),cx=cv.getContext('2d'),inp=$('#town'),out=$('#found'),rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fmt=n=>n.toLocaleString('en-US');
 function draw(){raf=0;const w=mp.clientWidth,k=w/560,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(w*d*1010/560)}
  cx.setTransform(k*d,0,0,k*d,4*k*d,5*k*d);cx.clearRect(-9,-9,600,1030);const P=D.p,n=P.length/3,show=Math.round(n*cur),R=5*D.mi;
  for(let i=show-1;i>=0;i--){const x=P[i*3]/10,y=P[i*3+1]/10,a=P[i*3+2],q=1.25+Math.sqrt(a)/62;let on=true;if(sel)on=(x-sel[1])**2+(y-sel[2])**2<=R*R;
   cx.globalAlpha=sel?(on?1:.22):.82;cx.fillStyle=sel&&on?'#3D69A6':'#A32A24';cx.beginPath();cx.arc(x,y,sel&&on?q+1.2:q,0,7);cx.fill()}
  cx.globalAlpha=1;if(sel){cx.strokeStyle='#4A0D1C';cx.lineWidth=2;cx.beginPath();cx.arc(sel[1],sel[2],R,0,7);cx.stroke()}
  if(cur<1){cur=Math.min(1,cur+.014);raf=requestAnimationFrame(draw)}}
 const go=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 const pick=t=>{sel=t;go();const [n,,,c,b]=t;out.textContent=c?`${c===1?'One bridge':fmt(c)+' bridges'} rated poor within five miles of the center of ${n}. The busiest carries ${b[0]} over ${b[1]}, with ${fmt(b[2])} vehicles a day.`:`No bridge rated poor within five miles of the center of ${n}.`};
 const find=()=>{const q=inp.value.trim().toLowerCase();if(!D)return;if(q.length<2){sel=null;out.textContent=out.dataset.t;go();return}
  const t=D.t.find(t=>t[0].toLowerCase()===q)||(q.length>2&&D.t.find(t=>t[0].toLowerCase().startsWith(q)));if(t)pick(t);else{sel=null;go();out.textContent=q.length>3?'That town is not in this short list of the 420 largest. Try a bigger one nearby.':out.dataset.t}};
 const start=()=>fetch(mp.dataset.src).then(r=>r.json()).then(j=>{D=j;$('#towns').innerHTML=j.t.map(t=>`<option value="${t[0]}">`).join('');$('#dots').style.display='none';cur=rm?1:.04;const p=j.t.find(t=>t[0]===(inp.value||'Peoria'));draw();setTimeout(()=>{if(!sel&&inp.value)pick(p)},rm?0:1500)}).catch(()=>{});
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();start()}},{rootMargin:'300px'}).observe(mp);
 inp.addEventListener('input',find);inp.addEventListener('focus',()=>inp.select());addEventListener('resize',()=>D&&go())}
})();
