/* SPDX-License-Identifier: Apache-2.0 */
const $=id=>document.getElementById(id);let c=1.5,d=.7,s=0;const beta=()=>6*Math.pow(10,s*3),S=92,O=210;
const X=x=>O+S*x,Y=y=>O-S*y,fit=v=>{v=Math.max(-2,Math.min(2,v));if(Math.abs(v)<.5)v=v<0?-.5:.5;return Math.round(v*100)/100},snap=v=>{for(const u of [-1,1])if(Math.abs(v-u)<.06)v=u;return fit(v)};
const say=v=>v.toFixed(2).replace('-','−');
const branches=B=>[1,-1].map(k=>'M'+Four.branch(B).map(([x,y])=>X(k*x).toFixed(1)+','+Y(k*y).toFixed(1)).join('L'));
function arrow(p,i,far){const [x,y]=[X(p[0]),Y(p[1])],n=Math.hypot(p[0],p[1]),u=[p[0]/n,-p[1]/n],q=[x-12*u[0],y-12*u[1]],w=[-u[1]*6,u[0]*6],col=i<2?'ink':far?'inverse':'accent';
  return `<path d="M${O},${O}L${q}" stroke="var(--${col})" stroke-width="4"/><path d="M${x},${y}L${q[0]+w[0]},${q[1]+w[1]}L${q[0]-w[0]},${q[1]-w[1]}Z" fill="var(--${col})"/><text x="${(i%2?x+(i===1?-18:p[0]<0?-26:26):x).toFixed(1)}" y="${(i%2?y+8:i===0?y-13:y+(p[1]>0?-24:32)).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="600">${i+1}</text>`}
function draw(){
  const B=beta(),C=Four.columns(c,d,B),hit=Four.reached(c,d),g=Four.gap(c,d,B),t=Four.parameters(c,d,B);
  $('curve').innerHTML=`<path d="M0,${O}H420M${O},0V420" stroke="var(--rule)" stroke-width="1.5"/>${branches(B).map(p=>`<path d="${p}" fill="none" stroke="var(--ok)" stroke-width="2.5"/>`).join('')}
  ${[[c,0],[0,d]].map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="11" fill="none" stroke="var(--${hit?'accent':'inverse'})" stroke-width="2.5" ${hit?'':'stroke-dasharray="4 4"'}/>`).join('')}${C.map((p,i)=>arrow(p,i,!hit)).join('')}${Direct.grip([X(c),O],20)}`;
  $('map').innerHTML=`<path d="M0,${O}H420M${O},0V420" stroke="var(--rule)"/><rect x="${X(-.5)}" width="${S}" height="420" fill="var(--rule)" fill-opacity=".28"/><rect y="${Y(.5)}" height="${S}" width="420" fill="var(--rule)" fill-opacity=".28"/>
  ${[[1,1],[1,-1],[-1,1],[-1,-1]].map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="9" fill="var(--accent)"/>`).join('')}
  <path d="M${X(c)},${O}V${Y(d)}H${O}" fill="none" stroke="var(--muted)" stroke-dasharray="4 5"/><circle cx="${X(c)}" cy="${Y(d)}" r="15" fill="var(--${hit?'accent':'inverse'})" fill-opacity=".25" stroke="var(--${hit?'accent':'inverse'})" stroke-width="3"/>${Direct.grip([X(c),Y(d)],25)}
  <text x="410" y="${O-9}" text-anchor="end" font-size="15" class="soft">target for arrow 3</text><text x="${O+9}" y="20" font-size="15" class="soft">target for arrow 4</text>`;
  $('c').value=c;$('d').value=d;$('squeeze').value=s;$('c-out').textContent=say(c);$('d-out').textContent=say(d);$('squeeze-out').textContent=s===0?'open':s===1?'nearly shut':Math.round(s*100)+'%';
  const on3=c*c===1,on4=d*d===1,miss=on3?'Arrow 3 is on its target. Arrow 4 misses by':on4?'Arrow 4 is on its target. Arrow 3 misses by':'Both arrows miss. The larger miss is';
  const why=on3?'On the vertical axis the curve’s equation says <i>y</i>² = 1, so an arrow lying there must have length 1.':on4?'On the horizontal axis the curve’s equation says <i>x</i>² = 1, so an arrow lying there must have length 1.':'On an axis the curve’s equation leaves only <i>x</i>² = 1 or <i>y</i>² = 1, so an arrow lying there must have length 1.';
  $('verdict').className='verdict'+(hit?'':' alert');
  $('verdict').innerHTML=hit?'<b>Reached exactly.</b>Both lengths are 1, so arrows 3 and 4 already lie on the axes. They stay there however far you squeeze the curve. This is one of only four such targets.':`<b>Approached, never reached.</b>${miss} ${g<.0005?g.toExponential(1).replace(/e-(\d+)/,' × 10<sup>−$1</sup>'):g.toFixed(3)}. ${s<1?'Squeeze further and the miss shrinks.':'It keeps shrinking but is never zero.'} ${why}`;
  $('settings-out').textContent=t.map(v=>(Math.abs(v)>=1000||Math.abs(v)<.001?v.toExponential(2):v.toFixed(3)).replace(/-/g,'−')).join(',  ');
  history.replaceState(null,'',`#c=${c}&d=${d}&s=${s}`)}
// Arrow keys step across the gap between -0.5 and 0.5; a pointer goes to the nearer side.
let keys=false;for(const k of ['c','d']){$(k).onkeydown=()=>{keys=true};$(k).onpointerdown=()=>{keys=false};$(k).oninput=e=>{let v=+e.target.value;const was=k==='c'?c:d;if(keys&&Math.abs(v)<.5)v=v<was?-.5:.5;v=fit(v);k==='c'?c=v:d=v;draw()}}
$('squeeze').oninput=e=>{s=+e.target.value;draw()};
Direct.on($('map'),{grab:([x,y])=>Math.hypot(x-X(c),y-Y(d))<50,drag:()=>([x,y])=>{c=snap((x-O)/S);d=snap((O-y)/S);draw()}});
// On the curve's own picture a hand moves whichever is closest: a target ring, or the curve itself, which squeezes.
const N=50,bent=Array.from({length:N+1},(_,i)=>Four.branch(6*Math.pow(10,i/N*3)).flatMap(([x,y])=>[[X(x),Y(y)],[X(-x),Y(-y)]]));
const far=(i,p)=>bent[i].reduce((m,q)=>Math.min(m,(q[0]-p[0])**2+(q[1]-p[1])**2),Infinity);
const held=p=>{const u=Math.hypot(p[0]-X(c),p[1]-O),v=Math.hypot(p[0]-O,p[1]-Y(d)),w=Math.sqrt(far(Math.round(s*N),p));return Math.min(u,v)<w+16?u<v?'c':'d':'s'};
Direct.on($('curve'),{grab:p=>Math.min(Math.hypot(p[0]-X(c),p[1]-O),Math.hypot(p[0]-O,p[1]-Y(d)),Math.sqrt(far(Math.round(s*N),p)))<34,
  drag:p=>{const k=held(p);return ([x,y])=>{if(k==='c')c=snap((x-O)/S);else if(k==='d')d=snap((O-y)/S);else{let b=0;for(let i=1;i<=N;i++)if(far(i,[x,y])<far(b,[x,y]))b=i;s=b/N}draw()}}});
document.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>{[c,d]=b.dataset.target.split(',').map(Number);draw()});
const m=location.hash.match(/^#c=(-?[\d.]+)&d=(-?[\d.]+)&s=([\d.]+)$/);if(m){c=fit(+m[1]);d=fit(+m[2]);s=Math.min(1,+m[3])}draw();
