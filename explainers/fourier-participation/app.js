// The three rows are 0, a and b. Row zero lets us work with two phase differences.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const PI = Math.PI, TAU = 2 * PI, {cos, sin, floor, sqrt, abs, min, max, round} = Math;
  const names = ['minors','phases','relations','orders','grid'];
  const titles = ['Weights', 'Phases', 'Relations', 'Orders', 'Grid'];
  const number = x => x.toLocaleString('en-US', {maximumFractionDigits: 3});
  const trim = (x, digits = 3) => +x.toFixed(digits);
  const pct = (x, digits = 1) => (100 * x).toFixed(digits) + '%';
  const clamp = (x, l, h) => min(h, max(l, x));
  const turn = x => x - floor(x + 1e-12) + (abs(x - round(x)) < 1e-12 ? round(x) - x : 0);
  const unit = x => [cos(TAU * x), sin(TAU * x)];
  const choose = n => n * (n - 1) * (n - 2) / 6;
  const palette = ['blue','teal','copper'];
  const fmt = c => 'var(--' + c + ')';
  const lower = 0.7732144601, upper = 0.7735254440;
  const initial = {tab:'minors', n:6, a:1, b:2, j:[0,2,4], r:2, s:-1, m:8, u:21, v:65};
  let state = {...initial}, data, previousKey, previousOptions, view;
  function readState() {
    const [tab, search] = location.hash.slice(1).split('?');
    const q = new URLSearchParams(search);
    const param = (key, l, h, integer=true) => {
      let x = q.get(key) === null || q.get(key).trim() === '' ? NaN : Number(q.get(key));
      if (!Number.isFinite(x)) x = initial[key];
      return clamp(integer ? round(x) : trim(x), l, h);
    };
    const n = param('n', 6, 100), a = param('a', 1, n - 3);
    const cols = (q.get('j') || '').split(',').map(Number);
    const valid = cols.length === 3 && cols.every((x,i) => Number.isInteger(x) && x>=0 && x<n && (!i || x>cols[i-1]));
    const radius = extent(n);
    const r = param('r',-radius,radius), s = param('s',-radius,radius);
    const m = param('m', 3,128);
    state = {tab:names.includes(tab) ? tab : 'minors', n, a, b:param('b',a+1,n-1,false),
      j: valid ? cols : initial.j, r, s: r || s ? s : -1,
      m: [4,6,8,12,16,32,128].includes(m) ? m : initial.m, u:param('u',0,100,false), v:param('v',0,100,false)};
  }
  function link() {
    const params = new URLSearchParams();
    for (const k of ['n','a','b','j','r','s','m','u','v']) {
      if (['n','a','b'].includes(k) || String(state[k]) !== String(initial[k])) params.set(k, state[k]);
    }
    return '#' + state.tab + '?' + params.toString().replaceAll('%2C', ',');
  }
  function remember() {
    if (location.hash === link()) return;
    try { history.replaceState(null, '', link()); }
    catch { location.replace(link()); }
  }
  function determinant(x,y,z) {
    const [u,v,p,q] = x;
    const [a,b,c,d] = y, [e,f,g,h] = z;
    const re = (a-u)*(g-p) - (b-v)*(h-q) - (e-u)*(c-p) + (f-v)*(d-q);
    const im = (a-u)*(h-q) + (b-v)*(g-p) - (e-u)*(d-q) - (f-v)*(c-p);
    const value = sqrt(re*re + im*im);
    return value < 1e-10 ? 0 : value;
  }
  function phases(n,a,b) {
    return Array.from({length:n}, (_,j) => [...unit(a*j/n), ...unit(b*j/n)]);
  }
  // Enumerate the actual triples, including zeros, and use the true denominator off the Fourier grid.
  function weights(n,a,b) {
    const points = phases(n,a,b), count = choose(n);
    const values = new Float64Array(count), bins = Array(24).fill(0), examples = [];
    let sum = 0, square = 0, nonzero = 0, t = 0, peak = 0;
    for (let i=0;i<n-2;i++) for (let j=i+1;j<n-1;j++) for (let k=j+1;k<n;k++) {
      const d = determinant(points[i],points[j],points[k]);
      const bin = min(23, floor(24 * d / sqrt(27)));
      if (!bins[bin]) examples[bin] = [i,j,k];
      bins[bin]++;
      values[t++] = d;
      sum += d;
      square += d*d;
      peak = max(d, peak);
      if (d) nonzero++;
    }
    return {points,count,values,sum,square,nonzero,peak,bins,examples,P:sum*sum/square};
  }
  const extent = n => max(4, Math.ceil(sqrt(2*n)));
  function shortest(n,a,b) {
    if (!Number.isInteger(b)) return null;
    for (let d=1; d<=n; d++) {
      for (let r=d; r>=0; r--) for (const s of [r-d, d-r]) {
        if (!r && s<0) continue;
        if ((r*a + s*b) % n === 0) return {d,r,s};
      }
    }
  }
  function mode(n,a,b,r,s) {
    const frequency = r*a+s*b;
    return abs(frequency/n - round(frequency/n)) < 1e-11 ? 1 :
      clamp(abs(sin(PI*frequency)/(n*sin(PI*frequency/n))), 0, 1);
  }
  // Each unordered triple occurs three times when one column is anchored at 0
  // and its n translations are counted. This reduction uses integer frequencies.
  const paths = new Map();
  function score(n,b) {
    const key = n + ':' + b;
    if (!paths.has(key)) {
      const points = phases(n,1,b);
      let sum = 0;
      for (let j=1;j<n-1;j++) for (let k=j+1;k<n;k++)
        sum += determinant(points[0],points[j],points[k]);
      paths.set(key, sum * sum / (9*n));
    }
    return paths.get(key);
  }
  const grids = new Map();
  const shrink = m => sin(PI/m)/(PI/m);
  function enclosure(m) {
    if (m === 128) return [lower,upper];
    if (!grids.has(m)) {
      const roots = Array.from({length:m}, (_,j) => unit(j/m));
      const pts = roots.flatMap(z => roots.map(w => [...z,...w]));
      let sum = 0;
      for (let i=1;i<pts.length;i++) for (let j=i+1;j<pts.length;j++)
        sum += 2 * determinant(pts[0],pts[i],pts[j]);
      const lo = (sum / (m**4))**2 / 6;
      grids.set(m, [lo,lo/(shrink(m)**4)]);
    }
    return grids.get(m);
  }

  // SVG geometry uses the same phase and determinant values as the readouts.
  const xy = (x,y) => [trim(x),trim(y)];
  const place = (x,y,r,a) => xy(x+r*cos(TAU*a),y-r*sin(TAU*a));
  const line = (x,y,a,b,c='rule',w=1,dash='') =>
    `<path fill="none" d="M${xy(x,y)}L${xy(a,b)}" stroke="${fmt(c)}" stroke-width="${w}" ${dash ? 'stroke-dasharray="'+dash+'"' : ''}/>`;
  const dot = (x,y,r,c,edge='none',width=1.6,attr='') =>
    `<circle cx="${trim(x)}" cy="${trim(y)}" r="${r}" fill="${c ? fmt(c) : 'none'}" stroke="${edge==='none' ? 'none' : fmt(edge)}" stroke-width="${width}" ${attr}/>`;
  const label = (x,y,value,c='muted',align='middle',size=13) =>
    `<text x="${trim(x)}" y="${trim(y)}" fill="${fmt(c)}" font-size="${size}" text-anchor="${align}">${value}</text>`;
  const rect = (x,y,w,h,c,attr='') =>
    `<rect x="${trim(x)}" y="${trim(y)}" width="${trim(w)}" height="${trim(h)}" fill="${fmt(c)}" ${attr}/>`;
  const path = (pts,c,width=2,closed=false,fill='none') =>
    `<path d="M${pts.join('L')}${closed?'Z':''}" stroke="${fmt(c)}" stroke-width="${width}" stroke-linejoin="round" fill="${fill==='none' ? 'none' : fmt(fill)}"/>`;
  const svg = (w,h,content,text,kind='') =>
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${text}" class="${kind}">${content}</svg>`;
  const buttons = (id,options) => options.map(([val,txt,active]) =>
    `<button type="button" data-action="${id}" data-val="${val}" aria-pressed="${!!active}">${txt}</button>`).join('');
  const button = (act,txt,cls='') => `<button type="button" data-action="${act}" class="${cls}">${txt}</button>`;
  const tip = (name,text) => `<span class="term"><button type="button" aria-expanded="false" aria-describedby="tip-${name.replaceAll(' ','-')}">${name}</button><span class="tooltip" role="tooltip" id="tip-${name.replaceAll(' ','-')}">${text}</span></span>`;
  const equal = (a,b) => String(a)===String(b);
  function kpis(list) {
    $('stats').innerHTML = list.map(([name,value]) => `<div><span>${name}</span><strong>${value}</strong></div>`).join('');
  }
  function range(name,low,high,value,shown,step,note) {
    $('dialName').innerHTML = name;
    const dial = $('dial');
    dial.min = low; dial.max = high; dial.step = step; dial.value = value;
    dial.style.setProperty('--amount', pct((value-low)/(high-low),3));
    $('dialValue').textContent = shown;
    $('dialNote').textContent = note;
    $('minus').disabled = value <= low;
    $('plus').disabled = value >= high;
  }
  function options(html) {
    if (html !== previousOptions) {
      const held = document.activeElement;
      const saved = $('options').contains(held) ? [held.dataset.action, held.dataset.val] : null;
      $('options').innerHTML = previousOptions = html;
      if (saved) Array.from($('options').querySelectorAll('button')).find(b=>b.dataset.action===saved[0] && b.dataset.val===saved[1])?.focus({preventScroll:true});
    }
  }
  function section(title,intro,chart,mode,aside,hint,read,anchor) {
    $('question').textContent = title;
    $('intro').textContent = intro;
    $('plotTitle').textContent = chart;
    $('mode').textContent = mode;
    $('detailTitle').textContent = aside;
    $('hint').textContent = hint;
    $('read').textContent = read + ' →'; $('read').href = 'guide.html#' + anchor;
  }
  function selection() {
    const {n,a,b} = state;
    const integer = Number.isInteger(b);
    $('mode').classList.toggle('fractional', !integer);
    range('Last frequency <i>b</i>',a+1,n-1,b, 'b = ' + b, 0.001,
      integer ? 'Use − and + to step between Fourier rows. Drag to see the motion in between.'
        : 'Between rows. This is a continuous illustration. The Fourier results apply at integers.');
    const extra = n === 6 ? [[2,4]] : [];
    const choices = [[1,2],[1,3],...extra];
    if (n>=16) choices.push([1,floor(sqrt(n))]);
    options('<div class="picks"><span>Columns</span>' + buttons('order',[6,7,31,97].map(x=>[x,x,x===n])) +
      '</div><div class="picks"><span>Rows</span>' +
      buttons('rows',choices.map(([u,v])=>[u+','+v,'0, '+u+', '+v,a===u && b===v]))+'</div>');
  }
  function columns(n,a,b,selection) {
    let g = '';
    [a,b].forEach((f,id) => {
      const x = 80 + 164*id, y = 81, R=60;
      g += dot(x,y,R,null,'rule',2);
      if (n<=32) for(let k=0;k<n;k++) g += dot(...place(x,y,R,k/n),2.6,'faint');
      const used = new Map();
      for (let t=0;t<3;t++) {
        const z = turn(f * selection[t]/n), [px,py] = place(x,y,R,z), c=palette[t];
        const key = trim(z,7); let earlier = used.get(key)||0;
        if (!earlier) g += line(x,y,px,py,c,2.4);
        g += earlier ? dot(px,py,6+4*earlier,null,c,2.8) : dot(px,py,6,c,'bg',1.5);
        used.set(key,earlier+1);
      }
      g += dot(x,y,2.8,'muted') + label(x,166,(id===0?'First':'Second')+' phase','ink','middle',14);
    });
    return svg(324,178,g,'Two clocks place each selected column at its two complex phases. Concentric rings show coincident points.') +
      '<div class="legend">' + selection.map((j,i)=> `<span style="color:${fmt(palette[i])}">● &nbsp;j = ${j}</span>`).join('')+'</div>';
  }
  function columnSteppers() {
    if (!$('steppers').firstChild) $('steppers').innerHTML =
      '<button type="button" data-action="prev" aria-label="Previous triple">←</button><button type="button" data-action="next" aria-label="Next triple">→</button>';
  }
  function weightBars() {
    const {n,j} = state, {count,values,sum,peak} = data;
    const large = n>7, list = large ? data.bins : values;
    const d = determinant(...j.map(i=>data.points[i]));
    // Keep the scale fixed when the six-column examples are compared.
    const standard = n===6 ? (state.a===2 ? .15 : .1) : .06;
    const top = large ? Math.ceil(max(...list)/count*10)*.1 : max(standard,Math.ceil(peak/sum*100)/100);
    const lines=large || top===.1 ? 4 : 3;
    const step = 446/list.length, base=236, scale=201/top;
    let chart = '';
    const selected = large ? min(23, floor(24*d/sqrt(27))) : tripleIndex(n,j);
    for(let h=0;h<=lines;h++) {
      const y=base-201*h/lines, tick=trim(top*100*h/lines,1);
      chart += line(49,y,497,y) + label(41,y+5,tick+'%','muted','end',14);
    }
    for (let i=0;i<list.length;i++) {
      const v = list[i]/(large?count:sum), x = 50+i*step, mark = i===selected;
      const color = mark?'copper':'blue';
      const ref = large ? 'Bin '+(i+1) : 'Columns '+triple(n,i).join(', ');
      chart += `<g data-bar="${i}"><title>${ref} · ${pct(v,3)}</title>`;
      if (mark) chart+=rect(x,25,step,base-22,'copper','opacity=".10"');
      chart += v ? rect(x+step*.14,base-scale*v,step*.72,scale*v,color,'rx="1"') :
        dot(x+step*.5,base,3.5,'bg',color,2);
      chart += rect(x,20,step,227,'bg','opacity="0"') + '</g>';
    }
    if (!large) {
      const y=base-scale/count;
      chart+=line(49,y,497,y,'ink',1.6,'5 4') + label(496,16,'Equal share  '+pct(1/count,2),'ink','end',14);
      chart+=label(50,263,'0, 1, 2','muted','start') + label(273,263,'Column triples','ink','middle',15) + label(496,263,[n-3,n-2,n-1].join(', '),'muted','end');
    } else {
      chart+=label(50,263,'0','muted','start')+label(273,263,'Determinant magnitude','ink','middle',15)+label(496,263,'3√3','muted','end');
    }
    return svg(510,276,chart,large?'Histogram of absolute determinants. Height is the fraction of triples in the bin.':'Each column triple has a bar for its probability. The selected triple is copper. The dashed line marks equal weights.');
  }

  function tripleIndex(n,[i,j,k]) {
    return choose(n)-choose(n-i)+(j-i-1)*(2*n-j-i-2)/2 + k-j-1;
  }
  function triple(n,t) {
    let i=0, j=1;
    while (t >= (n-i-1)*(n-i-2)/2) {
      t -= (n-i-1)*(n-i-2)/2;
      i++; j++;
    }
    while (t >= n-j-1) { t -= n-j-1; j++; }
    return [i,j,j+1+t];
  }
  const selectionLabel = () => 'Columns ' + state.j.join(', ');
  const modeLabel = () => Number.isInteger(state.b) ? 'Rows 0, '+state.a+', '+state.b : 'Between rows';
  function minors() {
    const {n,a,b,j}=state, {nonzero,count,sum,P,points} = data;
    const d = determinant(...j.map(i=>points[i]));
    section(n===6?'Can twenty weights tie with eighteen?':'How evenly can you spread the weight?',
      n===6?'Pick three columns. Their determinant sets the weight of this choice. Switch the last row from 2 to 3 and watch two weights disappear.'
        :'Each set of three columns gets a weight proportional to the size of its determinant. Can you make the weights more even by changing the rows?',
      n>7?'Share of triples by size':'Weight of each triple',modeLabel(),selectionLabel(),
      n>7?'Choose a bin to inspect a triple. With six or seven columns you can see every weight.':
        'Choose a bar to inspect its columns. Rings mark zeros. The dashed line shows a perfectly even split.',
      'Why the two scores tie','tie');
    kpis([[tip('Participation','The effective number of triples, equal to one divided by the repeat probability.'),number(P)],
      [tip('Nonzero','Count of three-column determinants with nonzero magnitude. The chart rounds magnitudes below 10⁻¹⁰ to zero.'),number(nonzero)+' / '+number(count)],
      [tip('Repeat chance','Draw two triples independently using the weights. This is the chance of getting the same triple twice.'),pct(1/P, P>=500?4:2)]]);
    $('plot').innerHTML=weightBars();
    columnSteppers();
    $('detail').innerHTML = columns(n,a,b,j)+
      `<div class="pair"><span>Magnitude <b>${trim(d,4)}</b></span><span>Weight <b>${pct(d/sum,n>31?5:2)}</b></span></div>`;
    let body;
    if (!Number.isInteger(b)) body = 'The phase on the right moves continuously as you drag. Stop at an integer to select another row of the Fourier matrix.';
    else if (n===6 && a===1 && b===2) body = 'All twenty triples carry weight, but some count three times as much as others. Their repeat chance is exactly 1/18.' + button('tie','Switch to 18 equal weights →','cta');
    else if (n===6 && a===1 && b===3) body = 'The even triple and the odd triple vanish. Each surviving triple gets exactly 1/18. The repeat chance is unchanged.' + button('evens','Inspect the even triple','cta');
    else if (n===6 && a===2 && b===4) body = 'The six columns form three identical pairs. A nonzero triple must choose one from each pair. There are 2 × 2 × 2 = 8 such choices.';
    else if (n===7 && a===1 && (b===2 || b===3)) body = 'At seven columns the tie breaks. Rows 0, 1, 3 give the higher score, 17 + 12√2. Compare how close the bars come to the dashed line.';
    else body = 'Each clock shows one rotating entry of the selected columns. A ring around a dot means two columns share a phase. Compare their positions on the phase plot.';
    const matches = [a,b].some(x=> j.every(k=>abs((k-j[0])*x/n-round((k-j[0])*x/n))<1e-10));
    $('explanation').innerHTML = (matches?'<p><b>One clock has a single direction.</b> Its row is constant on these columns, just like row zero. The determinant vanishes.</p>':'') + '<p>'+body+'</p>';
    selection();
  }
  function phasePlot() {
    const {n,a,b,j} = state;
    const X = t=>100+296*t, Y=t=>314-296*t, points=new Map();
    let g='';
    for(let k=0;k<=4;k++) {
      const q=k/4, x=X(q), y=Y(q), txt=['0','¼','½','¾','1'][k];
      g+=line(x,Y(0),x,Y(1),'rule',1.4)+line(X(0),y,X(1),y,'rule',1.4);
      g+=label(x,338,txt,'muted','middle',15)+label(80,y+5,txt,'muted','end',15);
    }
    g+=label(248,363,'First phase  ·  turns','ink','middle',15)+
       '<g transform="translate(34,166) rotate(-90)">'+label(0,0,'Second phase  ·  turns','ink','middle',15)+'</g>';
    const relation=Number.isInteger(b) && (state.r*a+state.s*b)%n===0 ? state : shortest(n,a,b);
    if (relation) {
      for (const [[u,v],[x,y]] of slices(relation.r,relation.s))
        g+=line(X(u),Y(v),X(x),Y(y),'teal',1.8,'5 4');
    }
    for(let i=0;i<n;i++) {
      const x=X(turn(a*i/n)), y=Y(turn(b*i/n)), key=xy(x,y).join(',');
      if (!points.has(key)) points.set(key,{x,y,ids:[]});
      points.get(key).ids.push(i);
    }
    for(const {x,y,ids} of points.values()) {
      const chosen = ids.filter(i=>j.includes(i)), R = n>45?4.5:6.5;
      g+=`<g data-col="${ids[0]}"><title>${ids.length===1?'Column':'Columns'} ${ids.join(', ')}</title>`;
      if (chosen.length) g+=line(x,y,X(0),y,'faint',1.2,'4 3') + line(x,y,x,Y(0),'faint',1.2,'4 3');
      g+=dot(x,y,R,chosen.length ? palette[j.indexOf(chosen[0])] : 'muted','bg',1.2);
      if (ids.length>1) g+=dot(x,y,R+4,null,'muted',1.5);
      chosen.forEach((c,k)=>{ g+=dot(x,y,R+3+k*3,null,palette[j.indexOf(c)],2); });
      if(n<=8) g+=label(x+(x>364?-17:17),y+5,ids.join('·'),'ink',x>364?'end':'start',14);
      g+=dot(x,y,10,'bg','none',0,'opacity="0"')+'</g>';
    }
    return {html:svg(492,374,g,'The phase square. Each dot has one horizontal and one vertical angle. Opposite edges meet.'),unique:points.size,relation};
  }
  // Intersect each integer level of r*x + s*y with the square, including its edges.
  function slices(r,s) {
    const segments=[];
    for(let k=min(0,r)+min(0,s); k<=max(0,r)+max(0,s); k++) {
      const ends=new Map();
      const add=(x,y)=>{
        if (x>=0 && x<=1 && y>=0 && y<=1) ends.set(x+','+y,[x,y]);
      };
      for (const v of [0,1]) {
        if(s) add(v,(k-r*v)/s);
        if(r) add((k-s*v)/r,v);
      }
      if(ends.size===2) segments.push([...ends.values()]);
    }
    return segments;
  }
  function phaseScene() {
    const {n,a,b,j}=state, {html,unique,relation}=phasePlot();
    section('Where do the columns land?',
      'Every column carries two angles. Unroll each clock into a line of length one. Where the readings meet, put a dot. Opposite sides of this square join.',
      'Phase square',modeLabel(),selectionLabel(),
      'Tap a point to select a triple containing it. The colored rings match the clocks. A turn of 1 returns to 0.',
      'How a matrix becomes a measure','phases');
    kpis([[tip('Distinct points','The number of different pairs of phases. Several columns can coincide.'),unique+' / '+n],
      ['Participation',number(data.P)],['Share of all triples',pct(data.P/data.count,2)]]);
    $('plot').innerHTML=html+(relation ? `<button type="button" class="trace" data-action="trace">Test the dashed lines · (${relation.r}, ${relation.s}) →</button>` : '');
    columnSteppers();
    $('detail').innerHTML=columns(n,a,b,j);
    $('explanation').innerHTML = '<p>Column <i>j</i> starts with 1. Its two other entries rotate by <i>aj/n</i> and <i>bj/n</i> turns. Only the fractional parts matter.</p>' +
      '<p>'+(unique<n?'Some columns land together. Any determinant using two identical columns is zero.':
        a===1 && b===2?'The second phase always runs twice as fast as the first. The dots trace a line that wraps at the top, even with 97 columns.':
          'Does the pattern fill the square as more columns arrive? Look for a short arithmetic relation that holds the points on a few parallel lines.')+'</p>' +
        button(n===97&&a===1&&b===9?'line':'spread', n===97&&a===1&&b===9?'Compare the double winding':'Try 97 columns with b = 9','cta');
    selection();
  }

  function lattice(radius,short) {
    const {n,a,b,r,s} = state;
    const width=314, cell=width/(2*radius+1), X=t=>245+t*cell, Y=t=>175-t*cell;
    let g='';
    for (let y=-radius;y<=radius;y++) for (let x=-radius;x<=radius;x++) {
      const f = mode(n,a,b,x,y), i=X(x), j=Y(y);
      if (!x && !y) { g+=dot(i,j,min(cell/4,4),'muted'); continue; }
      g+=`<g data-mode="${x},${y}"><title>(${x}, ${y}) · strength ${trim(f,4)}</title>` +
        rect(i-cell/2,j-cell/2,cell,cell,'bg') + rect(i-cell/2+.6,j-cell/2+.6,cell-1.2,cell-1.2,'blue',`opacity="${trim(.09+.91*f)}" rx="1"`)+'</g>';
    }
    g+=line(X(-radius-.65),Y(0),X(radius+.65),Y(0),'faint')+line(X(0),Y(-radius-.65),X(0),Y(radius+.65),'faint');
    if (short && short.d<=radius) {
      const d=short.d;
      g+=path([[X(0),Y(d)],[X(d),Y(0)],[X(0),Y(-d)],[X(-d),Y(0)]],'teal',2,true);
    }
    g+=dot(X(r),Y(s),cell*.45,null,'copper',2.6) + dot(X(r),Y(s),cell*.18,'copper','bg',1);
    for(let t=-radius;t<=radius;t++) {
      if (t!==0 && abs(t)!==radius && abs(t)!==Math.ceil(radius/2)) continue;
      g+=label(X(t),354,t,'muted','middle',14)+label(76,Y(t)+5,t,'muted','end',14);
    }
    g+=label(245,375,'First coefficient  r','ink','middle',15)+'<g transform="translate(30,175) rotate(-90)">'+label(0,0,'Second coefficient  s','ink','middle',15)+'</g>';
    return svg(492,384,g,'Grid of integer coefficients. Blue measures the strength of the phase average. The central dot is the excluded zero mode.');
  }
  function vectors() {
    const {n,a,b,r,s} = state, step=(a*r+b*s)/n;
    let re=0,im=0;
    let g=dot(160,100,80,null,'rule',1.6)+line(63,100,257,100)+line(160,6,160,194);
    for(let i=0;i<n;i++) {
      const [x,y]=place(160,100,80,i*step);
      g+=line(160,100,x,y,'blue',n>42?.8:1.6)+dot(x,y,n>42?2.2:4,'blue');
      re+=cos(TAU*i*step)/n;
      im+=sin(TAU*i*step)/n;
    }
    const x=160+re*80,y=100-im*80;
    g+=line(160,100,x,y,'copper',3.5)+dot(x,y,6,'copper','bg');
    return svg(320,202,g,'The rotated unit vectors for all columns are blue. The copper dot shows their mean.')+
      '<div class="legend"><span class="blue">● &nbsp;Each column</span><span class="copper">● &nbsp;Mean</span></div>';
  }
  function relations() {
    const {n,a,b,r,s}=state, rad=extent(n), short=shortest(n,a,b), f=mode(n,a,b,r,s);
    const value=trim(r*a+s*b,5), exact=!!short && value%n===0;
    section('What keeps the points in line?',
      'Multiply the first angle by r and the second by s, then add. A relation makes every sum a whole turn. All the blue spokes land on top of one another.',
      'Test a pair of integers',modeLabel(),'Pair ('+r+', '+s+')',
      'Pick a square. Stronger blue means a longer mean vector. The center is excluded.'+(short?' The diamond marks the shortest length.':''),
      'Why a relation costs participation','relations');
    kpis([[tip('Shortest length','Smallest sum |r| + |s| among nonzero pairs giving a whole number of turns in every column. Defined here for integer Fourier rows.'),short ? short.d : '—'],
      [tip('Strength','Length of the average of the unit vectors. A value of 1 means perfect alignment.'),trim(f,5)],['Participation',number(data.P)]]);
    $('plot').innerHTML=lattice(rad,short);
    $('detail').innerHTML = vectors() + `<div class="equation"><i>ra</i> + <i>sb</i> = ${value}</div>`;
    $('explanation').innerHTML = '<p>' + (short ? (exact ? 'This is a multiple of '+n+'. The spokes align. The corresponding lines in the phase square trap every point.' :
      'This is not a multiple of '+n+'. The spokes cancel exactly, leaving their mean at the center.') :
      'Between integer rows the spokes may cancel only partly. Return to an integer to test for an exact arithmetic relation.') + '</p>' +
      (short?'<p>One shortest pair is <b>('+short.r+', '+short.s+')</b>. Its length is |'+short.r+'| + |'+short.s+'| = '+short.d+'.</p>':'')+
      '<div class="small-choices">'+(short ? button('short','Find shortest') : button('round','Nearest row'))+button('double','Test (2, −1)')+'</div>' +
      (exact ? button('seeLines','See these lines on the square →','cta') : '');
    if (!$('steppers').querySelector('input')) {
      $('steppers').innerHTML='<label>r <input type="number" id="first" step="1"></label><label>s <input type="number" id="second" step="1"></label>';
    }
    for (const [id,num] of [['first',r],['second',s]]) {
      const inp=$(id);
      inp.min=-rad; inp.max=rad; inp.value=num;
    }
    selection();
  }
  function sequencePlot() {
    const {n,a,b}=state;
    const X=i=>56+424*(i-6)/94, Y=y=>272-244*y;
    let g='';
    for(let p=0;p<=4;p++) g+=line(X(6),Y(p/4),X(100),Y(p/4)) + label(45,Y(p/4)+5,pct(p/4,0),'muted','end',14);
    for (const k of [6,20,40,60,80,100]) g+=label(X(k),294,k,'muted','middle',14);
    g+=label(268,318,'Number of columns  n','ink','middle',15);
    const mid=(lower+upper)/2;
    g+=line(X(6),Y(mid),X(100),Y(mid),'muted',1.4,'4 3')+line(X(n),Y(0),X(n),Y(1),'muted',1.2);
    for(const [c,f] of [['blue', i=>floor(sqrt(i))],['teal',()=>2]]) {
      const pts=Array.from({length:95},(_,k)=>xy(X(k+6),Y(score(k+6,f(k+6))/choose(k+6))));
      g+=path(pts,c,2.4)+dot(...pts[n-6],5,c,'bg');
    }
    g+=dot(X(n),Y(data.P/data.count),8,null,'copper',2.6)+label(X(n),16,n,'copper','middle',14);
    return svg(510,328,g,'Participation divided by the number of triples. Blue uses the square root family, teal uses rows 0, 1, 2. The ring is your choice.')+
     '<div class="legend"><span class="blue">● &nbsp;Square root</span><span class="teal">● &nbsp;Consecutive</span><span class="copper">○ &nbsp;Your rows</span></div>';
  }
  function orders() {
    const {n,a,b}=state, f=floor(sqrt(n)), v=score(n,f), u=score(n,2);
    section('Which patterns survive at large orders?',
      'Try two ways to choose the last row. Keep it fixed at 2, or take the square root of the column count and round down. Watch the gap open.',
      'Participation as a share of all triples',modeLabel(),'At '+n+' columns',
      'Pick a point on the chart or drag the column count. The dashed line marks the approximate limiting maximum, near 77.4%.',
      'Why two normalizations matter','orders');
    kpis([['All triples',number(choose(n))],['Your share P / N',pct(data.P/data.count,2)],['Your 6P / n³',pct(6*data.P/n**3,2)]]);
    $('plot').innerHTML=sequencePlot();
    $('size').value=n;
    $('sizeValue').textContent='n = '+n;
    const bars=[[v,'blue','0, 1, '+f],[u,'teal','0, 1, 2'],[data.P,'copper','0, '+a+', '+b]];
    $('detail').innerHTML=svg(320,180,bars.map(([value,c,txt],idx)=>{
      const y=20+idx*60;
      return label(0,y,txt,c,'start',15) + label(320,y,pct(value/data.count,2),c,'end',15)+
        rect(0,y+10,320,10,'rule')+rect(0,y+10,320*value/data.count,10,c);
    }).join(''),'The two families and your current rows compared at the same order.');
    $('explanation').innerHTML='<p>Rows 0, 1, 2 always have the relation (2, −1). Their share tends to 6/π², about 60.8%. In the square root family the shortest relation grows without bound.</p>'+
      '<p>The fraction <i>P/N</i> can exceed the limiting maximum at small orders. The paper’s deficit bound uses <i>6P/n³</i> on integer rows.</p>'+
      button('adopt','Inspect the square root phases →','cta');
    selection();
  }

  // A single offset applies to all three entries of a phase row. Each grid
  // moves one vertex spacing as its offset moves through [0,1].
  function snap(t,shift,m) {
    const raw=t*m-shift;
    return (floor(raw+.5+1e-12)+shift)/m;
  }
  function cuts(turns,m) {
    return [...new Set([0,1,...turns.map(t=>trim(turn(t*m+.5),12))])].sort((a,b)=>a-b);
  }
  function rounded(z,w,m,u,v) {
    return determinant(...z.map((t,i)=>[...unit(snap(t,u,m)),...unit(snap(w[i],v,m))]));
  }
  // Inside one rectangle changing a shift merely rotates a whole row,
  // so the absolute determinant is constant. Integrate it by rectangle area.
  function gridMap(z,w,m) {
    const a=cuts(z,m), b=cuts(w,m);
    const tiles=[];
    let avg=0, low=Infinity, high=0;
    for(let i=1;i<a.length;i++) for(let k=1;k<b.length;k++) {
      const left=a[i-1],right=a[i],bottom=b[k-1],top=b[k];
      const d=rounded(z,w,m,(left+right)/2,(top+bottom)/2);
      tiles.push({left,right,bottom,top,d});
      avg+=d*(right-left)*(top-bottom);
      low=min(low,d); high=max(high,d);
    }
    return {tiles,avg,low,high};
  }
  function rotatingClocks(z,w,m,u,v) {
    let g='';
    for(const [x,row,shift,title] of [[125,z,u,'First phase row'],[382,w,v,'Second phase row']]) {
      const y=126,R=102,pt=(t,k=1)=>place(x,y,R*k,t);
      const pts=Array.from({length:m},(_,i)=>pt((i+shift)/m));
      g+=dot(x,y,R,null,'rule',1.6)+path(pts,'teal',1.6,true);
      for(const p of pts) g+=dot(...p,m<20?3.7:m<100?2.3:1.1,'teal','bg',.6);
      // This long tick marks grid vertex number zero, even at high resolution.
      g+=line(...pt(shift/m,.94),...pt(shift/m,1.1),'teal',2.6);
      for(const t of row) {
        const orig=pt(t,.81),dest=pt(snap(t,shift,m));
        g+=line(x,y,...orig,'blue',2.2)+line(...orig,...dest,'copper',2,'4 2');
        g+=dot(...orig,5,'blue','bg',1.1)+dot(...dest,6.2,'copper','bg',1.3);
      }
      g+=dot(x,y,3,'muted')+label(x,263,title,'ink','middle',16);
    }
    return svg(508,279,g,'Two independent rotating grids. The hands show the phases of the chosen columns. Short dashed lines lead to their nearest vertices.')+
      '<div class="legend"><span class="blue">● &nbsp;Original phases</span><span class="copper">● &nbsp;Nearest vertices</span></div>';
  }
  function rotationSquare(map,u,v) {
    const x=t=>46+222*t,y=t=>236-222*t;
    let g='';
    for(const {left,right,bottom,top,d} of map.tiles) {
      const delta=map.high-map.low;
      const f=delta<1e-9 ? d/sqrt(27) : (d-map.low)/delta;
      g+=rect(x(left),y(top),222*(right-left),222*(top-bottom),'blue',`opacity="${trim(.1+.86*f)}"`);
    }
    g+=line(x(u),y(0),x(u),y(1),'bg',3)+line(x(0),y(v),x(1),y(v),'bg',3);
    g+=line(x(u),y(0),x(u),y(1),'copper',1.6)+line(x(0),y(v),x(1),y(v),'copper',1.6)+dot(x(u),y(v),6,'copper','bg',2);
    for(const t of [0,.5,1])
      g+=label(x(t),256,pct(t,0),'muted','middle',13)+label(38,y(t)+4,pct(t,0),'muted','end',13);
    g+=label(x(.5),278,'First shift','ink','middle',14)+
       '<g transform="translate(295,125) rotate(-90)">'+ label(0,0,'Second shift','ink','middle',14)+'</g>';
    return svg(310,286,g,'Rounded magnitude over all shift pairs. Rectangles in stronger blue have larger magnitudes. The cross marks your shifts.','shift-map');
  }
  function grid() {
    const {m,n,a,b,j} = state, u=state.u/100, v=state.v/100;
    const z=j.map(i=>turn(a*i/n)), w=j.map(i=>turn(b*i/n));
    const [lo,hi]=enclosure(m), digits=m===128?10:5;
    const map=gridMap(z,w,m), d=rounded(z,w,m,u,v);
    const original=determinant(...j.map(k=>data.points[k]));
    section('What can two rotating grids tell us?',
      'Give each phase row its own grid. Rotate them independently and round each hand to its nearest vertex. These two random shifts put bounds on the limiting share L.',
      selectionLabel(),m+' vertices per grid','All shift pairs',
      'Each shift moves a whole grid through one vertex spacing. The three hands in a row share that shift. Overlapping hands appear as one.',
      'Why two rotations give an interval','grid');
    const approx=m===128?'':'≈ ';
    kpis([[tip('Mean factor','A single phase averaged over a uniform grid shift retains this fraction of its length.'),trim(shrink(m),6)],['Lower bound on L',approx+lo.toFixed(digits)],['Upper bound on L',approx+hi.toFixed(digits)]]);
    $('plot').innerHTML=rotatingClocks(z,w,m,u,v);
    columnSteppers();
    $('detail').innerHTML = rotationSquare(map,u,v)+
      `<div class="pair"><span>This magnitude <b>${trim(d,4)}</b></span><span>Mean magnitude <b>${trim(map.avg,4)}</b></span></div>`;
    const constant=map.high-map.low<1e-9;
    $('explanation').innerHTML='<p>'+(constant?'For these columns every shift pair produces the same magnitude. Try a different triple or grid size.':
      'Pick a spot on the square. Regions in stronger blue give larger determinants in absolute value. Each area is the chance of landing there with independent shifts.')+'</p>'+
      `<p>For this triple the original magnitude is <b>${trim(original,4)}</b>. Multiply by the mean factor twice. The result, <b>${trim(original*shrink(m)**2,4)}</b>, is a lower bound on the mean rounded magnitude.</p>`+
      (m===128?'<p class="callout">The 128-vertex bounds on L come from the paper’s interval calculation.</p>':
      '<p class="callout">The bounds on L use the whole grid, across all triples of grid points. These estimates use floating-point arithmetic. '+(hi>1?'This coarse upper bound exceeds the possible share of 1. ':'')+'Select 128 for the paper’s interval calculation.</p>');
    $('mode').classList.remove('fractional');
    range('First row shift',0,100,state.u,state.u+'%',.001,
      'Endpoints 0% and 100% give the same grid. Change the number of vertices to tighten the bounds above.');
    $('rotation').value=state.v;
    $('rotation').style.setProperty('--amount',pct(v,3));
    $('rotationValue').textContent=state.v+'%';
    $('lessRotation').disabled=state.v<=0; $('moreRotation').disabled=state.v>=100;
    options('<div class="picks"><span>Vertices</span>'+buttons('grid',[4,6,8,12,16,32,128].map(x=>[x,x,x===m]))+
      '</div><div class="picks">'+button('sample','Draw two shifts')+button('align','Align grids')+'</div>');
  }
  function thumbnail(tab) {
    const {n,a,b,r,s,m,u,v} = state;
    let g = '';
    if (tab==='minors') {
      const values=n<=7?data.values:data.bins;
      const step=82/values.length, top=max(...values);
      const index=n<=7?tripleIndex(n,state.j):min(23,floor(24*determinant(...state.j.map(i=>data.points[i]))/sqrt(27)));
      values.forEach((v,k)=>{const h=v*32/top; g+=v?rect(5+step*k,37-h,step*.75,h,index===k?'copper':'blue'):dot(5+step*(k+.5),37,1.3,'copper');});
    } else if (tab==='phases') {
      for(let k=0;k<n;k++) g+=dot(11+70*turn(a*k/n),36-30*turn(b*k/n),n>32?1.6:3,state.j.includes(k)?'copper':'blue');
    } else if (tab==='relations') {
      for(let j=-6;j<=6;j++) for(let i=-3;i<=3;i++) {
        if (!(j||i)) continue;
        g+=dot(46+j*6,21-i*5.6,2.2,j===r && i===s?'copper':'blue','none',0,'opacity="'+trim(.13+.87*mode(n,a,b,j,i))+'"');
      }
    } else if (tab==='orders') {
      for(const [c,f] of [['blue',i=>floor(sqrt(i))],['teal',()=>2]])
        g+=path(Array.from({length:48},(_,k)=>xy(6+80*k/47,36-76*(score(k*2+6,f(k*2+6))/choose(k*2+6)-.55))),c,1.5);
      g+=line(6+80*(n-6)/94,3,6+80*(n-6)/94,38,'copper',1.5);
    } else {
      for(const [x,f,t] of [[25,a,u/100],[67,b,v/100]]) {
        const pts=Array.from({length:m},(_,i)=>place(x,21,18,(i+t)/m));
        g+=path(pts,'teal',1.5,true);
        for(const k of state.j) g+=line(x,21,...place(x,21,14,f*k/n),'blue',1.5)+dot(...place(x,21,18,snap(f*k/n,t,m)),2.3,'copper');
      }
    }
    return `<svg viewBox="0 0 92 42" aria-hidden="true">${g}</svg>`;
  }
  function tabs() {
    const {n,a,b,m}=state, pair=shortest(n,a,b), current=names.indexOf(state.tab);
    const captions=['P = '+number(data.P), n+' columns', pair ? 'Length '+pair.d : 'Between rows',pct(data.P/data.count,1)+' share',m+' vertices'];
    for (let k=0;k<names.length;k++) {
      const tab=$('tab-'+names[k]), on=k===current;
      tab.tabIndex=on?0:-1;
      tab.setAttribute('aria-selected',on);
      tab.innerHTML=thumbnail(names[k])+'<span>'+titles[k]+'</span><small>'+captions[k]+'</small>';
    }
    $('view').setAttribute('aria-labelledby','tab-'+state.tab);
    $('next').textContent=(current===4?'Back to weights':titles[current+1])+' →';
  }
  function paint() {
    const {n,a,b,tab}=state;
    const key=[n,a,b].join(':');
    if (key!==previousKey) {
      data=weights(n,a,b);
      previousKey=key;
    }
    if (tab!==view) {
      $('steppers').innerHTML='';
      view=tab;
      $('view').dataset.scene=tab;
      $('sizeSetting').hidden=tab!=='orders';
      $('secondSetting').hidden=tab!=='grid';
    }
    tabs();
    ({minors, phases:phaseScene, relations, orders, grid})[tab]();
    remember();
    $('announce').textContent=$('question').textContent+' '+$('stats').innerText.replaceAll('\n',' ')+' '+$('detailTitle').textContent;
  }
  function update(patch,scroll=false) {
    state={...state,...patch};
    if (patch.n) {
      if (state.j[2]>=state.n) state.j=initial.j;
      if (max(abs(state.r),abs(state.s))>extent(state.n)) {state.r=2; state.s=-1;}
    }
    paint();
    if (scroll) {
      $('tab-'+state.tab).focus({preventScroll:true});
      $('question').scrollIntoView({block:'start'});
    }
  }

  function pairInput() {
    const m=extent(state.n);
    const r=clamp(round(+$('first').value),-m,m),s=clamp(round(+$('second').value),-m,m);
    update(r||s ? {r,s} : {r:state.r,s:state.s});
  }
  function act(action,value) {
    const {n,a,b,j}=state;
    const pair = () => value.split(',').map(Number);
    switch (action) {
      case 'prev':
      case 'next': {
        const t=tripleIndex(n,j) + (action==='prev'?-1:1);
        update({j:triple(n,(t+data.count)%data.count)}); break;
      }
      case 'order': {
        const size=+value;
        update({n:size, a:min(a,size-3), b:min(size-1,b)}); break;
      }
      case 'rows': { const [a,b]=pair(); update({a,b}); break; }
      case 'spread': update({n:97,a:1,b:9}); break;
      case 'line': update({n:97,a:1,b:2}); break;
      case 'trace': {
        const {r,s}=(state.r*a+state.s*b)%n===0 ? state : shortest(n,a,b);
        update({r,s,tab:'relations'},true); break;
      }
      case 'seeLines': update({tab:'phases'},true); break;
      case 'tie': update({a:1,b:3,j:initial.j}); break;
      case 'evens': update({j:initial.j}); break;
      case 'short': { const {r,s}=shortest(n,a,b); update({r,s}); break; }
      case 'round': update({b:round(b)}); break;
      case 'double': update({r:2,s:-1}); break;
      case 'adopt': update({a:1,b:floor(sqrt(n)),tab:'phases'},true); break;
      case 'grid': update({m:+value}); break;
      case 'sample': update({u:trim(100*Math.random()),v:trim(100*Math.random())}); break;
      case 'align': update({u:0,v:0}); break;
    }
  }
  $('tabs').innerHTML=names.map(name=>`<button type="button" role="tab" id="tab-${name}" data-tab="${name}" aria-controls="view"></button>`).join('');
  $('tabs').addEventListener('keydown', e=>{
    let k=names.indexOf(state.tab);
    if(e.key==='ArrowLeft') k=(k+4)%5;
    else if(e.key==='ArrowRight') k=(k+1)%5;
    else if(e.key==='Home') k=0;
    else if(e.key==='End') k=4;
    else return;
    e.preventDefault(); update({tab:names[k]});
    $('tab-'+state.tab).focus({preventScroll:true});
  });
  $('dial').addEventListener('input',e=>update({[state.tab==='grid'?'u':'b']:+e.target.value}));
  $('rotation').addEventListener('input',e=>update({v:+e.target.value}));
  $('lessRotation').onclick=()=>update({v:Math.ceil(state.v)-1});
  $('moreRotation').onclick=()=>update({v:floor(state.v)+1});
  // Every picture is worked by hand. These read a place on a drawing back into the setting it stands for.
  const apart=(x,y)=>{const d=turn(x-y); return min(d,1-d);};
  const put=(slot,col)=>{ if(state.j[slot]===col || state.j.includes(col)) return slot; const j=[...state.j]; j[slot]=col; j.sort((x,y)=>x-y); update({j}); return j.indexOf(col); };
  function bar([x]) {
    const len=state.n>7?data.bins.length:data.values.length, i=clamp(floor((x-50)*len/446),0,len-1), j=state.n<=7?triple(state.n,i):data.examples[i];
    if (j && !equal(state.j,j)) update({j});
  }
  const column=k=>[100+296*turn(state.a*k/state.n),314-296*turn(state.b*k/state.n)];
  const nearColumn=(p,free)=>{let best=null,d=Infinity; for(let k=0;k<state.n;k++) if(!free || !state.j.includes(k) || k===free.keep) {const q=column(k),e=(q[0]-p[0])**2+(q[1]-p[1])**2; if(e<d) {d=e;best=k;}} return best;};
  function pairAt([x,y]) {
    const R=extent(state.n), cell=314/(2*R+1), r=clamp(round((x-245)/cell),-R,R), s=clamp(round((175-y)/cell),-R,R);
    if ((r||s) && (r!==state.r || s!==state.s)) update({r,s});
  }
  Direct.on($('plot'),{inside:'svg',
    drag:p=>{
      if (state.tab==='orders') return ([x])=>act('order',clamp(round(6+(x-56)*94/424),6,100));
      if (state.tab==='minors') return bar;
      if (state.tab==='relations') return pairAt;
      if (state.tab==='phases') {
        // Take hold of the closest chosen dot and carry it to another column.
        let slot=[0,1,2].reduce((b,t)=>{const f=u=>{const q=column(state.j[u]);return Math.hypot(q[0]-p[0],q[1]-p[1]);};return f(t)<f(b)?t:b;},0);
        return q=>{ slot=put(slot,nearColumn(q,{keep:state.j[slot]})); };
      }
      // Turning a clock's grid through one vertex spacing runs its shift from 0 to 100%.
      const key=p[0]<253?'u':'v', cx=key==='u'?125:382, angle=q=>Math.atan2(q[0]-cx,126-q[1])/TAU, rate=100*min(state.m,16);
      let last=angle(p), at=state[key];
      return q=>{ const now=angle(q); let d=now-last; d-=round(d); last=now; at+=rate*d; update({[key]:trim(at-100*floor(at/100))}); };
    },
    tap:(p,e)=>{
      if (state.tab==='orders') act('order',clamp(round(6+(p[0]-56)*94/424),6,100));
      else if (state.tab==='minors') bar(p);
      else if (state.tab==='relations') pairAt(p);
      else if (state.tab==='phases') { const k=nearColumn(p); if(!state.j.includes(k)) update({j:[...state.j.slice(1),k].sort((x,y)=>x-y)}); }
      else { const key=p[0]<253?'u':'v'; update({[key]:trim((state[key]+12.5)%100)}); }
    }});
  function holdDetail(p) {
    // The mean of the spokes turns with the last frequency. The three shares follow the number of columns.
    if (state.tab==='relations') { const d=$('dial'), from=state.b; return ([x])=>Direct.set(d,from+(x-p[0])/300*(d.max-d.min)); }
    if (state.tab==='orders') { const from=state.n; return ([x])=>act('order',clamp(round(from+(x-p[0])/3),6,100)); }
    if (state.tab==='grid') return ([x,y])=>update({u:trim(clamp((x-46)/2.22,0,100)),v:trim(clamp((236-y)/2.22,0,100))});
    // Two clocks. Carry a hand to another column.
    const id=p[0]<162?0:1, f=id?state.b:state.a, cx=80+164*id, angle=q=>turn(Math.atan2(q[0]-cx,81-q[1])/TAU), start=angle(p);
    let slot=[0,1,2].reduce((b,t)=>apart(turn(f*state.j[t]/state.n),start)<apart(turn(f*state.j[b]/state.n),start)-1e-9?t:b,0);
    return q=>{ const x=angle(q), own=state.j[slot]; let best=own, d=apart(turn(f*own/state.n),x)-1e-9;
      for (let k=0;k<state.n;k++) if (!state.j.includes(k) && apart(turn(f*k/state.n),x)<d) { d=apart(turn(f*k/state.n),x); best=k; }
      slot=put(slot,best); };
  }
  Direct.on($('detail'),{inside:'svg',grab:()=>state.tab==='grid',drag:holdDetail,tap:p=>{
    if (state.tab==='relations') { const d=$('dial'); if (state.b>=+d.max) update({b:+d.min}); else move(1); }
    else if (state.tab==='orders') act('order',state.n<100?state.n+1:6);
    else holdDetail(p)(p);
  }});
  $('size').addEventListener('input',e=>act('order',+e.target.value));
  function move(delta) {
    const key=state.tab==='grid'?'u':'b';
    const v=state[key];
    update({[key]:delta===1 ? floor(v)+1 : Math.ceil(v)-1});
  }
  $('minus').onclick=()=>move(-1);
  $('plus').onclick=()=>move(1);
  $('reset').onclick=()=>update(initial,true);
  $('next').onclick=()=>update({tab:names[(names.indexOf(state.tab)+1)%names.length]},true);
  $('steppers').addEventListener('change',e=>{ if (e.target.matches('input')) pairInput(); });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    const term=b && b.closest('.term');
    for(const tip of document.querySelectorAll('.term button[aria-expanded="true"]')) if (b!==tip) tip.setAttribute('aria-expanded','false');
    if (!b) return;
    if (term) {
      const closing=b.getAttribute('aria-expanded')==='true';
      b.setAttribute('aria-expanded',String(!closing));
      b.toggleAttribute('data-dismissed',closing);
      return;
    }
    if (b.dataset.tab) update({tab:b.dataset.tab});
    else if (b.dataset.action) act(b.dataset.action,b.dataset.val);
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') for (const b of document.querySelectorAll('.term button')) {
      b.setAttribute('aria-expanded','false');
      if (b===document.activeElement || b.matches(':hover')) b.setAttribute('data-dismissed','');
    }
  });
  for(const type of ['focusin','pointerover','focusout']) $('stats').addEventListener(type,event=>{
    const b=event.target.closest('button');
    if (b) {
      b.removeAttribute('data-dismissed');
      if (type==='focusout') b.setAttribute('aria-expanded','false');
    }
  });
  window.addEventListener('hashchange',()=>{
    if (location.hash==='#main') { remember(); return; }
    readState(); paint();
  });
  readState();
  paint();
  $('experiment').hidden=false;
})();
