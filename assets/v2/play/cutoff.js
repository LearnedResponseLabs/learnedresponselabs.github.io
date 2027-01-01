const runs=[{"version": "0.1.0", "proposal": [0.0, 1.0], "estimate": 1.0, "ess": 1.0}, {"version": "0.1.1", "proposal": [0.5000000000000001, 0.4999999999999998], "estimate": 2.0000000000000004, "ess": 1.0000000000000002}];
// The fan encodes two equal units of possible volume. Its rays are a scale
// for volume, never an invented list of observations from the archived runs.
(()=>{
  const navy='var(--t-143d65)',copper='var(--t-ac4b22)',silver='var(--t-bccbd4)';
  const frag=(a,b,c,w=1,attr='')=>path([a,b],c,w,attr);
  const dot=([x,y],r,fill,c='var(--t-ffffff)',w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  const note=(x,y,s,c,attr='')=>txt(x,y,s,'middle','style="fill:'+c+'" '+attr);
  const threshold=Math.log10(1e13-1);
  let fixed=false;
  function fan(lost,thumb=false){
    const root=[260,239];
    let pic='';
    for(const side of [-1,1]){
      const off=side<0&&lost;
      const shade=side<0?['var(--t-f3caa4)','var(--t-e19c63)','var(--t-cb7338)','var(--t-aa4b22)']:['var(--t-b1d5ea)','var(--t-79b4db)','var(--t-367db7)','var(--t-144675)'];
      const c=side<0?copper:navy;
      const branch=[260+side*68,166];
      const tip=(j,r=218)=>add(root,vec(-90+side*(5+4.65*j),r));
      const ends=Array.from({length:16},(_,j)=>tip(j));
      // A filled fan is reachable. One hollow half removes one full unit
      // even though all surviving observations still have equal weight.
      for(let j=0;j<15;j++){
        const p0=tip(j),p1=tip(j+1);
        const q0=add(branch,scale(add(p0,scale(branch,-1)),.61));
        const q1=add(branch,scale(add(p1,scale(branch,-1)),.61));
        const color=shade[j%4];
        pic+=poly([branch,q0,q1],off?'var(--t-f7ece1)':shade[3-(j%3)],'stroke="var(--t-fffefa)" stroke-width=".85"')+
          poly([q0,q1,p1],off?'var(--t-f6e9da)':color,'stroke="var(--t-fffefa)" stroke-width=".85"')+
          poly([q0,p0,p1],off?'var(--t-faf2e9)':shade[(j+1)%3],'stroke="var(--t-fffefa)" stroke-width=".85"');
      }
      for(const point of ends){
        pic+=frag(branch,point,off?'var(--t-d7bca5)':'var(--t-fffefa)',1.15,off?'stroke-dasharray="3 4"':'');
        pic+=dot(point,thumb?6:4.4,off?'var(--t-fffefa)':c,off?'var(--t-d3986f)':'var(--t-fffefa)',1.5);
      }
      pic+='<path d="M'+root+' Q260 189 '+branch+'" fill="none" stroke="'+(off?'var(--t-d8beb0)':c)+
        '" stroke-width="'+(off?3:8)+'" '+(off?'stroke-dasharray="6 5"':'')+'/>';
      pic+=dot(branch,16,off?'var(--t-fffefa)':c,c,1.6);
      if(off){
        for(const sign of [-1,1])pic+=frag(add(branch,[-7,sign*7]),add(branch,[7,-sign*7]),c,3);
      }else if(!thumb)pic+=note(branch[0],172,side<0?'A':'B','var(--t-ffffff)','class="big-label"');
      if(!thumb){
        const x=260+side*154;
        pic+=note(x,217,(side<0?'A':'B')+' · 1 unit',c,'class="big-label"')+
          note(x,240,(off?'0':lost?'100':'50')+'% chance',ink,'class="fine-label"');
      }
    }
    return pic+dot(root,10,ink,'var(--t-fffefa)',2);
  }
  function meter(e,loss){
    const x=n=>42+(n-9)*438/7;
    const h=42,y=loss?67:24,t=x(threshold);
    let pic='';
    for(let k=9;k<=16;k++){
      pic+=frag([x(k),12],[x(k),81],gray)+note(x(k),100,k,ink,'class="fine-label"');
    }
    for(const [n,at] of [[1,67],[2,24]])pic+=frag([h,at],[480,at],gray,1.2,'stroke-dasharray="3 4"')+note(18,at+5,n,ink,'class="fine-label"');
    pic+=frag([t,7],[t,81],copper,1.5,'stroke-dasharray="4 4"')+
      path([[42,24],[t,24],[t,67],[480,67]],fixed?silver:blue,fixed?1.8:3,fixed?'stroke-dasharray="4 5"':'')+
      (fixed?frag([42,24],[480,24],blue,3):'')+
      dot([x(e),y],7,copper,'var(--t-ffffff)',1.8);
    pic+=txt(t-8,52,'Old cutoff','end','style="fill:'+copper+'" class="fine-label"');
    return pic;
  }
  const power=$('power');
  function cutoff(){
    const e=num('power'),tau=1/(1+10**e),loss=!fixed&&tau<1e-13;
    $('flow').innerHTML=fan(loss);
    $('flow').setAttribute('aria-label',loss?'A is unreachable. B is chosen every time.':'A and B each have a half chance of being chosen.');
    put('flowCaption',loss?'Each fan represents one unit of length. The hollow half is unreachable.':'Both units of length are reachable. Each branch has a half chance.');
    $('cut').innerHTML=meter(e,loss);
    $('cut').setAttribute('aria-label','At exponent '+e.toFixed(2)+' the estimate is '+(loss?'one.':'two.'));
    $('ratio').innerHTML='10<sup>'+e.toFixed(2)+'</sup>';
    power.setAttribute('aria-valuetext','10 to the power '+e.toFixed(2));
    put('lost',loss?'1 of 2 units recovered':'2 of 2 units recovered');
    put('estimatedLength',loss?'1.00':'2.00');
    const [mantissa,index]=tau.toExponential(2).split('e');
    $('tau').innerHTML='The intermediate probability is about '+mantissa+' × 10<sup>'+index.replace('-','−')+'</sup>. '+
       (loss?'The old cutoff drops A below 10⁻¹³. Every surviving draw has weight one.':
       fixed?'Keeping both choices gives each a probability of ½. Either draw has weight two.':
       'That clears the old threshold of 10⁻¹³. Each choice has probability ½ and weight two.');
    put('repair',fixed?'Apply old cutoff':'Keep both choices');press($('repair'),fixed);
  }
  power.oninput=cutoff;
  // Tap the fans to bring the lost half back, or to apply the cutoff again. Drag across them to change the ratio.
  Direct.turn($('flow'),power,{wide:520,tap:()=>$('repair').click()});
  $('repair').onclick=()=>{fixed=!fixed;cutoff()};
  $('original').onclick=()=>{fixed=false;power.value=14;cutoff()};
  const answers=[
    'An entire branch can be missing. The statistic sees only the weights of draws the code actually made.',
    'Exactly. Equal observed weights give a perfect score, even when a whole branch is missing.',
    'The recorded estimate was one. The correct length was two. Agreement alone cannot reveal the missing branch.'
  ];
  const choices=Array.from($('choices').children);
  choices.forEach((b,i)=>b.onclick=()=>{
    choices.forEach(c=>press(c,c===b));put('feedback',answers[i]);
  });
  $('runs').innerHTML=runs.map(r=>'<tr><td>'+r.version+'</td><td>'+r.proposal.map(pct).join(' / ')+'</td><td>'+r.estimate.toFixed(2)+'</td><td>'+pct(r.ess)+'</td></tr>').join('');
  function mini(missing){
    return '<g transform="translate(-3 3) scale(.28)">'+fan(missing,true)+'</g>';
  }
  $('defectIcon').innerHTML=mini(true);
  $('retestIcon').innerHTML=mini(false);
  // Exactly to scale. The narrow wedge is the observed error fraction of
  // the separate rank probe, not the error probability of a draw above.
  const fraction=4506/144000,mid=[70,42];
  $('rejectIcon').innerHTML=Array.from({length:48},(_,k)=>{
    const a=k*7.5-90,b=a+6;
    return poly([add(mid,vec(a,19)),add(mid,vec(a,36)),add(mid,vec(b,36)),add(mid,vec(b,19))],k%2?blue:navy);
  }).join('')+'<path d="M70 42 L70 2 A40 40 0 0 1 '+add(mid,vec(-90+360*fraction,40))+' Z" fill="'+copper+'"/>'+dot(mid,13,'var(--t-fbfaf6)');
  const steps=Array.from($('caseSteps').children);
  function reveal(i){
    steps.forEach((b,j)=>{press(b,i===j);$('caseNotes').children[j].hidden=i!==j});
  }
  steps.forEach((b,i)=>{
    b.onclick=()=>reveal(i);
    tapAfterSwipe(b,b.onclick);
    b.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        const k=(i+(e.key==='ArrowRight'?1:2))%3;
        reveal(k);steps[k].focus({preventScroll:true});
      }
    };
  });
  reveal(0);cutoff();
})();
  scrub('cut','power',x=>9+(x-42)*7/438);
