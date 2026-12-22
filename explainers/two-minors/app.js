/* SPDX-License-Identifier: Apache-2.0 */
const $=id=>document.getElementById(id),corner={1:[80,268],3:[210,43],5:[340,268]};
const lines={U:'No three points have to line up',P:'Points 1, 2, 3 must stay on a line',Q:'1, 2, 3 and 3, 4, 5 must stay on lines',W:'All three sides must stay straight'};
const change={P:Six.critical('P'),Q:Six.critical('Q')};let kind='P',a=1,q=null,timer=null;
const poly=p=>p.map(x=>x.map(v=>v.toFixed(1)).join()).join(' ');
function draw(){
  const r=Six.best(kind,a,q);q=r.q;const P=Six.place(q,corner),p015=Six.coordinates(q,a)[Six.T.findIndex(t=>t.join()==='0,1,5')],lost=kind!=='W'&&q.z<1e-7;
  const need={U:[],P:[[1,3]],Q:[[1,3],[3,5]],W:[[1,3],[3,5],[5,1]]}[kind];
  $('points').innerHTML=`<polygon points="${poly([P[0],P[1],P[5]])}" fill="var(--inverse)" fill-opacity=".22"/>
  <path d="M${P[1]}L${P[5]}" stroke="var(--${lost?'inverse':'muted'})" stroke-width="${lost?4:1.5}" ${lost?'':'stroke-dasharray="5 6"'}/>
  ${need.map(([i,j])=>`<path d="M${P[i]}L${P[j]}" stroke="var(--accent)" stroke-width="4"/>`).join('')}
  ${P.map((x,i)=>{const heavy=i>1&&i<5,c=[0,1].map(i=>P.reduce((s,y)=>s+y[i],0)/6),v=[x[0]-c[0],x[1]-c[1]],n=Math.hypot(...v),l=[x[0]+v[0]/n*25,x[1]+v[1]/n*25+6];return `<circle cx="${x[0].toFixed(1)}" cy="${x[1].toFixed(1)}" r="${heavy?5+2.4*Math.sqrt(a):7.4}" fill="var(--${i===0&&lost?'inverse':'ink'})"/><text x="${l[0].toFixed(1)}" y="${l[1].toFixed(1)}" text-anchor="middle" font-size="18" font-weight="600">${i}</text>`}).join('')}`;
  curve(r);
  $('weight-out').textContent=a.toFixed(2);$('weight').value=a;$('weight').setAttribute('aria-valuetext',`weight ${a.toFixed(2)} on points 2, 3 and 4`);
  document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));$('rule').textContent=lines[kind]+'.';
  const c=change[kind];$('verdict').className='verdict'+(lost?' alert':'');
  $('verdict').innerHTML=kind==='W'?'<b>Point 0 is on the line because the pattern requires it.</b>Nothing extra is lost, at any weight.':lost?`<b>Point 0 has landed on the line from 1 to 5.</b>Nothing in the pattern asked for that. The triple 0, 1, 5 now counts for zero, so an extra triple has lined up and the arrangement is on the boundary. In this calculation it lands at a weight of about ${c.toFixed(2)}.`:`<b>Point 0 stays off the line from 1 to 5.</b>${kind==='U'?'With no required line it moves closer as the weight grows but never arrives.':`Keep raising the weight. The triple 0, 1, 5 is now worth ${p015.toFixed(3)}.`}`;
  history.replaceState(null,'',`#${kind}?w=${a}`)}
function curve(r){
  const W=420,H=390,L=26,R=400,top=58,bot=318,zs=[];const lo=-.25,hi=.5,X=z=>L+(z-lo)/(hi-lo)*(R-L);
  if(kind==='W'){$('curve').innerHTML=`<text x="210" y="190" text-anchor="middle" font-size="17" class="soft">Point 0 cannot move off this line,</text><text x="210" y="214" text-anchor="middle" font-size="17" class="soft">so there is no choice to plot.</text>`;return}
  const up=[],down=[];for(let i=0;i<=30;i++){up.push(hi*i/30)}for(let i=1;i<=15;i++)down.push(lo*i/15);
  const at0=Six.best(kind,a,r.q,0).q,U=Six.profile(kind,a,at0,up),D=Six.profile(kind,a,at0,down);
  const pts=[...down.map((z,i)=>[z,D[i]]).reverse(),...up.map((z,i)=>[z,U[i]])],max=Math.max(...pts.map(p=>p[1])),min=Math.min(...pts.map(p=>p[1])),Y=v=>bot-(v-min)/(max-min)*(bot-top);
  const path=s=>'M'+s.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('L'),z=r.q.z,m=[X(z),Y(r.score)];
  $('curve').innerHTML=`<rect x="0" y="0" width="${X(0)}" height="${H}" fill="var(--inverse)" fill-opacity=".1"/><path d="M${X(0)},0V${H}" stroke="var(--inverse)" stroke-width="2"/>
  <text x="${X(0)-10}" y="28" text-anchor="end" font-size="15" class="soft">not allowed</text><text x="${X(0)+10}" y="28" font-size="15" class="soft">allowed</text>
  <path d="${path(pts.filter(p=>p[0]<=1e-12))}" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-dasharray="5 6"/><path d="${path(pts.filter(p=>p[0]>=-1e-12))}" fill="none" stroke="var(--accent)" stroke-width="3.5"/>
  <circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="8" fill="var(--ink)"/><text x="${Math.min(m[0]+12,300).toFixed(1)}" y="${(m[1]+(z<.02?74:46)).toFixed(1)}" text-anchor="${z<.02?"start":"middle"}" font-size="15" font-weight="600">best allowed</text>
  <text x="${X(0)+10}" y="372" font-size="15">← on the line</text><text x="${R}" y="372" text-anchor="end" font-size="15" class="soft">further outside →</text>`}
function stop(){cancelAnimationFrame(timer);timer=null;$('sweep').textContent='Raise the weight slowly'}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{stop();kind=b.dataset.kind;q=null;draw()});
$('weight').oninput=e=>{stop();a=+e.target.value;draw()};
$('paper').onclick=()=>{stop();if(kind!=='Q')kind='P';a=kind==='Q'?3:5;q=null;draw()};
$('sweep').onclick=()=>{if(timer)return stop();if(matchMedia('(prefers-reduced-motion:reduce)').matches){a=8;return draw()}a=1;q=null;$('sweep').textContent='Stop';let t0=null;const step=t=>{t0??=t;a=Math.min(8,1+Math.round((t-t0)/45)*.05);draw();if(a<8)timer=requestAnimationFrame(step);else stop()};timer=requestAnimationFrame(step)};
const m=location.hash.match(/^#([UPQW])\?w=([\d.]+)$/);if(m&&+m[2]>=1&&+m[2]<=8){kind=m[1];a=+m[2]}draw();
