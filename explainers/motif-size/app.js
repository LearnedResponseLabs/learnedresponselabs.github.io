/* SPDX-License-Identifier: Apache-2.0 */
const $=id=>document.getElementById(id),sizes=[3,4,5,6,7,8,9,10,11,12,13,14];let truth='E',c=2,p=.5,chosen=5,cell=[48,48];
const word=['three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen'];
const pct=x=>x===0?'0%':x<.001?'under 0.1%':x>=.995?'over 99%':(100*x).toFixed(x<.1?1:0)+'%';
function chart(){
  const r=Motif.shares(truth,c,p,sizes),W=innerWidth<720?400:640,L=48,R=W-14,b=250,H=205,w=(R-L)/sizes.length;cell=[L,w];
  $('bars').setAttribute('viewBox',`0 0 ${W} 305`);$('bars').innerHTML=`${[0,.5,1].map(v=>`<path d="M${L},${b-v*H}H${R}" stroke="var(--rule)"/><text x="${L-6}" y="${b-v*H+5}" text-anchor="end" font-size="14" class="soft">${v*100}%</text>`).join('')}
  ${sizes.map((m,i)=>{const h=r.share[i]*H,x=L+i*w;return `<rect x="${x+5}" y="${b-h}" width="${w-10}" height="${h}" fill="var(--${m===chosen?'inverse':'accent'})"/>${r.share[i]===0?`<path d="M${x+7},${b}h${w-14}" stroke="var(--inverse)" stroke-width="4"/><text x="${x+w/2}" y="${b-10}" text-anchor="middle" font-size="14" font-weight="600">0</text>`:''}<text x="${x+w/2}" y="${b+20}" text-anchor="middle" font-size="15" ${m===chosen?'font-weight="700"':'class="soft"'}>${m}</text>`}).join('')}<text x="${(L+R)/2}" y="${b+44}" text-anchor="middle" font-size="15" class="soft">largest pattern you count (vertices)</text>`;
  $('bars').setAttribute('aria-label',`Share of evidence kept. ${sizes.map((m,i)=>`${m} vertices ${pct(r.share[i])}`).join(', ')}.`);
  document.querySelectorAll('[data-truth]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.truth===truth));$('c').value=c;$('p').value=p;$('c-out').textContent=c.toFixed(1);$('p-out').textContent=p.toFixed(2);
  const f=r.share[chosen-3],need=sizes[r.share.findIndex(x=>x>=.9)];$('verdict').innerHTML=`<b>Patterns of up to ${word[chosen-3]} vertices keep ${f===0?'none':pct(f)} of the evidence.${chosen===5?' Up to four keep none.':''}</b>${need?`You need up to ${need} vertices to keep 90%. `:'Even fourteen vertices keep less than 90%. '}${truth==='H'?'When a whole arrival shares one decision, a stronger signal pushes the evidence into larger patterns.':'When each link decides alone, the five-vertex share can recover as the signal grows.'}`}
document.querySelectorAll('[data-truth]').forEach(e=>e.onclick=()=>{truth=e.dataset.truth;chart()});
Direct.on($('bars'),{drag:()=>([x])=>{const m=3+Math.max(0,Math.min(11,Math.floor((x-cell[0])/cell[1])));if(m!==chosen){chosen=m;chart()}}});
$('c').oninput=e=>{c=+e.target.value;chart()};$('p').oninput=e=>{p=+e.target.value;chart()};
const D=[Motif.deck(0),Motif.deck(1)],keys=[...D[0].keys()].sort((x,y)=>D[0].get(y).length-D[0].get(x).length||x-y),ratio=[Motif.ratio(0),Motif.ratio(1)];let n=0,five=null;
const order=[0,8,1,7,3,5,4,6,2],spot=(i,cx,cy,r)=>{const t=2*Math.PI*order.indexOf(i)/9-Math.PI/2;return [(cx+r*Math.cos(t)).toFixed(1),(cy+r*Math.sin(t)).toFixed(1)]};
function pair(){
  const key=keys[n],same=D[0].get(key).length===D[1].get(key).length;
  [0,1].forEach(x=>{const v=five?five[x]:D[x].get(key)[0],on=new Set(v),E=[...Motif.common,Motif.extra[x]],q=i=>spot(i,150,140,108);
    $('g'+x).innerHTML=E.map(([i,j],e)=>{const h=on.has(i)&&on.has(j),odd=e===E.length-1;return `<path d="M${q(i)}L${q(j)}" stroke="var(--${h?'accent':odd?'inverse':'muted'})" stroke-width="${h?4.5:odd?4:1.6}" ${odd?'stroke-dasharray="9 5"':''}/>`}).join('')+Array.from({length:9},(_,i)=>{const [a,b]=q(i);return `<circle cx="${a}" cy="${b}" r="14" fill="var(--${on.has(i)?'accent':'surface'})" stroke="var(--${on.has(i)?'accent':'muted'})" stroke-width="2"/><text x="${a}" y="${+b+5}" text-anchor="middle" font-size="15" style="fill:var(--${on.has(i)?'surface':'ink'})">${i}</text>`}).join('');
    $('n'+x).textContent=`${D[x].get(key).length} of 126`;$('v'+x).textContent=`${ratio[x]<1?'Favors separate decisions':'Favors one shared decision'} · likelihood ratio ${ratio[x].toFixed(4)}`});
  const z=i=>{const t=2*Math.PI*i/5-Math.PI/2;return [(70+48*Math.cos(t)).toFixed(1),(70+48*Math.sin(t)).toFixed(1)]};
  $('pattern').innerHTML=Motif.pairs.map(([i,j],e)=>key>>e&1?`<path d="M${z(i)}L${z(j)}" stroke="var(--accent)" stroke-width="4"/>`:'').join('')+[0,1,2,3,4].map(i=>`<circle cx="${z(i)[0]}" cy="${z(i)[1]}" r="8" fill="var(--accent)"/>`).join('');
  $('which').textContent=`Pattern ${n+1} of ${keys.length}. ${same?'Both networks contain it equally often.':'The counts differ.'}`}
const go=k=>{n=(n+k+keys.length)%keys.length;five=null;pair()};$('next').onclick=()=>go(1);$('back').onclick=()=>go(-1);Direct.on($('pattern'),{tap:()=>go(1)});
// Tap a vertex to swap it into the chosen five, or out of them. The longest-serving one makes way. The other network shows the same pattern.
const sorted=v=>[...v].sort().join(''),home=[0,1].map(x=>new Map([...D[x]].flatMap(([k,l])=>l.map(v=>[sorted(v),k])))),ring=[0,1,2,3,4,5,6,7,8].map(i=>({i,at:spot(i,150,140,108).map(Number)}));
function swap(x,i){let v=[...(five?five[x]:D[x].get(keys[n])[0])];
  if(v.includes(i)){v=v.filter(u=>u!==i);let k=order.indexOf(i);do k=(k+1)%9;while(v.includes(order[k])||order[k]===i);v.push(order[k])}else v=[...v.slice(1),i];
  const key=home[x].get(sorted(v)),same=D[1-x].get(key).reduce((b,u)=>u.filter(j=>v.includes(j)).length>b.filter(j=>v.includes(j)).length?u:b);five=[];five[x]=v;five[1-x]=same;n=keys.indexOf(key);pair()}
[0,1].forEach(x=>Direct.on($('g'+x),{tap:p=>swap(x,Direct.nearest(ring,p).i)}));
let narrow=innerWidth<720;addEventListener('resize',()=>{if(narrow!==innerWidth<720){narrow=!narrow;chart()}});chart();pair();
