/* Stopping halfway, and looking at coins. SPDX-License-Identifier: Apache-2.0 */
const Peek=(()=>{
  const phi=(x,v)=>Math.exp(-x*x/2/v)/Math.sqrt(2*Math.PI*v);
  // Standard normal distribution function: a series near zero, a continued fraction in the tails.
  function Phi(x){const a=Math.abs(x);let r;if(a<3){let t=a,s=a;for(let k=1;k<80;k++){t*=a*a/(2*k+1);s+=t}r=.5-s*phi(a,1)}else{let f=0;for(let k=60;k>0;k--)f=k/(a+f);r=phi(a,1)/(a+f)}return x<0?r:1-r}
  // The first half Z and second half W are independent normals of variance 1/2. rule: 'ahead' stops when Z > t, 'far' when |Z| > t, 'coin' ignores Z.
  const H=Math.SQRT1_2,stops=(rule,t)=>rule==='far'?2*Phi(-t/H):Phi(-t/H);
  function density(rule,t,x){
    if(rule==='coin'){const p=stops('ahead',t);return p*phi(x,.5)+(1-p)*phi(x,1)}
    const go=rule==='far'?Phi(2*t-x)-Phi(-2*t-x):Phi(2*t-x);           // Z given Z + W = x is N(x/2, 1/4)
    return ((rule==='far'?Math.abs(x)>t:x>t)?phi(x,.5):0)+go*phi(x,1)}
  function stream(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function runs(n,seed){const u=stream(seed),o=[];for(let i=0;i<n;i++){const r=Math.sqrt(-Math.log(1-u())),a=2*Math.PI*u();o.push([r*Math.cos(a),r*Math.sin(a),u()])}return o}
  const stop=(rule,t,[z,,u])=>rule==='ahead'?z>t:rule==='far'?Math.abs(z)>t:u<stops('ahead',t);
  // Law of the total of m fair signs over sqrt(m), given k seen with sum s and, optionally, the sign of the total.
  function total(m,k,s,sign=0){const r=m-k,p=[],x=[];let c=-r*Math.LN2;for(let j=0;j<=r;j++){const v=s+2*j-r;if(!sign||Math.sign(v)===sign){x.push(v/Math.sqrt(m));p.push(Math.exp(c))}c+=Math.log(r-j)-Math.log(j+1)}
    const w=p.reduce((a,b)=>a+b),q=p.map(v=>v/w),mean=q.reduce((a,v,i)=>a+v*x[i],0),variance=q.reduce((a,v,i)=>a+v*(x[i]-mean)**2,0);return {x,p:q,mean,variance}}
  // Average distance probability must move to turn the law into the normal with its mean and variance.
  function gap({x,p,mean,variance}){const s=Math.sqrt(variance);if(s<1e-9)return 0;const ends=[mean-9*s,...x,mean+9*s];let F=0,g=0;for(let i=0;i<ends.length-1;i++){if(i)F+=p[i-1];const d=ends[i+1]-ends[i];if(d<=0)continue;const n=Math.ceil(d/s*300),h=d/n;for(let k=0;k<n;k++)g+=Math.abs(F-Phi((ends[i]+(k+.5)*h-mean)/s))*h}return g}
  return {phi,Phi,stops,density,stream,runs,stop,total,gap}})();
if(typeof module!=='undefined')module.exports=Peek;
