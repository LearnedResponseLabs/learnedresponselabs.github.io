// Small drawing helpers shared by the panels. SPDX-License-Identifier: Apache-2.0
const $=id=>document.getElementById(id), put=(id,v)=>$(id).textContent=v, num=id=>Number($(id).value);
const blue='#155aab',rust='#b55021',ink='#152c3a',gray='#cbd6df',rad=Math.PI/180;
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

  // Follow horizontal drags in the SVG coordinate frame, with vertical
  // scrolling left to the browser. Native sliders are the keyboard controls.
  function scrub(svg,id,read,tap){
    const el=$(svg),input=$(id);
    let drag;
    el.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY,initial:num(id),moved:false,source:e.target};
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{
      if(!drag||!el.hasPointerCapture(e.pointerId))return;
      const delta=e.clientX-drag.x;
      if(!drag.moved && Math.abs(delta)<Math.max(4,Math.abs(e.clientY-drag.y)))return;
      drag.moved=true;
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());
      input.value=read?read(p.x):drag.initial+delta*(input.max-input.min)/el.getBoundingClientRect().width;
      input.dispatchEvent(new Event('input'));
    };
    el.onpointerup=e=>{
      if(!drag||!el.hasPointerCapture(e.pointerId))return;
      if(!drag.moved){
        if(read){
          const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());
          input.value=read(p.x);input.dispatchEvent(new Event('input'));
        }else if(tap)tap(drag.source);
      }
    };
    el.onlostpointercapture=()=>{drag=null};
  }
  // Pointer capture reroutes clicks to the SVG root, so the mosaic uses
  // the original tile target recorded at pointerdown.
