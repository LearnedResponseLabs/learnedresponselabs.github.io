/* SPDX-License-Identifier: Apache-2.0 */
const $=id=>document.getElementById(id),pct=x=>`${Math.round(100*x)}%`,num=x=>(Math.abs(x)<.005?0:x).toFixed(2).replace('-','−');
const N=6000,sample=Peek.runs(N,20261222);let rule='ahead',t=0;
const X=x=>210+58*x,B=270;
function frame(top){return [-3,-2,-1,0,1,2,3].map(k=>`<path d="M${X(k)},${B}v5" stroke="var(--muted)"/><text x="${X(k)}" y="${B+22}" text-anchor="middle" font-size="14" class="soft">${String(k).replace('-','−')}</text>`).join('')+`<path d="M${X(-3.4)},${B}H${X(3.4)}" stroke="var(--rule)"/>`}
function hist(id,values,f,breaks,top,color){
  const w=.2,n=34,c=Array(n).fill(0),Y=v=>B-v/top*235;for(const v of values){const i=Math.floor((v+3.4)/w);if(i>=0&&i<n)c[i]++}
  const cuts=[-3.4,...breaks,3.4],path=cuts.slice(1).map((b,i)=>{const a=cuts[i],m=Math.max(2,Math.ceil((b-a)*40));return 'M'+Array.from({length:m+1},(_,j)=>{const e=1e-9,x=Math.min(b-e,Math.max(a+e,a+(b-a)*j/m));return `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`}).join('L')}).join('');
  $(id).innerHTML=frame()+c.map((k,i)=>{const v=values.length?k/values.length/w:0;return `<rect x="${X(-3.4+i*w)+.7}" y="${Y(v).toFixed(1)}" width="${58*w-1.4}" height="${(B-Y(v)).toFixed(1)}" fill="var(--${color})" opacity=".28"/>`}).join('')+`<path d="${path}" fill="none" stroke="var(--${color})" stroke-width="3" stroke-linejoin="round"/>`}
function halves(){
  const y=[],hidden=[];for(const r of sample)if(Peek.stop(rule,t,r)){y.push(r[0]);hidden.push(r[1])}else y.push(r[0]+r[1]);
  const p=Peek.stops(rule==='far'?'far':'ahead',t),cuts=rule==='coin'?[]:rule==='far'?[-t,t]:[t];
  hist('score',y,x=>Peek.density(rule,t,x),cuts,.92,'inverse');hist('hidden',hidden,x=>Peek.phi(x,.5),[],.92,'accent');
  $('t').min=rule==='far'?.25:-1.5;$('t').value=t;$('t-out').textContent=num(t);document.querySelectorAll('[data-rule]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rule===rule));
  $('t-note').textContent=rule==='coin'?'The coin ignores your score. It stops you as often as “stop if ahead” would with this line.':rule==='far'?'Stop at half-time if your score is farther from zero than this, on either side.':'Stop at half-time if your score is above this line.';
  $('stopped').textContent=`${hidden.length.toLocaleString('en-US')} of ${N.toLocaleString('en-US')} simulated games stopped early`;
  $('score').setAttribute('aria-label',`Histogram and exact curve of the predicted final score. ${rule==='coin'?'The curve is smooth and symmetric.':`The curve jumps at ${cuts.map(num).join(' and ')}.`}`);
  $('verdict').innerHTML=`<b>You stop early in ${pct(p)} of games. ${rule==='coin'?'The prediction has no jump.':`The prediction jumps at ${cuts.map(num).join(' and ')}.`} The hidden half is still a bell.</b>${rule==='coin'?'A coin that ignores your score keeps the picture symmetric. It mixes two bells of different widths.':rule==='far'?'Stopping only on extreme scores makes the curve step up just outside each line.':'Stopping while ahead piles predictions up just above the line.'} The average prediction is exactly zero under every rule here, so choosing when to stop gains nothing on average.`}
document.querySelectorAll('[data-rule]').forEach(b=>b.onclick=()=>{rule=b.dataset.rule;if(rule==='far')t=Math.max(.25,Math.abs(t));halves()});$('t').oninput=e=>{t=+e.target.value;halves()};

let m=101,coins,seen,asked,seed=7;
function deal(){const u=Peek.stream(seed++);coins=Array.from({length:m},()=>u()<.5?-1:1);seen=0;asked=false;show()}
function show(){
  const s=coins.slice(0,seen).reduce((a,b)=>a+b,0),sign=Math.sign(coins.reduce((a,b)=>a+b,0)),L=Peek.total(m,seen,s,asked?sign:0),sd=Math.sqrt(L.variance),known=sd<1e-9,step=2/Math.sqrt(m),W=innerWidth<720?420:640,Q=x=>W/2+(W-40)/6.8*x;
  const top=known?1:1.12*Math.max(...L.p.map(v=>v/step),Peek.phi(0,L.variance)),Y=v=>B-v/top*235,bw=Math.max(1,(W-40)/6.8*step-1);
  $('total').setAttribute('viewBox',`0 0 ${W} 300`);
  $('total').innerHTML=[-3,-2,-1,0,1,2,3].map(k=>`<text x="${Q(k)}" y="${B+22}" text-anchor="middle" font-size="14" class="soft">${String(k).replace('-','−')}</text>`).join('')+`<path d="M20,${B}H${W-20}" stroke="var(--rule)"/>`+(known?`<path d="M${Q(L.mean)},${B}V40" stroke="var(--accent)" stroke-width="5"/>`:L.p.map((v,i)=>v/step/top<.001?'':`<rect x="${(Q(L.x[i])-bw/2).toFixed(1)}" y="${Y(v/step).toFixed(1)}" width="${bw.toFixed(1)}" height="${(B-Y(v/step)).toFixed(1)}" fill="var(--${asked?'inverse':'accent'})" opacity=".45"/>`).join('')+`<path d="M${Array.from({length:241},(_,i)=>{const x=-3.4+6.8*i/240;return `${Q(x).toFixed(1)},${Y(Peek.phi(x-L.mean,L.variance)).toFixed(1)}`}).join('L')}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`);
  const g=Peek.gap(L);$('total').setAttribute('aria-label',`Bars for the possible totals given what you know, and a normal curve with mean ${num(L.mean)} and variance ${num(L.variance)}.`);
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===m));$('one').disabled=$('many').disabled=seen===m;$('ask').disabled=asked||seen===m;$('many').textContent=`Look at ${Math.ceil(m/10)}`;$('one').hidden=m===9;
  $('state').textContent=`${seen} of ${m} coins seen, running score ${num(s/Math.sqrt(m))}${asked?`. You were told that the total is ${sign>0?'positive':'negative'}`:''}.`;
  const free=Peek.total(m,seen,s),sure=free.x.every(v=>Math.sign(v)===sign),bent=asked&&!known&&!sure&&g>1.25*Peek.gap(free),rough=g/sd>.1,left=m-seen,tail=`The bell has moved to ${num(L.mean)} and its variance has shrunk to ${num(L.variance)}.`;
  $('coins').classList.toggle('alert',bent);
  $('coins').innerHTML=known?'<b>The total is fixed.</b>You have seen every coin. Deal again to start over.'
    :bent?`<b>The bars keep only totals with the reported sign. Mismatch ${g.toFixed(3)}.</b>${seen?'If the coins you see already force that sign, the answer adds no information.':'Half the possible totals have been ruled out in one step.'}`
    :asked&&sure?`<b>The answer was already certain, so the question changed nothing. Mismatch ${g.toFixed(3)}.</b>${tail}`
    :rough?`<b>${m===9?'With nine coins the bell is only a rough fit':left===1?'Only one coin is still hidden, so the bars no longer look like a bell':`Only ${left} coins are still hidden, so the bars no longer look much like a bell`}. Mismatch ${g.toFixed(3)}.</b>${m===9?'Every coin matters a lot here.':'What they can still add is small. That is why the mismatch, measured on the scale of the whole total, stays low.'}`
    :asked?`<b>The answer hardly matters here, and the bars follow the bell. Mismatch ${g.toFixed(3)}.</b>${tail}`
    :`<b>The bars follow the bell. Mismatch ${g.toFixed(3)}.</b>${seen?tail:'You have not looked at any coin yet.'} You may stop now, or keep looking, for any reason you like.`}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{m=+b.dataset.m;deal()});$('one').onclick=()=>{seen++;show()};$('many').onclick=()=>{seen=Math.min(m,seen+Math.ceil(m/10));show()};$('ask').onclick=()=>{asked=true;show()};$('again').onclick=deal;
let narrow=innerWidth<720;addEventListener('resize',()=>{if(narrow!==innerWidth<720){narrow=!narrow;show()}});halves();deal();
