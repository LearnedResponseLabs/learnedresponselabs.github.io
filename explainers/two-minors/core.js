/* Six points in rank three: best score with a chosen set of required lines. SPDX-License-Identifier: Apache-2.0 */
const Six=(()=>{
  const T=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++)T.push([i,j,k]);
  // Points 1, 3, 5 are the pivots. z, u, v are the distances of 0, 2, 4 outside the triangle 1-3-5.
  const names={U:['r','z','s','b','g','u','f','c','v'],P:['r','z','s','b','g','f','c','v'],Q:['r','z','s','b','g','f','c'],W:['r','s','b','g','f','c']};
  const start={r:.8,z:.2,s:.8,b:.8,g:.8,u:.2,f:.8,c:.8,v:.2},wall=new Set(['z','u','v']);
  const full=(k,x)=>{const q={z:0,u:0,v:0};names[k].forEach((n,i)=>q[n]=x[i]);return q};
  const columns=q=>[[q.r,-q.z,q.s],[0,0,1],[-q.u,q.b,q.g],[0,1,0],[q.f,q.c,-q.v],[1,0,0]];
  const minor=(C,[i,j,k])=>{const [a,b,c]=C[i],[d,e,f]=C[j],[g,h,l]=C[k];return -(a*(e*l-f*h)-b*(d*l-f*g)+c*(d*h-e*g))};
  function score(q,a){const d=[1,1,a,a,a,1],C=columns(q);let S=0,N=0;for(const t of T){const w=d[t[0]]*d[t[1]]*d[t[2]],m=minor(C,t);S+=w*m;N+=w*m*m}return S/Math.sqrt(N)}
  // Coordinates of the unit vector of twenty triples, in the order of T.
  function coordinates(q,a){const d=[1,1,a,a,a,1],C=columns(q),p=T.map(t=>Math.sqrt(d[t[0]]*d[t[1]]*d[t[2]])*minor(C,t)),n=Math.hypot(...p);return p.map(x=>x/n)}
  function solve(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(A[i][k])>Math.abs(A[p][k]))p=i;[A[k],A[p]]=[A[p],A[k]];for(let i=k+1;i<n;i++){const m=A[i][k]/A[k][k];for(let j=k;j<=n;j++)A[i][j]-=m*A[k][j]}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=A[i][n];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}return x}
  // Damped Newton ascent on log(score). A point resting on its wall stays there while the slope pushes it outward.
  function best(k,a,from=null,fixed=null){
    const nm=names[k];let x=nm.map(n=>fixed!==null&&n==='z'?fixed:from?from[n]:start[n]);
    const F=y=>Math.log(score(full(k,y),a)),h=1e-4;let f=F(x),mu=1e-6;
    for(let it=0;it<80;it++){
      const at=(i,s,j,t)=>{const y=x.slice();y[i]+=s;if(j!==undefined)y[j]+=t;return F(y)};
      const g=x.map((_,i)=>(at(i,h)-at(i,-h))/(2*h));
      const free=nm.map((n,i)=>i).filter(i=>!(fixed!==null&&nm[i]==='z')&&!(wall.has(nm[i])&&x[i]<=0&&g[i]<=0));
      if(Math.max(...free.map(i=>Math.abs(g[i])))<1e-9)break;
      const H=free.map(i=>free.map(j=>i===j?-(at(i,h)-2*f+at(i,-h))/(h*h):-(at(i,h,j,h)-at(i,h,j,-h)-at(i,-h,j,h)+at(i,-h,j,-h))/(4*h*h)));
      let ok=false;
      for(let t=0;t<30&&!ok;t++){
        const dx=solve(H.map((r,i)=>r.map((v,j)=>v+(i===j?mu:0))),free.map(i=>g[i])),y=x.slice();
        free.forEach((i,j)=>{y[i]+=Math.max(-.3,Math.min(.3,dx[j]));if(wall.has(nm[i]))y[i]=Math.max(0,y[i]);else y[i]=Math.max(.02,y[i])});
        const v=F(y);if(v>f){x=y;f=v;ok=true;mu=Math.max(mu/10,1e-9)}else mu*=10}
      if(!ok)break}
    const q=full(k,x);return {q,score:Math.exp(f)}}
  // Best score when point 0 is held at distance z. Negative z is on the forbidden side of the line 1-5.
  function profile(k,a,q0,zs){const out=[];let q=q0;for(const z of zs){const r=best(k,a,q,z);q=r.q;out.push(r.score)}return out}
  function critical(k){const slope=a=>{const e=1e-3,b=best(k,a);return best(k,a,b.q,e).score-best(k,a,b.q,-e).score};let lo=1.01,hi=4.9;for(let i=0;i<26;i++){const m=(lo+hi)/2;slope(m)>0?lo=m:hi=m}return (lo+hi)/2}
  // Picture: a projective view that keeps straight lines straight. Points 1, 3, 5 are fixed corners. Point 4 is fixed too:
  // at the corner of a regular hexagon when it is off the line 3-5, and otherwise at a midpoint, with point 2 at the other.
  function place(q,P){const out=q.v>0,m=out?[2/3/q.f,2/3/q.c,1/3/q.v]:[q.c/q.f,1,q.b/q.g];
    return columns(q).map(c=>{const [x,y,w]=c.map((v,i)=>v*m[i]),s=x+y+w;return [0,1].map(i=>(x*P[5][i]+y*P[3][i]+w*P[1][i])/s)})}
  return {T,best,profile,critical,score,coordinates,place}})();
if(typeof module!=='undefined')module.exports=Six;
