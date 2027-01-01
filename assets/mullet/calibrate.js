(()=>{
 const el=id=>document.getElementById(id), svg=el('parabola'), b=2/3, IN=4/9, OUT=10/81, NEAR=.009;
 function add(tag,attrs,text=''){
   const node=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
   node.textContent=text;svg.append(node);return node;
 }
 const X=x=>48+425*(x+.27),Y=y=>252-193*y, f=x=>(x-1)*(x-b);
 function label(x,y,t){add('text',{x,y,fill:'var(--t-415962)','font-size':15,'text-anchor':'middle'},t)}
 for(let i=0;i<=4;i++){
   const y=i/4;
   add('line',{x1:42,x2:446,y1:Y(y),y2:Y(y),stroke:i?'var(--t-d4d4c6)':'var(--t-193745)'});
   label(21,Y(y)+5,String(y));
 }
 for(const x of [-.2,0,.2,.4,.6])label(X(x),275,String(x));
 label(438,275,'x');label(21,26,'y');
 add('line',{x1:X(0),x2:X(0),y1:20,y2:Y(0),stroke:'var(--t-193745)'});
 const path=Array.from({length:201},(_,i)=>{let x=-.25+.92*i/200;return (i?'L':'M')+X(x)+' '+Y(f(x))});
 add('path',{d:path.join(' '),fill:'none',stroke:'var(--t-006861)','stroke-width':3});
 for(const x of [-2/9,5/9])add('circle',{cx:X(x),cy:Y(f(x)),r:6,fill:'var(--t-fcf7e9)',stroke:'var(--t-006861)','stroke-width':3});
 const rings=[[X(IN),Y(0),(x,y)=>[x,IN]],[X(OUT),Y(0),(x,y)=>[x,OUT]],[X(0),Y(IN),(x,y)=>[y,IN]],[X(0),Y(OUT),(x,y)=>[y,OUT]]].map(([cx,cy,at])=>[add('circle',{cx,cy,r:5.5,fill:'var(--t-fcf7e9)',stroke:'var(--t-ad3b17)','stroke-width':2.5}),at]);
 const guide=add('path',{stroke:'var(--t-ad3b17)',fill:'none','stroke-dasharray':'5 4','stroke-width':2});
 const ring=add('circle',{r:17,class:'grip'}),point=add('circle',{r:9,fill:'var(--t-ad3b17)',stroke:'var(--t-fcf7e9)','stroke-width':2});
 function update(){
  const m=Number(el('mark').value), x=b*m/(1+m),y=f(x);
  const marks=el('marks');marks.replaceChildren();
  for(const [i,t] of [-2/9,x,5/9].entries()){
   const r=112+390*t, q=112+390*f(t), a=i===1?8:5;
   const stem=add('path',{d:'M'+r+' 31v-10 M'+q+' 31v10',stroke:'var(--t-4a5a61)'});
   const input=add('circle',{cx:r,cy:21,r:a,fill:'var(--t-006861)'});
   const out=add('rect',{x:q-a*.8,y:41-a*.8,width:1.6*a,height:1.6*a,transform:'rotate(45 '+q+' 41)',stroke:'var(--t-ad3b17)','stroke-width':2,fill:'var(--t-fcf7e9)'});
   marks.append(stem,input,out);
  }
  const near=(p,q)=>Math.abs(p-q)<NEAR, fits=near(x,IN), one=near(x,OUT)||near(y,IN)||near(y,OUT);
  for(const [c,at] of rings){const hit=near(...at(x,y));c.setAttribute('fill',hit?'var(--t-ad3b17)':'var(--t-fcf7e9)');c.setAttribute('stroke',fits&&!hit?'var(--t-c8c9bb)':'var(--t-ad3b17)')} // a ring is filled when a dashed line ends on it
  document.querySelectorAll('.dots .left').forEach((c,i)=>c.classList.toggle('found',[x,y].some(v=>near(v,[IN,OUT][i]))));
  const said=fits?`All eight dots fit. The last mark is ${m===2?'':'about '}2.`:one?'One dot fits, but its partner misses.':'Two dots are left over.';
  if(el('fit').textContent!==said)el('fit').textContent=said;
  for(const c of [ring,point]){c.setAttribute('cx',X(x));c.setAttribute('cy',Y(y))}
  guide.setAttribute('d','M'+X(0)+' '+Y(y)+'H'+X(x)+'V'+Y(0));
  ['m','x','y'].forEach((id,i)=>el(id).textContent=m===2?['2','4/9','10/81'][i]:[m,x,y][i].toFixed(i?4:2));
  el('mark').setAttribute('aria-valuetext',`Mark ${m}, input ${el('x').textContent}, output ${el('y').textContent}. ${said}`);
 }
 const mark=x=>{const v=Math.max(0,Math.min(b-.01,x));return Math.abs(v-IN)<NEAR?2:v/(b-v)};
 el('mark').oninput=update;Direct.slide(svg,el('mark'),{pick:p=>mark((p[0]-48)/425-.27)});
 let below=false; // on the line, the input sits above and its output below
 Direct.slide(el('marks').ownerSVGElement,el('mark'),{when:p=>{below=p[1]>31;return true},pick:p=>{const v=(p[0]-112)/390;return mark(below?(1+b-Math.sqrt(Math.max(0,(1+b)**2-4*(b-v))))/2:v)}});el('reset').onclick=()=>{el('mark').value=.6;update()};update()
})();
