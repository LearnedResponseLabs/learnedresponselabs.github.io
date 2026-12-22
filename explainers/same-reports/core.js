/* Two eight-vertex networks with the same reports, and a six-round code. SPDX-License-Identifier: Apache-2.0 */
const Reports=(()=>{
  const N=8,pairs=s=>s.split(' ').map(x=>[+x[0],+x[1]]);
  const fixed=pairs('01 02 03 05 07 16 17 35 36 46 57 67'),swap=[pairs('12 34'),pairs('14 23')];
  const edges=x=>[...fixed,...swap[x]];
  const matrix=x=>{const A=Array.from({length:N},()=>Array(N).fill(0));for(const [i,j] of edges(x))A[i][j]=A[j][i]=1;return A};
  // What each vertex reports: degree, sorted neighbor degrees, triangles through it, and its neighbors.
  function reports(x){const A=matrix(x),d=A.map(r=>r.reduce((a,b)=>a+b)),nb=A.map(r=>r.flatMap((v,j)=>v?[j]:[]));
    return nb.map((n,i)=>({degree:d[i],around:n.map(j=>d[j]).sort((a,b)=>a-b),triangles:n.reduce((s,j,a)=>s+n.slice(a+1).filter(k=>A[j][k]).length,0),names:n}))}
  const squares=x=>{const A=matrix(x);let s=0;for(let i=0;i<N;i++)for(let k=i+1;k<N;k++){const c=A[i].filter((v,j)=>v&&A[k][j]).length;s+=c*(c-1)/2}return s/2};
  // Exact likelihood ratio, one shared decision over separate decisions, at q = r = phi = 1/2, over all arrival orders.
  function ratio(x){const A=matrix(x),memo=new Map(),prod=a=>a.reduce((u,v)=>u*v,1n);
    const L=S=>{const key=S.join();if(memo.has(key))return memo.get(key);let r;
      if(S.length===2)r=[BigInt(A[S[0]][S[1]]),BigInt(A[S[0]][S[1]])];
      else{const k=S.length-1,K=BigInt(k);let H=0n,E=0n;
        for(const t of S){const old=S.filter(i=>i!==t),[lh,le]=L(old),n=old.map(i=>old.map(h=>A[t][i]===A[i][h]?3n:1n)),s=n.map(r=>r.reduce((a,b)=>a+b));
          const cols=old.map((_,h)=>h);
          H+=lh*2n**K*(cols.reduce((a,h)=>a+prod(n.map(r=>K*r[h])),0n)+3n*K*prod(s));
          E+=le*4n*cols.reduce((a,h)=>a+prod(n.map((r,i)=>K*r[h]+s[i])),0n)}
        r=[H,E]}
      memo.set(key,r);return r};
    const [h,e]=L([...Array(N).keys()]);return Number(h*10n**12n/e)/1e12}
  // Six yes-or-no rounds. A 1 in column v of a row means that sender v says yes in that round.
  const rounds=['11101100','10111001','00110000','01101011','11011110','11110100'];
  const counts=(set,n=6)=>rounds.slice(0,n).map(r=>[...r].filter((b,v)=>b==='1'&&set>>v&1).length);
  const matches=(set,n=6)=>{const c=counts(set,n).join();return [...Array(256).keys()].filter(s=>counts(s,n).join()===c)};
  return {N,fixed,swap,edges,reports,squares,ratio,rounds,counts,matches}})();
if(typeof module!=='undefined')module.exports=Reports;
