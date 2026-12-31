// A fresh random estimate of the share of one-color groups of eight in the pattern from
// "An upper bound for the Ramsey multiplicity constant of K8 from a bent function".
// Scale: 1 is what coin flips give. Each draw is unbiased; the average settles as draws add up.
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c&1};
function table(){
  const P=[];for(let z=0;z<64;z++)P[z]=z>15?z^1:0;
  [[0,1],[2,15],[3,14],[4,13],[5,11],[6,10],[7,8],[9,12]].forEach(([i,j])=>{P[i]=j;P[j]=i});
  const H=z=>[0,2,3,4,5,6,7,9].includes(z)||(z>16&&z%2)?1:0;
  const C={1:[12,0,.9754],4:[0,0,.9978],6:[0,0,.9886],7:[0,0,.968],8:[11,0,.9418],9:[0,0,.9984],10:[0,0,.9726],11:[8,1,.9932],12:[1,1,.9306]};
  const Z={7:.9632,23:.9632,39:.9632,55:.9632,9:.9306,25:.9306,41:.9306,57:.9306,16:.0444,32:.0444,48:.0444};
  const t=new Float64Array(4096);
  for(let p=0;p<4096;p++){const u=p&63,z=p>>6;
    if(z===0&&u in Z){t[p]=Z[u];continue}
    if((pc(u&P[z])+H(z))%2){t[p]=0;continue}
    const c=C[z];t[p]=c&&pc(u&c[0])===c[1]?c[2]:1}
  return t}
const N=8192,r=new Float64Array(N),w=new Float64Array(N),t=table();
for(let p=0;p<4096;p++){const q=t[p];
  if(q===0||q===1)r[p]=r[p+4096]=q;
  else if(q>.5){r[p]=1;r[p+4096]=2*q-1}else{r[p]=0;r[p+4096]=2*q}}
function draw(blue){let W=1,s=0;for(let i=0;i<N;i++){w[i]=blue?1-r[i]:r[i];s+=w[i]}
  for(let k=1;k<8;k++){W*=s/N;if(k===7||!s)break;
    let x=Math.random()*s,v=0;for(;v<N-1;v++){x-=w[v];if(x<0)break}
    s=0;for(let i=0;i<N;i++)if(w[i]){const q=r[i^v];w[i]*=blue?1-q:q;s+=w[i]}}
  return s?W:0}
onmessage=e=>{const max=e.data;let n=0,sum=0,sq=0;
  (function go(){const end=performance.now()+120;
    while(n<max&&performance.now()<end){const x=(draw(0)+draw(1))*2**28/2;n++;sum+=x;sq+=x*x}
    postMessage({n,mean:sum/n,se:Math.sqrt(Math.max(0,sq/n-(sum/n)**2)/n)});
    if(n<max)setTimeout(go,0)})()};
