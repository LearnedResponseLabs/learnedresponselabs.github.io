// The three tabs share one positive matrix. Reflections and counterexamples
// are comparisons. They never replace the visitor's four puzzle arrows.
const lessons=(()=>{
  const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const ids=['experiment','transfer','sampling'];
  const colors=['var(--t-b2d4eb)','var(--t-8ebfdf)','var(--t-67a3d3)','var(--t-367fb9)','var(--t-1f609d)','var(--t-113e6b)'];
  const copper='var(--t-ad4920)',light='var(--t-f4d2b6)',navy='var(--t-163d63)',lineColor='var(--t-b3c5d2)',white='var(--t-fffefa)';
  const label=k=>pairs[k].map(i=>i+1).join('');
  const circle=([x,y],r,c,attrs='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attrs+'/>';
  const line=(a,b,c,w=1,attrs='')=>path([a,b],c,w,attrs);
  const indices=n=>Array.from({length:n},(_,i)=>i);
  const sq=x=>x*x, det=([a,b],[c,d])=>a*d-b*c;
  const sine=a=>Math.sin(a*rad),cosine=a=>Math.cos(a*rad);
  const regular=()=>[0,45,90,135].map(t=>vec(t,1));
  const angles0=[7,32,103,147], lengths0=[.79,1.24,.9,1.12];
  let angles,lengths,fromAngles,fromLengths;
  let selected=1,active=0,flipped=false,example=false,chapter='experiment',seed=113;
  let showRuns=true,ratesShown=false,prediction=-1;
  const columns=()=>angles.map((a,i)=>vec(a,lengths[i]));
  const low=i=>i?angles[i-1]+3:angles[3]-177;
  const high=i=>i<3?angles[i+1]-3:angles[0]+177;
  function measures(v){
    const d=pairs.map(([i,j])=>Math.abs(det(v[i],v[j])));
    const Z=sum(d),Q=sum(d.map(sq)),P=sq(Z)/Q;
    return {d,Z,Q,P,p:d.map(n=>n/Z)};
  }
  function compared(){
    const v=example?regular():columns();
    return v.map(([x,y],i)=>scale([num('stretch')*x,y],i===0?num('column'):1));
  }
  function clearComparison(){
    example=flipped=false;
    $('stretch').value=$('column').value=1;
  }
  function markStart(){
    fromAngles=angles.slice();fromLengths=lengths.slice();
    $('towards').value=0;
    clearComparison();
  }
  function reset(){
    angles=angles0.slice();lengths=lengths0.slice();selected=1;active=0;
    $('apart').value=12;
    markStart();puzzle();
  }
  function interpolate(t){
    // Both endpoints are strictly ordered within half a turn. The same
    // inequalities hold for all convex combinations of their angles.
    angles=fromAngles.map((a,i)=>(1-t)*a+t*(fromAngles[0]+45*i));
    lengths=fromLengths.map(q=>(1-t)*q+t);
    clearComparison();puzzle();
  }
  function selectPair(k){
    active=k;
    if(chapter==='transfer')signTest();
    else puzzle();
  }
  const picker=indices(4).map(i=>btn('picker','Arrow '+(i+1),()=>{selected=i;puzzle()}));
  const bars=pairs.map((_,k)=>{
    const b=btn('bars','',()=>selectPair(k));
    b.className='bar';
    return b;
  });
  const signs=pairs.map((_,k)=>btn('signed','',()=>selectPair(k)));
  // A tap takes the tile under it, or else the closest one.
  function onTile(p,e){
    const all=[...e.currentTarget.querySelectorAll('[data-pair]')].map(t=>{const b=t.getBBox();return {k:Number(t.dataset.pair),at:[b.x+b.width/2,b.y+b.height/2]}});
    const tile=e.target.closest('[data-pair]');
    selectPair(tile?Number(tile.dataset.pair):Direct.nearest(all,p).k);
  }
  // Pull the first arrow through the center to reverse it, or tap it.
  const tipOne=()=>{const c=$('zone').querySelector('[data-flip] circle:last-of-type');return [Number(c.getAttribute('cx')),Number(c.getAttribute('cy'))]};
  Direct.on($('zone'),{
    tap:(p,e)=>{const t=tipOne();if(e.target.closest('[data-flip]')||Math.hypot(p[0]-t[0],p[1]-t[1])<24)$('flip').click();else onTile(p,e)},
    drag:()=>p=>{const t=tipOne();if((p[0]-160)*(t[0]-160)+(p[1]-150)*(t[1]-150)<-300)$('flip').click()}
  });

  // Each tile is a translated copy of the parallelogram spanned by its two
  // columns. Moving the centers apart is a translation of each intact tile.
  function tileShapes(v){
    const left=scale(v.reduce(add,[0,0]),-.5);
    return pairs.map(([i,j])=>{
      const p=v.slice(i+1,j).reduce(add,left);
      const q=add(p,v[i]),r=add(p,v[j]),s=add(q,v[j]);
      return {points:[p,q,s,r],mid:scale(add(p,s),.5)};
    });
  }
  function tiled(v,origin,half,apart,chosen,arrows=false,icon=false){
    const shapes=tileShapes(v);
    const expanded=shapes.map(({points,mid})=>points.map(p=>add(p,scale(mid,apart))));
    const fit=expanded.flat();
    if(arrows)fit.push(v[0]);
    const unit=half/Math.max(...fit.flat().map(Math.abs));
    const project=([x,y])=>add(origin,[unit*x,-unit*y]);
    const d=measures(v).d,largest=Math.max(...d);
    let pic='';
    for(const [k,points] of expanded.entries()){
      const fill=k===chosen?copper:colors[Math.min(5,Math.floor(5.99*d[k]/largest))];
      pic+=poly(points.map(project),fill,'stroke="'+white+'" stroke-width="'+(icon?1:1.9)+'" '+
        (icon?'':'data-pair="'+k+'"'));
    }
    if(arrows){
      const q=project(scale(v[0],flipped?-1:1));
      const r=project(scale(v[0],flipped?1:-1));
      pic+='<g data-flip="1">'+line(origin,r,white,2.2,'stroke-dasharray="3 4"')+
        line(origin,q,white,7)+line(origin,q,copper,3)+circle(origin,4,navy,'stroke="var(--t-ffffff)" stroke-width="1.6"')+
        circle(q,13,copper,'stroke="var(--t-ffffff)" stroke-width="2"')+
        txt(q[0],q[1]+5,'1','middle','style="fill:var(--t-ffffff);font-size:15px;font-weight:700"')+'</g>';
    }
    return pic;
  }

  const center=[160,150],unit=91;
  const screen=([x,y])=>add(center,[unit*x,-unit*y]);
  const disc=(r,stroke,dash='')=>circle(center,r,'none','stroke="'+stroke+'" '+dash);
  let dial=circle(center,135,'var(--t-f5f8f9)')+disc(135,'var(--t-ccdae2)');
  for(const i of indices(72))dial+=line(add(center,vec(5*i,i%3?131:126)),add(center,vec(5*i,135)),i%3?'var(--t-c1d3e0)':'var(--t-7698b2)',i%3?1:1.4);
  for(const r of [.5,1])dial+=disc(r*unit,'var(--t-bdd0da)','stroke-dasharray="3 4"');
  dial+=line([25,150],[295,150],gray)+line([160,15],[160,285],gray);
  const vectors=$('vectors');
  function numberPositions(tips){
    // Short, almost parallel arrows can place several labels on top of each
    // other. Move only their handles. Leave a dot at the exact endpoint.
    const placed=[],dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    for(const [i,p] of tips.entries()){
      let anchor=p;
      if(placed.some(q=>dist(p,q)<36)){
        search:for(const r of [36,50,66,84]){
          for(const j of indices(24)){
            const angle=-angles[i]+15*Math.ceil(j/2)*(j%2?1:-1);
            const q=add(p,vec(angle,r));
            if(q[0]<19||q[0]>301||q[1]<19||q[1]>281||dist(q,center)<25)continue;
            if(placed.some(a=>dist(q,a)<36)||tips.some(a=>dist(q,a)<22))continue;
            anchor=q;break search;
          }
        }
      }
      placed.push(anchor);
    }
    return placed;
  }
  function drawVectors(v){
    const [a,b]=pairs[active],u=v[a],w=v[b];
    const tips=v.map(screen),anchors=numberPositions(tips);
    const mid=scale(add(u,w),-.5);
    const corners=[[0,0],u,add(u,w),w].map(p=>screen(add(mid,p)));
    let pic=dial+poly(corners,light,'stroke="'+copper+'" stroke-width="1.7" fill-opacity=".89"');
    for(const [i,p] of v.entries()){
      const c=i===selected?copper:navy;
      const tip=screen(p);
      pic+=line(center,tip,white,5)+line(center,tip,c,2.7);
      press(picker[i],i===selected);
    }
    pic+=circle(center,4,navy,'stroke="var(--t-ffffff)" stroke-width="1.5"');
    for(const [i,p] of tips.entries()){
      if(p!==anchors[i])pic+=line(p,anchors[i],navy,1.6,'stroke-dasharray="2 2"')+
        circle(p,4,navy,'data-i="'+i+'" class="endpoint" stroke="var(--t-ffffff)"');
    }
    for(const i of [...indices(4).filter(i=>i!==selected),selected]){
      const p=anchors[i],col=i===selected?copper:blue;
      const attr=p===tips[i]?'data-i':'data-handle';
      if(i===a||i===b)pic+=circle(p,17,white,'stroke="'+copper+'" stroke-width="1.7"');
      pic+=circle(p,13.5,col,attr+'="'+i+'" stroke="'+white+'" stroke-width="1.5"')+
        txt(p[0],p[1]+5,i+1,'middle','class="number-handle"');
    }
    vectors.innerHTML=pic;
    const angle=$('angle');
    angle.min=low(selected);angle.max=high(selected);
    angle.value=angles[selected];$('length').value=lengths[selected];
    put('av',angles[selected].toFixed(1)+'°');put('lv',lengths[selected].toFixed(3));
  }
  function puzzle(){
    const v=columns(),{d,p,P}=measures(v);
    drawVectors(v);
    $('mosaic').innerHTML=tiled(v,center,133,num('apart')/125,active);
    put('whichPair','Arrows '+pairs[active].map(i=>i+1).join(' & '));
    put('pairShare','Area '+d[active].toFixed(3)+' · '+pct(p[active]));
    put('apartValue',Math.round(num('apart'))+'%');
    const span=Math.max(1/3,...p);
    $('bars').style.setProperty('--uniform',100/(6*span)+'%');
    for(const [k,b] of bars.entries()){
      b.innerHTML='<span>'+label(k)+'</span><span>'+d[k].toFixed(3)+'</span>'+
        '<span class="track"><i style="width:'+100*p[k]/span+'%"></i></span><span>'+pct(p[k])+'</span>';
      b.setAttribute('aria-label','Pair '+pairs[k].map(i=>i+1).join(' and ')+', area '+d[k].toFixed(3)+', probability '+pct(p[k]));
      press(b,k===active);
    }
    put('pr',P.toFixed(4)+' / 6');put('collision',pct(1/P));
    const opt=P>=3+2*Math.SQRT2-1e-9;
    put('hint',opt?'At the maximum, pairs 13 and 24 still win more often than the other four.':
        'The dashed line marks one sixth. Pick any row to find its tile.');
    proof(d);
    tabIcons();
  }
  function proof(d){
    const [a,e,four,b,f,c]=d,first=a*c,second=b*four,whole=e*f;
    const width=392*first/whole;
    const rect=(x,y,w,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="21" fill="'+c+'"/>';
    const value=(x,y,str,c,anchor='start')=>txt(x,y,str,anchor,'style="fill:'+c+';font-weight:600;font-size:16px"');
    $('balance').innerHTML=value(25,28,'12 × 34',blue)+value(110,28,'+ 23 × 14',copper)+
      value(417,28,first.toFixed(3)+' + '+second.toFixed(3),navy,'end')+
      rect(25,40,width,blue)+rect(25+width,40,392-width,copper)+
      value(25,105,'13 × 24',navy)+value(417,105,whole.toFixed(3),navy,'end')+rect(25,117,392,navy);
    put('regularity',Number(num('towards').toFixed(1))+'%');
    const target=fromAngles.map((a,i)=>vec(fromAngles[0]+i*45,1));
    $('equalShape').innerHTML=tiled(columns(),[106,75],67,.06,active,false,true)+
      tiled(target,[354,75],67,.06,active,false,true)+
      value(106,166,'P = '+measures(columns()).P.toFixed(4),blue,'middle')+
      value(354,166,'P = 5.8284',navy,'middle')+arrow([202,75],[257,75],navy);
    put('proofResult','The squared differences between opposite sides are '+sq(a-c).toFixed(4)+' and '+sq(b-four).toFixed(4)+'. Between diagonals the difference squared is '+sq(e-f).toFixed(4)+'.');
  }
  $('towards').oninput=()=>interpolate(num('towards')/100);
  $('best').onclick=()=>{$('towards').value=100;interpolate(1)};
  $('reset').onclick=reset;
  $('apart').oninput=puzzle;
  $('angle').oninput=()=>{angles[selected]=num('angle');markStart();puzzle()};
  $('length').oninput=()=>{lengths[selected]=num('length');markStart();puzzle()};
  // A hand takes the closest arrowhead, by its tip or by its number. A tap points the closest arrow there.
  const heads=()=>[...vectors.querySelectorAll('[data-i],[data-handle]')].map(c=>({i:Number(c.dataset.i??c.dataset.handle),at:[Number(c.getAttribute('cx')),Number(c.getAttribute('cy'))]}));
  function point(p){
    const x=p[0]-center[0],y=center[1]-p[1];
    let angle=Math.atan2(y,x)/rad;
    angle+=360*Math.round((angles[selected]-angle)/360);
    angles[selected]=clamp(angle,low(selected),high(selected));
    lengths[selected]=clamp(Math.hypot(x,y)/unit,.45,1.4);markStart();puzzle();
  }
  Direct.on(vectors,{
    grab:p=>!!Direct.nearest(heads(),p,30),
    drag:p=>{
      const i=Direct.nearest(heads(),p).i,off=add(screen(columns()[i]),scale(p,-1));
      return q=>{selected=i;point(add(q,off))};
    },
    tap:p=>{const near=Direct.nearest(heads(),p,20);selected=(near||Direct.nearest(heads(),p)).i;if(near)puzzle();else point(p)}
  });
  // The scale and the pair of shapes move together from the present arrows to the best ones.
  for(const id of ['balance','equalShape'])Direct.turn($(id),$('towards'),{wide:360,tap:()=>Direct.set($('towards'),num('towards')<100?100:0)});

  // Choose orthonormal axes along the common line, the part perpendicular
  // to coordinate 1, and coordinate 1 itself. In that basis the two sheets
  // have transverse directions (0, √(1−h), ±√h). This is a true 3D view of
  // their joint span, not a projection of unrelated 4D planes into 3D.
  function sheets(h,yaw,mirror,icon=false){
    const pitch=15*cosine(yaw),trans=Math.sqrt(1-h),height=Math.sqrt(h);
    if(Math.abs(yaw)===90){
      // Looking along the intersection line collapses each plane to a
      // segment. Draw the acute angle between these two unoriented lines.
      const a=Math.asin(height)/rad;
      const side=yaw>0?1:-1;
      const on=(angle,r)=>add(center,vec(angle,r));
      const first=-a,second=a>45+1e-9?a-180:a;
      const sector=indices(49).map(i=>on(first+(second-first)*i/48,59));
      let pic=disc(128,'var(--t-cad8e0)','stroke-dasharray="3 4"');
      if(mirror)pic+=poly([center,...sector],light)+path(sector,copper,2);
      for(const [angle,c] of [[a,copper],[-a,blue]]){
        const ghost=c===copper&&!mirror;
        pic+=line(on(angle,-132),on(angle,132),c,ghost?2.6:5,ghost?'stroke-dasharray="5 5"':'');
        for(const sign of [1,-1])pic+=circle(on(angle,132*sign),6,c,'stroke="var(--t-ffffff)" stroke-width="1.6"');
      }
      if(mirror&&Math.abs(a-45)<1e-7){
        const u=vec(-45,20),v=vec(-135,20);
        pic+=path([add(center,u),add(center,add(u,v)),add(center,v)],ink,2);
      }
      pic+=circle(center,6,ink,'stroke="var(--t-ffffff)" stroke-width="1.6"');
      return '<g transform="translate('+(side>0?0:320)+' 0) scale('+side+' 1)">'+pic+'</g>';
    }
    const angle=(x,y,z)=>[x*cosine(yaw)+y*sine(yaw),
      (y*cosine(yaw)-x*sine(yaw))*sine(pitch)-z*cosine(pitch)];
    const side=(s,x,t)=>angle(x,t*trans,s*t*height);
    const corners=[-1,1].flatMap(s=>[-1,1].flatMap(x=>[-1,1].map(t=>side(s,x,t))));
    const zoom=Math.min(127/Math.max(...corners.flat().map(Math.abs)),134);
    const project=p=>add(center,scale(p,zoom));
    const pt=(s,x,t)=>project(side(s,x,t));
    const chequers=[
      ['var(--t-144675)','var(--t-19578f)','var(--t-296eab)','var(--t-4891c7)','var(--t-78b1dc)','var(--t-b1d4ed)'],
      ['var(--t-903f25)','var(--t-a44722)','var(--t-bd5b27)','var(--t-d7793c)','var(--t-e59b64)','var(--t-f4c396)']
    ];
    const n=icon?4:6;
    let pic='';
    const halves=[];
    for(const s of [1,-1])for(const dir of [-1,1]){
      halves.push({s,dir,depth:dir*(trans*cosine(yaw)*cosine(pitch)+s*height*sine(pitch))});
    }
    for(const {s,dir} of halves.sort((a,b)=>a.depth-b.depth)){
      const ghost=s<0&&!mirror;
      const shade=chequers[s<0?1:0];
      const grid=(i,j)=>pt(s,2*i/n-1,dir*2*j/n);
      for(let i=0;i<n;i++)for(let j=0;j<n/2;j++){
        const k=clamp(Math.floor(2.6+dir*(j+.7)*.8+(i-n/2)*.44),0,5);
        pic+=poly([grid(i,j),grid(i+1,j),grid(i+1,j+1),grid(i,j+1)],shade[k],
          'fill-opacity="'+(ghost ? .10 : .86)+'" stroke="'+(ghost?'var(--t-e3ad88)':white)+'" stroke-width="1.15" stroke-opacity="'+(ghost ? .65 : .85)+'"');
      }
      pic+=path([grid(0,0),grid(0,n/2),grid(n,n/2),grid(n,0)],s===1?blue:copper,1.55,ghost?'stroke-dasharray="4 4"':'');
    }
    const ends=[-1.14,1.14].map(x=>project(angle(x,0,0)));
    pic+=line(...ends,white,5)+line(...ends,ink,2.7);
    for(const p of ends)pic+=circle(p,4,ink,'stroke="var(--t-ffffff)" stroke-width="1.5"');
    return pic;
  }
  function signTest(){
    const v=compared(),{d,p,Q}=measures(v);
    const h=sum(d.slice(0,3).map(sq))/Q;
    tabIcons();
    const overlap=flipped?sq(1-2*h):1;
    const angle=Math.acos(clamp(Math.sqrt(overlap),0,1))/rad;
    $('zone').innerHTML=tiled(v,center,123,0,active,true);
    $('planes').innerHTML=sheets(h,num('viewAngle'),flipped);
    $('planes').setAttribute('aria-label','Two planes with a common line. '+
       (flipped?'The second plane makes an angle of '+angle.toFixed(1)+' degrees.':'The dotted copper outline previews the reflection.'));
    put('viewValue',Number(num('viewAngle').toFixed(1))+'°');
    $('planeKey').innerHTML='<span>Blue · original plane</span><span>Copper · '+(flipped?'reflected plane':'reflection preview')+'</span>';
    put('minorValue','Signed area '+label(active)+' · '+(flipped&&active<3?'−':'+')+d[active].toFixed(3));
    put('areaValue','Total area '+sum(d).toFixed(3));
    const end=Math.abs(num('viewAngle'))===90;
    put('endOn',end?'3D view':'End view');press($('endOn'),end);
    const limit=Math.max(...d)/num('stretch')*1.55;
    for(const [k,b] of signs.entries()){
      const neg=flipped && k<3, signed=neg?-d[k]:d[k];
      b.innerHTML='<span>'+label(k)+'</span><span class="sign-scale"><i class="'+(neg?'neg':'pos')+
        '" style="height:'+44*d[k]/limit+'%"></i></span><span>'+pct(p[k])+'</span>';
      b.title='Pair '+label(k)+' · signed area '+signed.toFixed(4);
      b.setAttribute('aria-label',b.title+', probability '+pct(p[k]));
      press(b,k===active);
    }
    put('sv',Number(num('stretch').toFixed(3))+'×');
    put('cv',Number(num('column').toFixed(3))+'×');
    put('planeAngle',angle.toFixed(1)+'°');put('overlap',overlap.toFixed(5));
    put('flip',flipped?'Restore arrow 1':'Reverse arrow 1');press($('flip'),flipped);
    put('meaning',!flipped?'The planes coincide. A row stretch changes the area but preserves all six chances. Scaling one arrow can change them.':
      overlap<1e-12?'All six chances stayed fixed. Three signs reversed, and the overlap fell to zero. Look along the shared line in the end view.':
      'The first three bars changed sign. The chances stayed fixed. Scale arrow 1 and see how far apart the planes can get.');
    put('signSummary',example?'Regular example':'Your four arrows');
    put('myArrows',example?'Use my arrows':'Reset changes');
    put('signedCalculation','Here h = '+h.toFixed(5)+'. After reversal the squared overlap is '+sq(1-2*h).toFixed(5)+'.');
  }
  $('endOn').onclick=()=>{$('viewAngle').value=Math.abs(num('viewAngle'))===90?28:90;signTest()};
  $('flip').onclick=()=>{flipped=!flipped;signTest()};
  $('witness').onclick=()=>{clearComparison();example=flipped=true;signTest()};
  $('myArrows').onclick=()=>{clearComparison();signTest()};
  for(const id of ['stretch','column','viewAngle'])$(id).oninput=signTest;

  scrub('mosaic','apart',null,onTile);
  scrub('planes','viewAngle',null,()=>$('endOn').click());
  scrub('plot','draws',x=>1+(x-43)*511/451);


  // Uniform draws with replacement. Plot the prefix of a fixed run so that
  // scrubbing back and forth never silently changes the observations.
  function sequence(s,d,count=512){
    let state=s,total=0;
    return indices(count).map(i=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      total+=6*d[Math.floor(6*state/4294967296)];
      return total/(i+1);
    });
  }
  let samples,signature='';
  const stride=0x9e3779b9;
  function sampling(){
    tabIcons();
    const {d,Z,P}=measures(compared());
    const key=[seed,...d].join('/');
    if(key!==signature){
      samples=indices(19).map(i=>sequence((seed+Math.imul(stride,i))>>>0,d));
      signature=key;
    }
    const n=num('draws'),estimate=samples[0][n-1];
    const runsToDraw=showRuns?samples:[samples[0]];
    const values=samples;
    const min=Math.min(Z,...values.map(run=>Math.min(...run)));
    const max=Math.max(Z,...values.map(run=>Math.max(...run)));
    const span=Math.max(.15*Z,max-min);
    const x=i=>43+451*i/511,y=r=>245-211*(r-min)/span;
    const pts=(run,count)=>run.slice(0,count).map((r,i)=>[x(i),y(r)]);
    let pic='';
    for(const v of [min,(min+max)/2,max]){
      pic+=line([43,y(v)],[494,y(v)],'var(--t-d8e1e5)')+txt(36,y(v)+4,v.toFixed(2),'end','class="tick"');
    }
    for(const i of [0,127,255,383,511]){
      pic+=line([x(i),20],[x(i),252],gray,1,'stroke-dasharray="3 4"')+
        txt(x(i),275,i+1,'middle','class="tick"');
    }
    const xp=x(n-1),yp=y(estimate);
    for(const run of runsToDraw.slice(1)){
      pic+=path(pts(run,512),'var(--t-90b8d6)',1.25,'opacity=".5"');
    }
    pic+=line([43,y(Z)],[494,y(Z)],copper,2,'stroke-dasharray="6 4"')+
      line([xp,21],[xp,252],navy,1.2,'stroke-dasharray="3 3"')+
      path(pts(samples[0],n),blue,2.5,'stroke-linejoin="round"')+
      circle([xp,yp],6,blue,'stroke="var(--t-ffffff)" stroke-width="1.8"')+
      txt(xp,15,n,'middle','class="count"');
    $('plot').innerHTML=pic;
    $('plot').setAttribute('aria-label','After '+n+' draws the estimated area is '+estimate.toFixed(4)+'. Exact area '+Z.toFixed(4)+'.');
    $('estimate').innerHTML='<span>Estimate '+estimate.toFixed(4)+'</span><span>Exact area '+Z.toFixed(4)+'</span>';
    put('nv',n);put('seedLabel','Seed '+seed);
    press($('ensemble'),showRuns);
    put('ensemble',showRuns?'Hide other runs':'Show other runs');
    put('sampleOrigin',(example?'Regular example':'Your four arrows')+(flipped?' · arrow 1 reversed':'')+
        ' · row ×'+num('stretch')+' · arrow 1 ×'+num('column'));
    const metric=([k,v])=>'<div class="metric"><span>'+k+'</span><b>'+v+'</b></div>';
    $('numbers').innerHTML=[['Effective pairs · P',P.toFixed(4)],['Collision probability',pct(1/P)],
      ['Rényi entropy · order 2',Math.log(P).toFixed(4)+' nats']].map(metric).join('');
    const eta=P/6,A=Math.sqrt(eta);
    $('rates').innerHTML=[['Uniform efficiency · P/6',pct(eta)],['Rejection acceptance · √(P/6)',pct(A)]].map(metric).join('');
    $('rates').hidden=!ratesShown;
    $('revealRates').setAttribute('aria-expanded',String(ratesShown));
    put('revealRates',ratesShown?'Hide rates':'Compare rates');
    const correct=A>eta?1:A===eta?2:0;
    const feedback=prediction<0?'':prediction===correct?'Exactly. ':'Look at the square root. ';
    put('rateFeedback',ratesShown?feedback+'The square root of a fraction between zero and one is larger than the fraction itself.':
        'Make a prediction or reveal the two rates.');
    Array.from($('rateChoices').children).forEach((el,i)=>press(el,i===prediction));
  }
  $('draws').oninput=sampling;
  $('seed').onclick=()=>{seed++;sampling()};
  $('ensemble').onclick=()=>{showRuns=!showRuns;sampling()};
  Array.from($('rateChoices').children).forEach((el,i)=>el.onclick=()=>{
    ratesShown=true;prediction=i;sampling();
  });
  $('revealRates').onclick=()=>{ratesShown=!ratesShown;sampling()};

  // A change in the first tab is visible in the next two thumbnails
  // even before the reader switches tabs.
  let lastIcons;
  function tabIcons(){
    const key=[...angles,...lengths,active,example,num('apart'),num('column'),num('stretch'),seed].join('/');
    if(key===lastIcons)return;
    lastIcons=key;
    const {d,Q,Z}=measures(compared());
    const leverage=sum(d.slice(0,3).map(sq))/Q;
    $('sixIcon').innerHTML=tiled(columns(),[70,42],37,num('apart')/125,active,false,true);
    $('signIcon').innerHTML='<g transform="translate(70 42) scale(.305) translate(-160 -150)">'+sheets(leverage,28,true,true)+'</g>';
    const traces=indices(9).map(i=>sequence(seed+Math.imul(i,stride),d,60));
    const unit=36/Math.max(...traces.flat().map(x=>Math.abs(Z-x)),1e-10);
    $('sampleIcon').innerHTML=traces.reverse().map((run,i)=>path(
      run.map((x,j)=>[8+2.1*j,42+unit*(Z-x)]),i===8?blue:'var(--t-83b1d0)',i===8?2.7:1.35
    )).join('')+line([8,42],[132,42],copper,1.6,'stroke-dasharray="4 3"');
  }

  function open(id,save=false){
    if(!ids.includes(id))id='experiment';
    chapter=id;
    for(const key of ids){
      const active=key===chapter,b=$('tab-'+key);
      b.setAttribute('aria-selected',String(active));
      b.tabIndex=active?0:-1;
      $('panel-'+key).hidden=!active;
    }
    if(chapter==='experiment')puzzle();
    if(chapter==='transfer')signTest();
    if(chapter==='sampling')sampling();
    if(save && location.hash!=='#'+id)history.pushState(null,'','#'+id);
    if(save && $('connections').getBoundingClientRect().top < -140)$('connections').scrollIntoView();
  }
  for(const [i,id] of ids.entries()){
    const b=$('tab-'+id);
    const choose=()=>{if(chapter!==id||location.hash!=='#'+id)open(id,true)};
    b.onclick=choose;
    tapAfterSwipe(b,choose);
    b.onkeydown=e=>{
      const to={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];
      if(to==null)return;
      e.preventDefault();
      open(ids[to],true);$('tab-'+ids[to]).focus({preventScroll:true});
    };
  }
  reset();
  open(location.hash.slice(1));
  return {open};
})();

function visit(){const id=location.hash.slice(1);if(['experiment','transfer','sampling','connections'].includes(id)){lessons.open(id);$('connections').scrollIntoView()}}
window.addEventListener('hashchange',visit);visit();
