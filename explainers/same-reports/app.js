/* SPDX-License-Identifier: Apache-2.0 */
const $=id=>document.getElementById(id),R=[Reports.reports(0),Reports.reports(1)],ratio=[Reports.ratio(0),Reports.ratio(1)],squares=[Reports.squares(0),Reports.squares(1)];
const at=[[57,53],[-30,27],[30,27],[30,-27],[-30,-27],[79,-6],[-57,-53],[-64,53]].map(([x,y])=>[210+x*2.15,152-y*2.15]);
let net=0,say=2,pick=2;
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const words=(r,s)=>s===4?`linked to ${list(r.names)}`:[`degree ${r.degree}`,s>1?`neighbors’ degrees ${r.around.join(', ')}`:'',s>2?`${r.triangles} triangle${r.triangles===1?'':'s'}`:''].filter(Boolean).join(' · ');
function draw(){
  const nb=new Set(R[net][pick].names),line=([i,j],hot)=>{const on=i===pick||j===pick,d=i===5&&j===7?`M${at[5]}C425,-52 210,-80 ${at[7]}`:`M${at[i]}L${at[j]}`;return `<path d="${d}" fill="none" stroke="var(--${hot?'inverse':on?'accent':'muted'})" stroke-width="${hot?5:on?3.5:1.6}" ${hot?'stroke-dasharray="10 5"':''}/>`};
  $('net').innerHTML=Reports.fixed.map(e=>line(e,false)).join('')+Reports.swap[net].map(e=>line(e,true)).join('')+at.map(([x,y],i)=>`<g data-v="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="17" fill="var(--${i===pick?'accent':'surface'})" stroke="var(--${i===pick||nb.has(i)?'accent':'muted'})" stroke-width="2.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17" font-weight="600" style="fill:var(--${i===pick?'surface':'ink'})">${i}</text></g>`).join('');
  $('net').setAttribute('aria-label',`Eight numbered vertices. The dashed links join ${Reports.swap[net].map(e=>e.join(' to ')).join(' and ')}. Vertex ${pick} is selected and is linked to ${list([...nb])}.`);
  const text=R.map(r=>r.map(v=>words(v,say))),moved=text[0].flatMap((t,i)=>t===text[1][i]?[]:[i]),same=text[net].filter((t,i,a)=>a.indexOf(t)!==i).length;
  document.querySelectorAll('#reports button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===pick);b.querySelector('span').textContent=text[net][i];b.querySelector('em').textContent=moved.includes(i)?'differs':''});
  document.querySelectorAll('[data-say]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.say===say));
  document.querySelectorAll('[data-net]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.net===net));
  $('fact').textContent=`Network ${'AB'[net]}: ${squares[net]} squares. Likelihood ratio ${ratio[net].toFixed(4)}, which favors ${ratio[net]>1?'one shared decision':'separate decisions'}.`;
  $('verdict').classList.toggle('alert',moved.length>0);
  $('verdict').innerHTML=moved.length?`<b>Now ${moved.length} of the eight reports differ between the networks.</b>Vertices ${list(moved)} give it away. Each combination of degree and neighbor degrees was already unique, so it can serve as a name. Once vertices pass those names on, each one can say exactly whom it is linked to.`
    :`<b>All eight reports are the same in both networks.</b>${same?'Several vertices still give the same report, so they cannot be told apart.':'No two vertices give the same report, so every vertex can be recognized.'} Yet the likelihood ratio is ${ratio[0].toFixed(4)} for network A and ${ratio[1].toFixed(4)} for network B. The two networks favor opposite rules, and no test based on these reports can tell them apart.`}
$('reports').innerHTML=R[0].map((_,i)=>`<button data-row="${i}"><b>${i}</b><span></span><em></em></button>`).join('');
document.querySelectorAll('#reports button').forEach((b,i)=>b.onclick=()=>{pick=i;draw()});
const mark=p=>{const i=Direct.nearest(at.map((q,i)=>({i,at:q})),p).i;if(i!==pick){pick=i;draw()}};
// The curved link from 5 to 7 is a cubic. The others are straight. A tap on a dashed one lets the two links trade partners.
const cubic=()=>{const bend=[at[5],[425,-52],[210,-80],at[7]];return Array.from({length:25},(_,k)=>{const t=k/24,u=1-t;return [0,1].map(j=>u**3*bend[0][j]+3*u*u*t*bend[1][j]+3*u*t*t*bend[2][j]+t**3*bend[3][j])})};
const off=([i,j],p)=>i===5&&j===7?Math.min(...cubic().map((q,k,all)=>k?Direct.gap(p,all[k-1],q):Infinity)):Direct.gap(p,at[i],at[j]);
const vertex=p=>Direct.nearest(at.map((q,i)=>({i,at:q})),p,26);
Direct.on($('net'),{grab:p=>!!vertex(p),drag:p=>{const v=vertex(p);if(!v)return mark;const i=v.i,d=[at[i][0]-p[0],at[i][1]-p[1]];return q=>{pick=i;at[i]=[Math.max(20,Math.min(400,q[0]+d[0])),Math.max(-26,Math.min(282,q[1]+d[1]))];draw()}},tap:p=>{if(!Direct.nearest(at.map(q=>({at:q})),p,22)&&Math.min(...Reports.swap[net].map(e=>off(e,p)))<13){net=1-net;return draw()}mark(p)}});
document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{say=+b.dataset.say;draw()});
document.querySelectorAll('[data-net]').forEach(b=>b.onclick=()=>{net=+b.dataset.net;draw()});

let set=0b01010011,rounds=6;
const members=s=>[...Array(8).keys()].filter(v=>s>>v&1),named=s=>s?`{${members(s).join(', ')}}`:'the empty set';
function code(){
  const c=Reports.counts(set,rounds),m=Reports.matches(set,rounds).filter(s=>s!==set),L=92,w=37,h=34;
  $('grid').innerHTML=[...Array(8).keys()].map(v=>`<text x="${L+v*w+w/2}" y="24" text-anchor="middle" font-size="16" ${set>>v&1?'font-weight="700"':'class="soft"'}>${v}</text>`).join('')+`<text x="432" y="24" text-anchor="middle" font-size="15" class="soft">heard</text>`+
  Reports.rounds.map((r,i)=>{const y=36+i*h,off=i>=rounds;return `<g opacity="${off?.25:1}"><text x="10" y="${y+22}" font-size="15" class="soft">round ${i+1}</text>${[...r].map((b,v)=>{const on=b==='1',mine=set>>v&1;return `<rect x="${L+v*w+3}" y="${y+3}" width="${w-6}" height="${h-6}" rx="3" fill="${on&&mine?'var(--accent)':'none'}" stroke="var(--${on?'accent':'rule'})" stroke-width="1.5"/>${on?`<text x="${L+v*w+w/2}" y="${y+22}" text-anchor="middle" font-size="13" style="fill:var(--${mine?'surface':'accent'})">yes</text>`:''}`}).join('')}<text x="432" y="${y+23}" text-anchor="middle" font-size="19" font-weight="700">${off?'–':c[i]}</text></g>`}).join('');
  $('grid').setAttribute('aria-label',`The listener is linked to ${named(set)}. It hears these numbers of yes answers: ${c.join(', ')}.`);
  document.querySelectorAll('[data-member]').forEach(b=>b.setAttribute('aria-pressed',!!(set>>b.dataset.member&1)));
  document.querySelectorAll('[data-rounds]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rounds===rounds));
  $('decoded').classList.toggle('alert',m.length>0);
  $('decoded').innerHTML=m.length?`<b>Five counts are not enough here.</b>${named(set)} and ${m.slice(0,2).map(named).join(' and ')} both produce ${c.join(', ')}. The listener cannot tell which it is.`.replace('both',m.length>1?'all':'both')
    :`<b>The counts ${c.join(', ')} point to ${named(set)} and nothing else.</b>${rounds===6?'That holds for all 256 possible sets of neighbors, so six rounds do the work of eight separate questions.':'This set survives without the last round, but some others do not. Try 0, 1, 4 and 6.'}`}
document.querySelectorAll('[data-member]').forEach(b=>b.onclick=()=>{set^=1<<b.dataset.member;code()});
// Tap a column to add or remove that neighbor, and drag to do the same to several. The last row, and the counts, switch the sixth round.
Direct.on($('grid'),{drag:p=>{const v=Math.floor((p[0]-92)/37);if(v<0||v>7)return null;const add=!(set>>v&1);return ([x])=>{const u=Math.max(0,Math.min(7,Math.floor((x-92)/37)));if(!!(set>>u&1)!==add){set^=1<<u;code()}}},
  tap:([x,y])=>{const v=Math.floor((x-92)/37);if(v<0||v>7||rounds===5&&y>206){rounds=11-rounds}else set^=1<<v;code()}});
document.querySelectorAll('[data-rounds]').forEach(b=>b.onclick=()=>{rounds=+b.dataset.rounds;code()});
draw();code();
