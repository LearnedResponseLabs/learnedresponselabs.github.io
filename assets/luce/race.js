// Released under Apache-2.0. The clocks are for illustration only.
// All reported test probabilities below come from the binomial law.
(() => {
  "use strict";
  const size = 400;
  function race(beta, seed, n = size) {
    // Mulberry32. Holding the uniforms fixed couples all slider positions.
    let a = seed;
    function draw() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t;
      return (((t ^ t >>> 14) >>> 0) + 0.5) / 4294967296;
    }
    const labels = Array.from({length:n}, (_,i) => i);
    const logTime = labels.map(i => Math.log(-Math.log(draw())) - beta*((i+1)/n));
    const order = labels.slice().sort((i,j) => logTime[i]-logTime[j] || i-j);
    const rank = [];
    order.forEach((i,k) => {rank[i]=k;});
    const seen = new Set(), cycles = [];
    for (let start of labels) {
      if (seen.has(start)) continue;
      const loop = [];
      for (let i=start; !seen.has(i); i=rank[i]) {seen.add(i); loop.push(i);}
      cycles.push(loop);
    }
    cycles.sort((a,b)=>b.length-a.length);
    const wins = labels.slice(0,n/2).filter(i => rank[i+n/2]<rank[i]).length;
    return {order, rank, cycles, wins};
  }
  function pmf(beta, m = size/2) {
    // Start at zero successes, then multiply by consecutive probability ratios.
    const odds = Math.exp(beta/2);
    const weights = [(1+odds)**(-m)];
    for (let k=1;k<=m;k++) weights.push(weights[k-1]*((m+1-k)/k)*odds);
    return weights;
  }
  const fair = pmf(0), biased = pmf(1);
  const tail = (ps,k) => Math.min(1,ps.slice(k).reduce((v,p) => v+p,0));
  const pct = p => p===0 ? '0%' : p===1 ? '100%' : p<0.00005 ? '<0.01%' :
    p>0.99995 ? '>99.99%' : (100*p).toFixed(2)+'%';
  const scales = n => [1/Math.sqrt(n),Math.sqrt(n),n*Math.log(n)];
  const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:2});
  const fmtScale = n => n<1 ? Number(n.toPrecision(3)).toString() : fmt(n);
  const pi = Math.PI;
  const coord = ([x,y])=>x.toFixed(2)+' '+y.toFixed(2);
  function wheel(run, shown=0, runner=null) {
    const n=run.rank.length, r=154;
    const point=(i,rad)=>{
      const angle=2*pi*i/n;
      return [Math.sin(angle)*rad,-Math.cos(angle)*rad];
    };
    const edge = i => {
      const j=run.rank[i];
      if(i===j) return 'M'+coord(point(i,r))+'L'+coord(point(i,r-5));
      const ra=r*(0.96-0.50*Math.abs(Math.sin(pi*(j-i)/n)));
      return 'M'+coord(point(i,r))+'C'+coord(point(i,ra))+' '+coord(point(j,ra))+' '+coord(point(j,r));
    };
    const threads = indices => indices.map(edge).join('');
    const ticks = indices => indices.map(i=>'M'+coord(point(i,r+3))+'L'+coord(point(i,r+9))).join('');
    const first=run.cycles[shown], others=run.cycles.filter((_,k)=>k!==shown).flat(), mark=runner===null?null:point(runner,r+6);
    return '<g transform="translate(172 172)" fill="none">'+
      '<circle r="168" stroke="#7092a6" opacity=".38" stroke-width=".55"/>'+
      '<path stroke="var(--others)" opacity=".41" stroke-width=".72" d="'+threads(others)+'"/>'+
      '<path stroke="var(--loop)" opacity=".76" stroke-width=".94" d="'+threads(first)+'"/>'+
      '<path stroke="var(--others)" stroke-width="1.28" d="'+ticks(others)+'"/>'+
      '<path stroke="var(--loop)" stroke-width="1.8" d="'+ticks(first)+'"/>'+
      '<circle cy="-158" r="3" fill="white" stroke="#102634" stroke-width="1"/>'+
      (mark?'<circle cx="'+mark[0].toFixed(2)+'" cy="'+mark[1].toFixed(2)+'" r="5" fill="var(--loop)" stroke="#102634" stroke-width="1.5"/>':'')+'</g>';
  }
  function plot(k) {
    const x = i => 16+(i-60)*4, y = p => 184-p*2880;
    const area = (ps,a=60,b=165) => {
      let d = 'M'+x(a)+' 184';
      for(let i=a;i<b;i++) d+='V'+y(ps[i]).toFixed(3)+'h4';
      return d+'V184Z';
    };
    const rule = x(k);
    let s='<rect x="'+rule+'" width="'+(x(165)-rule)+'" y="6" height="178" fill="var(--warm)" opacity=".07"/>';
    for (const [ps,color] of [[fair,'var(--blue)'],[biased,'var(--warm)']]) {
      s+='<path d="'+area(ps)+'" fill="'+color+'" fill-opacity=".07" stroke="'+color+'" stroke-width="1.8"/>';
      s+='<path d="'+area(ps,k)+'" fill="'+color+'" opacity=".38"/>';
    }
    s+='<path d="M16 184H436" stroke="currentColor" opacity=".55"/>';
    for(let j=60;j<=160;j+=20) s+='<text x="'+(x(j)+2)+'" y="206" text-anchor="middle">'+j+'</text>';
    s+='<path stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.5" d="M'+rule+' 6V184"/>';
    s+='<text x="'+rule+'" text-anchor="middle" y="-5">≥ '+k+'</text>';
    if(typeof Direct==='object') s+=Direct.grip([rule,95],13);
    return s;
  }
  // A logarithmic axis from 0.0001 to 10^8 for 100 to 1,000,000 labels.
  function ruler(n) {
    const x=v=>24+(Math.log10(v)+4)*32;
    let s='';
    for(let k=-4;k<=8;k++){
      const a=x(10**k);
      s+='<path d="M'+a+' 21V160" stroke="currentColor" opacity=".13"/>';
      if(k%2===0) s+='<text x="'+a+'" y="182" text-anchor="middle">10<tspan dy="-5" font-size="11">'+k+'</tspan></text>';
    }
    scales(n).forEach((v,i)=>{
      const a=x(v), b=34+51*i;
      s+='<path stroke="currentColor" opacity=".35" d="M24 '+b+'H408"/>'+
        '<path stroke="var(--blue)" stroke-width="3" d="M24 '+b+'H'+a+'"/>'+
        '<circle cx="'+a+'" cy="'+b+'" r="7" fill="var(--warm)"/>'+(i===2&&typeof Direct==='object'?Direct.grip([a,b],14):'');
      const right=a<214;
      s+='<text x="'+(a+(right?12:-12))+'" y="'+(b-9)+'" text-anchor="'+(right?'start':'end')+'">'+
        ['Ranking','Cycles','Exact order'][i]+' · '+fmtScale(v)+'</text>';
    });
    return s;
  }
  // Interpolate log(1+β) between marked values. Each stop is reachable exactly.
  const stops=[0,1,20,size*Math.log(size),5000];
  function bias(x){
    const j = Math.floor(x/250), t = x/250-j;
    return t===0 ? stops[j] : Math.expm1((1-t)*Math.log1p(stops[j])+t*Math.log1p(stops[j+1]));
  }
  const api={bias,race,pmf,tail,pct,scales,wheel,plot,ruler,fmt,fmtScale};
  if (typeof module === 'object' && module.exports) {module.exports=api;return;}
  const $ = id => document.getElementById(id);
  let seed=100, runner=null;
  function updateRace(){
    const v=Number($('bias').value), b=bias(v), run=race(b,seed);
    const shown=runner===null?0:run.cycles.findIndex(c=>c.includes(runner)), loop=run.cycles[shown], from=runner===null?0:loop.indexOf(runner);
    const preview=[...loop.slice(from),...loop.slice(0,from)].map(i=>i+1);
    $('orbit').innerHTML=wheel(run,shown,runner);
    $('which').textContent=runner===null?'Longest cycle':'Runner '+(runner+1)+'’s cycle';
    $('beta').textContent=fmtScale(b);
    $('bias').setAttribute('aria-valuetext','Bias '+fmtScale(b));
    $('length').textContent=preview.length;
    $('count').textContent=run.cycles.length;
    $('trace').textContent=preview.slice(0,4).join(' → ')+(preview.length>4?' → …':'')+' → '+preview[0];
    $('orbit').setAttribute('aria-label','Simulated ranking of 400 labels at bias '+fmtScale(b)+'. '+run.cycles.length+' cycles. '+(runner===null?'Longest cycle ':'The cycle of runner '+(runner+1)+' has ')+preview.length+' labels.');
    document.querySelectorAll('[data-stop]').forEach(e=>e.setAttribute('aria-pressed',String(v===Number(e.dataset.stop))));
  }
  function updateTest(){
    const k=Number($('cut').value);
    $('tails').innerHTML=plot(k);
    $('cutoff').textContent=k;
    $('fa').textContent=pct(tail(fair,k));
    $('power').textContent=pct(tail(biased,k));
    $('tails').setAttribute('aria-label','Flag at '+k+' or more wins. False alarm '+$('fa').textContent+'. Detection '+$('power').textContent+'.');
  }
  function updateScale(){
    const n=Math.round(10**(Number($('pop').value)/100));
    $('ruler').innerHTML=ruler(n);
    $('number').textContent=fmt(n);
    $('factor').textContent=fmt(n);
    $('pop').setAttribute('aria-valuetext',fmt(n)+' labels');
    $('ruler').setAttribute('aria-label','Bias scales at '+fmt(n)+' labels. Ranking, cycles and exact order at '+scales(n).map(fmtScale).join(', ')+', respectively.');
  }
  $('bias').addEventListener('input',updateRace);
  document.querySelectorAll('[data-stop]').forEach(b=>b.addEventListener('click',()=>{$('bias').value=b.dataset.stop;updateRace();}));
  $('redraw').addEventListener('click',()=>{seed++;updateRace();});
  $('reset').addEventListener('click',()=>{seed=100;runner=null;$('bias').value=250;updateRace();});
  // Tap the circle to follow the nearest runner, or the middle for the longest cycle again. Drag to change the bias.
  Direct.turn($('orbit'),$('bias'),{wide:300,tap:([x,y])=>{const a=x-172,d=y-172;runner=Math.hypot(a,d)<40?null:((Math.round(Math.atan2(a,-d)/(2*pi)*size)%size)+size)%size;updateRace();}});
  $('cut').addEventListener('input',updateTest);
  Direct.slide($('tails'),$('cut'),{spot:k=>[16+(k-60)*4,null]});
  $('resetTest').addEventListener('click',()=>{$('cut').value=113;updateTest();});
  $('pop').addEventListener('input',updateScale);
  // Take hold of the nearest of the three dots. The field size follows.
  {let row=0;Direct.slide($('ruler'),$('pop'),{when:p=>{row=Math.max(0,Math.min(2,Math.round((p[1]-34)/51)));return true;},spot:v=>[24+(Math.log10(scales(Math.round(10**(v/100)))[row])+4)*32,null]});}
  updateRace();updateTest();updateScale();
  document.documentElement.classList.add('live-race');
})();
