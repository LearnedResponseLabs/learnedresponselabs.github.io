// Small drawing helpers shared by the panels. SPDX-License-Identifier: Apache-2.0
const $=id=>document.getElementById(id), put=(id,v)=>$(id).textContent=v, num=id=>Number($(id).value);
const blue='var(--t-155aab)',rust='var(--t-b55021)',ink='var(--t-152c3a)',gray='var(--t-cbd6df)',rad=Math.PI/180;
const sum=v=>v.reduce((a,b)=>a+b,0), add=([x,y],[u,v])=>[x+u,y+v], scale=([x,y],k)=>[x*k,y*k], vec=(a,r)=>[r*Math.cos(a*rad),r*Math.sin(a*rad)];
const path=(pts,c=blue,w=1,attr='')=>'<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+attr+'/>',
poly=(pts,c,attr='')=>'<polygon points="'+pts.join(' ')+'" fill="'+c+'" '+attr+'/>',
txt=(x,y,s,a='middle',extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" '+extra+'>'+s+'</text>';
function arrow(o,p,c){
 const a=Math.atan2(p[1]-o[1],p[0]-o[0])/rad;
 return path([o,p],c,2)+poly([p,add(p,vec(a+156,9)),add(p,vec(a-156,9))],c)
}
const pct=x=>(100*x).toFixed(2)+'%',clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function btn(parent,label,click){
 const b=document.createElement('button');b.textContent=label;b.onclick=click;$(parent).appendChild(b);return b
}
const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
// Call with an idempotent selection function, since touch and click may both fire.
function tapAfterSwipe(b,choose){
    // Chromium can suppress a click immediately after a quick swipe on the
    // drawing. Recognize a stationary touch here too. Native scrolling sends
    // pointercancel, and a later click on the same topic is idempotent.
    let tap;
    b.onpointerdown=e=>{tap=e.pointerType==='touch'&&e.isPrimary?e:null};
    b.onpointercancel=()=>{tap=null};
    b.onpointerup=e=>{
      if(tap && tap.pointerId===e.pointerId && Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<8)choose();
      tap=null;
    };
}

// A drawing that moves a slider. With read, a place on the drawing gives the value. Without it, the drawing turns the slider
// like a dial, and tap(point, event) says what a tap does.
function scrub(svg,id,read,tap){
  const el=$(svg),input=$(id);
  if(read)Direct.slide(el,input,{pick:([x])=>read(x)});
  else Direct.turn(el,input,{wide:el.viewBox.baseVal.width,tap});
}
