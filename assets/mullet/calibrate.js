(()=>{
 const el=id=>document.getElementById(id), svg=el('parabola'), b=2/3;
 function add(tag,attrs,text=''){
   const node=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
   node.textContent=text;svg.append(node);return node;
 }
 const X=x=>48+425*(x+.27),Y=y=>252-193*y, f=x=>(x-1)*(x-b);
 function label(x,y,t){add('text',{x,y,fill:'#415962','font-size':15,'text-anchor':'middle'},t)}
 for(let i=0;i<=4;i++){
   const y=i/4;
   add('line',{x1:42,x2:446,y1:Y(y),y2:Y(y),stroke:i?'#d4d4c6':'#193745'});
   label(21,Y(y)+5,String(y));
 }
 for(const x of [-.2,0,.2,.4,.6])label(X(x),275,String(x));
 label(438,275,'x');label(21,26,'y');
 add('line',{x1:X(0),x2:X(0),y1:20,y2:Y(0),stroke:'#193745'});
 const path=Array.from({length:201},(_,i)=>{let x=-.25+.92*i/200;return (i?'L':'M')+X(x)+' '+Y(f(x))});
 add('path',{d:path.join(' '),fill:'none',stroke:'#006861','stroke-width':3});
 for(const x of [-2/9,5/9])add('circle',{cx:X(x),cy:Y(f(x)),r:6,fill:'#fcf7e9',stroke:'#006861','stroke-width':3});
 const guide=add('path',{stroke:'#ad3b17',fill:'none','stroke-dasharray':'5 4','stroke-width':2});
 const ring=add('circle',{r:17,class:'grip'}),point=add('circle',{r:9,fill:'#ad3b17',stroke:'#fcf7e9','stroke-width':2});
 function update(){
  const m=Number(el('mark').value), x=b*m/(1+m),y=f(x);
  const marks=el('marks');marks.replaceChildren();
  for(const [i,t] of [-2/9,x,5/9].entries()){
   const r=112+390*t, q=112+390*f(t), a=i===1?8:5;
   const stem=add('path',{d:'M'+r+' 31v-10 M'+q+' 31v10',stroke:'#4a5a61'});
   const input=add('circle',{cx:r,cy:21,r:a,fill:'#006861'});
   const out=add('rect',{x:q-a*.8,y:41-a*.8,width:1.6*a,height:1.6*a,transform:'rotate(45 '+q+' 41)',stroke:'#ad3b17','stroke-width':2,fill:'#fcf7e9'});
   marks.append(stem,input,out);
  }
  for(const c of [ring,point]){c.setAttribute('cx',X(x));c.setAttribute('cy',Y(y))}
  guide.setAttribute('d','M'+X(0)+' '+Y(y)+'H'+X(x)+'V'+Y(0));
  ['m','x','y'].forEach((id,i)=>el(id).textContent=m===.6?['3/5','1/4','5/16'][i]:[m,x,y][i].toFixed(i?4:2));
  el('mark').setAttribute('aria-valuetext',`Mark ${m}, input ${el('x').textContent}, output ${el('y').textContent}`);
 }
 el('mark').oninput=update;Direct.slide(svg,el('mark'),{spot:m=>[X(b*m/(1+m)),null]});
 let below=false; // on the line, the input sits above and its output below
 Direct.slide(el('marks').ownerSVGElement,el('mark'),{when:p=>{below=p[1]>31;return true},spot:m=>{const x=b*m/(1+m);return [112+390*(below?f(x):x),null]}});el('reset').onclick=()=>{el('mark').value=.6;update()};update()
})();
