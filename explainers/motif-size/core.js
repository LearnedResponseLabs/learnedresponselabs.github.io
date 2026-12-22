/* Limiting evidence in pattern counts, and an exact nine-vertex pair. SPDX-License-Identifier: Apache-2.0 */
const Motif=(()=>{
  const END=260,LF=[0];for(let j=1;j<=END;j++)LF[j]=LF[j-1]+Math.log(j);
  const lw=Array.from({length:END+1},(_,j)=>j<2?-Infinity:j===2?Math.log(2/9):Math.log(2)-2*Math.log(j+1)-LF[j]);
  const P=(J,y)=>{const L=Math.log(y);let s=0;for(let j=J;j>=2;j--)s+=Math.exp(lw[j]+j*L);return s};
  function least(f,lo,hi){let n=240,b=0,m=Infinity;for(let i=0;i<=n;i++){const v=f(lo+(hi-lo)*i/n);if(v<m){m=v;b=i}}
    let a=lo+(hi-lo)*Math.max(0,b-1)/n,c=lo+(hi-lo)*Math.min(n,b+1)/n;const g=(Math.sqrt(5)-1)/2;for(let i=0;i<70;i++){const u=c-g*(c-a),v=a+g*(c-a);f(u)<f(v)?c=v:a=u}return Math.max(0,Math.min(m,f((a+c)/2)))}
  // Fitted negative log affinity through size J+2, Theorem 1 of the paper. truth 'H' shares one decision, 'E' decides per link.
  function evidence(truth,J,c,p){
    if(J<=2)return 0;
    if(truth==='H'){const A=[];for(let j=2;j<=J;j++)A[j]=Math.exp(lw[j]+2*j*Math.log(c));return least(x=>{let s=0;for(let j=J;j>=2;j--)s+=A[j]*(p*p-x**j)**2;return s},p,1)/8}
    const d=c*p,D=[],w=[];for(let j=2;j<=J;j++){w[j]=Math.exp(lw[j]);D[j]=d**j}
    // Written as a weighted variance so that nearly equal large sums are never subtracted.
    return least(s=>{let q=0,r=0;for(let j=J;j>=2;j--){const e=Math.exp(lw[j]+2*j*Math.log(s));q+=e;r+=e*(d/s)**j}const m=r/q;let v=0;for(let j=J;j>=2;j--)v+=Math.exp(lw[j]+2*j*Math.log(s))*((d/s)**j-m)**2;return (s-c)**2/2+v},d,c)/8}
  const last=c=>Math.min(END,Math.ceil(c*c+12*c+30));
  function shares(truth,c,p,sizes){const all=evidence(truth,last(c),c,p);return {all,share:sizes.map(m=>Math.min(1,evidence(truth,m-2,c,p)/all))}}
  // The nine-vertex pair at baseline link probability 1/4, copying strength 1/2 and sharing 1/2.
  const common=[[0,8],[1,7],[1,8],[2,6],[3,5],[3,6],[3,7],[4,5],[4,6],[4,7],[5,7],[5,8],[6,8]],extra=[[2,7],[0,7]];
  const matrix=x=>{const A=Array.from({length:9},()=>Array(9).fill(0));for(const [i,j] of [...common,extra[x]])A[i][j]=A[j][i]=1;return A};
  const pairs=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
  const perms=(a=>{const o=[];const f=(p,r)=>{if(!r.length)o.push(p);r.forEach((x,i)=>f([...p,x],[...r.slice(0,i),...r.slice(i+1)]))};f([],a);return o})([0,1,2,3,4]);
  const cards=[];for(let m=0;m<512;m++){const c=[...Array(9).keys()].filter(i=>m>>i&1);if(c.length===5)cards.push(c)}
  // Each pattern is named by its least ten-bit edge word over all orders of the five vertices.
  function deck(x){const A=matrix(x),M=new Map();for(const c of cards){let b=1024,o=null;for(const p of perms){let v=0;for(let e=0;e<10;e++)v|=A[c[p[pairs[e][0]]]][c[p[pairs[e][1]]]]<<e;if(v<b){b=v;o=p.map(i=>c[i])}}if(!M.has(b))M.set(b,[]);M.get(b).push(o)}return M}
  // Exact likelihood ratio, one shared decision over separate decisions, summed over all arrival orders.
  function ratio(x){const A=matrix(x),memo=new Map();const L=S=>{const key=S.join();if(memo.has(key))return memo.get(key);let r;if(S.length===2){const a=BigInt(A[S[0]][S[1]]);r=[a,a]}else{const k=S.length-1,K=BigInt(k);let H=0n,E=0n;for(const t of S){const old=S.filter(i=>i!==t),[lh,le]=L(old),term=(i,n)=>BigInt(A[t][i]?n:8*k-n),ind=old.map(i=>term(i,2*k+4*old.reduce((s,j)=>s+A[i][j],0)));let h=3n*K*ind.reduce((a,b)=>a*b,1n),e=0n;for(const j of old){const cp=old.map(i=>term(i,2*k+4*k*A[i][j]));h+=cp.reduce((a,b)=>a*b,1n);e+=4n*cp.reduce((a,b,i)=>a*((b+ind[i])/2n),1n)}H+=lh*h;E+=le*e}r=[H,E]}memo.set(key,r);return r};const [h,e]=L([0,1,2,3,4,5,6,7,8]);return Number(h*1000000000000n/e)/1e12}
  return {evidence,shares,deck,ratio,common,extra,pairs}})();
if(typeof module!=='undefined')module.exports=Motif;
