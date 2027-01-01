/* The drive. Seven stages of one 15 second take, revealed behind the white sheets as if the film were fixed.
   Scrolling drives it; the button plays it by itself. The opening is a still with him in it, so the film starts at the second stage. Stills are in the HTML, so nothing here is needed to read the page. */
(()=>{
const S=[1,1,43,110,156,219,284,360];              // where each stage starts and ends, in frames
const ends=[22,43,110,156,219,284,360];
const CLEAR=[0,.6,.6,.7,.92,.86,-1];                      // how far into each stage its title may show
const T=['The robot field','The school track','The desk','The street','The path at dusk','The river bluff'];
const still=matchMedia('(prefers-reduced-motion: reduce)'),tall=matchMedia('(max-aspect-ratio:1/1)');
const net=navigator.connection||{},light=net.saveData||/2g|3g/.test(net.effectiveType||'');
const secs=[...document.querySelectorAll('.scene')],stages=secs.map(s=>s.querySelector('.stage')),signs=secs.map(s=>s.querySelector('.sign')||s.querySelector('.stage>h2'));
const cv=document.createElement('canvas'),cx=cv.getContext('2d',{alpha:false});cv.setAttribute('aria-hidden','true');
const clocks=[...document.querySelectorAll('[data-clock]')];
let bar=0,vh=0,cur=1,want=1,at=-1,raf=0,drawn=0,dir='',cache={},bigs={},last=0,idle=0,quiet=0,held=-1;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>1-(1-t)*(1-t);
const pad=n=>String(n).padStart(3,'0');
const key=f=>clamp(Math.round((f-1)/2)*2+1,1,359);
function img(k){let i=cache[k];if(!i){i=cache[k]=new Image();i.decoding='async';i.onload=()=>{i.ok=1;if(Math.abs(k-cur)<14)kick()};i.src=`/assets/film/${dir}/${pad(k)}.webp`}return i}
/* the full-size first picture of a scene is the last one of the scene before */
function big(n){if(light||still.matches||n<1||n>=secs.length||bigs[n])return;const i=bigs[n]=new Image();i.decoding='async';i.onload=()=>{i.ok=1;kick()};i.src=`/assets/film/stop-${n-1}-${dir}-${dir==='9x16'?1206:2400}.webp`}
/* first every eighth frame of the coming stretch, then the ones between */
function load(n){if(light||still.matches||n<0||n>=secs.length)return;const a=S[n],b=ends[n];for(const st of [8,2])for(let f=key(a);f<=b;f+=st)img(key(f))}
function near(f){const k=key(f);for(let d=0;d<16;d+=2){for(const q of [k-d,k+d])if(cache[q]&&cache[q].ok)return q}return -1}
function size(){bar=document.querySelector('.top').offsetHeight;vh=innerHeight-bar;const d=tall.matches?'9x16':'16x9';if(d!==dir){dir=d;cache={};bigs={};drawn=0}kick()}
function frame(t){raf=0;const dt=last?Math.min(250,t-last):16;last=t;
 let on=-1,p=0,open=1;
 for(let i=0;i<secs.length;i++){const y=secs[i].getBoundingClientRect(),top=y.top-bar,slack=i?Math.max(0,vh-stages[i].offsetHeight):0;   // a stage shorter than the window waits at its foot
  const inside=top<vh&&y.top-bar>-1.05*vh;
  if(!inside||still.matches){if(stages[i].style.transform){stages[i].style.transform='';if(signs[i])signs[i].style.opacity=''}continue}
  on=i;stages[i].style.transform=top>slack?`translate3d(0,${slack-top}px,0)`:'';
  p=i?clamp((.84*vh-top)/(.84*vh-slack),0,1):clamp(-top/(.7*vh),0,1);
  // the sheet above still covers the head of the stage: no title until its edge has passed over the whole of it
  if(signs[i]){const first=signs[i].classList.contains('sign')?signs[i]:signs[i].firstElementChild,y0=first.offsetTop;open=clamp((slack+y0*.9-top)/(y0*.5+1),0,1)}
 }
 if(on===0){at=0;cur=want=1;cv.remove();clocks.forEach(c=>c.textContent='0:15');return}
 if(on<0||still.matches)return;
 // a strip that has only begun to show waits on its first frame, drawn full size; past that, a page that stops lets the
 // scene run on to its end, where the full-size picture takes over from the film. Nothing soft is ever left standing.
 const q=clamp((p-.3)/.6,0,1);
 if(held!==on||q===0)held=quiet&&q>0?on:-1;
 want=held===on?ends[on]:S[on]+(ends[on]-S[on])*q;
 if(on!==at){at=on;cur=S[on]+(want>S[on]+(ends[on]-S[on])*.5?(ends[on]-S[on]):0);stages[on].insertBefore(cv,signs[on]);load(on);load(on+1);big(on);big(on+1);if(q===1||q===0)cur=want}
 let step=(want-cur)*(1-Math.exp(-dt/110));if(held===on)step=clamp(step,-dt*.075,dt*.075);cur+=step;if(Math.abs(want-cur)<.08)cur=want;
 // the title comes up once the last place has left the picture actually on screen
 if(on)for(let i=1;i<=on;i++)if(signs[i])signs[i].style.opacity=i<on?'':ease(open*(light?1:clamp(((cur-S[on])/(ends[on]-S[on])-CLEAR[on])/.07,0,1)));
 const s=Math.max(0,15-cur/24);clocks.forEach(c=>c.textContent='0:'+String(Math.ceil(s)).padStart(2,'0'));
 const restAt=on?ends[on]:1,rest=cur===want&&Math.abs(cur-restAt)<.6;
 const b=cur===want&&q===0?bigs[on]:0,n=near(cur),i=b&&b.ok?b:n>0?cache[n]:0;
 if(i&&i!==drawn){const w=i.naturalWidth,h=i.naturalHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cx.drawImage(i,0,0);drawn=i}
 cv.classList.toggle('on',!!i&&!rest);
 if(cur!==want)kick();else last=0;
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('scroll',()=>{quiet=0;clearTimeout(idle);idle=setTimeout(()=>{quiet=1;kick()},240);kick()},{passive:true});addEventListener('resize',size);tall.addEventListener('change',size);still.addEventListener('change',size);
size();
addEventListener('load',()=>setTimeout(()=>{load(1);big(1)},300));

/* the 15 second film */
const btns=[...document.querySelectorAll('[data-letgo]')];let run=null,opener=null;
const place=i=>{const y=secs[i].getBoundingClientRect().top+scrollY-bar+(i?Math.round(Math.max(0,.36*vh-(vh-stages[i].offsetHeight))):0);scrollTo({top:y,behavior:'instant'})};
function build(){run=document.createElement('div');run.className='run';run.setAttribute('role','dialog');run.setAttribute('aria-label','The drive, running by itself');
 run.innerHTML='<video muted playsinline preload="auto"></video><div class="rd"><div class="rt" aria-hidden="true">0:15</div><div class="rs" aria-live="polite"></div></div><button class="rh" type="button">Stop the film</button>';document.body.append(run);
 const v=run.querySelector('video'),t=run.querySelector('.rt'),s=run.querySelector('.rs');
 const tick=()=>{if(!run.classList.contains('on'))return;const f=v.currentTime*24,r=Math.max(0,Math.ceil(15-v.currentTime-.02));t.textContent='0:'+String(r).padStart(2,'0');
  let n=0;while(n<5&&f>(ends[n+1]+ends[n+2])/2-8)n++;if(s.textContent!==T[n])s.textContent=T[n];run.classList.toggle('dim',f>248&&f<318);requestAnimationFrame(tick)};
 v.addEventListener('play',()=>requestAnimationFrame(tick));
 v.addEventListener('ended',()=>{t.textContent='0:00';setTimeout(()=>stop(6),1300)});
 const take=e=>{if(!run.classList.contains('on')||performance.now()-run.t0<350)return;if(e.type==='keydown'&&e.key==='Tab')return;e.preventDefault();stop()};
 for(const n of ['wheel','touchstart','pointerdown','keydown'])addEventListener(n,take,{passive:false,capture:true})}
function stop(n){const v=run.querySelector('video');v.pause();if(n==null){const f=v.currentTime*24;n=0;while(n<6&&f>ends[n]+6)n++}
 run.classList.remove('on','in');document.documentElement.style.overflow='';place(n);kick();btns[0].focus({preventScroll:true});if(opener&&n)opener.blur()}
function go(e){opener=e.currentTarget;if(!run)build();const v=run.querySelector('video'),src=`/assets/film/drive-${dir}.mp4`;if(v.getAttribute('src')!==src)v.src=src;
 run.t0=performance.now();v.currentTime=cur>330?0:(cur-1)/24;run.classList.add('on');run.offsetWidth;run.classList.add('in');document.documentElement.style.overflow='hidden';v.play().catch(()=>stop())}
btns.forEach(b=>b.addEventListener('click',go));
const hc=document.querySelector('.hclock'),hb=document.querySelector('.go');if(hc&&hb)new IntersectionObserver(([e])=>{hc.hidden=e.isIntersecting}).observe(hb);
})();
