/* Four columns on the curve x^2 + beta x y + y^2 = 1. SPDX-License-Identifier: Apache-2.0 */
const Four=(()=>{
  const near=(k,B)=>{const b=B*k,s=Math.sqrt(b*b-4*(k*k-1));return 2*(1-k*k)/(b+Math.sign(b)*s)};
  // Columns e1, e2, then the points of the curve with x = c and with y = d that lie nearest the axes.
  function columns(c,d,B){return [[1,0],[0,1],[c,near(c,B)],[near(d,B),d]]}
  const form=([x,y],B)=>x*x+B*x*y+y*y;
  // Parameters t1..t4. With v(t) = (1/t, t), the columns are v(t2), v(t3), v(t4), -v(t1) after a change of basis: x^2+Bxy+y^2=(x+ly)(x+y/l).
  function parameters(c,d,B){const l=(B+Math.sqrt(B*B-4))/2;const v=columns(c,d,B).map(([x,y])=>x+y/l);return [-v[3],v[0],v[1],v[2]]}
  // One branch of the curve, from x = far to y = far. Each half is sampled along its longer coordinate, so none of it is skipped.
  function branch(B,far=2.4,n=160){const m=1/Math.sqrt(2+B),h=[];for(let i=0;i<=n;i++){const x=far*Math.pow(m/far,i/n);h.push([x,near(x,B)])}return [...h,...h.slice(0,-1).reverse().map(([x,y])=>[y,x])]}
  const gap=(c,d,B)=>Math.max(Math.abs(near(c,B)),Math.abs(near(d,B)));
  return {columns,form,parameters,branch,gap,reached:(c,d)=>c*c===1&&d*d===1}})();
if(typeof module!=='undefined')module.exports=Four;
