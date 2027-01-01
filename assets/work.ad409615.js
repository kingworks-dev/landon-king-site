/* /work/: filter the lists, open the group a link points to, mark where you are in the index. */
(()=>{
const cat=document.querySelector('.w-cat');if(!cat)return;
const $=(s,r=cat)=>r.querySelector(s),$$=(s,r=cat)=>[...r.querySelectorAll(s)];
const inp=$('#wq'),stat=$('#wstat'),find=$('.w-find'),clear=$('.w-clear'),none=$('.w-none'),ix=$('.w-ix');
const phone=matchMedia('(max-width:800px)'),folds=$$('details'),lists=$$('ul.w-list'),secs=$$('.w-sec');
/* accents off, so "rotula" finds "Rótula" */
const norm=s=>s.normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
const items=lists.flatMap(u=>[...u.children].map(li=>{const a=$('a',li),t=$$('b,i,small',a).map(x=>x.textContent).join(' ');
 return{li,key:norm(`${t} ${a.getAttribute('href')} ${u.dataset.group}`)}}));
const ixl=$$('a',ix).map(a=>{const el=document.getElementById(a.hash.slice(1)),n=$('.w-n',a);return{a,el,n,all:n.textContent}});
const heads=folds.map(f=>{const n=$(':scope>summary .w-n',f);return{f,n,all:n.textContent}}),shead=$('.w-shead .w-n'),sall=shead.textContent;
let saved=null;
const bar=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))||68;
const shown=el=>$$('ul.w-list>li',el).filter(li=>!li.hidden).length;

function apply(){
 const raw=inp.value.trim(),words=norm(raw).split(/\s+/).filter(Boolean),on=words.length>0,starting=on&&!saved,ending=!on&&!!saved;
 if(starting)saved=folds.map(f=>f.open);
 let total=0;
 for(const it of items){const hit=words.every(w=>it.key.includes(w));it.li.hidden=!hit;if(hit)total++}
 heads.forEach((h,i)=>{const k=shown(h.f);h.f.hidden=on&&!k;h.n.textContent=on?k:h.all;if(on)h.f.open=k>0;else if(saved)h.f.open=saved[i]});
 $$('.w-own').forEach(o=>o.hidden=on&&!shown(o));
 secs.forEach(s=>s.hidden=on&&!shown(s));
 shead.textContent=on?shown(document.getElementById('sites')):sall;
 ixl.forEach(l=>{const k=on?shown(l.el):l.all;l.n.textContent=k;l.a.parentElement.hidden=on&&!k});
 if(!on)saved=null;
 cat.classList.toggle('filtering',on);
 clear.hidden=!inp.value;
 none.hidden=!on||total>0;$('q',none).textContent=raw;
 stat.textContent=!on?'':total===0?'No matches':total===1?'1 match':`${total} matches`;
 /* keep the first result under the header; a phone goes back to the index when the filter empties */
 const top=cat.getBoundingClientRect().top;
 if(on&&(top<bar()-1||(starting&&phone.matches)))scrollTo({top:scrollY+top-bar(),behavior:'instant'});
 else if(ending&&phone.matches)scrollTo({top:scrollY+ix.getBoundingClientRect().top-bar()-find.offsetHeight-8,behavior:'instant'});
 spy();
}
function reset(){inp.value='';apply()}
inp.addEventListener('input',apply);
inp.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();reset()}if(e.key==='Enter'){e.preventDefault();if(phone.matches)inp.blur()}});
clear.addEventListener('click',()=>{reset();inp.focus()});
$('button',none).addEventListener('click',()=>{reset();inp.focus()});

/* a link to a section or a group opens it */
function open(id){
 const t=id&&document.getElementById(id);if(!t||!cat.contains(t))return null;
 if(saved){inp.value='';apply()}
 if(t.tagName==='DETAILS')t.open=true;else if(t.classList.contains('w-one'))$(':scope>details',t).open=true;
 return t;
}
function go(){const t=open(decodeURIComponent(location.hash.slice(1)));if(t)requestAnimationFrame(()=>t.scrollIntoView({behavior:'instant'}))}
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(a&&a.pathname===location.pathname)open(a.hash.slice(1))});
addEventListener('hashchange',go);

/* wide screens show every list; phones start with the groups closed */
const layout=()=>{if(!saved)folds.forEach(f=>f.open=!phone.matches)};
if(!phone.matches)layout();
phone.addEventListener('change',layout);
go();
if(location.hash)addEventListener('load',()=>setTimeout(go,60),{once:true});

/* where you are */
let tick=0,cur=null;
function spy(){
 tick=0;
 const line=bar()+140;let at=null;
 for(const l of ixl){if(l.a.parentElement.hidden||!l.el.offsetParent)continue;if(l.el.getBoundingClientRect().top<line)at=l}
 if(at===cur)return;
 cur&&cur.a.removeAttribute('aria-current');cur=at;
 if(!at){ix.scrollTop=0;return}
 at.a.setAttribute('aria-current','location');
 const r=at.a.getBoundingClientRect(),b=ix.getBoundingClientRect();
 if(r.top<b.top+8)ix.scrollTop-=b.top+8-r.top;else if(r.bottom>b.bottom-60)ix.scrollTop+=r.bottom-b.bottom+60;
}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(spy)},{passive:true});
spy();
})();
