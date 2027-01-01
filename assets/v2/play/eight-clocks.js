(()=>{
// An eight-clock example and finite comparisons for the fast-first Luce law.
// Label i has rate exp(beta * (1-i/n)). All displayed permutations map
// labels to finishing ranks. Indices within this module start at zero.
function luceModel() {
  'use strict';
  const ids = Array.from({length:8}, (_, i) => i);
  const samples = 256;
  const sizes = [8,32,128,512];
  // Hundredths of log time at beta=1, chosen for the original two four-cycles.
  const atOne = [0,-225,-150,86,-86,150,225,0];
  // Use integer hundredths of beta so ties in the constructed race are exact.
  const maximum = 2500;
  function race(b) {
    const time = ids.map(i => 8*atOne[i] + (100-b)*(7-i));
    const order = ids.slice().sort((i,j) => time[i]-time[j] || i-j);
    const rank = ids.map(i=>order.indexOf(i));
    const inv = rank.reduce((n,r,i) => n + rank.slice(i+1).filter(s=>r>s).length,0);
    const group = Array(8).fill(-1), cycles=[];
    for(const start of ids) {
      if(group[start]!==-1)continue;
      let i=start;
      const loop=[];
      while(group[i]===-1) {
        group[i]=cycles.length;
        loop.push(i);
        i=rank[i];
      }
      cycles.push(loop);
    }
    const lengths=cycles.map(c=>c.length).sort((a,b)=>b-a);
    const count=lengths.reduce((n,x)=>n+x*x,0);
    return {b,time,order,rank,inv,group,cycles,lengths,count};
  }
  // If two log times coincide, the lower label takes the earlier rank.
  // This chooses the order immediately to the right of the crossing.
  const collisions=new Map();
  for(const i of ids)for(const j of ids.slice(i+1)) {
    const b=100+8*(atOne[i]-atOne[j])/(j-i);
    if(b<0)continue;
    if(!Number.isInteger(b) || b>=maximum)throw new Error('Check the crossing scale');
    if(!collisions.has(b))collisions.set(b,[]);
    collisions.get(b).push([i,j]);
  }
  const events=Array.from(collisions,([b,pairs])=>({b,pairs})).sort((a,b)=>a.b-b.b);
  const stages=[race(0),...events.map(event=>race(event.b))];
  const stage=b=>events.filter(e=>e.b<=b).length;
  const scaled=b=>b/(100*Math.sqrt(8));
  // A positive common change of scale keeps the log-clock ordering exact.
  // In x=(6/5) beta/(beta+5) each transformed time is a straight line.
  const x=b=>1.2*b/(b+500);
  const fromX=u=>Math.round(500*u/(1.2-u));
  const y=(i,u)=>(1-u/1.2)*(stages[0].time[i]/800-.5)+(u/1.2)*5*(i-3.5)/8;

  // At each leaf of the Plackett-Luce choice tree store the label sets
  // of its cycles, one byte per set. Traversing in the same order at any
  // bias gives the probability that each of the 255 sets forms a cycle.
  let leaves, lastB, lastLaw;
  function law(b) {
    if(b===lastB)return lastLaw;
    const beta=b/100;
    if(!leaves) {
      leaves=new Uint8Array(40320*8);
      const p=new Uint8Array(8);
      let at=0;
      function visit(mask,k){
        if(!mask) {
          let seen=0,slot=at;
          for(let i=0;i<8;i++) {
            if(seen & (1<<i))continue;
            let cycle=0,j=i;
            do{cycle|=1<<j; j=p[j]}while(j!==i);
            leaves[slot++]=cycle;
            seen|=cycle;
          }
          at+=8;
          return;
        }
        for(let bits=mask;bits;bits&=bits-1) {
          const bit=bits&-bits;
          p[31-Math.clz32(bit)]=k;
          visit(mask^bit,k+1);
        }
      }
      visit(255,0);
    }
    const weights=new Float64Array(256), sums=new Float64Array(256);
    for(let i=0;i<8;i++)weights[1<<i]=Math.exp(-beta*i/8);
    for(let mask=1;mask<256;mask++){
      const bit=mask&-mask;
      sums[mask]=weights[bit]+sums[mask^bit];
    }
    let at=0;
    const mass=new Float64Array(256);
    function accumulate(mask,probability){
      if((mask&(mask-1))===0){
        for(let j=at;j<at+8&&leaves[j];j++)mass[leaves[j]]+=probability;
        at+=8;
        return;
      }
      const coeff=probability/sums[mask];
      for(let bits=mask;bits;bits&=bits-1) {
        const bit=bits&-bits;
        accumulate(mask^bit,coeff*weights[bit]);
      }
    }
    accumulate(255,1);
    // Two different labels agree precisely when one cycle contains both.
    // The diagonal is always one. The mean over ordered pairs is E[Σ(L/n)²].
    const pairs=ids.map(i=>ids.map(j=>{
      if(i===j)return 1;
      let chance=0;
      const both=(1<<i)|(1<<j);
      for(let k=both;k<256;k++)if((k&both)===both)chance+=mass[k];
      return chance;
    }));
    lastB=b;
    lastLaw={pairs,mean:pairs.flat().reduce((x,y)=>x+y,0)/64};
    return lastLaw;
  }

  // Fixed, independent-looking pseudorandom inputs for an illustrative
  // Monte Carlo comparison. Reuse the clocks at all biases for a given n.
  const noise=new Map();
  function logClocks(n) {
    if(noise.has(n))return noise.get(n);
    let state=(0x4c524c31^n)>>>0;
    const out=new Float64Array(samples*n);
    for(let k=0;k<out.length;k++){
      state=(state+0x6d2b79f5)>>>0;
      let z=state;
      z=Math.imul(z^(z>>>15),z|1);
      z^=z+Math.imul(z^(z>>>7),z|61);
      const u=(((z^(z>>>14))>>>0)+.5)/4294967296;
      out[k]=Math.log(-Math.log(u));
    }
    noise.set(n,out);
    return out;
  }
  // One square, a strip through one label, or the entire pair grid.
  // In a larger race the named labels keep their numbers. A free draw
  // is always uniform on the whole field, including the named label.
  const pairs=ids.flatMap(i=>ids.slice(i+1).map(j=>[i,j]));
  const picked=s=>[Math.floor(s.u/100),Math.floor(s.v/100)];
  function observed(r,s) {
    if(s.scope==='pair'){
      const [i,j]=picked(s);
      return [Number(r.group[i]===r.group[j]),1];
    }
    if(s.scope==='cycle')return [r.cycles[r.group[s.lead]].length,8];
    return [r.count,64];
  }
  function measure(profile,s) {
    if(s.scope==='cycle')return profile.cycle[s.lead];
    if(s.scope!=='pair')return profile.all;
    const [a,b]=picked(s);
    if(a===b)return [1,0];
    const i=Math.min(a,b),j=Math.max(a,b);
    const p=profile.pair[pairs.findIndex(([x,y])=>x===i&&y===j)];
    return [p,s.n===8?0:Math.sqrt(p*(1-p)/(samples-1))];
  }
  function estimate(sum,squares) {
    const mean=sum/samples;
    return [mean,Math.sqrt(Math.max(0,squares/samples-mean*mean)/(samples-1))];
  }
  function batch(n,kappa){
    const clocks=logClocks(n);
    const a=new Float64Array(n), order=new Uint16Array(n), seen=new Uint8Array(n);
    const d=kappa/Math.sqrt(n);
    const earlier=(i,j)=>a[i]-a[j]||i-j;
    let total=0,squared=0;
    const lengths=new Uint16Array(n), owner=new Uint16Array(8);
    const sums=new Float64Array(8), squares=new Float64Array(8), hits=pairs.map(()=>0);
    for(let trial=0;trial<samples;trial++) {
      const start=trial*n;
      for(let i=0;i<n;i++){order[i]=i;a[i]=clocks[start+i]+d*i}
      order.sort(earlier);
      // The inverse ordering has identical cycle lengths.
      seen.fill(0);
      let count=0;
      for(let i=0;i<n;i++)if(!seen[i]) {
        let length=0,j=i;
        do{
          seen[j]=1;
          if(j<8)owner[j]=i;
          length++;j=order[j];
        }while(j!==i);
        lengths[i]=length;
        count+=length*length;
      }
      for(const i of ids){
        const share=lengths[owner[i]]/n;
        sums[i]+=share;
        squares[i]+=share*share;
      }
      for(let t=0;t<pairs.length;t++){
        const [i,j]=pairs[t];
        if(owner[i]===owner[j])hits[t]++;
      }
      const value=count/(n*n);
      total+=value;
      squared+=value*value;
    }
    return {all:estimate(total,squared),cycle:ids.map(i=>estimate(sums[i],squares[i])),
      pair:hits.map(v=>v/samples)};
  }
  function profile(n,b){
    if(n!==8)return batch(n,scaled(b));
    const exact=law(b);
    return {all:[exact.mean,0],cycle:exact.pairs.map(row=>[row.reduce((x,y)=>x+y,0)/8,0]),
      pair:pairs.map(([i,j])=>exact.pairs[i][j])};
  }
  // Proposed fast-first limit in the critical-window paper, v2. At zero use
  // the continuous extension, with a small-z series to avoid cancellation.
  function conditional(kappa) {
    const z=12*(kappa/Math.PI)**2;
    return z<.002 ? .5-z/6+z*z/24-z*z*z/120+z**4/720 :
      (z+Math.expm1(-z))/(z*z);
  }
  return {ids,atOne,maximum,sizes,samples,race,events,stages,stage,x,fromX,y,law,
    picked,observed,measure,profile,scaled,conditional};
}

// Shared artwork. Every thumbnail uses the live settings of its experiment.
function luceDraw(m, knots) {
  'use strict';
  const paper='var(--lc-field)', ink='var(--lc-ink)', quiet='var(--lc-muted)';
  const blue='var(--lc-blue)', navy='var(--lc-navy)', copper='var(--lc-orange)';
  const pale='var(--lc-wash)', grid='var(--lc-line)', sky='var(--lc-light)', sea='var(--lc-sea)';
  const white='var(--lc-white)', ghost='var(--lc-ghost)', faint='var(--lc-soft)';
  const rounds=Math.round, pi=Math.PI;
  const dot=(x,y,r,c,ex='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+ex+'/>';
  const box=(x,y,w,h,c,ex='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+ex+'/>';
  const path=(d,c,thick=1,ex='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+thick+'" stroke-linejoin="round" stroke-linecap="round" fill="none" '+ex+'/>';
  const line=(x,y,u,v,c,t=1,ex='')=>path('M'+x+' '+y+'L'+u+' '+v,c,t,ex);
  const txt=(x,y,s,size=13,c=ink,anchor='middle',bold=500,serif=false)=>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" dominant-baseline="central" style="font:'+
    (serif?'italic ':'')+bold+' '+size+'px '+(serif?'Georgia,serif':'system-ui,sans-serif')+';fill:'+c+'">'+s+'</text>';
  const cap=(x,y,angle,r,c)=>'<path d="M'+r+' 0L-'+r+' '+(.78*r)+'L-'+r+' -'+(.78*r)+'Z" transform="translate('+x+' '+y+') rotate('+angle*180/pi+')" fill="'+c+'"/>';
  const clockColor=i=>i===0||i===7?copper:blue;
  const fmt=b=>String(b/100);

  // A cycle reads clockwise. Keeping 1 and 8 on the inside of the two
  // opening rings makes the two changed destinations easy to compare.
  function cycles(race,w,h,lead,small) {
    const total=race.cycles.length;
    const perRow=total<=3?total:total<=6?3:4;
    const rows=Math.ceil(total/perRow), rowH=h/rows;
    const r=small?Math.min(4.2,19/total):Math.min(total<=2?18:14,Math.max(10.5,w*.037),w/(perRow*6));
    let layers='',edges='',dots='';
    race.cycles.forEach((seq,k)=>{
      const n=seq.length, row=Math.floor(k/perRow), count=Math.min(perRow,total-row*perRow);
      const width=w/perRow, cx=w/2+width*(k%perRow-(count-1)/2), cy=(row+.5)*rowH;
      let rx=width*.45-r*.34, ry=rowH*.45-r*.44;
      if(total>2){rx=Math.min(rx,ry*1.3);ry=Math.min(ry,rx*1.12)}
      if(n===1)rx=ry=Math.min(rx,ry)*.62;
      if(small && total>2){rx=Math.min(rx,12);ry=Math.min(ry,12)}
      const first=total<=2 && k===1?3:seq[0];
      const origin=total<=2 ? (total===1?-5*pi/8:k===0?-pi/4:-3*pi/4) :
        n===1?-pi/2:n===2?pi:-pi/2;
      const off=seq.indexOf(first);
      const pos=t=>[cx+rx*Math.cos(t),cy+ry*Math.sin(t)];
      const at=2*pi/n;
      const active=seq.includes(lead);
      layers+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+(active?pale:faint)+'" data-size="'+n+'"/>';
      for(let j=0;j<n;j++){
        const i=seq[(j+off)%n], a=origin+j*at, b=a+at, mid=(a+b)/2;
        const start=pos(a), end=pos(b), p=pos(mid);
        const c=clockColor(i);
        const d='M'+start+(n===1?'A'+rx+' '+ry+' 0 0 1 '+p:'')+'A'+rx+' '+ry+' 0 0 1 '+end;
        edges+=path(d,c,small?1.7:c===copper?3.6:2.3,'data-label="'+(i+1)+'" data-finish="'+(race.rank[i]+1)+'"');
        const angle=Math.atan2(ry*Math.cos(mid),-rx*Math.sin(mid));
        if(!small)edges+=cap(p[0],p[1],angle,total>2?4.1:w<380?5:6,c);
        const [x,y]=start;
        if(!small && i===lead)dots+=dot(x,y,r+4.2,ink);
        dots+=dot(x,y,r+(small?.7:2),paper)+dot(x,y,r,c);
        if(!small){
          dots+=txt(x,y,i+1,Math.min(16,r*.47+7.35),white,'middle',670);
          dots+=dot(x,y,Math.max(18,r+4),'transparent','data-owner="'+i+'"');
        }
      }
      if(!small && total<=2)layers+=txt(cx,cy,n+'-cycle',Math.max(16,Math.min(30,.058*w)),ink,'middle',400,true);
    });
    return layers+edges+dots;
  }

  // Each tick lies at an actual log finish time. The screen range adapts
  // to the current extrema. Closely spaced labels use separate text lanes.
  function one(race,w,lead,compact,keepRings) {
    const top=Math.round(Math.max(140,Math.min(compact?192:232,.433*w)));
    const h=top+86, y=top+57, pad=14;
    let s='';
    s+=line(0,top+4,w,top+4,grid);
    s+=txt(0,top+21,'Log finish time',12,quiet,'start')+txt(w,top+21,'Earlier → Later',12,quiet,'end');
    const min=Math.min(...race.time), max=Math.max(...race.time);
    const X=i=>pad+(w-2*pad)*(race.time[i]-min)/(max-min);
    s+=line(pad,y,w-pad,y,quiet);
    const xs=[-100,-100,-100,-100];
    for(const i of race.order) {
      const x=X(i), c=clockColor(i);
      const candidates=i===0?[1,0,2,3]:[0,1,2,3];
      const j=candidates.find(index=>x-xs[index]>=15)??3;
      xs[j]=x;
      const dir=j%2?1:-1, reach=j===2||j===3?31:18;
      s+=line(x,y,x,y+dir*(reach-8),c,c===copper?2:1.15);
      s+=dot(x,y+dir*4,c===copper?4.1:2.8,c,'data-clock="'+(i+1)+'"');
      s+=txt(x,y+dir*reach,i+1,w<355?12:14,c,'middle',650);
      s+=dot(x,y+dir*reach*.6,13,'transparent','data-owner="'+i+'" data-runner="'+i+'" style="cursor:ew-resize"');
    }
    // Preserve the two moving strokes when only clock times have changed.
    if(!keepRings)s='<g>'+cycles(race,w,top,lead,false)+'</g><g>'+s+'</g>';
    return {s,h,keepRings};
  }

  // Both figures use this very same time axis, including the tick spacing.
  function ticks(w,h,X){
    let s='';
    for(const b of [0,100,272,700,1476,1900,2500]){
      if(w<545 && [1476,2500].includes(b))continue;
      s+=txt(X(m.x(b)),h-10,fmt(b),11.2,quiet);
    }
    return s+txt(w-1,h-10,'β',12,quiet,'end');
  }
  // The short version is the upper track in Many races. Crossing locations
  // come directly from the lines that drive Every swap.
  function crossings(race,w,small,short=false,compact=false) {
    const h=small?68:short?(compact?66:w<400?78:96):compact?280:w<400?312:350;
    const min=small?5:37, max=w-(small?5:32);
    const divider=h-(compact?103:117), mid=(divider+24)/2, unit=(divider-46)/4;
    const X=u=>min+(max-min)*u;
    const Y=(i,u)=>short?h*(.5+.208*m.y(i,u)):(small?34:mid)+(small?13.6:unit)*m.y(i,u);
    const here=m.x(race.b), pos=X(here);
    const which=m.stage(race.b);
    const current=m.events[Math.max(0,which-1)];
    const active=new Set(current.pairs.flat());
    let s='';
    if(!small&&!short){
      s+=txt(w,10,'Final order',11.5,quiet,'end');
      for(const event of m.events){
        const x=X(m.x(event.b));
        s+=line(x,21,x,h-25,grid,1,'stroke-dasharray="2 4"');
      }
    }
    for(const i of m.ids){
      const c=active.has(i)?copper:(i%2?blue:sea);
      s+=line(X(0),Y(i,0),X(1),Y(i,1),c,small?1.55:short?(active.has(i)?2:1.3):active.has(i)?2.6:1.9,'data-line="'+(i+1)+'"');
      if(!small&&!short){
        const endLabel=29+(divider-45)*i/7;
        s+=txt(6,Y(i,0),i+1,12,c,'middle',650);
        s+=line(max+2,Y(i,1),w-15,endLabel,ghost,1);
        s+=txt(w-5,endLabel,i+1,12,c,'middle',650);
      }
    }
    if(!small&&!short){
      const top=divider+17, bottom=h-25;
      const yy=k=>bottom-(bottom-top)*k/8;
      s+=line(min,bottom,max,bottom,grid);
      for(const [name,color,measure] of [['inv',quiet,r=>r.inv],['long',blue,r=>r.lengths[0]]]) {
        let d='M'+min+' '+yy(measure(m.stages[0]));
        m.events.forEach(({b},i)=>{ d+='H'+X(m.x(b))+'V'+yy(measure(m.stages[i+1])); });
        s+=path(d+'H'+max,color,name==='long'?2.5:1.8,name==='long'?'':'stroke-dasharray="4 4"');
        s+=dot(pos,yy(measure(race)),name==='long'?4.8:3.4,color);
      }
      for(const k of [0,4,8])s+=txt(7,yy(k),k,11,quiet);
      s+=ticks(w,h,X);
      s+=line(56,divider,w,divider,grid);
      // Leave room for the HTML axis labels and make the full left margins
      // explainable without moving the selected bias on hover.
      s+=box(0,21,min-6,divider-32,'transparent','data-axis="height"');
      s+=box(0,divider+11,min-6,bottom-divider-3,'transparent','data-axis="count"');
      for(const i of m.ids){
        s+=line(min,Y(i,0),max,Y(i,1),'transparent',10,'data-trace="'+i+'"');
      }
    }
    for(const e of m.events)for(const [i,j] of e.pairs){
      const u=m.x(e.b), ax=X(u), ay=Y(i,u);
      s+=dot(ax,ay,small?1.8:4.7,paper)+dot(ax,ay,small?1.2:3,e===current?copper:navy);
    }
    if(!short)s+=line(pos,small?1:18,pos,small?67:h-25,ink,small?1.5:1.25);
    for(const i of m.ids){
      const y=Y(i,here);
      s+=dot(pos,y,small?1.9:short?3.4:5,paper)+dot(pos,y,small?1.3:short?2.3:3.7,active.has(i)?copper:blue);
    }
    if(!small&&!short)for(const i of m.ids){
      s+=dot(pos,Y(i,here),6,'transparent','data-trace="'+i+'"');
    }
    if(!small)for(const e of m.events)for(const [i] of e.pairs){
      const u=m.x(e.b);
      s+=dot(X(u),Y(i,u),12,'transparent','data-event="'+e.b+'"');
    }
    return {s,h,min,max,divider};
  }

  function pairs(race,w,state,small){
    const law=state.average?m.law(race.b):null;
    const axis=state.grouped&&!law ? race.cycles.flat() : m.ids;
    const offset=small?0:19;
    const side=small?63:w-2*offset;
    const x0=small?(w-side)/2:offset+6;
    const y0=small?2:offset+4, cell=side/8;
    const h=small?68:Math.ceil(y0+side+9);
    const mix=(a,b)=>'color-mix(in srgb,'+a+' 68%,'+b+')';
    const colors=[blue,sea,navy,mix(blue,copper),mix(sea,blue),mix(sea,quiet),mix(navy,copper),mix(copper,quiet)];
    const shade=p=>p<=.5?'color-mix(in srgb,'+faint+','+sea+' '+(p*200).toFixed(2)+'%)':
      'color-mix(in srgb,'+sea+','+navy+' '+((p-.5)*200).toFixed(2)+'%)';
    const a=Math.floor(state.u/100), b=Math.floor(state.v/100);
    const cx=x0+cell*(axis.indexOf(a)+(state.u%100)/100);
    const cy=y0+cell*(axis.indexOf(b)+(state.v%100)/100);
    let s='';
    const gap=small?1:2.4;
    for(const [i,u] of axis.entries()){
      if(!small){
        s+=txt(x0+(i+.5)*cell,9,u+1,12,u===a?copper:ink,'middle',u===a?750:500);
        s+=txt(10,y0+(i+.5)*cell,u+1,12,u===b?copper:ink,'middle',u===b?750:500);
      }
      for(const [j,v] of axis.entries()){
        const on=race.group[u]===race.group[v];
        const p=law?.pairs[u][v];
        const fill=law?shade(p):on?colors[race.group[u]]:faint;
        const attr=law?'data-chance="'+p+'"':'data-match="'+Number(on)+'"';
        const x=x0+cell*i, y=y0+cell*j;
        s+=box(x+gap/2,y+gap/2,cell-gap,cell-gap,fill,'rx="'+(small?.7:2.5)+'" '+attr+' data-pair="'+(u+1)+'-'+(v+1)+'"');
        if(!small && u===v)s+=dot(x+cell/2,y+cell/2,2.4,white,'opacity=".74" pointer-events="none"');
      }
    }
    if(!small){
      s+='<g pointer-events="none">';
      if(state.scope==='cycle'&&law){
        const x=x0+cell*axis.indexOf(state.lead);
        s+=box(x,y0,cell,side,'none','rx="3" stroke="'+ink+'" stroke-width="2" data-column="'+(state.lead+1)+'"');
      }
      for(const [c,t] of [[paper,3.7],[copper,1.8]]){
        s+=line(x0-4,cy,x0+side+4,cy,c,t)+line(cx,y0-3,cx,y0+side+3,c,t);
      }
    }
    s+=dot(cx,cy,small?4.4:7,paper)+dot(cx,cy,small?2.9:4.6,copper);
    if(!small)s+='</g>';
    return {s,h,axis,a,b,x0,y0,side,law};
  }

  // Both series answer the same question. A larger n changes only the
  // ensemble. Keep the eight-clock reference and all its jumps in view.
  function compare(race,w,state,point,small,compact=false){
    const {n}=state;
    const track=small?null:crossings(race,w,false,true,compact);
    const h=small?68:compact?(w<400?225:w<590?233:248):w<400?269:311;
    const min=small?3:track.min,max=small?w-3:track.max,top=small?4:track.h+12,bottom=h-(small?4:25);
    const X=u=>min+u*(max-min);
    const Y=p=>bottom-Math.min(1,Math.max(0,p))*(bottom-top);
    const z=knots[n].map(row=>[row.b,...m.measure(row,state)]);
    const pos=X(m.x(race.b));
    const values=m.stages.map(r=>{const [v,outOf]=m.observed(r,state);return v/outOf});
    const i=m.stage(race.b);
    const xs=m.stages.map(r=>X(m.x(r.b))).concat(max);
    let s='',targets='';
    if(!small){
      s+=box(xs[i],1,xs[i+1]-xs[i],bottom-1,copper,'opacity=".065" data-interval="'+i+'"');
      for(const event of m.events){
        const x=X(m.x(event.b));
        s+=line(x,5,x,bottom,ghost,1,'stroke-dasharray="2 4" data-guide="'+event.b+'"');
      }
      for(let j=0;j<=4;j++){
        const y=Y(j/4);
        s+=line(min,y,max,y,grid)+txt(min-7,y,(j*25)+'%',11.5,quiet,'end');
      }
      s+=ticks(w,h,X);
      s+=line(pos,2,pos,bottom,quiet,1.15,'data-cursor="'+race.b+'"')+track.s;
    }
    if(n!==8){
      const hi=z.map(([b,v,se])=>[X(m.x(b)),Y(v+se)]);
      const lo=z.map(([b,v,se])=>[X(m.x(b)),Y(v-se)]).reverse();
      s+='<polygon points="'+hi.concat(lo).join(' ')+'" fill="var(--lc-band)" opacity=".84"/>';
      if(state.scope==='all'){
        let d='';
        for(let j=0;j<=100;j++){
          const b=m.fromX(j/100);
          d+=(j?'L':'M')+X(m.x(b))+' '+Y(m.conditional(m.scaled(b)));
        }
        s+=path(d,sea,small?1.4:2.2,'stroke-dasharray="1 4" data-conditional="true"');
      }
    }
    const meanPath=z.map(([b,v])=>[X(m.x(b)),Y(v)]);
    s+=path('M'+meanPath.join('L'),blue,small?2:2.5,'data-ensemble="'+n+'"');
    if(!small&&n!==8)for(const [x,y] of meanPath)s+=dot(x,y,1.6,blue);
    // Keep horizontal levels and actual jumps distinct. A crossing can
    // leave this particular pair or label completely unaffected.
    for(let j=0;j<values.length;j++){
      const x=xs[j],y=Y(values[j]),previous=Y(values[j-1]??values[j]);
      const changed=j>0&&values[j]!==values[j-1];
      if(changed)s+=line(x,previous,x,y,copper,small?1.3:2,'stroke-dasharray="4 4" data-jump="'+m.stages[j].b+'"');
      const dash=small?'4 3':xs[j+1]-x<22?'2 2':'6 4';
      s+=line(x,y,xs[j+1],y,copper,small?1.45:i===j?2.8:2,
        'stroke-dasharray="'+dash+'" data-step="'+m.stages[j].b+'" data-share="'+values[j]+'"');
      if(changed&&!small) {
        s+=dot(x,previous,3.2,paper,'stroke="'+copper+'" stroke-width="1.45"')+dot(x,y,3.2,copper);
        targets+=line(x,previous,x,y,'transparent',Math.min(18,(xs[j+1]-x)*1.2),'data-event="'+m.stages[j].b+'"');
      }
    }
    if(!small) {
      const a=Y(point[0]), b=Y(values[i]);
      s+=dot(pos,b,6.6,paper)+dot(pos,b,5.4,copper,'data-observed="'+values[i]+'"');
      if(n!==8)s+=line(pos,Y(point[0]-point[1]),pos,Y(point[0]+point[1]),blue,2.2);
      s+=dot(pos,a,4.1,paper)+dot(pos,a,3.3,blue,'data-mean="'+point[0]+'"');
    }else{
      const j=Math.min(z.length-1,rounds(m.x(race.b)*(z.length-1)));
      s+=line(pos,top,pos,bottom,quiet,1.25)+dot(pos,Y(values[i]),2.7,copper);
      s+=dot(pos,Y(point?point[0]:z[j][1]),3,blue);
    }
    return {s:s+targets,h,min,max};
  }
  return {cycles,one,crossings,pairs,compare};
}

function startLuce(knots, host) {
  'use strict';
  const root=document.getElementById('luce'), el=k=>root.querySelector('#lc-'+k);
  const put=(k,value)=>{if(el(k).textContent!==String(value))el(k).textContent=value};
  const inline=root.dataset.luce==='inline';
  const home=root.dataset.luce==='page'?'https://learnedresponselabs.github.io/':'';
  const m=luceModel(), draw=luceDraw(m,knots);
  const scenes=['swap','path','pairs','scale'];
  const tabs=Array.from(root.querySelectorAll('.lc-tabs button'));
  const names=tabs.map(b=>b.querySelector('span').textContent);
  const thumbs=tabs.map(b=>b.querySelector('svg'));
  const details=tabs.map(tab=>{
    const sub=document.createElement('small');
    tab.querySelector('span').append(sub);
    return sub;
  });
  const plot=el('stage'), control=el('control'), tool=el('action');
  const closeHint=inline?()=>{}:luceHints(root);
  const compact=matchMedia('(max-height: 910px)');
  const max=+control.max;
  const defaults={scene:'swap',b:30,lead:0,u:50,v:750,grouped:false,n:8,average:false,scope:'all'};
  const s={...defaults};
  const round=Math.round;
  // Remove numerical noise at half-tenths (9/16 at zero bias). A small,
  // positive probability should still be distinguishable from impossibility.
  const pct=x=>x>0&&x<.0005?'<0.1%':(round(x*1000+1e-9)/10).toFixed(1)+'%';
  const beta=b=>(b/100).toFixed(2);
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const valid=(x,lo,hi,d)=>Number.isInteger(x)&&x>=lo&&x<=hi?x:d;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let race, geo, lastScene, lastWidth, lastLead, lastStage, animation=0, playing=false, drag=null;
  let lastN=0,lastB=-1,lastProfile;
  const hash=scene=>'#luce/'+scene+'/'+beta(s.b)+'/'+(s.lead+1)+'/'+s.u+'/'+s.v+'/'+Number(s.grouped)+'/'+s.n+
    (s.average?'/all':s.scope!=='all'?'/race':'')+(s.scope==='all'?'':'/'+s.scope);
  function applyState(data){
    const d=data||{};
    Object.assign(s,{
      scene:scenes.includes(d.scene)?d.scene:defaults.scene,
      b:valid(d.b,0,m.maximum,defaults.b),lead:valid(d.lead,0,7,defaults.lead),
      u:valid(d.u,0,799,defaults.u),v:valid(d.v,0,799,defaults.v),
      grouped:d.grouped===true,n:m.sizes.includes(d.n)?d.n:defaults.n,average:d.average===true,
      scope:['cycle','pair'].includes(d.scope)?d.scope:'all',
    });
  }
  function say(){
    put('voice',[names[scenes.indexOf(s.scene)],el('value').textContent,el('now').textContent,
        ...(s.scene==='swap'?[el('track').textContent.replaceAll('→',' to ')]:[]),
        ...(s.scene==='pairs'?['Labels '+el('first').textContent+' and '+el('second').textContent]:[]),
        ...(s.scene==='scale'?[el('focus').querySelector('[aria-pressed=true]').textContent,el('what').textContent]:[]),
        el('key-a').textContent+' '+el('val-a').textContent,el('key-b').textContent+' '+el('val-b').textContent].join('. '));
  }
  function commit(push=false) {
    say();
    if(inline){host.save({...s});return}
    const route=hash(s.scene);
    if(location.hash===route)return;
    const within=location.hash==='#luce'||location.hash.startsWith('#luce/');
    history[push||!within?'pushState':'replaceState'](null,'',route);
  }
  function openFromUrl(){
    if(inline)return;
    stop();
    if(location.hash!=='#luce'&&!location.hash.startsWith('#luce/'))return;
    const [,scene,b,lead,u,v,g,n,mode,scope]=location.hash.split('/');
    if(b!==undefined){
      applyState({scene,b:/^\d{1,2}(?:\.\d{1,2})?$/.test(b)?round(Number(b)*100):NaN,
        lead:Number(lead)-1,u:Number(u),v:Number(v),grouped:g==='1',n:Number(n),average:mode==='all',scope});
    }else s.scene=scenes.includes(scene)?scene:'swap';
    render();
    root.scrollIntoView({block:'start'});
  }

  function figures(a,v,b,w) {
    put('key-a',a);put('val-a',v);put('key-b',b);put('val-b',w);
  }
  function text(what,now,description) {
    put('what',what);put('now',now);plot.setAttribute('aria-label',description);
  }
  function caption(labels) {
    const row=el('caption');
    row.replaceChildren();
    for(const [tag,value,kind,definition] of labels){
      const node=document.createElement(tag);node.textContent=value;node.className=kind||'';
      if(definition){
        node.type='button';
        node.classList.add('lc-def','cursor-interaction');
        node.dataset.tooltip=definition;
      }
      row.append(node);
    }
  }
  function cellHint(r,i,j,law) {
    if(i===j)return 'Label '+(i+1)+' paired with itself. The eight dotted diagonal cells always match, even if every label is in its own loop.';
    const labels='Labels '+(i+1)+' and '+(j+1);
    const same=r.group[i]===r.group[j];
    if(law)return labels+' share a cycle with probability '+pct(law.pairs[i][j])+
      ' at β = '+beta(r.b)+'. The more a cell stands out, the higher the chance. The whole grid averages '+pct(law.mean)+'.';
    return labels+(same?' belong to the same loop of '+r.cycles[r.group[i]].length+' labels.':
      ' belong to different loops.')+' Switch to All orders to see how often they meet.';
  }
  function explainMarks(r){
    if(s.scene==='path'){
      el('clocks').dataset.tooltip='Each clock rings after a random wait. The first to ring wins. Taking logs keeps the same order and makes the paths straight as bias changes.';
      el('height').dataset.tooltip='Read down the cursor, winner first. Higher means an earlier finish. Height shows rescaled log time. Side numbers identify the clocks.';
      el('count').dataset.tooltip='Blue counts labels in the longest loop. The dashed line counts pairs where the larger label finishes first.';
      for(const area of plot.querySelectorAll('[data-axis]'))area.dataset.tooltip=el(area.dataset.axis).dataset.tooltip;
      for(const line of plot.querySelectorAll('[data-trace]')){
        const i=Number(line.dataset.trace);
        line.dataset.tooltip='Clock '+(i+1)+' at the cursor (β = '+beta(r.b)+') · place '+(r.rank[i]+1)+' of 8 · log time '+(r.time[i]/800).toFixed(3).replace('-','−')+'.';
      }
    }
    if(s.scene==='path'||s.scene==='scale'){
      for(const marker of plot.querySelectorAll('[data-event]')){
        const e=m.events.find(e=>e.b===Number(marker.dataset.event));
        marker.dataset.tooltip='At β = '+beta(e.b)+', '+e.pairs.map(([a,b])=>(a+1)+' passes '+(b+1)).join(' and ')+'.';
      }
    }
    if(s.scene==='pairs'){
      for(const cell of plot.querySelectorAll('[data-pair]')){
        const [i,j]=cell.dataset.pair.split('-').map(Number);
        cell.dataset.tooltip=cellHint(r,i-1,j-1,geo.law);
      }
    }
  }
  function updateButtons(r,point){
    const index=scenes.indexOf(s.scene), change=lastScene!==s.scene;
    el('panel').dataset.scene=s.scene;
    el('panel').setAttribute('aria-labelledby',tabs[index].id);
    for(const [i,tab] of tabs.entries()){
      tab.setAttribute('aria-selected',String(i===index));
      if(!inline)tab.tabIndex=i===index?0:-1;
    }
    for(const bar of root.querySelectorAll('[data-tool]'))bar.hidden=bar.dataset.tool!==s.scene;
    root.querySelector('.lc-draw').hidden=s.scene!=='pairs';
    el('mode').hidden=s.scene!=='pairs';
    el('what').hidden=s.scene==='pairs'||s.scene==='path';
    el('now').hidden=s.scene==='pairs';
    el('match').hidden=s.scene!=='pairs';
    el('clocks').hidden=el('axes').hidden=s.scene!=='path';
    const compare=s.scene==='scale';
    el('moments').hidden=s.scene!=='path'&&!compare;
    el('focus').hidden=el('key').hidden=!compare;
    el('caption').hidden=compare;
    const [a,b]=m.picked(s);
    put('cycle','Cycle of '+(s.lead+1));
    put('pair','Pair '+(a+1)+' & '+(b+1));
    for(const button of el('focus').children)button.setAttribute('aria-pressed',String(s.scope===button.dataset.scope));
    el('caption').classList.toggle('lc-probability',s.scene==='pairs'&&s.average);
    if(inline){
      put('heading',['Can one swap double the longest cycle?','When do the clocks trade places?',
        'Will two labels share a cycle?',s.scope==='pair'?'How often do these labels meet?':
        s.scope==='cycle'?'How big is this label’s cycle?':'How typical was this race?'][index]);
    }else{
      if(change)el('method').open=false;
      const next=(index+1)%4;
      const historyNext=!next&&root.dataset.luce==='home';
      el('onward').href=historyNext?'#history':hash(scenes[next]);
      put('onward',historyNext?'Next · The missing branch ↓':next?'Next · '+names[next]+' →':'Back to the eight clocks ↺');
      el('link').href=hash(s.scene);
    }
    const key=m.stage(s.b);
    const icons=[
      draw.cycles(r,128,68,s.lead,true),
      draw.crossings(r,128,true).s,
      draw.pairs(r,128,s,true).s,
      draw.compare(r,128,s,point,true).s
    ];
    const info=[
      'Label '+(s.lead+1)+' → '+(r.rank[s.lead]+1),
      (8-r.inv)+'/8 swaps',
      s.scope==='pair'?(a+1)+' & '+(b+1):s.average?'All orders':r.count+'/64 pairs',
      point?pct(point[0]).replace('.0%','%')+' mean':s.scope==='all'?'All pairs':el(s.scope).textContent
    ];
    details.forEach((node,i)=>{if(node.textContent!==info[i])node.textContent=info[i]});
    icons.forEach((markup,i)=>{if(markup!==thumbs[i].__picture){thumbs[i].innerHTML=markup;thumbs[i].__picture=markup}});
    el('prev').disabled=key===0;
    el('next').disabled=key>=m.events.length;
    put('next',compare?'Next swap →':'Next →');
    put('action',compare||s.scene==='path'?(playing?'Pause':s.b>=m.maximum?'Replay race':'Play race'):
      s.scene==='pairs'&&s.average?(s.b?'Try zero bias':'Set β = 1.70'):
      s.b<100?'Swap 1 and 8 →':s.b<272?'← Swap back':'First swap ↺');
  }

  function render() {
    closeHint();
    const r=race=m.race(s.b);
    const tight=inline||compact.matches;
    const scene=s.scene, i=m.stage(s.b), k=m.scaled(s.b);
    let point=null;
    // At eight labels the exact mean also drives the preview on the other
    // tabs. Avoid running a large Monte Carlo batch for an inactive tab.
    if(scene==='scale'||s.n===8){
      if(lastN!==s.n||lastB!==s.b){
        lastProfile=m.profile(s.n,s.b);lastN=s.n;lastB=s.b;
      }
      point=m.measure(lastProfile,s);
    }
    updateButtons(r,point);
    const w=round(plot.getBoundingClientRect().width);
    if(!w)return;
    const x=m.x(s.b);
    put('axis',scene==='scale'?'Bias for the eight clocks':'Bias toward lower labels');
    put('value','β = '+beta(s.b));
    control.value=round(x*max);
    control.setAttribute('aria-valuetext','Bias '+beta(s.b));
    const tie=m.events.find(e=>e.b===s.b);
    const order=r.order.map(i=>i+1).join(' ');
    if(scene==='swap'){
      const keep=scene===lastScene&&lastWidth===w&&lastLead===s.lead&&lastStage===i;
      geo=draw.one(r,w,s.lead,tight,keep);
      const cycle=r.cycles[r.group[s.lead]], idx=cycle.indexOf(s.lead);
      const trace=[...cycle.slice(idx),...cycle.slice(0,idx),s.lead].map(k=>k+1);
      el('follow').value=s.lead;
      const fixed=cycle.length===1;
      el('step').disabled=fixed;
      put('step',fixed?'Fixed point':'Step →');
      el('step').setAttribute('aria-label',fixed?'Label '+trace[0]+' is fixed':'Follow '+trace[0]+' to '+trace[1]);
      put('track',trace.join('→'));
      text('Label → finish rank',r.inv+' out-of-order '+(r.inv===1?'pair':'pairs'),
        'Finishing order '+order+'. Cycles '+r.cycles.map(c=>c.concat(c[0]).map(i=>i+1).join(' to ')).join('. '));
      caption([['span','Order   '+order],['strong',tie?'Tie · lower label first':(r.rank[0]<r.rank[7]?'1 before 8':'8 before 1')]]);
      figures('Longest cycle',r.lengths[0]+' of 8','Number of cycles',r.lengths.length);
    }else if(scene==='path'){
      geo=draw.crossings(r,w,false,false,tight);
      el('count').style.top=geo.divider+'px';
      text('Eight log clocks',(8-r.inv)+' of 8 swaps',
        'Clock order '+order+'. '+(8-r.inv)+' swaps completed across '+i+' crossing times. Longest cycle '+r.lengths[0]+'.');
      caption([['button','Longest cycle · '+r.lengths[0],'lc-key',
        'Follow a label to its finishing rank, then repeat until you return. The longest loop here has '+r.lengths[0]+(r.lengths[0]===1?' label.':' labels.')],
        ['button','Out-of-order pairs · '+r.inv,'lc-key lc-other',
        'Count each pair where the larger label finishes first. '+(r.inv?'Each swap removes one such pair.':'All eight labels now finish in order.')]]);
      figures('Cycle lengths',r.lengths.length===8?'8 singles':r.lengths.join(' · '),'Next crossing',i===m.events.length?'Frozen':'β = '+m.events[i].b/100);
    }else if(scene==='pairs'){
      geo=draw.pairs(r,w,s,false);
      const {a,b}=geo, same=r.group[a]===r.group[b];
      el('u').value=s.u;el('v').value=s.v;
      put('first',a+1);put('second',b+1);
      for(const [key,v] of [['u',a],['v',b]])el(key).setAttribute('aria-valuetext','Label '+(v+1));
      el('single').setAttribute('aria-pressed',String(!s.average));
      el('all').setAttribute('aria-pressed',String(s.average));
      el('group').hidden=s.average;
      put('group',s.grouped?'Use label order':'Group by cycle');
      el('group').setAttribute('aria-pressed',String(s.grouped));
      const chance=pct(m.law(s.b).pairs[a][b]);
      put('cell','Labels '+(a+1)+' & '+(b+1));
      put('counterpart',a===b?'Same label · always together':s.average?
        (same?'Together in this race':'Apart in this race'):chance+' across all orders');
      if(s.average){
        text('All orders',chance+' match',
          'Over all 40,320 weighted orders, labels '+(a+1)+' and '+(b+1)+' share a cycle with probability '+chance+
          '. The mean across all 64 pairs is '+pct(geo.law.mean)+'.');
        const column=s.scope==='cycle'?geo.law.pairs[s.lead].reduce((x,y)=>x+y,0)/8:null;
        put('draw-count',column===null?'40,320 weighted orders':'Column '+(s.lead+1)+' · '+pct(column));
        el('draw-count').dataset.tooltip=column===null?
          'Eight labels can finish in 8! = 40,320 orders. Each order counts according to its probability at this bias. At zero bias they count equally.':
          'The average down column '+(s.lead+1)+' is the chance a random label shares that label’s cycle, averaged over all orders.';
        caption([['span','0%'],['span','50%'],['span','100%']]);
        figures('All 64 pairs',pct(geo.law.mean),'Labels '+(a+1)+' and '+(b+1),chance);
      }else{
        text('Independent draws',same?'Same cycle':'Different cycles',
          'Out of 64 ordered pairs '+r.count+' share a cycle. Labels '+(a+1)+' and '+(b+1)+(same?' share a cycle.':' are in different cycles.'));
        put('draw-count',r.count+' of 64 pairs match');
        el('draw-count').dataset.tooltip='A loop of length L fills L × L cells. Here '+r.lengths.map(l=>l+'²').join(' + ')+' = '+r.count+' of the 64 cells match, counting the diagonal.';
        caption([['button','Filled · same cycle','', 'Each loop fills one square when you group the labels. Empty cells join labels from different loops.'],
          ['button','Dot · same label','', 'The diagonal pairs each label with itself. Those eight cells always match.']]);
        figures('Match probability',pct(r.count/64),'Effective cycles',(64/r.count).toFixed(2));
      }
      put('match',el('now').textContent);
      el('match').dataset.tooltip=cellHint(r,a,b,geo.law);
    }else {
      const [a,b]=m.picked(s);
      const [count,total]=m.observed(r,s);
      const observed=count/total, exact=s.n===8;
      const showLimit=!exact&&s.scope==='all';
      const what=s.scope==='pair'?(a===b?'Same label · always together':count?'Same cycle':'Different cycles'):
        s.scope==='cycle'?'Cycle of '+(s.lead+1):i===5?'Eight singletons':i===1?'One 8-cycle':i===0?'Two 4-cycles':'Cycle lengths · '+r.lengths.join(', ');
      const now=s.scope==='pair'?'Labels '+(a+1)+' & '+(b+1):count+'/'+total+(s.scope==='cycle'?' labels':' pairs match');
      geo=draw.compare(r,w,s,point,false,tight);
      for(const button of el('sizes').querySelectorAll('button'))button.setAttribute('aria-pressed',String(Number(button.dataset.n)===s.n));
      put('scaled',(exact?'':'β('+s.n+') = '+(k*Math.sqrt(s.n)).toFixed(2)+' · ')+'κ = '+k.toFixed(3));
      text(what,now,'At bias '+beta(s.b)+', the eight clocks have cycle lengths '+r.lengths.join(', ')+
        '. '+what+'. '+now+'. The dashed line gives '+pct(observed)+'. With '+s.n+' labels the '+
        (exact?'weighted mean':'simulated mean')+' is '+pct(point[0])+'.'+
        (showLimit?' The proposed limit for all pairs is '+pct(m.conditional(k))+'.':''));
      el('orders').disabled=!exact;
      put('orders-label',exact?'All 40,320 orders →':'256 races · ±1 SE');
      put('example-label',s.scope==='cycle'?'This cycle →':exact?'This race →':'8 clocks →');
      put('orders-number',pct(point[0]));put('example-number',pct(observed));
      el('orders').setAttribute('aria-label',pct(point[0])+'. '+(exact?'Open the weighted grid in Pick a pair':'256 simulated races with one standard error'));
      el('example-grid').setAttribute('aria-label',pct(observed)+'. '+(s.scope==='cycle'?'Follow this cycle in One swap':'Inspect this race in Pick a pair'));
      el('limit').hidden=!showLimit;
      if(showLimit)put('limit','Proposed limit '+pct(m.conditional(k)));
      figures(exact?'Weighted mean':'Mean · '+s.n+' labels',pct(point[0]),'Our 8 clocks',pct(observed));
    }
    plot.setAttribute('viewBox','0 0 '+w+' '+geo.h);
    plot.style.height=geo.h+'px';
    if(geo.keepRings)plot.lastElementChild.innerHTML=geo.s;
    else plot.innerHTML=geo.s;
    explainMarks(r);
    if(scene==='swap'&&lastScene===scene&&!reduced.matches&&i+lastStage===1){
      for(const p of plot.querySelectorAll('[data-label]')){
        if(![1,8].includes(+p.dataset.label))continue;
        const d=p.getTotalLength();
        p.animate([{strokeDasharray:d+' '+d,strokeDashoffset:d},{strokeDasharray:d+' '+d,strokeDashoffset:0}],
          {duration:350,easing:'ease-out'});
      }
    }
    if(!inline)luceReading({el,put,root,home,pct},s,m,r,geo,point);
    lastScene=scene;lastStage=i;lastWidth=w;lastLead=s.lead;
  }

  function stop() {
    cancelAnimationFrame(animation);animation=0;
    if(playing)put('action',s.b>=m.maximum?'Replay race':'Play race');
    playing=false;
  }
  function move(b){
    stop();s.b=clamp(b,0,m.maximum);render();
  }
  function run(until,duration,sweep=false) {
    stop();
    if(!sweep && reduced.matches){move(until);commit();return}
    const from=m.x(s.b), to=m.x(until), start=performance.now();
    playing=sweep;
    let last=0;
    const tick=time=>{
      const fraction=clamp((time-start)/duration,0,1);
      if((time-last>=24 || fraction===1)){
        const q=sweep?fraction:fraction*fraction*(3-2*fraction);
        s.b=clamp(m.fromX(from+(to-from)*q),0,m.maximum);
        render();last=time;
      }
      if(fraction<1)animation=requestAnimationFrame(tick);
      else{stop();commit()}
    };
    animation=requestAnimationFrame(tick);
  }
  function select(index){
    if(s.scene===scenes[index])return;
    if(playing || animation){stop();commit()}
    if(!inline&&root.dataset.luce==='page'&&!location.hash)history.replaceState(null,'',hash(s.scene));
    s.scene=scenes[index];render();commit(true);
    if(!inline && root.getBoundingClientRect().top < -150)root.scrollIntoView();
  }
  // As on the research agenda, Chromium can drop the click right after
  // a fast swipe. Only repeat idempotent selections on a stationary tap.
  function choice(button,choose){
    let tap;
    button.onclick=choose;
    button.onpointerdown=e=>{tap=e.pointerType==='touch'&&e.isPrimary?e:null};
    button.onpointercancel=()=>{tap=null};
    button.onpointerup=e=>{
      if(tap&&tap.pointerId===e.pointerId&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<8)choose();
      tap=null;
    };
  }
  for(const [i,tab] of tabs.entries()){
    choice(tab,()=>select(i));
    tab.onkeydown=e=>{
      const dest={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key];
      if(dest===undefined)return;
      e.preventDefault();select(dest);tabs[dest].focus({preventScroll:true});
    };
  }
  for(const i of m.ids)el('follow').add(new Option(String(i+1),i));
  function follow(i){s.lead=i;s.scope='cycle'}
  el('follow').onchange=()=>{stop();follow(+el('follow').value);render();commit()};
  el('step').onclick=()=>{stop();follow(race.rank[s.lead]);render();commit()};
  control.oninput=()=>move(m.fromX(control.valueAsNumber/max));
  control.onchange=()=>commit();
  control.onkeydown=e=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:100,PageDown:-100}[e.key];
    if(delta===undefined)return;
    e.preventDefault();move(s.b+delta);commit();
  };
  el('prev').onclick=()=>{
    move(m.stages[Math.max(0,m.stage(s.b)-1)].b);commit();
  };
  el('next').onclick=()=>{
    const event=m.events.find(e=>e.b>s.b);
    if(event){move(event.b);commit()}
  };
  for(const key of ['u','v']){
    const input=el(key);
    input.oninput=()=>{stop();s[key]=input.valueAsNumber;s.scope='pair';render()};
    input.onchange=()=>commit();
    input.onkeydown=e=>{
      const step={ArrowLeft:-100,ArrowDown:-100,ArrowRight:100,ArrowUp:100}[e.key];
      if(!step)return;
      e.preventDefault();stop();s[key]=clamp(s[key]+step,0,799);s.scope='pair';render();commit();
    };
  }
  el('group').onclick=()=>{
    stop();
    s.grouped=!s.grouped;
    render();commit();
  };
  for(const [button,average] of [['single',false],['all',true]]){
    choice(el(button),()=>{
      if(average===s.average)return;
      stop();s.average=average;render();commit();
    });
  }
  for(const button of el('focus').children)choice(button,()=>{
    if(s.scope===button.dataset.scope)return;
    stop();s.scope=button.dataset.scope;render();commit();
  });
  function inspect(average){
    if(s.scene!=='scale')return;
    if(playing||animation){stop();commit()}
    const cycle=!average&&s.scope==='cycle';
    if(!cycle)s.average=average;
    select(cycle?0:2);
    tabs[cycle?0:2].focus({preventScroll:true});
  }
  choice(el('orders'),()=>inspect(true));
  choice(el('example-grid'),()=>inspect(false));
  const resizeField=n=>{stop();s.n=n;render();commit()};
  for(const b of root.querySelectorAll('[data-n]'))choice(b,()=>{
    if(s.n!==Number(b.dataset.n))resizeField(Number(b.dataset.n));
  });
  tool.onclick=()=>{
    if(s.scene==='pairs'&&s.average){move(s.b?0:170);commit();return}
    if(s.scene==='path'||s.scene==='scale'){
      if(playing){stop();commit();return}
      if(s.b===m.maximum)move(0);
      run(m.maximum,Math.max(1300,13200*(1-m.x(s.b))),true);
      return;
    }
    if(s.b>=272)move(30);
    run(s.b>=100?30:170,1050);
  };
  const bring=(i,to,w)=>{
    let best=s.b,d=Infinity;
    for(let k=0;k<=300;k++){
      const b=m.fromX(k/300),t=m.race(b).time,lo=Math.min(...t),x=14+(w-28)*(t[i]-lo)/(Math.max(...t)-lo),far=Math.abs(x-to)+.06*w*Math.abs(k/300-m.x(s.b));
      if(far<d){d=far;best=b}
    }
    s.b=best;
  };
  function atPoint(e,click=false){
    const rect=plot.getBoundingClientRect(), u=e.clientX-rect.left, v=e.clientY-rect.top;
    if(s.scene==='pairs'){
      // Store the label, not its current slot. An axis reordering or a
      // change of cycle membership must not silently change either draw.
      const pick=t=>{
        const slot=clamp(Math.floor(800*t/geo.side),0,799);
        return geo.axis[Math.floor(slot/100)]*100+slot%100;
      };
      s.u=pick(u-geo.x0);s.v=pick(v-geo.y0);s.scope='pair';
      render();
    }else if(s.scene==='swap'){
      if(click){
        const owner=drag.owner??[...plot.querySelectorAll('[data-owner]')].reduce((b,t)=>{const r=t.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);return d<b.d?{d,o:t.dataset.owner}:b},{d:Infinity}).o;
        if(owner!=null)follow(Number(owner));
      }
      else if(drag.runner)bring(drag.runner.i,drag.runner.x+e.clientX-drag.x-rect.left,rect.width);
      else if(!click)s.b=m.fromX(clamp(drag.bias+(e.clientX-drag.x)/(rect.width-26),0,1));
      render();
    }else if(click && drag.event!=null)move(+drag.event);
    else move(m.fromX(clamp((u-geo.min)/(geo.max-geo.min),0,1)));
  }
  plot.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    stop();
    const near=s.scene!=='swap'?null:[...plot.querySelectorAll('[data-runner]')].map(t=>{const r=t.getBoundingClientRect(),x=r.left+r.width/2;return {i:+t.dataset.runner,x,d:Math.hypot(x-e.clientX,r.top+r.height/2-e.clientY)}}).sort((a,b)=>a.d-b.d)[0];
    drag={runner:near&&near.d<18?near:null,x:e.clientX,y:e.clientY,bias:m.x(s.b),active:false,id:e.pointerId,
      owner:e.target.dataset.owner,event:e.target.dataset.event};
    plot.setPointerCapture(e.pointerId);
  };
  plot.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
    if(!drag.active && (Math.max(dx,dy)<4 || (e.pointerType==='touch'&&dy>dx)))return;
    drag.active=true;atPoint(e);
  };
  plot.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
    if(drag.active||Math.max(dx,dy)<8){atPoint(e,!drag.active);commit()}
    drag=null;
  };
  plot.onlostpointercapture=()=>{drag=null};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&animation){stop();commit()}});
  new IntersectionObserver(entries=>{
    if(animation&&!entries[0].isIntersecting){stop();commit()}
  }).observe(root);
  new ResizeObserver(()=>{
    if(round(plot.getBoundingClientRect().width)!==lastWidth)render();
  }).observe(plot);
  if(!inline)compact.addEventListener('change',()=>{lastWidth=0;render()});
  if(inline)host.receive(data=>{stop();applyState(data);render()});
  else window.addEventListener('hashchange',openFromUrl);
  render();
  // The research map and agenda above this section change the document
  // height as they initialize. Scroll after their initial layout.
  if(!inline && document.readyState==='loading')
    document.addEventListener('DOMContentLoaded',openFromUrl,{once:true});
  else openFromUrl();
}

// Hover, keyboard focus and tap all expose the same definitions on the site.
// The conversation preview has its own data-tooltip renderer.
function luceHints(root) {
  'use strict';
  const instrument=root.querySelector('.lc-instrument');
  const tip=document.createElement('div');
  tip.id='lc-tip';
  tip.setAttribute('role','tooltip');
  tip.hidden=true;
  instrument.append(tip);
  let current=null, pinned=false, timer=0;
  const find=e=>e.target.closest('[data-tooltip]');
  function close(){
    clearTimeout(timer);
    if(current)current.removeAttribute('aria-describedby');
    tip.hidden=true;current=null;pinned=false;
  }
  function show(target,event){
    clearTimeout(timer);
    if(!target || !target.isConnected || !target.dataset.tooltip)return;
    if(current!==target)close();
    current=target;
    tip.textContent=target.dataset.tooltip;
    tip.hidden=false;
    target.setAttribute('aria-describedby',tip.id);
    const frame=instrument.getBoundingClientRect(), b=target.getBoundingClientRect();
    const mark=event&&target.closest('svg');
    // Let the pointer move from cell to cell even if a hint covers a neighbor.
    tip.style.pointerEvents=mark?'none':'auto';
    const x=mark?event.clientX:b.left+b.width/2;
    const above=mark?event.clientY:b.top, below=mark?event.clientY:b.bottom;
    const w=tip.offsetWidth, h=tip.offsetHeight;
    const beside=!mark&&frame.right-b.right>w+24&&target.classList.contains('lc-def');
    const left=beside?b.right-frame.left+13:x-frame.left-w/2;
    const y=beside?Math.min(innerHeight-h-5,Math.max(5,(above+below-h)/2)):
      above-h-10>=4?above-h-9:below+9;
    tip.style.left=(Math.round(Math.max(4,Math.min(frame.width-w-6,left)))-instrument.clientLeft)+'px';
    tip.style.top=(Math.round(y-frame.top)-instrument.clientTop)+'px';
  }
  function leave(){
    if(!pinned){clearTimeout(timer);timer=setTimeout(close,110)}
  }
  instrument.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch'||e.buttons||pinned)return;
    const target=find(e);
    if(target&&target!==current)show(target,e);
  });
  instrument.addEventListener('pointerout',e=>{
    if(current&&find(e)===current&&!current.contains(e.relatedTarget))leave();
  });
  tip.addEventListener('pointerenter',()=>clearTimeout(timer));
  tip.addEventListener('pointerleave',leave);
  instrument.addEventListener('focusin',e=>{
    const target=find(e);
    if(target?.matches(':focus-visible'))show(target);
  });
  instrument.addEventListener('focusout',e=>{if(current===find(e))close()});
  instrument.addEventListener('click',e=>{
    const target=find(e);
    if(!target?.matches('button'))return;
    if(pinned&&target===current){close();return}
    show(target);
    pinned=true;
  });
  document.addEventListener('pointerdown',e=>{
    if(current && !tip.contains(e.target) && (!current.contains(e.target)||e.target.closest('svg')))close();
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  window.addEventListener('resize',close);
  return close;
}

// Editorial copy for the site. The compact demonstration uses the same
// four drawings and calculations without the surrounding reading notes.
function luceReading({el,put,root,home,pct},state,m,r,geometry,point) {
  const {scene,n,b,lead,scope}=state;
  const index=m.stage(b);
  const previous=m.events[index-1], next=m.events[index];
  const steps=r.lengths.join(' + ');
  const order=r.order.map(i=>i+1).join(', ');
  const [a,c]=m.picked(state).map(i=>i+1);
  const swap=event=>event.pairs.map(([i,j])=>(i+1)+' passes '+(j+1)).join(' and ');
  const many=n>8;
  const pair=scope==='pair', cycle=scope==='cycle';
  const hint={
    swap:['One constructed race','Can one swap double the longest cycle?',
      r.rank[lead]===lead?'This label finished in its own place. It points straight back to itself. Slide the bias back to see when that changes.':
        'Press Step to follow a label to its finishing place. That place becomes your next label. Trace the loop, then pull 1 past 8 on the line of finish times and watch the two copper arrows.',
      'How does a ranking turn into a cycle?',
      '#map/cycles-variation/cycles/question','Map · Sorting and cycles'],
    path:['Hold the clocks fixed','Does every swap shorten a loop?',
      'Read down the vertical line to see who finishes first, second and so on. When two clocks cross, their places switch. Watch what happens to the two counts below.',
      'Why can each pair cross only once?',
      '#agenda/probability','Agenda · Try a race with 36 clocks'],
    pairs:[state.average?'Fixed labels · random ranking':'Two independent draws',
      state.average?'Which labels stay together most often?':'What are the chances of landing in the same loop?',
      state.average?'Pick a column and a row. The more a square stands out, the more often its two labels share a cycle. Dots mark the diagonal, where each label is paired with itself. Try zero bias and watch the other squares.':
        'Pick a column and a row. A colored square means the labels share a cycle in this race. Group them by cycle to see the loops as blocks, or choose All orders to compare races.',
      'What does this have in common with the six-pair puzzle?',
      '#map/collision/participation/question','Map · Why repeats measure balance'],
    scale:[many?'Eight clocks · larger races':'Eight clocks · all possible orders',
      pair?'How often do these labels meet?':cycle?'How big is this label’s cycle?':'Why does this race jump?',
      pair&&a===c?'Both choices point to label '+a+'. The blue and copper lines coincide at 100% because every diagonal square is filled in every race.':
      pair?'The dashed line is at 100% when '+a+' and '+c+' share a cycle and zero when they are apart. The blue curve asks how often they meet across races.':
      cycle?'Follow label '+(lead+1)+' in One swap. The dashed line shows the fraction of labels in its loop. The blue curve averages that fraction over races.':
      'Look straight down from a crossing. The dashed line counts the share of squares filled in Pick a pair. Between swaps, the order stays fixed and so does the grid.',
      'How do the clocks, grid and curves fit together?',
      '#map/cycles-window/cycles/question','Map · The critical window']
  }[scene];
  const [kind,question,prompt,summary,link,label]=hint;
  put('kind',kind);put('question',question);put('prompt',prompt);put('summary',summary);
  el('related').href=home+link;put('related',label+' ↑');
  for(const node of root.querySelectorAll('[data-note]')) node.hidden=node.dataset.note!==scene;
  let observation, heading, insight;
  if(scene==='swap'){
    observation=index===0?'Clock 8 finishes fourth and clock 1 finishes fifth. They belong to different loops. What will happen if they exchange places?':
      index===1?'Clock 1 has overtaken clock 8. The order is one pair closer to sorted, yet the longest cycle has grown from four labels to eight.':
      index===5?'All eight labels finish in their own places. Each loop has length one. The order stays fixed for every larger bias.':
      'All eight labels are still here. The cycle lengths are now '+steps+'. Select a number to trace its loop, or replay the first swap.';
    heading='Cut and rejoin';
    insight='A swap joins two different cycles. Inside one cycle, the same operation splits it in two.';
    put('example','The finishing order here is '+order+'. Label '+(lead+1)+' finishes in place '+(r.rank[lead]+1)+'. Follow the arrows back to '+(lead+1)+'.');
  }else if(scene==='path'){
    observation=previous?'At β = '+previous.b/100+', '+swap(previous)+'. '+(previous.pairs.length===2?'The two swaps happen together. ':'')+(index===1?'The four-cycles join to make one eight-cycle.':index===5?'Every loop now has length one.':'The new lengths are '+r.lengths.join(', ')+'.'):
      'The first crossing is at β = 1. Clock 1 passes clock 8, joining the two four-cycles. The next two swaps will break that loop into three.';
    heading=next?'Next crossing':'The frozen order';
    insight=next?'Clock '+swap(next)+'. Will the longest cycle grow, shrink or stay the same?':
      'Every label now finishes in its own place. No pair can change order again.';
  }else if(scene==='pairs'&&state.average){
    const same=r.group[geometry.a]===r.group[geometry.b];
    const chance=pct(geometry.law.pairs[geometry.a][geometry.b]);
    observation=a===c?'A label always shares a cycle with itself. That is why all eight diagonal cells stay at 100% regardless of the bias.':
        b===0?'Without bias, each pair of distinct labels shares a cycle half the time. The diagonal always matches, raising the average over the grid to 9/16.':
        'In our example, '+a+' and '+c+(same?' share a cycle.':' are in different cycles.')+
        ' In a random race at the same bias, they share a cycle with probability '+chance+'.';
    heading='One square or the whole grid?';
    insight='One cell fixes both labels and varies the race. The average of all 64 cells lets both labels vary too. Compare the two by switching between Pair and All pairs in Many races.';
    put('count-proof','This race has '+r.count+' matching pairs out of 64. Weighting all orders gives an average of '+pct(geometry.law.mean)+'. Taking the mean over the grid gives the same answer because both sums are finite.');
  }else if(scene==='pairs'){
    const same=r.group[geometry.a]===r.group[geometry.b];
    observation=(a===c?'You drew the same label twice.':a+' and '+c+(same?' belong to the same cycle.':' belong to different cycles.'))+
      (index===0?(state.grouped?' The two 4 × 4 squares cover half the grid.':' Group the labels to see two 4 × 4 squares.')+' Swapping 1 and 8 fills both empty rectangles.':
      index===1?' The loops have joined. All 64 pairs now match, including the eight diagonal pairs.':
      ' Grouping by cycle reveals one square per loop. A loop twice as long fills four times as many squares.');
    heading='Back to the six-pair puzzle';
    insight='There we counted matching tiles. Here we count matching cycles. Divide one by the match probability to get the effective count in either puzzle.';
    put('count-proof','In this race, '+r.lengths.map(l=>l+'²').join(' + ')+' = '+r.count+'. The chance of a match is '+r.count+'/64. Its reciprocal, '+(64/r.count).toFixed(2)+', is the effective number of cycles.');
  }else{
    const [hits,total]=m.observed(r,state);
    const measured=pct(hits/total);
    const count=lengths=>lengths.map(l=>l+'²').join(' + ');
    const detail=pair?(a===c?'A label always shares its own cycle. Try two different labels in Pick a pair.':
      'In this race, '+a+' and '+c+(hits?' share one loop.':' are in different loops.')):
      cycle?'The loop containing '+(lead+1)+' holds '+hits+' of the eight labels ('+measured+').':
      'Our loops fill '+(r.lengths.length===1?'all 64 squares':count(r.lengths)+' = '+r.count+' of 64 squares')+' ('+measured+').';
    observation=detail+' '+(many?'The blue curve averages 256 races with '+n+' labels at the same scaled bias, giving '+pct(point[0])+'.':
      'The blue curve weights all 40,320 finish orders at this bias, giving '+pct(point[0])+'.');
    if(many){
      heading='What changes with size?';
      insight='The copper line keeps the original eight clocks. '+
        (scope==='all'?'The dotted curve gives the proposed limit of '+pct(m.conditional(m.scaled(b)))+' for the mean over all pairs.':
          'The named labels keep their numbers in the larger races. The prediction for all pairs does not apply here.');
    }else if(next){
      const after=m.stages[index+1], [v,t]=m.observed(after,state);
      heading='Next crossing · β = '+next.b/100;
      const result=pair?(hits===v?'The answer for this pair stays the same.':v?'These two labels join the same loop.':'These two labels separate.'):
        cycle?'The loop of '+(lead+1)+(hits===v?' stays at ':' changes to ')+v+' of 8 labels.':
        (index===0?'The two loops join.':after.lengths.length===8?'All loops become singletons.':'The loop lengths become '+after.lengths.join(', ')+'.')+
        ' Now '+v+' of '+t+' pairs match ('+pct(v/t)+').';
      insight='Clock '+swap(next)+'. '+result;
    }else{
      heading='The order has frozen';
      insight='Each label now points to itself. The eight diagonal squares still match, so the whole grid bottoms out at 8/64.';
    }
    put('sample-note',many?'At the current setting β = '+(m.scaled(b)*Math.sqrt(n)).toFixed(2)+' for '+n+' labels. The estimated standard error is '+(point[1]*100).toFixed(2)+' percentage points.':
      'The mean here uses all orders. At zero bias, distinct labels share a cycle with probability ½. Sampling with replacement includes diagonal pairs and raises the overall mean to 9/16.');
  }
  put('explain',observation);put('take',heading);put('message',insight);
}

startLuce({"8":[{"b":0,"all":[0.5625,0],"cycle":[[0.5625,0],[0.5625,0],[0.5625,0],[0.5625,0],[0.5625,0],[0.5625,0],[0.5625,0],[0.5625,0]],"pair":[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5]},{"b":9,"all":[0.5599701763,0],"cycle":[[0.55903081601,0],[0.55992632226,0],[0.56062600334,0],[0.56109134343,0],[0.56125435171,0],[0.56098103696,0],[0.5599469917,0],[0.55690454501,0]],"pair":[0.49988694628,0.49952047083,0.49883987593,0.49773834357,0.49600483912,0.49312586717,0.48713018521,0.49987314986,0.4994517501,0.49863937088,0.49724504407,0.49480280655,0.48951151035,0.49985250078,0.4993449825,0.49830759004,0.49632519214,0.49178414058,0.49981958112,0.49916344937,0.49767058582,0.49393300431,0.49976126197,0.49879961909,0.49593165454,0.49963605446,0.49773005668,0.49921580839]},{"b":18,"all":[0.5573032862,0],"cycle":[[0.55539234462,0],[0.5572401399,0],[0.55865697141,0],[0.55958288469,0],[0.55989712153,0],[0.55934306017,0],[0.55726742581,0],[0.55104634143,0]],"pair":[0.4997476294,0.49895024763,0.49750698881,0.49522437942,0.49170202834,0.4859410584,0.47406642497,0.49972667372,0.49883752127,0.49715712961,0.49431839554,0.48939568584,0.47873808381,0.49969097739,0.49864374744,0.49652876366,0.49250638559,0.48320897584,0.49962911362,0.49829011028,0.4952422368,0.48746612937,0.49951237534,0.4975368465,0.49147338026,0.49924613218,0.49514667604,0.49827106116]},{"b":27,"all":[0.55450075288,0],"cycle":[[0.55158728403,0],[0.55444165642,0],[0.55659193576,0],[0.55797415446,0],[0.55842831516,0],[0.5575838867,0],[0.55445398184,0],[0.54494480868,0]],"pair":[0.49958044162,0.49828606192,0.49599825873,0.49245624321,0.4870899404,0.47844415385,0.46084317254,0.49956008023,0.49815603169,0.49555007384,0.49121173227,0.48376362853,0.46771126318,0.49951494074,0.49789336376,0.49465398167,0.48852445328,0.47430260448,0.49942738662,0.49737343979,0.49269919549,0.48062398262,0.49925115808,0.49620305455,0.48664524119,0.4988280025,0.49226283889,0.49716936653]},{"b":37,"all":[0.55123006095,0],"cycle":[[0.54716806903,0],[0.55120117392,0],[0.55418402134,0],[0.55606873001,0],[0.5566655373,0],[0.55548473017,0],[0.5511630078,0],[0.53790521807,0]],"pair":[0.49935998612,0.49743390903,0.49411199152,0.48908041298,0.48160176568,0.46974972273,0.44600676417,0.4993507128,0.49731805799,0.49361365024,0.48753868299,0.47722622431,0.45520207689,0.49930159878,0.49699802371,0.49244658393,0.48388690044,0.46405444204,0.49918847309,0.49629599951,0.4897201091,0.47261361009,0.49894371463,0.49462664337,0.48087338037,0.49832704303,0.48872405157,0.49576741944]},{"b":48,"all":[0.54744550397,0],"cycle":[[0.54208047047,0],[0.54747871808,0],[0.55139680244,0],[0.55382923208,0],[0.55456772859,0],[0.55299725353,0],[0.54733382632,0],[0.52988000027,0]],"pair":[0.49907265151,0.4963526326,0.49177731817,0.48499994227,0.475123158,0.45974935987,0.42956870135,0.49908993158,0.49629521144,0.49129381795,0.48321653942,0.4696787355,0.44118285725,0.49904422129,0.49593263827,0.48985184149,0.47850059089,0.45240256339,0.4989055222,0.4950284384,0.48623277501,0.46335037012,0.49858091561,0.49276296608,0.47406602632,0.49772691742,0.48445021791,0.49401926582]},{"b":58,"all":[0.54383945461,0],"cycle":[[0.53725624007,0],[0.54395295994,0],[0.54873694187,0],[0.55166302098,0],[0.55251665277,0],[0.55057159391,0],[0.54365649999,0],[0.52236172732,0]],"pair":[0.49876815857,0.4952341431,0.48941467796,0.48095526745,0.46883428263,0.45027238842,0.4145710024,0.49882412316,0.49527033436,0.4890057748,0.47901955719,0.46248238044,0.42825335102,0.49878836393,0.49488512399,0.48732696428,0.47332381413,0.44151300239,0.49862777277,0.49379095294,0.48285054261,0.45456152325,0.49822512329,0.49093712125,0.46749703859,0.49713186157,0.48024400938,0.49225389155]},{"b":69,"all":[0.53969633167,0],"cycle":[[0.53173920581,0],[0.53992148905,0],[0.54567290068,0],[0.54913741681,0],[0.55010264212,0],[0.54772072962,0],[0.53939113764,0],[0.51388513161,0]],"pair":[0.49838273613,0.49384960957,0.48654735398,0.47613663441,0.46148225853,0.43944172919,0.39807332464,0.49849881869,0.49403441042,0.48628388233,0.47409608794,0.45419103592,0.41388494094,0.49848122334,0.49363884212,0.48435060802,0.46730181418,0.42926228955,0.49829697194,0.49232423221,0.47887603958,0.44453910305,0.49780094004,0.48876911594,0.45989475019,0.49641721604,0.47529449423,0.49013215025]},{"b":81,"all":[0.53497356935,0],"cycle":[[0.5254811906,0],[0.53534472337,0],[0.54216643126,0],[0.54621277704,0],[0.54728150253,0],[0.54439092286,0],[0.53447288588,0],[0.50443812124,0]],"pair":[0.49789844091,0.49214896816,0.48309414855,0.4704387902,0.45295238263,0.42717116811,0.3801456262,0.49810281247,0.49255084814,0.48305915918,0.46834503533,0.4446967181,0.39810477285,0.49811315088,0.49215746715,0.48084629409,0.46032357366,0.41563918366,0.49790229912,0.49058350973,0.47421503321,0.43324322669,0.49729359405,0.48619680048,0.45120391009,0.49555905503,0.46954751199,0.48762073843]},{"b":93,"all":[0.53004861691,0],"cycle":[[0.51898783743,0],[0.5305868771,0],[0.53849110534,0],[0.54311311387,0],[0.54426581429,0],[0.54083106609,0],[0.52927999462,0],[0.49483312658,0]],"pair":[0.49734369646,0.49024360701,0.47929749215,0.46428273293,0.44390533551,0.41446611077,0.36236372459,0.49766167025,0.49091933671,0.47955615032,0.46218504867,0.43474163523,0.38228747913,0.4977077402,0.49053786293,0.47705275915,0.45290729854,0.40181790466,0.49746806405,0.48867994702,0.46919611694,0.42163621389,0.49673358453,0.48339251987,0.4421555997,0.49461201937,0.46347983444,0.48492425621]},{"b":105,"all":[0.52493226867,0],"cycle":[[0.51227533221,0],[0.52565450549,0],[0.53464994638,0],[0.53984078905,0],[0.54105725666,0],[0.53704163931,0],[0.52381892708,0],[0.48511975319,0]],"pair":[0.49671465149,0.48812770235,0.47515428946,0.45767283539,0.43436066014,0.40137562019,0.34479689866,0.49717286067,0.48913231994,0.47576275854,0.45560662923,0.42434318052,0.36650364356,0.49726164856,0.48876799817,0.47295044592,0.44504978158,0.38786913378,0.49698952153,0.48659744413,0.46380641485,0.40978467396,0.49611452562,0.48034338485,0.43280702916,0.49356989881,0.45713351064,0.4820631358]},{"b":118,"all":[0.51918703039,0],"cycle":[[0.50477627379,0],[0.52012281108,0],[0.53030600984,0],[0.53610429535,0],[0.53736612367,0],[0.53267958536,0],[0.51761266638,0],[0.47452847762,0]],"pair":[0.49594503645,0.48559190422,0.47027270605,0.45000802815,0.4234875391,0.38682357854,0.32608139782,0.49658628715,0.48701157819,0.47131205718,0.44800149854,0.41260836838,0.34951766277,0.49672816055,0.48666665922,0.46813787751,0.43604604055,0.37269114954,0.49641522434,0.48412171507,0.45754199616,0.39674298243,0.49536985353,0.47675327803,0.4224038889,0.49232776453,0.44999043463,0.47880030483]},{"b":132,"all":[0.51278180833,0],"cycle":[[0.49646229934,0],[0.5139584875,0],[0.52542207614,0],[0.53186259483,0],[0.53314452607,0],[0.52768833229,0],[0.5106127293,0],[0.46310342115,0]],"pair":[0.49500868414,0.48257154709,0.46455809702,0.44118142603,0.41120045812,0.37080693121,0.30637125116,0.49588391439,0.48450083696,0.46610695741,0.43925389094,0.39947351971,0.33144009646,0.4960893967,0.48417178306,0.46250656925,0.42579836526,0.35635503335,0.4957241446,0.48118001997,0.45030171515,0.38254654826,0.49447295518,0.47254616383,0.41095277845,0.4908531213,0.44203964355,0.47512201797]},{"b":146,"all":[0.50617050808,0],"cycle":[[0.48793133789,0],[0.50759368306,0],[0.52033313569,0],[0.52740127699,0],[0.52867234673,0],[0.52240092504,0],[0.50331343526,0],[0.45171792399,0]],"pair":[0.49395571001,0.47924559274,0.45837145662,0.43178194449,0.39836884172,0.35453111135,0.28719604618,0.49510310103,0.48174157881,0.46046032732,0.42993560073,0.38588738789,0.31366575865,0.49537710134,0.48141713449,0.45639411468,0.41501345773,0.34011458354,0.49494910452,0.47793341896,0.44256060665,0.36827694901,0.49346842543,0.46798410544,0.39931773214,0.48923274473,0.43387425411,0.47129806832]},{"b":161,"all":[0.49888252439,0],"cycle":[[0.47858631215,0],[0.50056994375,0],[0.51466448527,0],[0.52238589268,0],[0.52360994505,0],[0.5164205875,0],[0.49519928922,0],[0.43962373945,0]],"pair":[0.49269268368,0.47533854392,0.45122560284,0.42110584641,0.38408898053,0.33692279273,0.26731604711,0.49417303624,0.47849415942,0.45390771808,0.41933794012,0.37091537973,0.29503863274,0.49452368007,0.4781559863,0.44930068539,0.40291520475,0.32290874548,0.49401518746,0.47409825749,0.43373548317,0.35299477103,0.49226290285,0.46270777523,0.38672414409,0.48733301831,0.42494291528,0.46706465988]},{"b":176,"all":[0.49140942061,0],"cycle":[[0.46906864224,0],[0.49335556428,0],[0.50878554061,0],[0.51713691285,0],[0.51827681516,0],[0.51013223809,0],[0.48682669234,0],[0.42769295928,0]],"pair":[0.49128505824,0.47107361873,0.44355575168,0.40984332233,0.36934457573,0.31926212995,0.24818468128,0.49313905081,0.47493011804,0.44682699165,0.40813788259,0.35561139036,0.27691402259,0.49356721718,0.47455357377,0.44164267861,0.39032271818,0.30598546759,0.49296319284,0.46987983394,0.42439755823,0.33780163091,0.49091454329,0.45704224772,0.37407064965,0.48526433133,0.41587405926,0.46271316294]},{"b":192,"all":[0.4832649867,0],"cycle":[[0.45877176615,0],[0.48547546779,0],[0.50229981662,0],[0.51129326924,0],[0.51230271409,0],[0.50311048673,0],[0.47766587474,0],[0.41520049823,0]],"pair":[0.48961915029,0.4661297178,0.43481516182,0.39723792365,0.35321170322,0.30050304785,0.22865742454,0.49191291682,0.4707631037,0.43869011628,0.39557815128,0.33903815569,0.25820214823,0.49242184599,0.47031405583,0.43286193821,0.37643320098,0.28832485733,0.49169854758,0.46494785336,0.4139237884,0.32177585309,0.4893100555,0.4505911352,0.36057987868,0.48287401904,0.4061001732,0.45796365078]},{"b":209,"all":[0.47445243393,0],"cycle":[[0.44772136169,0],[0.47692532105,0],[0.4951873578,0],[0.50482419035,0],[0.50565048256,0],[0.49532927177,0],[0.46773796995,0],[0.40224351629,0]],"pair":[0.48765825944,0.46043367959,0.42492364262,0.38324916037,0.3357440006,0.28081074948,0.20895140145,0.49046031406,0.46590579115,0.42939181496,0.38161516101,0.32128543605,0.23908579178,0.49104950575,0.46534119158,0.42286604162,0.36126794159,0.2700801882,0.49017988502,0.45921538668,0.40228462815,0.30503468346,0.48740921121,0.4433064601,0.34632613727,0.48013149455,0.3956528785,0.45281704969]},{"b":227,"all":[0.46498638953,0],"cycle":[[0.4359603449,0],[0.46771165168,0],[0.48743539066,0],[0.49770400029,0],[0.49828973809,0],[0.48677668004,0],[0.45708436184,0],[0.38892894874,0]],"pair":[0.48536331125,0.45391313324,0.41381299445,0.36786808369,0.31704278524,0.26038931551,0.18929313578,0.48874151356,0.46026468269,0.41883600599,0.36624139358,0.30248578195,0.21976052441,0.48940568014,0.45953427851,0.41158120275,0.3448868409,0.25142047618,0.48836052521,0.45259931178,0.38947689311,0.28771191492,0.48516971008,0.43515194958,0.33139735163,0.47700748178,0.38457155511,0.44727663188]},{"b":246,"all":[0.45489414335,0],"cycle":[[0.42355002293,0],[0.45785366733,0],[0.4790400457,0],[0.48991397459,0],[0.49019973574,0],[0.47745808261,0],[0.44576664047,0],[0.3753709774,0]],"pair":[0.48269350592,0.44649927654,0.40143310032,0.35112532613,0.29725996701,0.23947599798,0.16991300953,0.48671121972,0.45374308071,0.40694431334,0.34949377212,0.28281294028,0.20043050657,0.48743942252,0.4527927464,0.39896073896,0.32739025472,0.23252670677,0.48618927293,0.44502530209,0.37552675711,0.26995486107,0.48254833954,0.42610497271,0.31589291492,0.47347446088,0.37290208025,0.44134774007]},{"b":266,"all":[0.44421643466,0],"cycle":[[0.4105703428,0],[0.44738469729,0],[0.47000794011,0],[0.48144429977,0],[0.48137231453,0],[0.46739841681,0],[0.43386520109,0],[0.36168826491,0]],"pair":[0.47960717503,0.43813016863,0.38775852337,0.33309791315,0.27659703071,0.21833294835,0.15103898317,0.48431877259,0.44624540701,0.39366551527,0.33145968487,0.26247714574,0.18130387781,0.48509394033,0.44502207647,0.38499282456,0.30891811875,0.21358761958,0.48361175739,0.43643284887,0.36049103475,0.25192088645,0.47950220467,0.41615769606,0.29992135321,0.46950700339,0.36069573742,0.43503766169]},{"b":287,"all":[0.43300763621,0],"cycle":[[0.39711904228,0],[0.4363530487,0],[0.46035748042,0],[0.47229602352,0],[0.47181462028,0],[0.45664321749,0],[0.42147665716,0],[0.34800099985,0]],"pair":[0.47606283807,0.42875443761,0.37279509873,0.31391363808,0.25529958769,0.19723714725,0.13288959083,0.48150883258,0.43768283608,0.37898498033,0.31227947166,0.24171773157,0.1625876993,0.48230787118,0.43614065473,0.36970651431,0.28964639977,0.19479513318,0.4805722644,0.42677977775,0.3444567242,0.23377361583,0.47598991594,0.40531754905,0.28359795974,0.46508208903,0.34800838355,0.42835561639]},{"b":309,"all":[0.42133522269,0],"cycle":[[0.38330959053,0],[0.4248220848,0],[0.45011974075,0],[0.46248284013,0],[0.46155123571,0],[0.44525815678,0],[0.40871035473,0],[0.33442777807,0]],"pair":[0.47202043092,0.41833522637,0.35658581423,0.29375184145,0.23364767642,0.17646938329,0.11566635158,0.47822264623,0.42797998098,0.36293286326,0.29214458732,0.22079379036,0.14448237936,0.47901731023,0.42608691177,0.35317517611,0.26978120723,0.17633944805,0.47701592197,0.41604579792,0.32753898096,0.21567891477,0.47197266808,0.39360719475,0.26704248442,0.46017949165,0.33489985676,0.42131278958]},{"b":332,"all":[0.40927846484,0],"cycle":[[0.36926792323,0],[0.41286938164,0],[0.4393387874,0],[0.45203252121,0],[0.45062535177,0],[0.43332707354,0],[0.39568430978,0],[0.32108237011,0]],"pair":[0.46744265894,0.40685412029,0.33921514181,0.27283976556,0.21194270229,0.15630302568,0.099545971253,0.47439993992,0.41708211706,0.3455897509,0.27129126904,0.1999737262,0.12717559106,0.47515853802,0.41482593215,0.33551680326,0.2495510865,0.15840387907,0.47289103403,0.40423480068,0.30987780307,0.19780073502,0.467415208,0.38106421416,0.25037690935,0.45478227629,0.32143352876,0.41392234637]},{"b":357,"all":[0.39641771578,0],"cycle":[[0.35455135937,0],[0.40007828256,0],[0.42760246869,0],[0.44052552468,0],[0.4386169497,0],[0.42043593998,0],[0.38198288011,0],[0.30754832117,0]],"pair":[0.46207404789,0.39378120677,0.32004078608,0.25056561289,0.18962743341,0.13622722312,0.084094564828,0.46978774863,0.40444195706,0.32631201338,0.249116177,0.17870212428,0.11019219228,0.4704741255,0.40182074486,0.3161136835,0.22836899987,0.1404732404,0.46794440563,0.39082987648,0.29087982123,0.17959322549,0.46206508245,0.36718161053,0.23304612787,0.44862565522,0.30710961181,0.40587760667]},{"b":383,"all":[0.38338649587,0],"cycle":[[0.33992865837,0],[0.38708130742,0],[0.4154553129,0],[0.42847884357,0],[0.42608719537,0],[0.40722572955,0],[0.36831308223,0],[0.2945218376,0]],"pair":[0.45607863252,0.37964091176,0.30000396575,0.22816989539,0.16799097297,0.117390725,0.070154163535,0.46448571297,0.39053222865,0.30605248569,0.2268552219,0.15818209369,0.094464083925,0.46506717325,0.38758839166,0.29594838642,0.207396335,0.12351559215,0.46230711728,0.37639823041,0.27151046552,0.16201156769,0.456087711,0.35257505094,0.21591691098,0.44193145944,0.29259385425,0.39751852824]},{"b":411,"all":[0.36981737629,0],"cycle":[[0.32502689967,0],[0.3735178177,0],[0.40252646084,0],[0.41551235317,0],[0.4126640733,0],[0.3933343401,0],[0.35431415135,0],[0.28164291419,0]],"pair":[0.44918372386,0.36393318222,0.27857917427,0.2051883714,0.14659542816,0.099380679625,0.057354637839,0.45821116357,0.37483998993,0.28429421306,0.20404166175,0.13796989506,0.079601894388,0.45865587688,0.37163385854,0.27451277747,0.18615753062,0.10710729742,0.45570609881,0.36045730894,0.2512633272,0.14459704937,0.44921280865,0.3367700635,0.19850717249,0.43442559429,0.27742914155,0.38854612049]},{"b":441,"all":[0.35587995107,0],"cycle":[[0.31008240945,0],[0.35956461862,0],[0.38894106341,0],[0.40173731316,0],[0.39848862129,0],[0.37894123962,0],[0.34018946816,0],[0.26909487485,0]],"pair":[0.44133534897,0.34672551254,0.25608865353,0.18210650511,0.12591319692,0.082578337998,0.0459117205,0.45086725634,0.35741521904,0.26137876223,0.18114868196,0.11848866121,0.065883019239,0.45115153601,0.35403772956,0.25214342773,0.16505904619,0.091543998903,0.44807092465,0.34310258258,0.23043728544,0.12763230403,0.44138733141,0.31987849851,0.18104921886,0.42608493752,0.26174975888,0.37898897839]},{"b":473,"all":[0.34175334455,0],"cycle":[[0.2953273192,0],[0.34541120598,0],[0.37484703512,0],[0.3872967624,0],[0.38373078596,0],[0.36424009446,0],[0.32613803582,0],[0.25703551745,0]],"pair":[0.43249544779,0.32814678564,0.23292690722,0.15942348599,0.10637586492,0.067293298128,0.035956763904,0.44237658679,0.33838947479,0.23772552043,0.15865949458,0.10012348813,0.053519635361,0.44248924118,0.33495351143,0.22923151399,0.14450155165,0.077077090233,0.43935031065,0.32448259368,0.20935897418,0.11137659753,0.43257317512,0.30204695216,0.1637733319,0.41689870755,0.24569940586,0.36888131479]},{"b":507,"all":[0.32761733481,0],"cycle":[[0.28097608071,0],[0.33124937419,0],[0.36040917915,0],[0.37236047497,0],[0.36858059593,0],[0.34942810138,0],[0.3123438551,0],[0.24559101701,0]],"pair":[0.42264549262,0.30838776345,0.20953740293,0.13761506391,0.088345844013,0.053743498697,0.027533580086,0.43268975934,0.31797659298,0.21380451239,0.13703402426,0.083197214465,0.042647397461,0.43263461143,0.31460378007,0.20619997729,0.12485627189,0.063901269697,0.42951655103,0.30479612422,0.188367374,0.096055143131,0.42275077118,0.28345396581,0.14690012304,0.40686998167,0.22942808842,0.35826253428]},{"b":543,"all":[0.3136433621,0],"cycle":[[0.26721365876,0],[0.31726231772,0],[0.34580164187,0],[0.35711698483,0],[0.35323754784,0],[0.33469535041,0],[0.29896677487,0],[0.23485262048,0]],"pair":[0.4117891385,0.28769571951,0.18638177388,0.11709927373,0.0720947357,0.042044247084,0.02060438169,0.42179226315,0.29646410815,0.19010244967,0.11667807544,0.067951142665,0.033321364169,0.4215880496,0.29326988482,0.18347710468,0.10644368487,0.052146428314,0.41856887482,0.28428573082,0.16779685204,0.081850489315,0.41192194007,0.26430494792,0.13063301172,0.39601662617,0.2130885904,0.34717669823]},{"b":583,"all":[0.29929815733,0],"cycle":[[0.25354171502,0],[0.3029275403,0],[0.33045492837,0],[0.34097791863,0],[0.33711774851,0],[0.31948346189,0],[0.2854954031,0],[0.22438654286,0]],"pair":[0.39932193713,0.26525936633,0.16278094962,0.097291091784,0.057112213893,0.031753590509,0.014814570901,0.40905869188,0.2730423382,0.16593486464,0.097005696338,0.053896767394,0.025160026791,0.40873119005,0.2701387525,0.16036872532,0.088693685407,0.041389015442,0.4058908049,0.26214005538,0.14696932461,0.068268686311,0.39948113885,0.24382280339,0.11438253204,0.38375470369,0.19600516161,0.33507234979]},{"b":625,"all":[0.28552205298,0],"cycle":[[0.2408618257,0],[0.28919285714,0],[0.31538104583,0],[0.32502095953,0],[0.3212957741,0],[0.30479391498,0],[0.27279680638,0],[0.2148332402,0]],"pair":[0.38590037844,0.24260081642,0.14049759367,0.079628603256,0.044406688886,0.02346317024,0.010397354719,0.39516031161,0.24934118336,0.14311510104,0.079444382249,0.04197319706,0.018608303371,0.39475211957,0.24679889916,0.13857078034,0.072859281455,0.03230615805,0.39215007326,0.23984421018,0.1273639275,0.05621856867,0.38608066443,0.22334913909,0.099243712598,0.37073925262,0.17926534113,0.32262648307]},{"b":671,"all":[0.27185205075,0],"cycle":[[0.22872692127,0],[0.27559985993,0],[0.3001009216,0],[0.30875984111,0],[0.30527703544,0],[0.29013821909,0],[0.26041127545,0],[0.2058023321,0]],"pair":[0.37096067109,0.21909659102,0.11899197438,0.06357818019,0.033473476846,0.01671338009,0.0070010965403,0.37953510631,0.22475199448,0.12109716709,0.063467157845,0.031702813871,0.013283968741,0.3790888832,0.22262207873,0.11752784466,0.058437610056,0.024499258858,0.37677786352,0.21675939614,0.10843547182,0.045273145366,0.37115505782,0.20225365272,0.084732283423,0.35642059533,0.1623022241,0.30932667975]},{"b":720,"all":[0.25878650786,0],"cycle":[[0.21755280739,0],[0.2626423278,0],[0.28520425046,0],[0.29284381888,0],[0.28968475305,0],[0.2760528732,0],[0.2487535182,0],[0.19755771388,0]],"pair":[0.35493384596,0.19577252848,0.099240922225,0.049753116674,0.024604261487,0.011557603731,0.0045601805683,0.36266710822,0.20038529673,0.10088644359,0.049689939189,0.023358394666,0.0092175940222,0.36222458866,0.19867235441,0.09817674244,0.045967661853,0.01815301965,0.36023068971,0.19386733456,0.090992157832,0.035809561344,0.35513292867,0.18138883269,0.071413658629,0.34120378862,0.14574799063,0.29555970619]},{"b":774,"all":[0.24599160853,0],"cycle":[[0.20701552594,0],[0.24998139786,0],[0.27035279689,0],[0.27693535123,0],[0.27416733327,0],[0.26217864394,0],[0.23748171204,0],[0.18982010706,0]],"pair":[0.33731861577,0.17225069033,0.080905678974,0.037774327883,0.017411337463,0.0076409657649,0.0028225913697,0.34407443775,0.17587629041,0.082140528721,0.037741166706,0.016576616411,0.0061235271365,0.34367006612,0.17456640343,0.080175615706,0.035106354973,0.012978806787,0.3420102827,0.17077225096,0.074702334537,0.02754590617,0.33751209494,0.16034751609,0.058987512405,0.32459704082,0.12921964491,0.28088286769]},{"b":833,"all":[0.23370137666,0],"cycle":[[0.19727069414,0],[0.23783558954,0],[0.25586062602,0],[0.261394488,0],[0.25905425372,0],[0.24876659996,0],[0.22675727109,0],[0.18267149082,0]],"pair":[0.31832373653,0.14920020082,0.064473527606,0.027820455789,0.01185981214,0.0048281406299,0.0016596795871,0.32403007199,0.15194391841,0.065360807932,0.027804445746,0.011327970423,0.0038937652859,0.32368759858,0.15099271752,0.064001120672,0.026022358468,0.0089509401529,0.32235661357,0.14811057728,0.05998456502,0.020599103546,0.3185014179,0.13966552611,0.047736490921,0.30677654348,0.11307888249,0.26545306456]},{"b":898,"all":[0.22191869195,0],"cycle":[[0.18826995758,0],[0.22618886118,0],[0.24178246896,0],[0.24630431368,0],[0.24440261712,0],[0.2358179934,0],[0.21653286709,0],[0.17605045661,0]],"pair":[0.29790460304,0.12690691206,0.050036646837,0.019773655,0.0077259485924,0.0028931841824,0.00091871095215,0.30254416625,0.12889511869,0.050642164415,0.019766678531,0.0074064830484,0.0023516754799,0.30227526119,0.12824333738,0.049750470507,0.018623339104,0.0059162652032,0.3012525441,0.12614966379,0.046927832769,0.014897442069,0.29805792208,0.11954807942,0.037703234562,0.28767047868,0.097422785053,0.24919353953]},{"b":969,"all":[0.21082564218,0],"cycle":[[0.18009343985,0],[0.2151990867,0],[0.22839050638,0],[0.23197914376,0],[0.23049519226,0],[0.22353322027,0],[0.20691679228,0],[0.16999775598,0]],"pair":[0.27640601976,0.10600759107,0.037828430368,0.013566856196,0.0048151545849,0.0016445964377,0.00047887039654,0.28003247808,0.10738625121,0.038220075995,0.013564151856,0.0046343840953,0.0013493325665,0.27983638324,0.10696505736,0.037666058007,0.01286858714,0.0037478961141,0.27908457892,0.10551215266,0.035767415876,0.010417937805,0.27652982897,0.10053798544,0.029057155198,0.26756446478,0.082613951296,0.23231690445]},{"b":1048,"all":[0.20029008809,0],"cycle":[[0.17258446536,0],[0.20471243689,0],[0.2155772647,0],[0.21832335067,0],[0.21722029509,0],[0.21176848401,0],[0.19774843378,0],[0.1643859742,0]],"pair":[0.25365510217,0.086535910792,0.027650966363,0.0088947345989,0.0028348488486,0.00087328034128,0.00023087980102,0.25635779018,0.087440587609,0.027887663796,0.008893857125,0.0027400919003,0.00072440233861,0.2562260982,0.08718716803,0.027565983938,0.0084982579928,0.0022469084688,0.25570294479,0.086234841197,0.026357716577,0.006973650593,0.25374768905,0.082654803321,0.021687357132,0.2462546884,0.068615963539,0.21460863169]},{"b":1136,"all":[0.19037984438,0],"cycle":[[0.16573805934,0],[0.1947749811,0],[0.20347056674,0],[0.20548819967,0],[0.20471118672,0],[0.20060435143,0],[0.18904651826,0],[0.15920489179,0]],"pair":[0.22991094178,0.068874292155,0.019473296569,0.0055464489576,0.001567342021,0.00043005987154,0.00010209337165,0.23182135821,0.069432460491,0.019605861743,0.0055462357749,0.0015217418397,0.00036124896299,0.23174039776,0.069291509787,0.019432571676,0.0053374185121,0.0012669857856,0.23139819914,0.068705718946,0.018709664394,0.0044458600321,0.22997447671,0.066257610827,0.015615386603,0.22393827866,0.055670187617,0.19617737198]},{"b":1235,"all":[0.18107167173,0],"cycle":[[0.15948811796,0],[0.18534682765,0],[0.19208077192,0],[0.19349323981,0],[0.19297940735,0],[0.19002443741,0],[0.18075819624,0],[0.15440237551,0]],"pair":[0.20530240819,0.053190736971,0.013116266939,0.003257454686,0.00080386663664,0.00019351927513,0.000040690950523,0.20657118856,0.053510601022,0.01318405683,0.0032574323856,0.00078406723271,0.0001648669912,0.20652619261,0.053439131359,0.013098675605,0.0031566001436,0.00066365011492,0.20631837259,0.053105031727,0.012696968964,0.0026724846637,0.20534184809,0.051529838601,0.010764556642,0.20069023293,0.043898411901,0.17701434281]},{"b":1346,"all":[0.17246166766,0],"cycle":[[0.15385321462,0],[0.17651727327,0],[0.18155563713,0],[0.18249406445,0],[0.18217682085,0],[0.18015382842,0],[0.17294794501,0],[0.14999455752,0]],"pair":[0.1803574607,0.039777351895,0.0084223438825,0.0017944886795,0.00038050187694,0.000079063734009,0.000014506192036,0.18114482269,0.039946441799,0.0084537433219,0.0017944994048,0.00037281462118,0.000068403660638,0.18112238265,0.039913639327,0.0084155435576,0.001750269628,0.00032108727037,0.1810061151,0.039738089764,0.008209525055,0.0015076173825,0.18037938042,0.038789455771,0.0070777441974,0.17696897104,0.033553641277,0.15741346021]},{"b":1473,"all":[0.1644476546,0],"cycle":[[0.14872719836,0],[0.16818231132,0],[0.17179134526,0],[0.17237434664,0],[0.17219488163,0],[0.17089580112,0],[0.16551292717,0],[0.14590242531,0]],"pair":[0.15510999785,0.028524037216,0.0050794541831,0.00090903339836,0.00016213547676,0.000028462298818,0.0000044664657732,0.15555809213,0.028604509924,0.0050922531829,0.00090904103515,0.00015955724837,0.000025039154068,0.15554831851,0.028591262222,0.0050771778036,0.00089192381907,0.00013995037895,0.15548982284,0.028508289029,0.0049820116723,0.00078236694144,0.15512061222,0.027983671502,0.0043723976674,0.15277588118,0.024613272205,0.13728190967]},{"b":1618,"all":[0.15712924527,0],"cycle":[[0.14414094252,0],[0.16045559826,0],[0.16292132123,0],[0.16325756998,0],[0.16316551529,0],[0.16238897641,0],[0.15854742288,0],[0.1421566156,0]],"pair":[0.13025010349,0.019528036197,0.0028580125021,0.00041978377488,0.000061524607223,0.00000891036848,0.0000011692182862,0.13048152857,0.019562065134,0.0028625348551,0.000419786441,0.000060790583108,0.0000079770459837,0.13047786796,0.019557424754,0.0028573631766,0.0004140248597,0.000054324336082,0.13045177863,0.019522585075,0.0028182567156,0.00036999380499,0.1302545024,0.0192588393,0.0025192585899,0.12875720451,0.017238845094,0.11706135672]},{"b":1786,"all":[0.15048430434,0],"cycle":[[0.14005181558,0],[0.15333356395,0],[0.15492198387,0],[0.15509879643,0],[0.15505701332,0],[0.15463278807,0],[0.15204670314,0],[0.13873177037,0]],"pair":[0.10613503101,0.012611037712,0.0014731996078,0.00017249543338,0.000020172243396,0.0000023392520033,2.493595858e-7,0.10624088285,0.012623432213,0.0014745349153,0.00017249603813,0.000020002360241,0.0000021322256493,0.10623974573,0.012622072572,0.0014730483251,0.0001708701134,0.000018213683646,0.10622975002,0.012609466934,0.0014591853756,0.00015559155102,0.10613653482,0.012491830599,0.0013288882286,0.10526544788,0.01138513834,0.096963949562]},{"b":1983,"all":[0.14454024957,0],"cycle":[[0.13645267789,0],[0.14687097752,0],[0.14782246787,0],[0.14790543269,0],[0.14788914224,0],[0.14768201388,0],[0.14606502722,0],[0.13563425728,0]],"pair":[0.083300827301,0.0075724713107,0.00068079065071,0.000061285773543,0.0000055135841062,4.9330954339e-7,4.1187453219e-8,0.083342443473,0.00757621665,0.0006811058253,0.00006128586348,0.0000054832386602,4.5780824814e-7,0.083342163232,0.0075758977694,0.00068076331054,0.000060917804395,0.0000050860679937,0.083338997054,0.0075721104893,0.0006766780333,0.000056505434448,0.083301232469,0.0075269205923,0.00062769843542,0.082850330393,0.0069848749192,0.077399394415]},{"b":2217,"all":[0.13934109946,0],"cycle":[[0.13334909195,0],[0.14114492786,0],[0.14166495438,0],[0.14169871547,0],[0.1416934727,0],[0.14160574938,0],[0.14068580088,0],[0.13288608307,0]],"pair":[0.062352240016,0.0041470727779,0.00027402343318,0.000018117966552,0.0000011976083246,7.8905028328e-8,4.9250755932e-9,0.062365751292,0.0041479659091,0.00027407946758,0.000018117974803,0.0000011937043541,7.4508405275e-8,0.062365699665,0.0041479094898,0.0002740198585,0.000018054976996,0.0000011269449646,0.062364911712,0.0041470104298,0.00027306736772,0.000017045239104,0.062352320961,0.0041326417415,0.00025780025574,0.062151042931,0.0039022852457,0.058910327416]},{"b":2500,"all":[0.13492547645,0],"cycle":[[0.13074544642,0],[0.13622783567,0],[0.1364797142,0],[0.13649112607,0],[0.13648981404,0],[0.13645900049,0],[0.13599710351,0],[0.13051377124,0]],"pair":[0.043855541273,0.0020116615075,0.000091962092269,0.0000042050525106,1.9226199196e-7,8.7756416624e-9,3.8501378373e-10,0.043858952259,0.0020118174584,0.000091968954085,0.0000042050529245,1.9193593743e-7,8.420807512e-9,0.043858945756,0.0020118105724,0.000091961787897,0.0000041975940949,1.8416083415e-7,0.043858802931,0.0020116540842,0.000091798685401,0.0000040275547961,0.043855552224,0.0020080921613,0.000088080402258,0.0437815542,0.0019268843068,0.042090984693]}],"32":[{"b":0,"all":[0.53466033936,0.013315984095],"cycle":[[0.52404785156,0.018815549015],[0.51892089844,0.019183154291],[0.52575683594,0.018464710179],[0.54321289063,0.018413352633],[0.54919433594,0.018285399078],[0.52014160156,0.019031069468],[0.52746582031,0.018817871954],[0.53015136719,0.018924665951]],"pair":[0.4921875,0.5,0.52734375,0.46875,0.52734375,0.49609375,0.5,0.515625,0.51171875,0.4921875,0.515625,0.51953125,0.546875,0.51171875,0.54296875,0.48828125,0.5,0.515625,0.5625,0.515625,0.51171875,0.5078125,0.5234375,0.546875,0.5546875,0.5078125,0.49609375,0.5234375]},{"b":9,"all":[0.51533508301,0.01316243023],"cycle":[[0.49548339844,0.0186326898],[0.51770019531,0.017652802588],[0.52661132813,0.017891641492],[0.51208496094,0.018282995702],[0.53540039063,0.017764570001],[0.52746582031,0.018070052789],[0.51525878906,0.018095168854],[0.509765625,0.018310910689]],"pair":[0.44921875,0.515625,0.52734375,0.46484375,0.515625,0.484375,0.47265625,0.54296875,0.50390625,0.5,0.5234375,0.5,0.52734375,0.5,0.546875,0.5,0.5,0.48828125,0.5234375,0.50390625,0.5234375,0.4921875,0.51953125,0.49609375,0.515625,0.546875,0.5,0.45703125]},{"b":18,"all":[0.49436950684,0.012649648447],"cycle":[[0.49011230469,0.017469868124],[0.50476074219,0.017115044486],[0.49584960938,0.017257112908],[0.48400878906,0.017779082125],[0.49194335938,0.01714121388],[0.48547363281,0.018139640706],[0.48583984375,0.017795680832],[0.49206542969,0.017462641526]],"pair":[0.49609375,0.49609375,0.453125,0.4375,0.4609375,0.4921875,0.44921875,0.484375,0.49609375,0.46484375,0.48828125,0.46875,0.54296875,0.4609375,0.50390625,0.4453125,0.44921875,0.4609375,0.515625,0.45703125,0.5,0.4921875,0.4765625,0.4921875,0.49609375,0.4296875,0.47265625,0.47265625]},{"b":27,"all":[0.5118560791,0.013353715326],"cycle":[[0.50122070313,0.01864952518],[0.52893066406,0.017554531179],[0.525390625,0.018018549783],[0.49670410156,0.018532261321],[0.53125,0.017731915076],[0.501953125,0.019035921859],[0.49987792969,0.019189331012],[0.50012207031,0.018441162189]],"pair":[0.49609375,0.52734375,0.48046875,0.52734375,0.46484375,0.484375,0.49609375,0.54296875,0.48828125,0.52734375,0.48828125,0.48828125,0.515625,0.50390625,0.515625,0.4921875,0.49609375,0.50390625,0.50390625,0.46875,0.484375,0.46875,0.50390625,0.50390625,0.54296875,0.51171875,0.4609375,0.46484375]},{"b":37,"all":[0.52307128906,0.013034988638],"cycle":[[0.54614257813,0.01766423429],[0.54125976563,0.017979791993],[0.52905273438,0.018236305271],[0.49401855469,0.018772653533],[0.54919433594,0.017700921612],[0.46740722656,0.019487745415],[0.50256347656,0.018750988242],[0.49670410156,0.0188365072]],"pair":[0.53515625,0.53125,0.51953125,0.5625,0.484375,0.53125,0.50390625,0.578125,0.5234375,0.55859375,0.4375,0.5390625,0.5,0.4765625,0.5390625,0.46484375,0.49609375,0.49609375,0.53125,0.43359375,0.4609375,0.48046875,0.51953125,0.52734375,0.4921875,0.390625,0.41015625,0.47265625]},{"b":48,"all":[0.50369262695,0.012575426244],"cycle":[[0.51159667969,0.017719148569],[0.50122070313,0.017934754352],[0.50415039063,0.018206236279],[0.50598144531,0.017936427386],[0.50891113281,0.017848874664],[0.48474121094,0.018397698729],[0.48706054688,0.018022330839],[0.50256347656,0.017933781738]],"pair":[0.49609375,0.51171875,0.484375,0.515625,0.46484375,0.53125,0.5,0.5,0.51171875,0.5,0.4765625,0.5546875,0.50390625,0.5078125,0.48828125,0.49609375,0.48046875,0.51953125,0.5078125,0.46484375,0.44921875,0.51953125,0.5,0.45703125,0.484375,0.47265625,0.48046875,0.453125]},{"b":58,"all":[0.48880767822,0.012772015468],"cycle":[[0.46899414063,0.018157074863],[0.47814941406,0.017889751952],[0.47534179688,0.018338507553],[0.50122070313,0.017591145001],[0.50146484375,0.017210218134],[0.47473144531,0.018188206685],[0.50134277344,0.017956810551],[0.486328125,0.018120380713]],"pair":[0.47265625,0.44140625,0.46484375,0.47265625,0.4453125,0.50390625,0.46484375,0.48046875,0.484375,0.45703125,0.44921875,0.53515625,0.484375,0.4609375,0.47265625,0.453125,0.4921875,0.53125,0.55078125,0.5078125,0.515625,0.52734375,0.50390625,0.46875,0.484375,0.50390625,0.48046875,0.53515625]},{"b":69,"all":[0.47975158691,0.012185214986],"cycle":[[0.4638671875,0.01760480597],[0.47045898438,0.017828350069],[0.46240234375,0.018113955627],[0.47131347656,0.017500628011],[0.47973632813,0.017230598961],[0.45581054688,0.017827038942],[0.49304199219,0.017511323143],[0.4912109375,0.017478591262]],"pair":[0.44921875,0.44140625,0.46875,0.4609375,0.48046875,0.47265625,0.44921875,0.484375,0.51953125,0.453125,0.4375,0.5,0.51171875,0.46875,0.453125,0.46484375,0.51171875,0.47265625,0.50390625,0.4921875,0.47265625,0.46484375,0.484375,0.48046875,0.4765625,0.46875,0.48828125,0.5]},{"b":81,"all":[0.49707794189,0.013436687556],"cycle":[[0.5078125,0.018497456726],[0.48974609375,0.018925359153],[0.49157714844,0.018435241964],[0.48254394531,0.018740551569],[0.51708984375,0.018093297339],[0.49816894531,0.018716988456],[0.51489257813,0.018191594317],[0.49719238281,0.018350871842]],"pair":[0.51171875,0.5,0.5234375,0.546875,0.5234375,0.5546875,0.5,0.49609375,0.51953125,0.49609375,0.5078125,0.53515625,0.4765625,0.50390625,0.4921875,0.515625,0.48828125,0.47265625,0.55078125,0.5,0.4765625,0.48828125,0.55078125,0.5,0.5,0.52734375,0.49609375,0.46484375]},{"b":93,"all":[0.48777770996,0.011838525218],"cycle":[[0.46899414063,0.017605755269],[0.48864746094,0.017531347262],[0.47961425781,0.017874785365],[0.48706054688,0.017227017266],[0.4765625,0.017660058912],[0.4951171875,0.017443464837],[0.48779296875,0.017448261404],[0.48889160156,0.017577126003]],"pair":[0.48046875,0.46484375,0.5078125,0.4921875,0.46484375,0.49609375,0.47265625,0.51953125,0.484375,0.49609375,0.48046875,0.5234375,0.46875,0.5,0.4765625,0.47265625,0.45703125,0.46484375,0.47265625,0.47265625,0.51171875,0.4765625,0.48828125,0.49609375,0.47265625,0.50390625,0.51171875,0.5]},{"b":105,"all":[0.48129272461,0.012314640482],"cycle":[[0.50256347656,0.017606304578],[0.474609375,0.017902775436],[0.49670410156,0.017526626779],[0.49584960938,0.017803264595],[0.4755859375,0.018015539937],[0.50354003906,0.017516194539],[0.48779296875,0.017823190227],[0.47155761719,0.018097222614]],"pair":[0.50390625,0.56640625,0.5625,0.5,0.52734375,0.5859375,0.51171875,0.55859375,0.54296875,0.515625,0.48046875,0.4765625,0.4296875,0.48828125,0.5,0.515625,0.48828125,0.47265625,0.50390625,0.53125,0.50390625,0.49609375,0.546875,0.44921875,0.46875,0.53515625,0.51953125,0.484375]},{"b":118,"all":[0.48445892334,0.012075744795],"cycle":[[0.48547363281,0.017371248078],[0.4599609375,0.018361798931],[0.49975585938,0.017393753431],[0.48229980469,0.018128581322],[0.4833984375,0.01799643125],[0.51306152344,0.017207105949],[0.49780273438,0.017694220369],[0.46899414063,0.017994034743]],"pair":[0.4921875,0.5390625,0.515625,0.5,0.5390625,0.546875,0.4921875,0.546875,0.5078125,0.4921875,0.5234375,0.48046875,0.46484375,0.55078125,0.5390625,0.57421875,0.5390625,0.46484375,0.5078125,0.5390625,0.50390625,0.5,0.51953125,0.4375,0.4921875,0.5390625,0.49609375,0.51953125]},{"b":132,"all":[0.48317718506,0.012762921806],"cycle":[[0.47143554688,0.018582224219],[0.43774414063,0.019272948989],[0.47265625,0.018760050156],[0.48718261719,0.018585373391],[0.48510742188,0.018391149697],[0.50830078125,0.017625267624],[0.50183105469,0.017753887541],[0.48681640625,0.018268148165]],"pair":[0.4921875,0.5078125,0.50390625,0.48828125,0.546875,0.4765625,0.5,0.484375,0.546875,0.49609375,0.4765625,0.45703125,0.45703125,0.48046875,0.515625,0.51953125,0.51171875,0.484375,0.5234375,0.53515625,0.50390625,0.50390625,0.50390625,0.47265625,0.47265625,0.51953125,0.515625,0.53125]},{"b":146,"all":[0.47144317627,0.012455306481],"cycle":[[0.4423828125,0.018395171838],[0.44189453125,0.01893819965],[0.47644042969,0.017928032951],[0.45166015625,0.018352707538],[0.46533203125,0.018292085004],[0.482421875,0.017874342385],[0.48876953125,0.017878500404],[0.48571777344,0.017815042569]],"pair":[0.49609375,0.48828125,0.43359375,0.4765625,0.46875,0.50390625,0.5,0.53515625,0.50390625,0.49609375,0.46484375,0.49609375,0.46484375,0.47265625,0.51953125,0.52734375,0.53515625,0.50390625,0.484375,0.515625,0.4921875,0.4609375,0.453125,0.48046875,0.4765625,0.53515625,0.52734375,0.57421875]},{"b":161,"all":[0.45064544678,0.012001536076],"cycle":[[0.43920898438,0.017766148873],[0.44653320313,0.017526821825],[0.46032714844,0.017277436726],[0.43737792969,0.017650313073],[0.45434570313,0.017518711452],[0.4775390625,0.01705668505],[0.45495605469,0.01746205256],[0.48486328125,0.016738052452]],"pair":[0.52734375,0.5078125,0.47265625,0.50390625,0.50390625,0.48828125,0.5078125,0.53515625,0.55078125,0.484375,0.51953125,0.5,0.55859375,0.5,0.515625,0.5546875,0.48046875,0.53515625,0.49609375,0.48046875,0.49609375,0.4765625,0.50390625,0.4296875,0.5234375,0.51171875,0.55078125,0.57421875]},{"b":176,"all":[0.45897674561,0.012192659173],"cycle":[[0.44348144531,0.018030426959],[0.45202636719,0.018103317939],[0.45300292969,0.01763462635],[0.45043945313,0.018283566213],[0.47631835938,0.017494518105],[0.46838378906,0.017798003908],[0.46960449219,0.017655318231],[0.47448730469,0.017427429304]],"pair":[0.5234375,0.5234375,0.50390625,0.54296875,0.4921875,0.50390625,0.4765625,0.49609375,0.546875,0.5390625,0.5,0.49609375,0.51171875,0.51171875,0.5703125,0.51171875,0.4921875,0.48828125,0.55078125,0.4765625,0.4609375,0.44921875,0.50390625,0.484375,0.51953125,0.51953125,0.55078125,0.5625]},{"b":192,"all":[0.45825958252,0.012281772152],"cycle":[[0.4365234375,0.018239182571],[0.43627929688,0.018657544892],[0.45593261719,0.01805791529],[0.45788574219,0.01787729592],[0.46350097656,0.018104182999],[0.47314453125,0.017674003861],[0.46936035156,0.017711192256],[0.46252441406,0.018135993659]],"pair":[0.53125,0.50390625,0.55859375,0.52734375,0.51953125,0.5234375,0.484375,0.515625,0.55859375,0.49609375,0.515625,0.48828125,0.4765625,0.5078125,0.54296875,0.546875,0.4765625,0.48046875,0.54296875,0.53515625,0.5,0.47265625,0.5,0.50390625,0.484375,0.5703125,0.55859375,0.51953125]},{"b":209,"all":[0.43431091309,0.011764331716],"cycle":[[0.40441894531,0.018039758515],[0.39343261719,0.018133145102],[0.43237304688,0.017480884605],[0.43041992188,0.017756726185],[0.42419433594,0.017489218008],[0.42565917969,0.017410199261],[0.447265625,0.017610434631],[0.43273925781,0.017365811092]],"pair":[0.4765625,0.5234375,0.53515625,0.5078125,0.47265625,0.4765625,0.46484375,0.49609375,0.50390625,0.5,0.453125,0.4453125,0.45703125,0.5390625,0.52734375,0.5,0.48046875,0.48046875,0.54296875,0.484375,0.5078125,0.44140625,0.4609375,0.5,0.49609375,0.52734375,0.484375,0.48828125]},{"b":227,"all":[0.41841888428,0.011850179538],"cycle":[[0.39306640625,0.017821301627],[0.38024902344,0.017810108548],[0.42492675781,0.017627652938],[0.41589355469,0.017594126148],[0.42578125,0.017374828629],[0.41235351563,0.016861070246],[0.43505859375,0.016822966538],[0.42895507813,0.01707908313]],"pair":[0.5,0.51171875,0.546875,0.48046875,0.47265625,0.4765625,0.45703125,0.51953125,0.47265625,0.49609375,0.48046875,0.46484375,0.4609375,0.51171875,0.5,0.44921875,0.5234375,0.48828125,0.484375,0.44921875,0.49609375,0.46484375,0.453125,0.48828125,0.46875,0.51953125,0.48828125,0.4921875]},{"b":246,"all":[0.42683410645,0.011754129918],"cycle":[[0.40454101563,0.018055140182],[0.39477539063,0.01811810381],[0.42163085938,0.017587051951],[0.39880371094,0.0175668302],[0.42175292969,0.017426409932],[0.43566894531,0.017456483175],[0.42785644531,0.017283591253],[0.43994140625,0.016909002483]],"pair":[0.57421875,0.5625,0.5234375,0.5,0.53515625,0.5,0.47265625,0.55859375,0.4921875,0.51953125,0.48046875,0.47265625,0.4921875,0.53515625,0.53515625,0.546875,0.5,0.53125,0.5,0.47265625,0.515625,0.4921875,0.4765625,0.52734375,0.484375,0.546875,0.5390625,0.53515625]},{"b":266,"all":[0.39412689209,0.011259040429],"cycle":[[0.35217285156,0.01745831752],[0.36413574219,0.017800144481],[0.38024902344,0.016825340563],[0.38354492188,0.01716557837],[0.39001464844,0.017228664056],[0.37768554688,0.016694278378],[0.41052246094,0.016653054536],[0.40319824219,0.016336693942]],"pair":[0.53515625,0.52734375,0.5234375,0.46484375,0.46484375,0.44921875,0.4609375,0.48828125,0.4609375,0.4921875,0.47265625,0.44140625,0.44921875,0.53125,0.48828125,0.4609375,0.44921875,0.4765625,0.52734375,0.46875,0.52734375,0.47265625,0.47265625,0.5078125,0.484375,0.46484375,0.46875,0.5078125]},{"b":287,"all":[0.39073181152,0.010817448699],"cycle":[[0.33557128906,0.016937743293],[0.33715820313,0.016581212015],[0.3701171875,0.016934336033],[0.37145996094,0.016653728255],[0.3720703125,0.016523886551],[0.36486816406,0.016253855825],[0.38562011719,0.016540031406],[0.4111328125,0.016309746046]],"pair":[0.546875,0.50390625,0.52734375,0.48046875,0.4609375,0.4609375,0.44921875,0.48046875,0.47265625,0.484375,0.5234375,0.453125,0.421875,0.55859375,0.4921875,0.46484375,0.4765625,0.5,0.4921875,0.42578125,0.4921875,0.5078125,0.46484375,0.484375,0.4609375,0.46484375,0.4609375,0.49609375]},{"b":309,"all":[0.34832763672,0.0095808362858],"cycle":[[0.3125,0.016050986935],[0.31127929688,0.015679291294],[0.32312011719,0.015430115831],[0.33752441406,0.015608159508],[0.34692382813,0.01569633655],[0.34106445313,0.015393558867],[0.34545898438,0.015014315674],[0.36950683594,0.015090768403]],"pair":[0.55078125,0.53125,0.5234375,0.44921875,0.453125,0.453125,0.421875,0.46875,0.44921875,0.4609375,0.4765625,0.421875,0.44921875,0.51171875,0.484375,0.421875,0.421875,0.4453125,0.4921875,0.453125,0.50390625,0.4609375,0.4375,0.48046875,0.47265625,0.47265625,0.51953125,0.4921875]},{"b":332,"all":[0.352684021,0.01073575183],"cycle":[[0.31103515625,0.016769973497],[0.3134765625,0.016923732052],[0.30554199219,0.016273272709],[0.33227539063,0.016644639531],[0.33557128906,0.01653190351],[0.3583984375,0.016677082771],[0.35424804688,0.015943028284],[0.36547851563,0.015899395532]],"pair":[0.55859375,0.50390625,0.50390625,0.42578125,0.46875,0.421875,0.41015625,0.45703125,0.44140625,0.45703125,0.46875,0.39453125,0.453125,0.50390625,0.44140625,0.4453125,0.38671875,0.41015625,0.44140625,0.46875,0.48046875,0.44921875,0.41796875,0.453125,0.484375,0.48046875,0.5,0.49609375]},{"b":357,"all":[0.32557678223,0.0095482978983],"cycle":[[0.27368164063,0.015140200558],[0.27966308594,0.015330373599],[0.26440429688,0.014528388478],[0.29406738281,0.014795869385],[0.3095703125,0.01494166281],[0.30737304688,0.014619487004],[0.3193359375,0.014755278262],[0.34289550781,0.014932177728]],"pair":[0.51953125,0.47265625,0.48046875,0.4140625,0.4296875,0.40234375,0.375,0.44140625,0.453125,0.453125,0.41796875,0.37890625,0.39453125,0.44921875,0.40625,0.3984375,0.3828125,0.3984375,0.44921875,0.453125,0.4453125,0.40234375,0.41796875,0.46875,0.46875,0.453125,0.44921875,0.50390625]},{"b":383,"all":[0.31323242188,0.0097452826962],"cycle":[[0.2470703125,0.014644351963],[0.25854492188,0.014584526312],[0.26635742188,0.014794820762],[0.29528808594,0.01466659916],[0.29650878906,0.01435246064],[0.31140136719,0.015020018337],[0.31274414063,0.014561493599],[0.33752441406,0.014774068015]],"pair":[0.5625,0.46875,0.5,0.40625,0.46484375,0.3828125,0.34765625,0.4375,0.48046875,0.453125,0.46875,0.41796875,0.359375,0.46875,0.46484375,0.44140625,0.38671875,0.42578125,0.47265625,0.5078125,0.4453125,0.421875,0.453125,0.5078125,0.48046875,0.484375,0.5078125,0.4609375]},{"b":411,"all":[0.31512451172,0.0091047830011],"cycle":[[0.24816894531,0.014713840458],[0.25512695313,0.014671580664],[0.27624511719,0.014679391108],[0.28845214844,0.014545776053],[0.3037109375,0.014451028887],[0.29895019531,0.014462991328],[0.302734375,0.014332139689],[0.34020996094,0.014582913524]],"pair":[0.57421875,0.48046875,0.4765625,0.421875,0.43359375,0.37890625,0.32421875,0.4765625,0.48046875,0.44921875,0.44921875,0.390625,0.3515625,0.4609375,0.48828125,0.44140625,0.42578125,0.421875,0.48828125,0.48046875,0.4609375,0.40234375,0.453125,0.49609375,0.4765625,0.4375,0.484375,0.48828125]},{"b":441,"all":[0.28216552734,0.0080577638764],"cycle":[[0.22192382813,0.013156856554],[0.21350097656,0.011863244028],[0.24169921875,0.012785833659],[0.24987792969,0.013027531266],[0.27612304688,0.013111154286],[0.28881835938,0.012923763697],[0.28540039063,0.013215920037],[0.31420898438,0.013283521904]],"pair":[0.5390625,0.47265625,0.44921875,0.43359375,0.41015625,0.359375,0.34375,0.4921875,0.4453125,0.45703125,0.4375,0.3671875,0.33984375,0.453125,0.5234375,0.44921875,0.39453125,0.42578125,0.4453125,0.484375,0.421875,0.41796875,0.48828125,0.49609375,0.5,0.50390625,0.5390625,0.484375]},{"b":473,"all":[0.26899719238,0.007958439788],"cycle":[[0.20385742188,0.012690662666],[0.20922851563,0.012271381779],[0.23156738281,0.012271198442],[0.24621582031,0.012899584498],[0.2578125,0.012588962304],[0.27429199219,0.012812932343],[0.27868652344,0.01276319717],[0.30261230469,0.012832218706]],"pair":[0.52734375,0.44921875,0.42578125,0.421875,0.3671875,0.34375,0.30859375,0.48046875,0.4296875,0.453125,0.4296875,0.38671875,0.30859375,0.48828125,0.48828125,0.4296875,0.42578125,0.37890625,0.4609375,0.48046875,0.4609375,0.421875,0.46484375,0.5078125,0.47265625,0.546875,0.53125,0.5]},{"b":507,"all":[0.24878692627,0.0071033736607],"cycle":[[0.16687011719,0.010587669602],[0.19030761719,0.010817945039],[0.20349121094,0.011045811341],[0.22741699219,0.011283871123],[0.24011230469,0.011704297597],[0.24816894531,0.011435847565],[0.24645996094,0.011829108404],[0.26916503906,0.011863835108]],"pair":[0.515625,0.453125,0.40234375,0.34765625,0.30859375,0.2890625,0.2578125,0.5,0.45703125,0.4296875,0.40234375,0.36328125,0.30078125,0.515625,0.47265625,0.42578125,0.40234375,0.359375,0.48046875,0.515625,0.44921875,0.4375,0.48828125,0.46484375,0.44921875,0.515625,0.52734375,0.4921875]},{"b":543,"all":[0.22898101807,0.0068483404265],"cycle":[[0.14367675781,0.0092532227173],[0.17736816406,0.010266774826],[0.18701171875,0.010808955478],[0.19836425781,0.010448732762],[0.21691894531,0.011176513207],[0.22973632813,0.010924881781],[0.22583007813,0.011065360307],[0.24816894531,0.011354453729]],"pair":[0.49609375,0.4375,0.37109375,0.32421875,0.27734375,0.2421875,0.203125,0.50390625,0.4140625,0.41796875,0.3984375,0.3671875,0.2734375,0.47265625,0.4375,0.3828125,0.3515625,0.3203125,0.45703125,0.46875,0.40234375,0.37109375,0.4921875,0.46875,0.4140625,0.50390625,0.51953125,0.45703125]},{"b":583,"all":[0.22316741943,0.0067649660459],"cycle":[[0.14099121094,0.0090144331842],[0.16442871094,0.009189879195],[0.17883300781,0.010250164243],[0.19384765625,0.01046402581],[0.20532226563,0.010564543552],[0.21362304688,0.010450916456],[0.2216796875,0.010936781916],[0.23681640625,0.010955018618]],"pair":[0.5,0.45703125,0.3671875,0.3125,0.25,0.2421875,0.1875,0.50390625,0.390625,0.4140625,0.3671875,0.33984375,0.25390625,0.45703125,0.3984375,0.375,0.33203125,0.28515625,0.48828125,0.4453125,0.39453125,0.36328125,0.484375,0.4765625,0.44140625,0.50390625,0.50390625,0.48828125]},{"b":625,"all":[0.20387268066,0.0058948737229],"cycle":[[0.13269042969,0.0084468775313],[0.15551757813,0.0086276793853],[0.1689453125,0.0093370654981],[0.17077636719,0.0091835437198],[0.2041015625,0.009857677363],[0.20336914063,0.0093899750629],[0.20910644531,0.0098005053351],[0.2197265625,0.010058974849]],"pair":[0.49609375,0.4296875,0.36328125,0.29296875,0.25,0.20703125,0.1875,0.51953125,0.37890625,0.40234375,0.36328125,0.28515625,0.25,0.453125,0.41796875,0.3671875,0.3046875,0.29296875,0.48046875,0.421875,0.3515625,0.31640625,0.47265625,0.484375,0.453125,0.53515625,0.50390625,0.5]},{"b":671,"all":[0.19049072266,0.0052938127242],"cycle":[[0.11364746094,0.0067958436037],[0.1376953125,0.0076144375064],[0.15478515625,0.0082605851662],[0.13854980469,0.0073902341438],[0.17590332031,0.0088009656034],[0.1845703125,0.0086863380072],[0.19506835938,0.0093316440723],[0.19409179688,0.0093136920771]],"pair":[0.50390625,0.4140625,0.3203125,0.265625,0.22265625,0.171875,0.1484375,0.515625,0.35546875,0.3515625,0.3203125,0.24609375,0.203125,0.47265625,0.390625,0.34375,0.3046875,0.23828125,0.41796875,0.375,0.30078125,0.2265625,0.4375,0.4609375,0.375,0.51171875,0.44921875,0.5]},{"b":720,"all":[0.17451477051,0.004779738171],"cycle":[[0.11328125,0.0070685963515],[0.13098144531,0.0068750751716],[0.14453125,0.0077200411221],[0.13635253906,0.0072742909613],[0.17163085938,0.0083922314969],[0.18041992188,0.008467540688],[0.18774414063,0.0086606689243],[0.19262695313,0.008851273712]],"pair":[0.50390625,0.3984375,0.3125,0.26953125,0.21484375,0.18359375,0.13671875,0.50390625,0.37890625,0.36328125,0.3046875,0.2578125,0.1875,0.48046875,0.4140625,0.33203125,0.29296875,0.21875,0.4296875,0.3671875,0.3125,0.23046875,0.4765625,0.4609375,0.359375,0.5390625,0.484375,0.5234375]},{"b":774,"all":[0.15991973877,0.0043472656755],"cycle":[[0.10095214844,0.0058649921295],[0.1171875,0.0058145240125],[0.13061523438,0.00616145144],[0.13232421875,0.0067436073633],[0.15161132813,0.0073694445958],[0.16076660156,0.0077332573013],[0.16687011719,0.0075152488659],[0.16906738281,0.0080871728805]],"pair":[0.47265625,0.359375,0.2890625,0.2421875,0.19140625,0.15234375,0.11328125,0.46484375,0.35546875,0.31640625,0.27734375,0.21875,0.1484375,0.48046875,0.3828125,0.33984375,0.28125,0.19140625,0.43359375,0.3515625,0.31640625,0.21875,0.44140625,0.44140625,0.33203125,0.50390625,0.44140625,0.4765625]},{"b":833,"all":[0.14379119873,0.0035994876131],"cycle":[[0.095703125,0.0052593055697],[0.11169433594,0.0056588304147],[0.126953125,0.0056593725301],[0.12121582031,0.0054742811852],[0.14111328125,0.0064441373845],[0.14880371094,0.0066391209502],[0.15319824219,0.0066189165809],[0.15405273438,0.006986357546]],"pair":[0.46875,0.36328125,0.30078125,0.2265625,0.16796875,0.14453125,0.1015625,0.4609375,0.359375,0.30078125,0.23828125,0.18359375,0.12109375,0.515625,0.3984375,0.33203125,0.2734375,0.1953125,0.42578125,0.32421875,0.30078125,0.203125,0.44140625,0.4453125,0.3203125,0.51953125,0.421875,0.48828125]},{"b":898,"all":[0.13048553467,0.0032638162629],"cycle":[[0.088256835938,0.0046204641668],[0.10021972656,0.0047904520699],[0.11596679688,0.0049570933495],[0.11181640625,0.0050465611184],[0.12463378906,0.0055606619502],[0.13256835938,0.0056830921547],[0.13513183594,0.005824921484],[0.14111328125,0.0062172875101]],"pair":[0.46875,0.36328125,0.2734375,0.1953125,0.16015625,0.11328125,0.08984375,0.453125,0.3359375,0.2734375,0.2265625,0.125,0.09375,0.484375,0.37890625,0.33203125,0.21875,0.16796875,0.40234375,0.32421875,0.24609375,0.17578125,0.453125,0.39453125,0.30078125,0.484375,0.390625,0.48046875]},{"b":969,"all":[0.11714935303,0.0023960450471],"cycle":[[0.082641601563,0.0043632976447],[0.09423828125,0.004403033374],[0.10717773438,0.0045645092995],[0.11315917969,0.004800152188],[0.11938476563,0.005080973429],[0.11926269531,0.005192566362],[0.12756347656,0.0053666911041],[0.12939453125,0.0055847851365]],"pair":[0.4609375,0.33203125,0.2421875,0.1640625,0.1328125,0.1015625,0.078125,0.43359375,0.31640625,0.25390625,0.1875,0.1171875,0.0703125,0.49609375,0.359375,0.30078125,0.18359375,0.1328125,0.44140625,0.34375,0.25390625,0.203125,0.46484375,0.39453125,0.2734375,0.453125,0.34375,0.4765625]},{"b":1048,"all":[0.10824584961,0.0021721016043],"cycle":[[0.07275390625,0.0036374206078],[0.084350585938,0.0034677255098],[0.098266601563,0.0039055842412],[0.10229492188,0.0040396555255],[0.11169433594,0.004390533557],[0.10534667969,0.0044968407767],[0.11437988281,0.0047801455198],[0.11462402344,0.0048782566733]],"pair":[0.42578125,0.3046875,0.20703125,0.12109375,0.078125,0.0546875,0.04296875,0.4140625,0.3046875,0.23046875,0.140625,0.07421875,0.0390625,0.48046875,0.31640625,0.25,0.13671875,0.08984375,0.44140625,0.29296875,0.19140625,0.12890625,0.46875,0.3515625,0.22265625,0.41015625,0.2734375,0.4609375]},{"b":1136,"all":[0.097206115723,0.0018175114818],"cycle":[[0.0673828125,0.0032400458761],[0.076904296875,0.0031125512592],[0.09130859375,0.0034990706292],[0.091064453125,0.003540872575],[0.095825195313,0.0040266952818],[0.094848632813,0.0039983841751],[0.10180664063,0.0042773068085],[0.09814453125,0.0041421881804]],"pair":[0.421875,0.29296875,0.17578125,0.08203125,0.0703125,0.04296875,0.0234375,0.390625,0.265625,0.171875,0.1015625,0.05078125,0.01953125,0.4765625,0.2734375,0.21484375,0.1171875,0.05859375,0.375,0.2578125,0.1484375,0.09765625,0.421875,0.30859375,0.15234375,0.41796875,0.2265625,0.421875]},{"b":1235,"all":[0.088821411133,0.001655027912],"cycle":[[0.061767578125,0.0027617550286],[0.0751953125,0.0030053047701],[0.087768554688,0.0034238364239],[0.08837890625,0.0033772411565],[0.088500976563,0.0035821785943],[0.090209960938,0.0038826547715],[0.093383789063,0.0040212931457],[0.092651367188,0.0039494463519]],"pair":[0.41015625,0.25,0.15234375,0.05859375,0.05078125,0.02734375,0.01171875,0.38671875,0.265625,0.15625,0.09375,0.05078125,0.015625,0.4765625,0.2734375,0.1875,0.09765625,0.046875,0.390625,0.24609375,0.13671875,0.07421875,0.41015625,0.27734375,0.11328125,0.39453125,0.20703125,0.39453125]},{"b":1346,"all":[0.082443237305,0.0014886771566],"cycle":[[0.056396484375,0.0023084892745],[0.069458007813,0.002757551772],[0.079833984375,0.0029689575375],[0.0810546875,0.0029702562855],[0.08154296875,0.0031963213008],[0.083251953125,0.0035724183055],[0.08740234375,0.0036762835885],[0.085327148438,0.0036782461442]],"pair":[0.375,0.20703125,0.12890625,0.046875,0.02734375,0.01171875,0.00390625,0.34765625,0.234375,0.12109375,0.06640625,0.0390625,0.01953125,0.43359375,0.24609375,0.16015625,0.09375,0.03515625,0.375,0.21484375,0.1171875,0.0546875,0.3984375,0.2421875,0.08203125,0.37890625,0.1796875,0.3984375]},{"b":1473,"all":[0.075637817383,0.0012672751649],"cycle":[[0.054931640625,0.0023302574988],[0.066040039063,0.0026281301427],[0.076171875,0.0029021118481],[0.077880859375,0.0029809003582],[0.076782226563,0.00313152119],[0.075805664063,0.0031625677386],[0.079833984375,0.0032110229789],[0.074584960938,0.0030619277542]],"pair":[0.375,0.18359375,0.1171875,0.03515625,0.01953125,0.015625,0.0078125,0.34375,0.1953125,0.0859375,0.05078125,0.03125,0.01953125,0.41796875,0.23046875,0.12890625,0.08984375,0.02734375,0.38671875,0.19140625,0.1171875,0.04296875,0.3828125,0.21484375,0.0546875,0.359375,0.14453125,0.35546875]},{"b":1618,"all":[0.069511413574,0.0010048725915],"cycle":[[0.05029296875,0.0019142012223],[0.062255859375,0.0022352341476],[0.069580078125,0.0026313855235],[0.070068359375,0.0026824116893],[0.067626953125,0.0026603619385],[0.070190429688,0.0028930669112],[0.073364257813,0.0029406672158],[0.069946289063,0.0028696223255]],"pair":[0.34765625,0.14453125,0.07421875,0.01953125,0.01171875,0.0078125,0.00390625,0.33984375,0.171875,0.0625,0.0390625,0.015625,0.01171875,0.375,0.1796875,0.10546875,0.0546875,0.015625,0.328125,0.1484375,0.0859375,0.0390625,0.3359375,0.1796875,0.04296875,0.3359375,0.13671875,0.33984375]},{"b":1786,"all":[0.062805175781,0.00090344806651],"cycle":[[0.047241210938,0.0017121784697],[0.056396484375,0.0018315173792],[0.060424804688,0.0020751953125],[0.06201171875,0.0022013574203],[0.062255859375,0.0022684504988],[0.062622070313,0.0023748072929],[0.064208984375,0.0024499601223],[0.061889648438,0.0024489462115]],"pair":[0.31640625,0.12109375,0.05078125,0.01171875,0.0078125,0.00390625,0,0.30078125,0.125,0.03515625,0.0234375,0.00390625,0,0.32421875,0.109375,0.0625,0.015625,0,0.28515625,0.11328125,0.05859375,0.01953125,0.328125,0.16015625,0.04296875,0.296875,0.09765625,0.3046875]},{"b":1983,"all":[0.056938171387,0.00073158599803],"cycle":[[0.04443359375,0.0014901560984],[0.0537109375,0.0016669568576],[0.057006835938,0.0019457960062],[0.059692382813,0.0021636451853],[0.056884765625,0.0021033466439],[0.057373046875,0.002136425362],[0.059326171875,0.0020877305543],[0.056396484375,0.0020474846396]],"pair":[0.29296875,0.0859375,0.03515625,0.00390625,0.00390625,0,0,0.27734375,0.1171875,0.0234375,0.0078125,0,0,0.30859375,0.09375,0.046875,0.01171875,0,0.2578125,0.11328125,0.046875,0.01953125,0.28125,0.1328125,0.01953125,0.26953125,0.0703125,0.2890625]},{"b":2217,"all":[0.052642822266,0.00064118819927],"cycle":[[0.041625976563,0.0012278389395],[0.05078125,0.0015178201331],[0.052978515625,0.0017818363407],[0.055053710938,0.0019663493922],[0.053833007813,0.0019619462016],[0.05224609375,0.0018241642975],[0.0546875,0.0019948064653],[0.053955078125,0.0019829952973]],"pair":[0.2578125,0.05859375,0.01171875,0.00390625,0,0,0,0.25390625,0.0859375,0.0234375,0.00390625,0,0,0.26953125,0.078125,0.02734375,0.0078125,0,0.2421875,0.09765625,0.03125,0.015625,0.26171875,0.0859375,0.01953125,0.21484375,0.046875,0.27734375]},{"b":2500,"all":[0.047790527344,0.00046959831419],"cycle":[[0.039428710938,0.0010339657977],[0.047119140625,0.0013836887973],[0.047973632813,0.0015552239142],[0.048095703125,0.0015644584798],[0.049682617188,0.001712041946],[0.049438476563,0.001704790542],[0.048950195313,0.0016449190537],[0.048461914063,0.0015631692986]],"pair":[0.21875,0.0390625,0,0.00390625,0,0,0,0.21484375,0.0546875,0.015625,0.00390625,0,0,0.2109375,0.04296875,0.01953125,0.0078125,0,0.1953125,0.0703125,0.0078125,0,0.24609375,0.06640625,0.01171875,0.1875,0.03515625,0.2265625]}],"128":[{"b":0,"all":[0.50622177124,0.012396391639],"cycle":[[0.51287841797,0.01737855093],[0.48986816406,0.018411110374],[0.51370239258,0.017248760427],[0.49499511719,0.017712050073],[0.51748657227,0.017557913665],[0.49304199219,0.018082078727],[0.50219726563,0.017963924557],[0.48803710938,0.018541675962]],"pair":[0.5,0.4921875,0.48046875,0.49609375,0.4765625,0.5,0.50390625,0.49609375,0.45703125,0.5390625,0.45703125,0.46484375,0.453125,0.4921875,0.52734375,0.5234375,0.51171875,0.484375,0.47265625,0.48828125,0.4765625,0.48046875,0.46484375,0.5078125,0.52734375,0.4921875,0.44140625,0.53125]},{"b":9,"all":[0.51303815842,0.013051266648],"cycle":[[0.5124206543,0.018109282038],[0.52069091797,0.017672293997],[0.52255249023,0.018218505003],[0.49935913086,0.018680770758],[0.51950073242,0.018278764955],[0.50677490234,0.018045965132],[0.51473999023,0.018008421072],[0.51663208008,0.018470413635]],"pair":[0.53515625,0.51953125,0.54296875,0.51171875,0.4921875,0.51171875,0.515625,0.5390625,0.484375,0.5390625,0.51171875,0.51171875,0.54296875,0.515625,0.53125,0.5234375,0.5390625,0.5234375,0.50390625,0.5078125,0.5078125,0.5234375,0.5234375,0.52734375,0.5390625,0.53125,0.5234375,0.515625]},{"b":18,"all":[0.51665353775,0.012752723453],"cycle":[[0.50952148438,0.018630615085],[0.52041625977,0.018331903009],[0.52191162109,0.017974083524],[0.5080871582,0.018099489129],[0.48733520508,0.018809679735],[0.52334594727,0.018702072144],[0.51596069336,0.018231146201],[0.51071166992,0.018594145082]],"pair":[0.51171875,0.56640625,0.51953125,0.48046875,0.4765625,0.48046875,0.51171875,0.4921875,0.53515625,0.4453125,0.53125,0.5,0.5,0.5,0.5,0.55859375,0.5,0.53125,0.49609375,0.51953125,0.51953125,0.515625,0.52734375,0.4765625,0.4921875,0.49609375,0.52734375,0.51171875]},{"b":27,"all":[0.48662900925,0.012724064146],"cycle":[[0.48168945313,0.018357514823],[0.49075317383,0.017921002419],[0.47946166992,0.018404921621],[0.47103881836,0.018200465088],[0.47247314453,0.018205057892],[0.49594116211,0.018067671606],[0.48071289063,0.017937152265],[0.47744750977,0.018141876958]],"pair":[0.4765625,0.45703125,0.44921875,0.484375,0.51953125,0.48828125,0.4921875,0.5078125,0.4921875,0.42578125,0.52734375,0.49609375,0.5,0.484375,0.48046875,0.5,0.49609375,0.484375,0.46875,0.4375,0.4765625,0.46484375,0.4609375,0.47265625,0.484375,0.5078125,0.47265625,0.49609375]},{"b":37,"all":[0.48300504684,0.013326680729],"cycle":[[0.49099731445,0.017640487214],[0.46627807617,0.018480044768],[0.46826171875,0.018245256093],[0.48052978516,0.018213841196],[0.44839477539,0.01835867099],[0.47073364258,0.018343216518],[0.4807434082,0.017856069205],[0.47164916992,0.01856128105]],"pair":[0.484375,0.50390625,0.4609375,0.42578125,0.49609375,0.4921875,0.44921875,0.48046875,0.42578125,0.4140625,0.484375,0.4375,0.46484375,0.45703125,0.44140625,0.4609375,0.46875,0.484375,0.44921875,0.484375,0.46875,0.4375,0.46484375,0.43359375,0.43359375,0.4609375,0.4765625,0.5]},{"b":48,"all":[0.47948694229,0.012326157026],"cycle":[[0.48007202148,0.017861295614],[0.4716796875,0.017688096395],[0.49227905273,0.017413609783],[0.46926879883,0.017643794538],[0.45687866211,0.017990920815],[0.4880065918,0.017514172636],[0.48309326172,0.017737954329],[0.46096801758,0.018090403195]],"pair":[0.515625,0.4765625,0.46875,0.41796875,0.5234375,0.4609375,0.4609375,0.43359375,0.46875,0.4609375,0.51953125,0.4921875,0.5078125,0.4921875,0.484375,0.48828125,0.51171875,0.484375,0.4296875,0.48828125,0.5078125,0.45703125,0.484375,0.46484375,0.44140625,0.52734375,0.48828125,0.46484375]},{"b":58,"all":[0.49436569214,0.012462354943],"cycle":[[0.4787902832,0.017588817756],[0.48727416992,0.018017764835],[0.48760986328,0.017624342171],[0.47869873047,0.017505286654],[0.49490356445,0.018038776883],[0.46319580078,0.018171355126],[0.48641967773,0.017994287134],[0.49935913086,0.018086223619]],"pair":[0.4453125,0.45703125,0.50390625,0.48046875,0.4609375,0.4609375,0.50390625,0.43359375,0.46875,0.48828125,0.4375,0.44140625,0.51171875,0.51171875,0.4921875,0.4453125,0.48046875,0.46484375,0.48046875,0.453125,0.4609375,0.47265625,0.51171875,0.53515625,0.5,0.4375,0.48828125,0.5078125]},{"b":69,"all":[0.4769115448,0.012230056635],"cycle":[[0.46466064453,0.017820694593],[0.46914672852,0.018151476374],[0.47009277344,0.018061060435],[0.48275756836,0.01796929185],[0.43273925781,0.018548461688],[0.48123168945,0.017291639449],[0.46441650391,0.017994488983],[0.46966552734,0.017934043632]],"pair":[0.44921875,0.484375,0.45703125,0.42578125,0.48828125,0.46484375,0.48046875,0.484375,0.51171875,0.40625,0.5390625,0.45703125,0.48828125,0.5,0.45703125,0.49609375,0.4921875,0.45703125,0.43359375,0.52734375,0.46875,0.46875,0.45703125,0.4453125,0.453125,0.44921875,0.5078125,0.48828125]},{"b":81,"all":[0.47326040268,0.011691144067],"cycle":[[0.46551513672,0.017120593107],[0.46524047852,0.01749333134],[0.47134399414,0.01767955172],[0.4674987793,0.017174037444],[0.47018432617,0.017750633548],[0.47998046875,0.017807603287],[0.46563720703,0.017865431013],[0.45785522461,0.017774709246]],"pair":[0.4375,0.50390625,0.48828125,0.4609375,0.5,0.44921875,0.48828125,0.4921875,0.47265625,0.46875,0.50390625,0.4609375,0.46484375,0.52734375,0.5,0.48828125,0.48046875,0.49609375,0.515625,0.48046875,0.484375,0.5234375,0.5,0.484375,0.4609375,0.4765625,0.5078125,0.51953125]},{"b":93,"all":[0.47995471954,0.012546221143],"cycle":[[0.45361328125,0.018651962785],[0.45162963867,0.018550343886],[0.47924804688,0.017787712758],[0.4655456543,0.018482133224],[0.45520019531,0.018698846626],[0.46298217773,0.018056996942],[0.48764038086,0.017675889087],[0.49038696289,0.017838092716]],"pair":[0.4453125,0.48046875,0.5078125,0.48828125,0.515625,0.5078125,0.48046875,0.4921875,0.453125,0.453125,0.453125,0.46875,0.46875,0.55859375,0.50390625,0.49609375,0.484375,0.5,0.515625,0.4921875,0.4921875,0.50390625,0.5,0.44140625,0.453125,0.47265625,0.46875,0.55078125]},{"b":105,"all":[0.45354223251,0.011492733059],"cycle":[[0.43420410156,0.017659646945],[0.42242431641,0.017939471272],[0.42758178711,0.017942745774],[0.45208740234,0.017687131279],[0.42556762695,0.018335806683],[0.45907592773,0.017309552146],[0.42883300781,0.017788847753],[0.45989990234,0.017133186579]],"pair":[0.47265625,0.4140625,0.4453125,0.4140625,0.4609375,0.51953125,0.453125,0.43359375,0.46484375,0.421875,0.44140625,0.4765625,0.48828125,0.45703125,0.47265625,0.48046875,0.4140625,0.50390625,0.4453125,0.49609375,0.4453125,0.484375,0.4375,0.4375,0.46484375,0.44921875,0.45703125,0.4765625]},{"b":118,"all":[0.45443725586,0.012035261255],"cycle":[[0.43222045898,0.018137402366],[0.42468261719,0.018811685096],[0.43270874023,0.017774750341],[0.43441772461,0.018433231313],[0.39895629883,0.018084791438],[0.43942260742,0.018445510724],[0.44964599609,0.017967033711],[0.44140625,0.018009414903]],"pair":[0.484375,0.484375,0.45703125,0.48828125,0.484375,0.5078125,0.49609375,0.421875,0.484375,0.4765625,0.48828125,0.46875,0.48046875,0.48828125,0.421875,0.5078125,0.45703125,0.4765625,0.45703125,0.48828125,0.4765625,0.48828125,0.46875,0.41015625,0.453125,0.515625,0.48046875,0.45703125]},{"b":132,"all":[0.45639467239,0.011046842795],"cycle":[[0.44125366211,0.017676513904],[0.43225097656,0.018035832073],[0.45465087891,0.017608901115],[0.45669555664,0.017497397888],[0.43002319336,0.017966599002],[0.43508911133,0.017681557087],[0.43475341797,0.017449155171],[0.45004272461,0.017298872456]],"pair":[0.49609375,0.51171875,0.5546875,0.50390625,0.5390625,0.50390625,0.51171875,0.4765625,0.4609375,0.5078125,0.515625,0.4609375,0.5,0.53125,0.50390625,0.50390625,0.484375,0.484375,0.5234375,0.49609375,0.50390625,0.5390625,0.484375,0.5,0.48828125,0.515625,0.5,0.48046875]},{"b":146,"all":[0.51266527176,0.012784302294],"cycle":[[0.47836303711,0.020235313779],[0.46005249023,0.020082544704],[0.49279785156,0.019534132502],[0.49224853516,0.019561719502],[0.48431396484,0.019841948556],[0.50158691406,0.019209041798],[0.48611450195,0.019623811492],[0.48965454102,0.019620947377]],"pair":[0.5,0.53125,0.55859375,0.5078125,0.52734375,0.4765625,0.4921875,0.47265625,0.52734375,0.48046875,0.4765625,0.47265625,0.51171875,0.5625,0.5,0.5546875,0.51953125,0.51953125,0.5078125,0.53125,0.55078125,0.546875,0.5078125,0.53125,0.50390625,0.49609375,0.53515625,0.50390625]},{"b":161,"all":[0.45847320557,0.011788844485],"cycle":[[0.42483520508,0.018496957478],[0.41796875,0.018932002728],[0.43719482422,0.018993034506],[0.41632080078,0.018780488038],[0.42181396484,0.018781667268],[0.43182373047,0.018638219284],[0.43658447266,0.018700010302],[0.38320922852,0.018650442355]],"pair":[0.52734375,0.51171875,0.5,0.5078125,0.48046875,0.49609375,0.44921875,0.5234375,0.45703125,0.44921875,0.5,0.515625,0.4453125,0.4921875,0.50390625,0.5234375,0.48046875,0.46875,0.48828125,0.5,0.4609375,0.45703125,0.48828125,0.44921875,0.42578125,0.50390625,0.5078125,0.4453125]},{"b":176,"all":[0.45242547989,0.011541092638],"cycle":[[0.43579101563,0.018758748077],[0.40603637695,0.019230576863],[0.39266967773,0.018386922384],[0.44131469727,0.018509582934],[0.44345092773,0.018754877811],[0.41619873047,0.01911006249],[0.43481445313,0.018545003752],[0.44760131836,0.018142168461]],"pair":[0.49609375,0.50390625,0.53515625,0.49609375,0.50390625,0.46875,0.53125,0.4765625,0.51171875,0.50390625,0.44140625,0.51171875,0.515625,0.5,0.5,0.47265625,0.45703125,0.4921875,0.5625,0.4921875,0.50390625,0.5546875,0.46484375,0.50390625,0.55859375,0.4609375,0.50390625,0.5234375]},{"b":192,"all":[0.41086769104,0.010305981346],"cycle":[[0.3757019043,0.017700591376],[0.38461303711,0.017489751661],[0.37075805664,0.017648448087],[0.38122558594,0.017804201671],[0.38485717773,0.017310389357],[0.3723449707,0.017370400238],[0.392578125,0.017416590388],[0.40570068359,0.016993935362]],"pair":[0.46875,0.5234375,0.50390625,0.453125,0.453125,0.44140625,0.47265625,0.4609375,0.47265625,0.4921875,0.44140625,0.47265625,0.47265625,0.4765625,0.42578125,0.44140625,0.4140625,0.4921875,0.52734375,0.44921875,0.4765625,0.484375,0.4453125,0.52734375,0.48828125,0.42578125,0.453125,0.48828125]},{"b":209,"all":[0.43629217148,0.011684022257],"cycle":[[0.40133666992,0.018971316237],[0.36224365234,0.01911761086],[0.36306762695,0.019148990986],[0.36499023438,0.018831029346],[0.38818359375,0.018809251103],[0.36779785156,0.018866513272],[0.39929199219,0.018247150451],[0.40078735352,0.018807482397]],"pair":[0.4765625,0.48046875,0.5234375,0.50390625,0.49609375,0.46875,0.55078125,0.44140625,0.44921875,0.49609375,0.4921875,0.44921875,0.48046875,0.44140625,0.4375,0.44921875,0.390625,0.48046875,0.5,0.4609375,0.47265625,0.4375,0.453125,0.4921875,0.515625,0.4609375,0.42578125,0.4921875]},{"b":227,"all":[0.38561487198,0.011107253934],"cycle":[[0.32110595703,0.017344003567],[0.32150268555,0.017513408562],[0.33779907227,0.017578084173],[0.34005737305,0.01734024173],[0.34783935547,0.017731911369],[0.33441162109,0.017737351443],[0.34893798828,0.016990038942],[0.35879516602,0.017145681655]],"pair":[0.4921875,0.5,0.48828125,0.46484375,0.4296875,0.46875,0.515625,0.4765625,0.48046875,0.48046875,0.47265625,0.4921875,0.51171875,0.50390625,0.44140625,0.484375,0.44921875,0.4765625,0.47265625,0.4609375,0.4921875,0.4921875,0.4453125,0.453125,0.5078125,0.46875,0.48828125,0.56640625]},{"b":246,"all":[0.38619565964,0.011025706904],"cycle":[[0.32846069336,0.017505064142],[0.34216308594,0.017845220586],[0.31814575195,0.017981704467],[0.34020996094,0.017622096098],[0.32284545898,0.017001508448],[0.33312988281,0.017485996742],[0.35922241211,0.017356439461],[0.35656738281,0.017117557227]],"pair":[0.48046875,0.54296875,0.49609375,0.46875,0.47265625,0.52734375,0.47265625,0.5,0.47265625,0.50390625,0.48828125,0.51953125,0.51953125,0.453125,0.44921875,0.45703125,0.44921875,0.4609375,0.4921875,0.5,0.54296875,0.50390625,0.4609375,0.484375,0.48828125,0.4921875,0.50390625,0.5390625]},{"b":266,"all":[0.37420892715,0.010037127436],"cycle":[[0.31887817383,0.016849882513],[0.31317138672,0.017220078581],[0.3391418457,0.016938805764],[0.32815551758,0.017139284121],[0.33697509766,0.017282767536],[0.32476806641,0.017212872723],[0.33825683594,0.016735159741],[0.34298706055,0.016498760298]],"pair":[0.51953125,0.54296875,0.50390625,0.50390625,0.48828125,0.49609375,0.5234375,0.5078125,0.46875,0.48046875,0.46484375,0.5,0.484375,0.5,0.515625,0.5078125,0.453125,0.5234375,0.45703125,0.46484375,0.4375,0.46875,0.46875,0.48828125,0.55078125,0.484375,0.5390625,0.51953125]},{"b":287,"all":[0.3602180481,0.0096461997561],"cycle":[[0.30389404297,0.016251782608],[0.30209350586,0.016928614501],[0.30133056641,0.016765393728],[0.32043457031,0.01653022089],[0.34136962891,0.016376173141],[0.31814575195,0.016097034984],[0.33325195313,0.017041213142],[0.34326171875,0.016393656309]],"pair":[0.5,0.5625,0.51171875,0.51953125,0.50390625,0.4921875,0.4921875,0.52734375,0.4921875,0.49609375,0.484375,0.51953125,0.49609375,0.515625,0.53515625,0.47265625,0.515625,0.5,0.53125,0.515625,0.5,0.48828125,0.515625,0.5078125,0.546875,0.51171875,0.48828125,0.5]},{"b":309,"all":[0.33961629868,0.0091498009303],"cycle":[[0.26473999023,0.015744807308],[0.2682800293,0.016080127387],[0.2737121582,0.016009712565],[0.29547119141,0.016259213144],[0.30575561523,0.015892586283],[0.29489135742,0.0162242348],[0.31567382813,0.016232912853],[0.30541992188,0.015986834371]],"pair":[0.515625,0.51953125,0.4921875,0.44921875,0.4921875,0.47265625,0.4765625,0.44921875,0.4609375,0.484375,0.48046875,0.50390625,0.48828125,0.484375,0.48046875,0.48828125,0.46484375,0.48828125,0.51953125,0.484375,0.49609375,0.4921875,0.44140625,0.484375,0.4765625,0.49609375,0.484375,0.50390625]},{"b":332,"all":[0.33169794083,0.009813614654],"cycle":[[0.25357055664,0.015839470677],[0.24438476563,0.015844493846],[0.28009033203,0.016040916941],[0.26977539063,0.015951119206],[0.28668212891,0.016159207495],[0.29000854492,0.016435699563],[0.30560302734,0.016075214883],[0.30236816406,0.015974421796]],"pair":[0.50390625,0.54296875,0.515625,0.46875,0.5,0.51953125,0.5,0.46875,0.4609375,0.4765625,0.45703125,0.42578125,0.48046875,0.484375,0.4921875,0.46875,0.5078125,0.53125,0.515625,0.48828125,0.51171875,0.4921875,0.45703125,0.515625,0.484375,0.51953125,0.4921875,0.515625]},{"b":357,"all":[0.29193115234,0.0081850306561],"cycle":[[0.2353515625,0.014341335048],[0.22045898438,0.01396417254],[0.23849487305,0.013954529614],[0.234375,0.014246227016],[0.23867797852,0.014225911307],[0.24295043945,0.013868730017],[0.2600402832,0.014339254661],[0.25900268555,0.01439589867]],"pair":[0.5078125,0.54296875,0.5,0.4609375,0.50390625,0.51171875,0.48046875,0.4765625,0.44921875,0.4609375,0.45703125,0.46875,0.47265625,0.51953125,0.46875,0.48828125,0.484375,0.5234375,0.48046875,0.5078125,0.51171875,0.51953125,0.41796875,0.44921875,0.51171875,0.5390625,0.5078125,0.48828125]},{"b":383,"all":[0.28980398178,0.0090026632797],"cycle":[[0.20343017578,0.013513587483],[0.21365356445,0.013997754033],[0.22033691406,0.013873747523],[0.22192382813,0.014090216091],[0.22219848633,0.013909610262],[0.22058105469,0.013808781491],[0.23544311523,0.014057878881],[0.24102783203,0.014022723001]],"pair":[0.48828125,0.50390625,0.5,0.52734375,0.53125,0.51953125,0.51171875,0.5,0.4921875,0.5234375,0.4921875,0.4765625,0.46875,0.5234375,0.45703125,0.51171875,0.47265625,0.5390625,0.55078125,0.47265625,0.52734375,0.51953125,0.4609375,0.45703125,0.50390625,0.52734375,0.49609375,0.51171875]},{"b":411,"all":[0.27106666565,0.0084701364294],"cycle":[[0.17391967773,0.012491270452],[0.17318725586,0.012666918358],[0.18621826172,0.013343824113],[0.19009399414,0.01300457505],[0.20278930664,0.012820795853],[0.20477294922,0.013104194563],[0.22454833984,0.013577482671],[0.21395874023,0.01295732329]],"pair":[0.44921875,0.46875,0.484375,0.453125,0.5078125,0.4609375,0.43359375,0.44921875,0.46875,0.48828125,0.4921875,0.4453125,0.421875,0.51953125,0.453125,0.46875,0.4453125,0.47265625,0.546875,0.50390625,0.484375,0.50390625,0.4921875,0.44921875,0.5390625,0.47265625,0.5078125,0.515625]},{"b":441,"all":[0.24879932404,0.0080512204684],"cycle":[[0.16668701172,0.012692407129],[0.18597412109,0.013778628242],[0.19171142578,0.013294070677],[0.18634033203,0.012915463354],[0.2077331543,0.012844235086],[0.19384765625,0.0128189898],[0.20962524414,0.013115219381],[0.20681762695,0.013243696139]],"pair":[0.4453125,0.5,0.47265625,0.4453125,0.4921875,0.46875,0.44140625,0.484375,0.49609375,0.4609375,0.46875,0.453125,0.453125,0.51171875,0.47265625,0.4921875,0.46875,0.46484375,0.53515625,0.50390625,0.46484375,0.51953125,0.515625,0.5,0.52734375,0.53515625,0.48828125,0.5078125]},{"b":473,"all":[0.23004293442,0.0068991485698],"cycle":[[0.14868164063,0.010978666139],[0.15383911133,0.010848656189],[0.15328979492,0.010337962172],[0.16265869141,0.010685189133],[0.17980957031,0.010833361476],[0.16912841797,0.010566428875],[0.18276977539,0.01122489573],[0.17221069336,0.010930390913]],"pair":[0.45703125,0.51953125,0.46484375,0.45703125,0.4609375,0.44921875,0.44921875,0.5,0.45703125,0.53125,0.49609375,0.45703125,0.48828125,0.4609375,0.47265625,0.46875,0.44140625,0.52734375,0.5234375,0.51171875,0.4609375,0.51953125,0.52734375,0.5234375,0.5546875,0.53515625,0.51171875,0.5]},{"b":507,"all":[0.22316408157,0.0061049055954],"cycle":[[0.14010620117,0.010385588316],[0.15664672852,0.010862166461],[0.16711425781,0.01143744174],[0.15615844727,0.011107999782],[0.16250610352,0.010420682836],[0.16799926758,0.010949170641],[0.17260742188,0.010881662893],[0.18792724609,0.011484769128]],"pair":[0.484375,0.5,0.42578125,0.44921875,0.45703125,0.42578125,0.4140625,0.50390625,0.453125,0.515625,0.50390625,0.4375,0.4375,0.4296875,0.48828125,0.46484375,0.484375,0.5,0.4609375,0.45703125,0.421875,0.46875,0.515625,0.515625,0.546875,0.48828125,0.55078125,0.4921875]},{"b":543,"all":[0.19705200195,0.0064156535965],"cycle":[[0.12564086914,0.008895923957],[0.13296508789,0.0090945360627],[0.13900756836,0.0094170333595],[0.1448059082,0.0096524579762],[0.14157104492,0.0090677847729],[0.14895629883,0.010017520996],[0.14804077148,0.0095591462409],[0.16223144531,0.009975060494]],"pair":[0.4921875,0.515625,0.48046875,0.48046875,0.4453125,0.4140625,0.42578125,0.55859375,0.49609375,0.55859375,0.49609375,0.45703125,0.484375,0.5,0.515625,0.484375,0.48828125,0.5,0.54296875,0.48046875,0.48046875,0.51953125,0.5,0.52734375,0.546875,0.53125,0.5390625,0.53125]},{"b":583,"all":[0.1724615097,0.0048055267079],"cycle":[[0.1047668457,0.0076938328365],[0.10232543945,0.0068262579317],[0.11791992188,0.0079656071609],[0.11642456055,0.0077428100668],[0.1291809082,0.0087926618316],[0.12145996094,0.0081863666681],[0.13201904297,0.0080658966586],[0.12619018555,0.0078665896801]],"pair":[0.44921875,0.5,0.4375,0.44140625,0.38671875,0.3984375,0.3828125,0.51171875,0.453125,0.453125,0.4375,0.4296875,0.37890625,0.44140625,0.46875,0.43359375,0.4296875,0.4375,0.48828125,0.4453125,0.4453125,0.453125,0.4375,0.48828125,0.46875,0.4765625,0.47265625,0.4921875]},{"b":625,"all":[0.16306400299,0.0049094042109],"cycle":[[0.089874267578,0.0066443688488],[0.094665527344,0.0066424328852],[0.11145019531,0.0073911196951],[0.10433959961,0.0075602573119],[0.10879516602,0.0075663726245],[0.11056518555,0.0074699589702],[0.12121582031,0.0077606236585],[0.12072753906,0.0074627196253]],"pair":[0.46484375,0.484375,0.421875,0.421875,0.39453125,0.41796875,0.390625,0.4921875,0.44140625,0.44140625,0.453125,0.44140625,0.4375,0.4453125,0.4765625,0.4765625,0.4765625,0.48046875,0.44140625,0.421875,0.48046875,0.4296875,0.4296875,0.45703125,0.484375,0.50390625,0.49609375,0.48828125]},{"b":671,"all":[0.14359235764,0.0036819874252],"cycle":[[0.07177734375,0.0053459681371],[0.088134765625,0.0059573098353],[0.092041015625,0.0061611479408],[0.085601806641,0.0057058142526],[0.094390869141,0.0063019984718],[0.10140991211,0.0065935804272],[0.10287475586,0.0058082315103],[0.11846923828,0.00695223889]],"pair":[0.4453125,0.484375,0.38671875,0.39453125,0.3828125,0.41015625,0.390625,0.46875,0.41015625,0.46875,0.421875,0.4453125,0.453125,0.4375,0.46484375,0.48828125,0.52734375,0.5078125,0.46875,0.44140625,0.484375,0.46484375,0.453125,0.46484375,0.51953125,0.5390625,0.50390625,0.54296875]},{"b":720,"all":[0.13500547409,0.0036754267737],"cycle":[[0.077819824219,0.0065409542529],[0.081298828125,0.005930096052],[0.096618652344,0.0066966148292],[0.093902587891,0.0065630224498],[0.099029541016,0.0062752970823],[0.0986328125,0.0062021555966],[0.10217285156,0.0062439562055],[0.1028137207,0.0061572529915]],"pair":[0.44140625,0.47265625,0.3984375,0.40234375,0.4140625,0.38671875,0.390625,0.4609375,0.43359375,0.48828125,0.4296875,0.4296875,0.43359375,0.4609375,0.4921875,0.484375,0.5078125,0.48046875,0.4609375,0.5,0.48046875,0.44140625,0.49609375,0.48046875,0.55078125,0.52734375,0.50390625,0.55078125]},{"b":774,"all":[0.11926794052,0.003296360578],"cycle":[[0.056671142578,0.0040209511838],[0.071166992188,0.0051212225337],[0.076904296875,0.0048001339274],[0.083648681641,0.00557255276],[0.089111328125,0.0056447947812],[0.08935546875,0.0054970402225],[0.096557617188,0.0052796160725],[0.095916748047,0.0057504385038]],"pair":[0.4375,0.43359375,0.359375,0.35546875,0.359375,0.3515625,0.30078125,0.453125,0.45703125,0.4765625,0.42578125,0.4296875,0.39453125,0.44921875,0.4609375,0.46484375,0.46484375,0.44921875,0.46875,0.4921875,0.484375,0.4375,0.4921875,0.4609375,0.50390625,0.546875,0.4765625,0.51171875]},{"b":833,"all":[0.10990047455,0.003025202769],"cycle":[[0.050659179688,0.0039064818669],[0.065887451172,0.0044958981427],[0.070190429688,0.0046087633401],[0.078491210938,0.0049773925762],[0.079467773438,0.0047437730784],[0.081878662109,0.0047456909042],[0.082000732422,0.00483605795],[0.087585449219,0.0046582684952]],"pair":[0.45703125,0.41015625,0.37109375,0.359375,0.359375,0.33203125,0.28125,0.4453125,0.4609375,0.44140625,0.4453125,0.40625,0.359375,0.43359375,0.4375,0.453125,0.453125,0.40625,0.4765625,0.5,0.4375,0.44140625,0.4765625,0.46875,0.47265625,0.51953125,0.45703125,0.4765625]},{"b":898,"all":[0.095070838928,0.0020968718396],"cycle":[[0.052337646484,0.0041683836571],[0.060089111328,0.004073865948],[0.062255859375,0.00384348389],[0.066558837891,0.0041368693234],[0.072143554688,0.0044188183607],[0.073455810547,0.0041595950903],[0.075592041016,0.0042210145903],[0.079193115234,0.0044152492422]],"pair":[0.46875,0.38671875,0.37109375,0.33984375,0.328125,0.296875,0.25,0.421875,0.44140625,0.41796875,0.42578125,0.3671875,0.33984375,0.4375,0.4296875,0.4375,0.42578125,0.4140625,0.46875,0.4609375,0.4453125,0.40234375,0.4375,0.46484375,0.42578125,0.48828125,0.44140625,0.48828125]},{"b":969,"all":[0.082204818726,0.0020088163693],"cycle":[[0.039825439453,0.0028649138279],[0.051940917969,0.0034880120935],[0.054260253906,0.0033858448581],[0.0595703125,0.0035237005562],[0.061889648438,0.0034813147902],[0.067352294922,0.0036749158346],[0.06201171875,0.0033348951234],[0.070281982422,0.003563672169]],"pair":[0.4375,0.36328125,0.33203125,0.3046875,0.31640625,0.2421875,0.2109375,0.42578125,0.421875,0.40234375,0.3984375,0.3203125,0.28515625,0.42578125,0.42578125,0.4375,0.359375,0.36328125,0.46484375,0.48046875,0.40625,0.3828125,0.46484375,0.484375,0.4296875,0.45703125,0.46484375,0.4921875]},{"b":1048,"all":[0.072929859161,0.0014277581237],"cycle":[[0.03564453125,0.0022338219746],[0.040985107422,0.0023253866817],[0.0439453125,0.0023763938884],[0.051361083984,0.002548139839],[0.052642822266,0.002441495258],[0.057769775391,0.0025213163702],[0.059173583984,0.0025576620828],[0.060852050781,0.0025576656527]],"pair":[0.4296875,0.36328125,0.33984375,0.3046875,0.31640625,0.2421875,0.2265625,0.4140625,0.3984375,0.40625,0.38671875,0.296875,0.265625,0.4453125,0.390625,0.43359375,0.3125,0.34765625,0.46484375,0.4921875,0.39453125,0.4140625,0.4921875,0.4765625,0.4375,0.5234375,0.4921875,0.515625]},{"b":1136,"all":[0.06335401535,0.0011042553877],"cycle":[[0.033111572266,0.0022109914012],[0.040740966797,0.0025504492699],[0.044097900391,0.0026647342659],[0.045928955078,0.0025563194457],[0.051361083984,0.0026400480672],[0.055419921875,0.0026288971311],[0.053802490234,0.0026708783691],[0.057434082031,0.0025975208003]],"pair":[0.43359375,0.3671875,0.328125,0.29296875,0.28515625,0.21484375,0.19921875,0.4453125,0.3828125,0.3828125,0.359375,0.28125,0.2421875,0.4453125,0.40625,0.41796875,0.3125,0.29296875,0.453125,0.46484375,0.35546875,0.3671875,0.52734375,0.44921875,0.39453125,0.46875,0.4609375,0.4765625]},{"b":1235,"all":[0.057853221893,0.00099731578968],"cycle":[[0.031280517578,0.0020573350135],[0.037841796875,0.0023044355565],[0.041473388672,0.0024432478298],[0.044219970703,0.0024779800327],[0.048583984375,0.0025292022408],[0.05078125,0.002324281504],[0.051025390625,0.002594169426],[0.051666259766,0.0024375188958]],"pair":[0.44921875,0.3828125,0.3125,0.2578125,0.2421875,0.19921875,0.1640625,0.4453125,0.359375,0.36328125,0.33203125,0.2734375,0.2109375,0.45703125,0.37890625,0.40625,0.30078125,0.296875,0.4375,0.4609375,0.35546875,0.36328125,0.4765625,0.46484375,0.375,0.46484375,0.48046875,0.48046875]},{"b":1346,"all":[0.052875041962,0.00086407128161],"cycle":[[0.031005859375,0.0019989618898],[0.034576416016,0.002047676386],[0.038848876953,0.0021270082731],[0.040374755859,0.0021294176901],[0.044219970703,0.0022272060568],[0.048278808594,0.0022742102699],[0.048370361328,0.0023080581138],[0.05029296875,0.0024570576739]],"pair":[0.46484375,0.3828125,0.296875,0.2578125,0.2421875,0.1875,0.16796875,0.453125,0.36328125,0.33984375,0.296875,0.23046875,0.18359375,0.4375,0.38671875,0.390625,0.3046875,0.25,0.421875,0.421875,0.36328125,0.3203125,0.46875,0.44140625,0.359375,0.5,0.46484375,0.4921875]},{"b":1473,"all":[0.046056747437,0.00070993514449],"cycle":[[0.026916503906,0.0016418743986],[0.031005859375,0.0017865526278],[0.034790039063,0.0019108861095],[0.037384033203,0.0019118023504],[0.040618896484,0.0020043545244],[0.044677734375,0.0020092256043],[0.044921875,0.0021905001201],[0.047637939453,0.0022354032543]],"pair":[0.48046875,0.37109375,0.296875,0.21875,0.21875,0.171875,0.15234375,0.46875,0.36328125,0.3125,0.28515625,0.19921875,0.1640625,0.4296875,0.375,0.3671875,0.2578125,0.2265625,0.4296875,0.42578125,0.3515625,0.30078125,0.4921875,0.46875,0.3515625,0.48828125,0.4765625,0.5]},{"b":1618,"all":[0.039338111877,0.00052834303416],"cycle":[[0.022918701172,0.0013058612283],[0.027954101563,0.0014780088738],[0.030212402344,0.0015015582471],[0.033477783203,0.0015283123882],[0.035614013672,0.0016171696853],[0.037994384766,0.001655761772],[0.037628173828,0.0016943198224],[0.039245605469,0.0017035346666]],"pair":[0.45703125,0.34375,0.25,0.19140625,0.17578125,0.12109375,0.11328125,0.45703125,0.34765625,0.2734375,0.234375,0.1796875,0.13671875,0.45703125,0.33984375,0.3046875,0.21484375,0.1640625,0.4453125,0.40625,0.31640625,0.24609375,0.45703125,0.4296875,0.31640625,0.46484375,0.43359375,0.46484375]},{"b":1786,"all":[0.0344581604,0.0004248344654],"cycle":[[0.019256591797,0.00096096789243],[0.024261474609,0.0011603905284],[0.025909423828,0.0011784670428],[0.028656005859,0.0013111866824],[0.029449462891,0.0012365516617],[0.031280517578,0.0013233307166],[0.032745361328,0.0014605677908],[0.033477783203,0.0014562604668]],"pair":[0.43359375,0.32421875,0.21484375,0.1484375,0.12890625,0.078125,0.0625,0.44140625,0.31640625,0.25,0.19140625,0.12890625,0.08203125,0.4296875,0.30859375,0.24609375,0.1484375,0.1015625,0.4140625,0.35546875,0.234375,0.18359375,0.4140625,0.34375,0.27734375,0.40625,0.35546875,0.46484375]},{"b":1983,"all":[0.030365943909,0.00035841089432],"cycle":[[0.017486572266,0.00088117178677],[0.022247314453,0.0010301704735],[0.022583007813,0.00096932515606],[0.02587890625,0.0011453251383],[0.027221679688,0.0011842313094],[0.029052734375,0.0012914183424],[0.030700683594,0.0013225314875],[0.03076171875,0.0014048956705]],"pair":[0.41015625,0.28125,0.171875,0.109375,0.08984375,0.0625,0.05078125,0.43359375,0.296875,0.1953125,0.14453125,0.109375,0.0859375,0.39453125,0.265625,0.18359375,0.1015625,0.078125,0.40234375,0.33203125,0.2109375,0.14453125,0.40234375,0.33984375,0.2421875,0.4375,0.3359375,0.4765625]},{"b":2217,"all":[0.025889396667,0.00025894852245],"cycle":[[0.015350341797,0.00070439747128],[0.019836425781,0.000898583897],[0.021240234375,0.00087440017101],[0.023284912109,0.00098081485697],[0.024475097656,0.0010447815529],[0.025207519531,0.0010900557396],[0.025604248047,0.0011148408241],[0.026153564453,0.0011858570373]],"pair":[0.3828125,0.25,0.12109375,0.07421875,0.05859375,0.0234375,0.0234375,0.41015625,0.265625,0.15234375,0.1171875,0.0625,0.046875,0.40234375,0.2578125,0.16796875,0.078125,0.05078125,0.40625,0.296875,0.16796875,0.1015625,0.40625,0.28515625,0.1640625,0.38671875,0.26953125,0.40234375]},{"b":2500,"all":[0.022409915924,0.00019122686462],"cycle":[[0.013732910156,0.00057772952301],[0.017028808594,0.00068080772472],[0.019378662109,0.00072610914631],[0.020477294922,0.00077128080294],[0.021667480469,0.00082889988049],[0.021942138672,0.00085157864729],[0.022735595703,0.00093794947489],[0.022613525391,0.00094649263871]],"pair":[0.34765625,0.1953125,0.109375,0.05078125,0.02734375,0.015625,0.0078125,0.37109375,0.2109375,0.1171875,0.05859375,0.046875,0.015625,0.3984375,0.23828125,0.14453125,0.08203125,0.0234375,0.41015625,0.24609375,0.125,0.05078125,0.40234375,0.25390625,0.12890625,0.375,0.22265625,0.37890625]}],"512":[{"b":0,"all":[0.48593115807,0.01286294203],"cycle":[[0.47956085205,0.017869283602],[0.49360656738,0.017875321273],[0.48063659668,0.017748111944],[0.48821258545,0.018265769205],[0.47922515869,0.018126921534],[0.47484588623,0.018303188061],[0.46726989746,0.018186519837],[0.4878692627,0.017883785787]],"pair":[0.5078125,0.453125,0.47265625,0.4453125,0.45703125,0.4765625,0.51171875,0.45703125,0.50390625,0.4765625,0.49609375,0.47265625,0.4921875,0.48046875,0.4921875,0.44140625,0.44140625,0.43359375,0.50390625,0.484375,0.46875,0.49609375,0.4296875,0.4609375,0.46484375,0.45703125,0.45703125,0.48046875]},{"b":9,"all":[0.47994408011,0.012575589273],"cycle":[[0.48824310303,0.017816761123],[0.48780822754,0.017209516938],[0.47594451904,0.017878211745],[0.48358154297,0.017842500416],[0.47575378418,0.018192644868],[0.47243499756,0.017496879021],[0.49263000488,0.017348940654],[0.49715423584,0.017041829557]],"pair":[0.515625,0.484375,0.49609375,0.46875,0.484375,0.47265625,0.4765625,0.50390625,0.47265625,0.50390625,0.484375,0.51171875,0.515625,0.48828125,0.4375,0.49609375,0.49609375,0.47265625,0.51171875,0.4609375,0.53515625,0.47265625,0.4765625,0.48046875,0.4765625,0.4921875,0.4609375,0.52734375]},{"b":18,"all":[0.51805949211,0.013245725907],"cycle":[[0.50255584717,0.018448714406],[0.52207946777,0.018292168438],[0.50831604004,0.01855102595],[0.51475524902,0.018631225502],[0.50214385986,0.018714998897],[0.5259475708,0.018364322751],[0.5135269165,0.018525125186],[0.50928497314,0.018492764022]],"pair":[0.50390625,0.4609375,0.5078125,0.50390625,0.49609375,0.46875,0.4453125,0.48046875,0.53125,0.48828125,0.4921875,0.578125,0.5546875,0.54296875,0.5390625,0.484375,0.49609375,0.48828125,0.49609375,0.5078125,0.5234375,0.48828125,0.49609375,0.44140625,0.5,0.515625,0.46875,0.5078125]},{"b":27,"all":[0.50688844919,0.01220001563],"cycle":[[0.51541137695,0.017876619179],[0.48796081543,0.017886589931],[0.50903320313,0.017786651611],[0.50654602051,0.017944992698],[0.50852203369,0.017869400562],[0.49383544922,0.017917516031],[0.4806137085,0.017938470963],[0.51351165771,0.017673599291]],"pair":[0.5234375,0.57421875,0.50390625,0.51171875,0.50390625,0.45703125,0.5234375,0.484375,0.5,0.46875,0.453125,0.48828125,0.50390625,0.51953125,0.48046875,0.484375,0.5,0.4921875,0.47265625,0.51953125,0.50390625,0.53125,0.50390625,0.46875,0.4921875,0.48828125,0.48828125,0.46484375]},{"b":37,"all":[0.52373939753,0.012546479153],"cycle":[[0.54079437256,0.017960693613],[0.52658081055,0.018415629424],[0.55153656006,0.017602081786],[0.53282928467,0.018060692593],[0.50671386719,0.018364906353],[0.50122070313,0.018959509236],[0.52978515625,0.018003897995],[0.53733825684,0.018446854786]],"pair":[0.54296875,0.58203125,0.57421875,0.47265625,0.53125,0.55859375,0.5625,0.57421875,0.54296875,0.5234375,0.51171875,0.55859375,0.58984375,0.5859375,0.54296875,0.484375,0.5859375,0.55859375,0.53125,0.51171875,0.55859375,0.56640625,0.48046875,0.515625,0.51171875,0.5,0.50390625,0.53125]},{"b":48,"all":[0.48572918773,0.011595962171],"cycle":[[0.49736785889,0.01790033384],[0.50062561035,0.017292985757],[0.49600219727,0.017209850469],[0.48277282715,0.017979863063],[0.48819732666,0.017536822108],[0.45783233643,0.01845390092],[0.51151275635,0.016941998648],[0.49892425537,0.017566248619]],"pair":[0.5234375,0.5390625,0.52734375,0.5078125,0.4453125,0.53515625,0.5078125,0.484375,0.53125,0.53515625,0.5,0.52734375,0.51171875,0.53125,0.515625,0.484375,0.51171875,0.55078125,0.51953125,0.46484375,0.515625,0.50390625,0.4609375,0.5546875,0.52734375,0.5,0.48828125,0.54296875]},{"b":58,"all":[0.46292093396,0.011997643875],"cycle":[[0.4462890625,0.017518127707],[0.46514892578,0.01713774606],[0.45387268066,0.017848277955],[0.45489501953,0.017677190454],[0.4409942627,0.018226026926],[0.45618438721,0.017895529154],[0.45016479492,0.017806881236],[0.45602416992,0.017352519204]],"pair":[0.48828125,0.41796875,0.51171875,0.40234375,0.47265625,0.46875,0.4375,0.484375,0.50390625,0.45703125,0.49609375,0.44921875,0.4765625,0.43359375,0.41796875,0.44921875,0.45703125,0.4453125,0.4609375,0.4296875,0.46875,0.48046875,0.44140625,0.40625,0.41796875,0.46484375,0.4921875,0.4765625]},{"b":69,"all":[0.48071116209,0.012607732426],"cycle":[[0.4846496582,0.018213563975],[0.47478485107,0.018728970181],[0.46365356445,0.018502644776],[0.485206604,0.017862874365],[0.48977661133,0.01764980145],[0.50342559814,0.017338102614],[0.465675354,0.018584904256],[0.46463775635,0.018176879724]],"pair":[0.48046875,0.47265625,0.50390625,0.49609375,0.53125,0.4765625,0.4921875,0.49609375,0.49609375,0.48046875,0.53125,0.47265625,0.5078125,0.50390625,0.49609375,0.4609375,0.453125,0.5,0.5234375,0.5234375,0.484375,0.51953125,0.4765625,0.51953125,0.4765625,0.515625,0.5234375,0.484375]},{"b":81,"all":[0.47300985456,0.012221743501],"cycle":[[0.46559906006,0.017870753542],[0.4547958374,0.018133938896],[0.46983337402,0.017969608586],[0.46378326416,0.017472524698],[0.44415283203,0.018120805988],[0.47366333008,0.017751482876],[0.44207763672,0.017868868392],[0.45706939697,0.017875667862]],"pair":[0.4765625,0.51171875,0.53515625,0.48828125,0.50390625,0.53515625,0.51953125,0.47265625,0.46875,0.41796875,0.48828125,0.4453125,0.5078125,0.4453125,0.4921875,0.484375,0.46875,0.51171875,0.43359375,0.49609375,0.5,0.51953125,0.453125,0.43359375,0.46484375,0.46484375,0.51171875,0.515625]},{"b":93,"all":[0.49737891555,0.012794760417],"cycle":[[0.51281738281,0.018229396936],[0.46810150146,0.019538137347],[0.51043701172,0.01832385289],[0.47758483887,0.018565826473],[0.48975372314,0.018536852594],[0.49263000488,0.018662907496],[0.46901702881,0.019083285094],[0.4769744873,0.018572716251]],"pair":[0.5,0.5390625,0.5234375,0.578125,0.53515625,0.5,0.5234375,0.51953125,0.48046875,0.45703125,0.4609375,0.48046875,0.5234375,0.51171875,0.53125,0.50390625,0.53515625,0.50390625,0.52734375,0.49609375,0.4765625,0.50390625,0.50390625,0.50390625,0.50390625,0.48046875,0.52734375,0.52734375]},{"b":105,"all":[0.46504545212,0.011803210414],"cycle":[[0.43878173828,0.018413050745],[0.45097351074,0.017865799982],[0.43965911865,0.018348004337],[0.4566116333,0.017484416273],[0.47884368896,0.017412009581],[0.4479675293,0.018165992246],[0.43466186523,0.018165024775],[0.46867370605,0.017271930641]],"pair":[0.4453125,0.46484375,0.44140625,0.5390625,0.45703125,0.44921875,0.44921875,0.5234375,0.5,0.5078125,0.44921875,0.46484375,0.5234375,0.4453125,0.48828125,0.4375,0.46484375,0.47265625,0.484375,0.4765625,0.44921875,0.5,0.46484375,0.46875,0.55859375,0.50390625,0.49609375,0.4453125]},{"b":118,"all":[0.46963685751,0.012042445925],"cycle":[[0.45855712891,0.018557338702],[0.45484924316,0.018428367751],[0.43719482422,0.018757383211],[0.46228790283,0.017909903761],[0.45995330811,0.018381662724],[0.44197845459,0.018608368384],[0.44296264648,0.018806205353],[0.46266174316,0.018060121292]],"pair":[0.5078125,0.515625,0.49609375,0.47265625,0.48828125,0.4765625,0.4453125,0.48828125,0.5,0.5078125,0.5,0.4765625,0.46875,0.51171875,0.54296875,0.51953125,0.5,0.46484375,0.50390625,0.49609375,0.5,0.5234375,0.50390625,0.515625,0.49609375,0.4921875,0.5,0.5]},{"b":132,"all":[0.47792440653,0.012185152216],"cycle":[[0.45447540283,0.019239098044],[0.4607925415,0.019133474183],[0.44436645508,0.019633238455],[0.48792266846,0.018771522566],[0.47174835205,0.018695347245],[0.46461486816,0.019165291349],[0.45886230469,0.018629180056],[0.46144104004,0.019005477592]],"pair":[0.51171875,0.4921875,0.49609375,0.4921875,0.49609375,0.52734375,0.5,0.48828125,0.578125,0.5078125,0.5234375,0.48828125,0.50390625,0.5,0.5625,0.50390625,0.5234375,0.52734375,0.546875,0.51953125,0.52734375,0.5546875,0.53125,0.515625,0.54296875,0.54296875,0.51171875,0.52734375]},{"b":146,"all":[0.47447443008,0.012204242068],"cycle":[[0.43157196045,0.019148468761],[0.45527648926,0.01869144234],[0.45643615723,0.018640684206],[0.45666503906,0.018747098549],[0.44234466553,0.01904689298],[0.43834686279,0.019196330523],[0.43566131592,0.019390400348],[0.46362304688,0.018617700553]],"pair":[0.49609375,0.5078125,0.4609375,0.4453125,0.484375,0.453125,0.50390625,0.51953125,0.48828125,0.51953125,0.515625,0.546875,0.52734375,0.49609375,0.5234375,0.4921875,0.48046875,0.54296875,0.50390625,0.484375,0.5,0.4765625,0.48828125,0.4921875,0.515625,0.421875,0.46875,0.52734375]},{"b":161,"all":[0.43880906701,0.010836118998],"cycle":[[0.40905761719,0.018352616793],[0.43271636963,0.017624822252],[0.4076385498,0.01803202729],[0.44365692139,0.017612394049],[0.44245910645,0.017914469409],[0.40135192871,0.018532966024],[0.40221405029,0.018447148417],[0.44204711914,0.01740540469]],"pair":[0.5,0.48828125,0.4921875,0.5,0.49609375,0.4765625,0.5078125,0.51953125,0.55078125,0.53515625,0.484375,0.515625,0.55859375,0.53125,0.5234375,0.44140625,0.4921875,0.5390625,0.54296875,0.49609375,0.49609375,0.546875,0.46484375,0.5234375,0.55859375,0.4921875,0.51171875,0.50390625]},{"b":176,"all":[0.43328475952,0.011106243424],"cycle":[[0.3928604126,0.018381871992],[0.39720916748,0.017992439729],[0.4066619873,0.018085128567],[0.40469360352,0.017895063121],[0.37844848633,0.018344070264],[0.39277648926,0.018414836784],[0.38887023926,0.018378952975],[0.3811416626,0.01810642075]],"pair":[0.48046875,0.4921875,0.515625,0.49609375,0.46484375,0.453125,0.49609375,0.5625,0.5234375,0.4921875,0.484375,0.5,0.53125,0.546875,0.51171875,0.484375,0.484375,0.5078125,0.5078125,0.515625,0.47265625,0.52734375,0.484375,0.4453125,0.5,0.51171875,0.4921875,0.44921875]},{"b":192,"all":[0.42091569304,0.011439766275],"cycle":[[0.40705871582,0.018242517667],[0.40059661865,0.018033471833],[0.3935546875,0.018167775961],[0.3888092041,0.017748290767],[0.40074157715,0.01782229142],[0.41046142578,0.018433344348],[0.35800933838,0.018012996484],[0.39635467529,0.018211021054]],"pair":[0.51171875,0.53515625,0.515625,0.4921875,0.51953125,0.49609375,0.50390625,0.55078125,0.5390625,0.52734375,0.53515625,0.5,0.515625,0.515625,0.50390625,0.51953125,0.47265625,0.49609375,0.49609375,0.49609375,0.48046875,0.484375,0.484375,0.4765625,0.5078125,0.49609375,0.55078125,0.515625]},{"b":209,"all":[0.42217022181,0.010489348548],"cycle":[[0.36685943604,0.018110225608],[0.38668823242,0.018087098382],[0.38645935059,0.017752716546],[0.38861083984,0.017666430351],[0.38382720947,0.018127473888],[0.38112640381,0.018297323744],[0.37699127197,0.018297203482],[0.38960266113,0.017811487947]],"pair":[0.46484375,0.46875,0.53515625,0.46875,0.48046875,0.4765625,0.47265625,0.50390625,0.515625,0.484375,0.5,0.4921875,0.5,0.53515625,0.46484375,0.52734375,0.51953125,0.515625,0.5078125,0.53515625,0.53515625,0.51171875,0.51171875,0.51953125,0.484375,0.48046875,0.52734375,0.5]},{"b":227,"all":[0.40077733994,0.010202795117],"cycle":[[0.34674072266,0.017715422791],[0.32694244385,0.017688782148],[0.37198638916,0.017847857306],[0.36515045166,0.017278460706],[0.3291015625,0.017402442527],[0.36443328857,0.017932509169],[0.35200500488,0.017915107514],[0.36242675781,0.017431623528]],"pair":[0.40625,0.55078125,0.45703125,0.42578125,0.4921875,0.453125,0.46875,0.484375,0.5078125,0.5078125,0.484375,0.48046875,0.4609375,0.5546875,0.47265625,0.52734375,0.5390625,0.55078125,0.51953125,0.52734375,0.53125,0.5390625,0.515625,0.46484375,0.5234375,0.51171875,0.51171875,0.51171875]},{"b":246,"all":[0.38794118166,0.010342838846],"cycle":[[0.33892822266,0.017581006564],[0.34099578857,0.017679319516],[0.31764984131,0.017181521947],[0.3433303833,0.017795278873],[0.36400604248,0.017699113643],[0.3381652832,0.017789031608],[0.33626556396,0.017991679778],[0.35892486572,0.017383885864]],"pair":[0.4765625,0.4921875,0.47265625,0.50390625,0.484375,0.515625,0.4921875,0.48828125,0.49609375,0.5625,0.4921875,0.5234375,0.546875,0.49609375,0.52734375,0.5390625,0.4921875,0.5234375,0.49609375,0.50390625,0.4765625,0.5625,0.51171875,0.5,0.53125,0.5078125,0.5390625,0.51953125]},{"b":266,"all":[0.37533152103,0.0097153442468],"cycle":[[0.31119537354,0.016896526859],[0.33959197998,0.017229711655],[0.31882476807,0.017527536079],[0.32832336426,0.016984489576],[0.3232421875,0.017029011485],[0.31326293945,0.016991155321],[0.31269836426,0.017308886942],[0.32093811035,0.017030695838]],"pair":[0.42578125,0.48046875,0.49609375,0.5078125,0.484375,0.4765625,0.47265625,0.48828125,0.484375,0.51953125,0.48828125,0.4765625,0.46484375,0.4765625,0.48046875,0.47265625,0.4296875,0.47265625,0.4765625,0.5234375,0.46484375,0.4765625,0.453125,0.44921875,0.5,0.4765625,0.47265625,0.43359375]},{"b":287,"all":[0.34248068929,0.0089801058421],"cycle":[[0.27857208252,0.015903044275],[0.27827453613,0.016032576307],[0.28685760498,0.016554817019],[0.28477478027,0.016347816752],[0.29419708252,0.015850953595],[0.29696655273,0.016277696899],[0.30999755859,0.016154082439],[0.28837585449,0.016470822399]],"pair":[0.48046875,0.50390625,0.515625,0.48046875,0.51171875,0.48046875,0.44140625,0.50390625,0.4921875,0.5234375,0.50390625,0.5,0.48046875,0.47265625,0.4921875,0.49609375,0.5234375,0.51171875,0.51171875,0.4921875,0.4609375,0.48046875,0.46484375,0.47265625,0.515625,0.54296875,0.48046875,0.48046875]},{"b":309,"all":[0.34677353501,0.0098358678045],"cycle":[[0.29931640625,0.016929801159],[0.29750061035,0.017126988214],[0.2982711792,0.016478774437],[0.30319976807,0.016985671544],[0.28210449219,0.016642457429],[0.29114532471,0.016983492668],[0.29261779785,0.016492112341],[0.28578186035,0.016541565954]],"pair":[0.5234375,0.4765625,0.48046875,0.5,0.49609375,0.43359375,0.5078125,0.50390625,0.515625,0.52734375,0.47265625,0.4765625,0.484375,0.48828125,0.49609375,0.47265625,0.546875,0.5234375,0.48828125,0.51953125,0.4765625,0.48828125,0.52734375,0.50390625,0.484375,0.5078125,0.48828125,0.50390625]},{"b":332,"all":[0.34126210213,0.010029242355],"cycle":[[0.28700256348,0.017274271084],[0.28528594971,0.017043955976],[0.26103210449,0.016712977939],[0.28937530518,0.017250024883],[0.3014831543,0.016934586102],[0.28832244873,0.016954521586],[0.26734161377,0.016531462097],[0.26773071289,0.016788077214]],"pair":[0.5546875,0.484375,0.515625,0.53515625,0.52734375,0.4296875,0.5390625,0.49609375,0.56640625,0.53515625,0.54296875,0.46484375,0.53125,0.50390625,0.5390625,0.50390625,0.4765625,0.55859375,0.5,0.51953125,0.5,0.5234375,0.51171875,0.484375,0.55078125,0.4921875,0.5234375,0.47265625]},{"b":357,"all":[0.3047658205,0.0083139962906],"cycle":[[0.23916625977,0.01450382721],[0.25129699707,0.014628927384],[0.25714874268,0.014660809713],[0.24279785156,0.014788316059],[0.25392913818,0.014421554405],[0.23777008057,0.014710902183],[0.24761199951,0.014402950567],[0.24541473389,0.014363809627]],"pair":[0.53515625,0.53125,0.484375,0.57421875,0.49609375,0.5234375,0.52734375,0.5859375,0.5390625,0.53515625,0.55859375,0.50390625,0.5703125,0.5234375,0.59765625,0.54296875,0.53515625,0.5859375,0.4921875,0.5078125,0.484375,0.484375,0.51953125,0.51953125,0.578125,0.5390625,0.5390625,0.5234375]},{"b":383,"all":[0.28578948975,0.0087407386567],"cycle":[[0.22048950195,0.014039888128],[0.20807647705,0.013988079549],[0.21039581299,0.014283188667],[0.22013092041,0.014604200053],[0.22721099854,0.014400334374],[0.2193069458,0.01427794862],[0.23323059082,0.014662401332],[0.21742248535,0.014249253317]],"pair":[0.4765625,0.49609375,0.515625,0.52734375,0.515625,0.5859375,0.484375,0.46484375,0.46875,0.4921875,0.49609375,0.50390625,0.5234375,0.5,0.4921875,0.53515625,0.50390625,0.48828125,0.484375,0.53515625,0.51171875,0.4765625,0.515625,0.55078125,0.55078125,0.53125,0.515625,0.5078125]},{"b":411,"all":[0.27083525062,0.0082628958768],"cycle":[[0.2032623291,0.01391718869],[0.1847076416,0.01238329848],[0.18885803223,0.013515737504],[0.2013168335,0.013620629082],[0.20686340332,0.013389265439],[0.19187927246,0.014080792384],[0.19165802002,0.012509135914],[0.20272827148,0.013747173938]],"pair":[0.55859375,0.5078125,0.48828125,0.5390625,0.5,0.578125,0.48046875,0.5078125,0.51171875,0.546875,0.48828125,0.5625,0.515625,0.49609375,0.5,0.42578125,0.54296875,0.52734375,0.48046875,0.42578125,0.52734375,0.5078125,0.484375,0.52734375,0.52734375,0.49609375,0.4765625,0.49609375]},{"b":441,"all":[0.23402968049,0.006669720641],"cycle":[[0.15783691406,0.010977944893],[0.1644744873,0.010998444992],[0.17016601563,0.011253038964],[0.17012786865,0.011471533403],[0.16663360596,0.011440145124],[0.16338348389,0.010811150352],[0.16570281982,0.010861276063],[0.16188812256,0.011056050555]],"pair":[0.53125,0.5,0.4765625,0.52734375,0.5234375,0.51171875,0.45703125,0.484375,0.49609375,0.51171875,0.48828125,0.51953125,0.49609375,0.5703125,0.5546875,0.49609375,0.55859375,0.5,0.515625,0.5234375,0.52734375,0.484375,0.4921875,0.53125,0.5,0.51171875,0.4375,0.515625]},{"b":473,"all":[0.21826782823,0.0066067545831],"cycle":[[0.16442108154,0.011601408781],[0.1598739624,0.011477169796],[0.15062713623,0.011107909846],[0.16100311279,0.011574213797],[0.15293884277,0.01116810068],[0.16627502441,0.011302583088],[0.15692901611,0.011389850512],[0.15824127197,0.011588775561]],"pair":[0.51953125,0.48828125,0.46875,0.49609375,0.49609375,0.4921875,0.4765625,0.48828125,0.48046875,0.48046875,0.51953125,0.46875,0.46875,0.51171875,0.4765625,0.5390625,0.47265625,0.4609375,0.47265625,0.4921875,0.45703125,0.4765625,0.51171875,0.5,0.47265625,0.50390625,0.46484375,0.46484375]},{"b":507,"all":[0.20799064636,0.0067911718524],"cycle":[[0.14081573486,0.010522289775],[0.13200378418,0.010626127139],[0.13500213623,0.010882310635],[0.14134216309,0.010958547895],[0.13090515137,0.01043516982],[0.14596557617,0.010981417454],[0.15148162842,0.01093666202],[0.13570404053,0.011020815114]],"pair":[0.50390625,0.4609375,0.4921875,0.48828125,0.546875,0.51953125,0.4921875,0.50390625,0.5,0.453125,0.53515625,0.50390625,0.4921875,0.52734375,0.5078125,0.49609375,0.51171875,0.484375,0.453125,0.5078125,0.5625,0.484375,0.44921875,0.51171875,0.48828125,0.5390625,0.44921875,0.453125]},{"b":543,"all":[0.17991131544,0.0052741544058],"cycle":[[0.11372375488,0.0088925351743],[0.11029052734,0.0086467980676],[0.1095123291,0.0084191450488],[0.12122344971,0.0090816100265],[0.10834503174,0.0081070150593],[0.11944580078,0.0091434409278],[0.12873840332,0.0095499375446],[0.11651611328,0.0087020447531]],"pair":[0.484375,0.5234375,0.47265625,0.52734375,0.53125,0.51171875,0.47265625,0.47265625,0.5,0.484375,0.47265625,0.4765625,0.4453125,0.48046875,0.52734375,0.49609375,0.49609375,0.4609375,0.4609375,0.5234375,0.5078125,0.4296875,0.4921875,0.46875,0.47265625,0.51171875,0.4765625,0.47265625]},{"b":583,"all":[0.17930221558,0.0053337827057],"cycle":[[0.11566925049,0.0086405599786],[0.11223602295,0.0086179534681],[0.1185760498,0.0089524798399],[0.10715484619,0.0080444904894],[0.1175994873,0.0089254680991],[0.11823272705,0.0091251248762],[0.11315917969,0.0082567324387],[0.12229919434,0.009045946132]],"pair":[0.48046875,0.4921875,0.5078125,0.52734375,0.515625,0.51171875,0.50390625,0.52734375,0.5078125,0.5,0.48046875,0.5078125,0.47265625,0.51171875,0.51953125,0.51171875,0.51171875,0.49609375,0.48828125,0.5,0.546875,0.5234375,0.48828125,0.46875,0.51953125,0.51953125,0.47265625,0.51953125]},{"b":625,"all":[0.16337117553,0.0055245540347],"cycle":[[0.08618927002,0.0072827038834],[0.092788696289,0.007775897823],[0.083236694336,0.0075250533329],[0.091583251953,0.0079419608241],[0.087089538574,0.0077905531153],[0.087089538574,0.0070592813228],[0.10103607178,0.0084450004637],[0.093879699707,0.0074360678153]],"pair":[0.51171875,0.44140625,0.4921875,0.45703125,0.453125,0.4609375,0.46875,0.51953125,0.4765625,0.45703125,0.46484375,0.53125,0.50390625,0.4765625,0.44921875,0.48046875,0.46875,0.46875,0.4375,0.48828125,0.53515625,0.4765625,0.453125,0.484375,0.46875,0.4609375,0.45703125,0.5234375]},{"b":671,"all":[0.14444059134,0.0043241154286],"cycle":[[0.085136413574,0.0066354625201],[0.08243560791,0.0066296215801],[0.080505371094,0.0064613968902],[0.082641601563,0.0062442088879],[0.083564758301,0.006417991789],[0.081161499023,0.0062439853786],[0.085189819336,0.0065001544527],[0.083267211914,0.0060841522485]],"pair":[0.54296875,0.48828125,0.515625,0.48046875,0.5,0.515625,0.47265625,0.52734375,0.484375,0.484375,0.4765625,0.48828125,0.4609375,0.5390625,0.484375,0.46875,0.48828125,0.50390625,0.4453125,0.50390625,0.515625,0.53125,0.47265625,0.5078125,0.45703125,0.51953125,0.48046875,0.55078125]},{"b":720,"all":[0.12559044361,0.0034889477002],"cycle":[[0.063926696777,0.0048054777052],[0.066116333008,0.0051179430031],[0.067489624023,0.0051602249236],[0.07006072998,0.0052422712509],[0.072448730469,0.0052891745084],[0.073951721191,0.0054637095779],[0.075012207031,0.0052142002683],[0.067184448242,0.0049096502188]],"pair":[0.54296875,0.49609375,0.5078125,0.48828125,0.53515625,0.51953125,0.4921875,0.51953125,0.48046875,0.453125,0.484375,0.4609375,0.4453125,0.5,0.50390625,0.484375,0.50390625,0.48828125,0.4453125,0.4921875,0.5,0.5078125,0.484375,0.515625,0.5,0.50390625,0.48828125,0.50390625]},{"b":774,"all":[0.1118543148,0.0027768786305],"cycle":[[0.058799743652,0.0048230884736],[0.062576293945,0.0048318007439],[0.06241607666,0.0045432369991],[0.06071472168,0.0042078051949],[0.0595703125,0.0045411494551],[0.071136474609,0.0051932496316],[0.06502532959,0.0044616430058],[0.068687438965,0.0050895560955]],"pair":[0.53515625,0.4921875,0.46484375,0.484375,0.46875,0.49609375,0.4921875,0.51171875,0.46875,0.515625,0.4609375,0.51171875,0.5,0.5234375,0.5,0.47265625,0.49609375,0.47265625,0.47265625,0.48828125,0.53515625,0.47265625,0.53125,0.55859375,0.48828125,0.53515625,0.5078125,0.50390625]},{"b":833,"all":[0.09693813324,0.0025642253217],"cycle":[[0.052291870117,0.0045775544402],[0.056602478027,0.0050563414211],[0.054801940918,0.0045527552902],[0.063163757324,0.0050140657607],[0.053665161133,0.0047718552254],[0.065963745117,0.0052488111287],[0.063461303711,0.0050534923022],[0.068817138672,0.0053784973878]],"pair":[0.484375,0.5078125,0.44140625,0.44140625,0.48046875,0.46484375,0.44140625,0.53125,0.4453125,0.48828125,0.4921875,0.48828125,0.46484375,0.50390625,0.48046875,0.4765625,0.484375,0.4921875,0.421875,0.51171875,0.53515625,0.546875,0.48828125,0.48046875,0.484375,0.53515625,0.53125,0.53515625]},{"b":898,"all":[0.085628777742,0.0020023351639],"cycle":[[0.044540405273,0.0031124220366],[0.047729492188,0.0032384673832],[0.04679107666,0.0032008021304],[0.05029296875,0.0033433652897],[0.046722412109,0.0029278362883],[0.049827575684,0.0031105414317],[0.054908752441,0.0032667162896],[0.052452087402,0.0032411246928]],"pair":[0.53515625,0.50390625,0.4609375,0.5078125,0.51171875,0.484375,0.46484375,0.5078125,0.48828125,0.484375,0.51953125,0.51953125,0.49609375,0.54296875,0.49609375,0.52734375,0.48828125,0.52734375,0.48828125,0.53125,0.5234375,0.53125,0.50390625,0.53515625,0.51953125,0.54296875,0.54296875,0.5546875]},{"b":969,"all":[0.074958711863,0.0014535433314],"cycle":[[0.039840698242,0.0030914842996],[0.043739318848,0.003253411061],[0.044151306152,0.0030815995797],[0.044700622559,0.0031765308854],[0.047271728516,0.0033256956811],[0.045227050781,0.003087080637],[0.048736572266,0.0032281878002],[0.05152130127,0.0033759972507]],"pair":[0.51953125,0.50390625,0.48046875,0.4921875,0.4921875,0.52734375,0.453125,0.515625,0.4921875,0.53125,0.48046875,0.52734375,0.47265625,0.51953125,0.4921875,0.51171875,0.53515625,0.4609375,0.49609375,0.52734375,0.5,0.49609375,0.50390625,0.51953125,0.4921875,0.49609375,0.48046875,0.50390625]},{"b":1048,"all":[0.065961688757,0.0013270234044],"cycle":[[0.033332824707,0.0023875301466],[0.03458404541,0.0027016335973],[0.035148620605,0.0027222113965],[0.037147521973,0.0025675753764],[0.040016174316,0.002791136308],[0.041053771973,0.0026445316241],[0.041877746582,0.0026388933233],[0.039947509766,0.002625509995]],"pair":[0.48046875,0.48046875,0.47265625,0.46875,0.48046875,0.4609375,0.41015625,0.46875,0.44140625,0.47265625,0.44921875,0.47265625,0.3984375,0.4921875,0.50390625,0.46875,0.47265625,0.42578125,0.45703125,0.5234375,0.50390625,0.4609375,0.48828125,0.51171875,0.4453125,0.48828125,0.48828125,0.47265625]},{"b":1136,"all":[0.055993646383,0.00093336498989],"cycle":[[0.030197143555,0.0020405319558],[0.029365539551,0.0021358875993],[0.031478881836,0.0021031311026],[0.035263061523,0.0024052259683],[0.033241271973,0.0020483250138],[0.033813476563,0.0020769685871],[0.036781311035,0.0023464483715],[0.037040710449,0.0023297644774]],"pair":[0.46875,0.53515625,0.4765625,0.5234375,0.5,0.46875,0.4453125,0.5,0.46484375,0.48828125,0.4609375,0.4765625,0.4296875,0.53125,0.51171875,0.51171875,0.51171875,0.453125,0.53125,0.51171875,0.515625,0.51953125,0.5234375,0.51953125,0.4765625,0.5625,0.52734375,0.4921875]},{"b":1235,"all":[0.049050807953,0.00091274664743],"cycle":[[0.026214599609,0.001851862936],[0.027969360352,0.0019253075141],[0.024681091309,0.0015272849841],[0.030075073242,0.0018075486364],[0.030227661133,0.002014103717],[0.032562255859,0.0019948421671],[0.032554626465,0.00190193221],[0.036155700684,0.0020477695215]],"pair":[0.484375,0.4921875,0.46875,0.4921875,0.45703125,0.4765625,0.453125,0.53125,0.5,0.4921875,0.45703125,0.4609375,0.43359375,0.54296875,0.4609375,0.5078125,0.48828125,0.453125,0.4921875,0.53125,0.515625,0.515625,0.5,0.48046875,0.51953125,0.5546875,0.53125,0.53125]},{"b":1346,"all":[0.042315393686,0.00066674542155],"cycle":[[0.025505065918,0.0017911932255],[0.025321960449,0.001838629457],[0.026443481445,0.0018544986322],[0.029281616211,0.0018250928072],[0.028144836426,0.001755169872],[0.030067443848,0.0018254316544],[0.032211303711,0.0017594271352],[0.032516479492,0.0018678229759]],"pair":[0.53515625,0.51171875,0.5078125,0.53515625,0.48828125,0.50390625,0.453125,0.51171875,0.4921875,0.53515625,0.47265625,0.46875,0.453125,0.56640625,0.5,0.51953125,0.52734375,0.4453125,0.52734375,0.546875,0.5703125,0.546875,0.5546875,0.52734375,0.53125,0.56640625,0.53515625,0.62109375]},{"b":1473,"all":[0.036074519157,0.00054298011946],"cycle":[[0.019989013672,0.0013838563953],[0.01993560791,0.0013993949973],[0.020080566406,0.0013272068233],[0.023727416992,0.0014271463744],[0.021766662598,0.0013435707343],[0.023422241211,0.001336426106],[0.025650024414,0.0014299509783],[0.023895263672,0.0013415747748]],"pair":[0.484375,0.48828125,0.47265625,0.46484375,0.45703125,0.4296875,0.375,0.45703125,0.4453125,0.43359375,0.41796875,0.40234375,0.359375,0.484375,0.4609375,0.48828125,0.4375,0.359375,0.43359375,0.4765625,0.4921875,0.43359375,0.47265625,0.48046875,0.3984375,0.50390625,0.46875,0.49609375]},{"b":1618,"all":[0.031662195921,0.00044368542333],"cycle":[[0.01847076416,0.0013903775358],[0.020217895508,0.001272004295],[0.020408630371,0.0013707334518],[0.022735595703,0.0013305749154],[0.021209716797,0.001325646996],[0.021606445313,0.0012710998879],[0.024398803711,0.0014126107378],[0.023818969727,0.001414930574]],"pair":[0.48046875,0.484375,0.47265625,0.44921875,0.3984375,0.43359375,0.33203125,0.52734375,0.49609375,0.4609375,0.42578125,0.4609375,0.37890625,0.50390625,0.48046875,0.4921875,0.45703125,0.37890625,0.53125,0.53515625,0.5546875,0.46875,0.49609375,0.515625,0.40625,0.50390625,0.4921875,0.49609375]},{"b":1786,"all":[0.025871068239,0.00030458001053],"cycle":[[0.015419006348,0.0010522052847],[0.017379760742,0.0011943619201],[0.019111633301,0.0011962642377],[0.021110534668,0.0012130586767],[0.021072387695,0.0011901283922],[0.022537231445,0.0011965188534],[0.020454406738,0.0011502078879],[0.021461486816,0.0011894495181]],"pair":[0.5,0.515625,0.45703125,0.44921875,0.41015625,0.375,0.34375,0.5390625,0.5,0.4375,0.41015625,0.421875,0.37109375,0.54296875,0.4921875,0.53515625,0.46484375,0.41796875,0.57421875,0.5859375,0.484375,0.46875,0.578125,0.5,0.4296875,0.52734375,0.50390625,0.4765625]},{"b":1983,"all":[0.022062629461,0.00026168841442],"cycle":[[0.013008117676,0.00085621494513],[0.014289855957,0.00094051384937],[0.015197753906,0.0009201114555],[0.017066955566,0.00093215393095],[0.017593383789,0.0010340501272],[0.018348693848,0.00096631080295],[0.019569396973,0.0011403884567],[0.018836975098,0.0010624986323]],"pair":[0.484375,0.46875,0.40234375,0.3984375,0.36328125,0.34375,0.30859375,0.5078125,0.484375,0.40625,0.3828125,0.359375,0.3203125,0.47265625,0.45703125,0.41796875,0.4140625,0.32421875,0.515625,0.51953125,0.453125,0.42578125,0.5078125,0.48046875,0.421875,0.49609375,0.44921875,0.47265625]},{"b":2217,"all":[0.018500000238,0.00019119753954],"cycle":[[0.0098724365234,0.00062277840236],[0.010177612305,0.00056890576458],[0.011558532715,0.00064272837926],[0.012405395508,0.00061079943811],[0.013153076172,0.00064221267134],[0.013534545898,0.00065611123039],[0.014801025391,0.00069072170056],[0.014045715332,0.0006615609918]],"pair":[0.48046875,0.45703125,0.39453125,0.390625,0.31640625,0.28125,0.2421875,0.5,0.421875,0.41796875,0.32421875,0.32421875,0.27734375,0.44140625,0.45703125,0.3828125,0.40234375,0.3125,0.4921875,0.4921875,0.453125,0.3828125,0.51171875,0.47265625,0.37890625,0.46484375,0.421875,0.47265625]},{"b":2500,"all":[0.015376269817,0.00014287846983],"cycle":[[0.0094909667969,0.00065371115672],[0.0095596313477,0.00060858508273],[0.010925292969,0.00066059434471],[0.011825561523,0.00066074843998],[0.012245178223,0.00068613652665],[0.012847900391,0.00069198955586],[0.014099121094,0.00072188432683],[0.014289855957,0.00074857449998]],"pair":[0.48046875,0.41796875,0.38671875,0.35546875,0.30078125,0.2578125,0.2265625,0.484375,0.42578125,0.375,0.3046875,0.27734375,0.21875,0.4453125,0.453125,0.375,0.3671875,0.2890625,0.4609375,0.453125,0.4453125,0.33984375,0.45703125,0.484375,0.375,0.47265625,0.43359375,0.5234375]}]},null);
})();
