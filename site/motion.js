(() => {
  'use strict';
  const $ = sel=>document.querySelector(sel);
  const all = sel=>Array.from(document.querySelectorAll(sel));
  const root=document.documentElement;
  const ui=window.alterUI;
  const field=window.alterField;
  if(!field)root.classList.add('no-gl');
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const acts=all('.act'), stages=all('.stage');
  const nav=all('#nav a'), chapters=all('.chapters a');
  const freeze=$('#freeze'), player=$('#play'), next=$('#advance'), stop=$('#stop');
  const fx=$('#glyphs'), ctx=fx.getContext('2d');
  const last=acts.length-1;
  const sceneMap=acts.map(el=>chapters.findIndex(link=>link.hash==='#'+(el.dataset.chapter||el.id)));
  const palette=[[.57,.32,1],[1,.35,.15],[.19,.88,.77],[.29,.57,1],[1,.43,.21]];
  const tint=[...palette[0]];
  const models=stages.map(el=>el.querySelector('.phone,.device,.stack'));
  const sides=stages.map(el=>el.closest('.flip')?-1:1);
  const finalMark=$('.final-mark'), seconds=$('#seconds');
  const nativeTimeline=CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry 0% entry 100%');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const playLength=46;
  const cuts=[1.6,5.6,10.2,14.3,18.6,23.2,27.5,31.5,36,41.4];
  let still=false, auto=false, start=0, cue=-1, lastChapter=-1, before=0;
  let pressedAt=-9, clock=0,opening=0,progress=0,hover=0,mx=0,my=0,tx=0,ty=0;
  let w,h,anchors,ends,short,request,modal=false,invalid=true;
  let markY,markRadius,dirty=true;
  const locked=()=>still||calm.matches;

  // Low pad and bright overtones share one short delay. Audio only starts on request.
  let ac,master,echo,feedback,soundTimer=0,beat=0,soundOn=false;
  const sound=$('#sound');
  function tone(freq,at,life,level,attack,wave='sine'){
    if(!soundOn) return;
    const oscillator=ac.createOscillator(), envelope=ac.createGain();
    oscillator.type=wave;
    oscillator.frequency.value=freq;
    envelope.gain.setValueAtTime(.00001,at);
    envelope.gain.exponentialRampToValueAtTime(level,at+attack);
    envelope.gain.exponentialRampToValueAtTime(.00001,at+life);
    oscillator.connect(envelope);
    envelope.connect(master);
    envelope.connect(echo);
    oscillator.start(at);
    oscillator.stop(at+life+.03);
  }
  function chord(){
    if(!soundOn)return;
    const t=ac.currentTime;
    const harmony=[[110,164.81,246.94,329.63],[87.31,130.81,220,329.63],[65.41,196,293.66,329.63],[98,146.83,220,293.66]][beat++%4];
    harmony.forEach((f,i)=>{
      tone(f,t+i*.045,7.8,.11/(1+i*.36),1.25);
      tone(f*1.003,t+.1,6.6,.045,1.7);
    });
    [2,3,1,2].forEach((n,j)=>tone(harmony[n]*(j===2?4:2),t+.66+j*.69,3.8,.027,.06));
    soundTimer=setTimeout(chord,4000);
  }
  // A settled scene gets one accent. Ignore sections passed during a fling
  // and short reversals across the boundary of the current scene.
  let sceneTimer=0, settled=-1, lastAccent=-Infinity;
  function shimmer(index,particle=false){
    if(!soundOn || document.hidden || modal || ac.state!=='running')return;
    const t=ac.currentTime;
    if(t-lastAccent<(particle?.72:1.2))return;
    lastAccent=t;
    const f=[440,659.26,523.25,392,329.63][index%5];
    const level=particle?.024:.032;
    [1,1.5,2].forEach((a,i)=>tone(f*a,t+i*.088,1.4,level/(i+1),.018));
  }
  function sceneAccent(index){
    clearTimeout(sceneTimer);
    if(lastChapter<0 || !soundOn || document.hidden){settled=index;return;}
    if(index===settled)return;
    sceneTimer=setTimeout(()=>{
      settled=index;
      shimmer(index);
    },320);
  }
  sound.addEventListener('click',async()=>{
    if(!window.AudioContext) return;
    if(!ac){
      ac=new AudioContext();
      master=ac.createGain();
      master.gain.value=0;
      master.connect(ac.destination);
      echo=ac.createDelay();
      echo.delayTime.value=.34;
      feedback=ac.createGain();
      feedback.gain.value=.29;
      echo.connect(feedback);feedback.connect(echo);feedback.connect(master);
    }
    await ac.resume();
    soundOn=!soundOn;
    clearTimeout(soundTimer);
    master.gain.setTargetAtTime(soundOn?.59:0,ac.currentTime,.075);
    sound.setAttribute('aria-pressed',soundOn);
    ui.setLabel('.sound-label',soundOn?'audible':'silent');
    clearTimeout(sceneTimer);
    settled=lastChapter;
    if(soundOn)chord();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {
      pauseTour();
      clearTimeout(sceneTimer);
      settled=lastChapter;
      tap=null;
      if(ac&&soundOn){clearTimeout(soundTimer);ac.suspend();}
    } else {
      if(ac&&soundOn)ac.resume().then(chord);
      before=0;
      drawSoon();
    }
  });


  // Read layout once, before any per-frame writes. Transformations never
  // affect these anchors, even while the browser toolbar changes height.
  function scheduleMeasure(){
    dirty=true;
    drawSoon();
  }
  function measure(){
    dirty=false;
    w=fx.clientWidth;h=fx.clientHeight;
    short=w<760;
    anchors=acts.map(el=>el.offsetTop);
    ends=acts.map((el,i)=>anchors[i]+Math.max(0,el.offsetHeight-h));
    markY=anchors[last]+stages[last].offsetTop+finalMark.offsetTop+finalMark.offsetHeight/2;
    markRadius=finalMark.offsetWidth*70/118;
    const dpr=Math.min(devicePixelRatio,1.5);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(fx.width!==width || fx.height!==height){
      fx.width=width;fx.height=height;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    if(field&&!root.classList.contains('no-gl'))field.size(w,h);
    invalid=true;
  }
  function atScroll(y) {
    for(let i=1;i<anchors.length;i++) {
      if(y<anchors[i]) {
        const height=anchors[i]-anchors[i-1];
        const stay=Math.max(0,height-h);
        return i-1+clamp((y-anchors[i-1]-stay)/Math.max(1,height-stay));
      }
    }
    return last;
  }
  function jump(index){
    acts[index].scrollIntoView({behavior:locked()?'instant':'smooth'});
  }
  function locate(p){
    const active=Math.round(p);
    const group=sceneMap[active];
    if(active===lastChapter) return;
    sceneAccent(active);
    lastChapter=active;
    $('.count').textContent='0'+(group+1);
    chapters.forEach((a,i)=>{
      a.classList.toggle('current',i===group);
      if(i===group)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
    });
    nav.forEach(a=>a.classList.toggle('current',a.hash===chapters[group].hash));
    next.classList.toggle('back',active===last);
    ui.setLabel('#advance span',active===last?'restart':'nextChapter');
    next.setAttribute('aria-label',ui.t(active===last?'restart':'nextChapter'));
  }
  next.addEventListener('click',()=>{
    if(dirty)measure();
    const i=Math.floor(atScroll(scrollY)+.001);
    if(i===last || lastChapter===last) return jump(0);
    // Keep the remaining lines of a tall scene reachable on small screens.
    const delta=anchors[i+1]-scrollY;
    if(delta>h*1.05) window.scrollBy({top:Math.min(delta-h,h*.7),behavior:locked()?'instant':'smooth'});
    else jump(i+1);
  });
  function markPause(){
    freeze.setAttribute('aria-pressed',still);
    freeze.dataset.label=still?'unfreeze':'freeze';
    freeze.setAttribute('aria-label',ui.t(freeze.dataset.label));
    root.classList.toggle('paused',still);
    invalid=true;
    drawSoon();
  }
  freeze.addEventListener('click',()=>{pauseTour();still=!still;markPause()});
  function pauseTour(){
    if(!auto)return;
    root.classList.remove('playing');
    auto=false;
    next.hidden=false;
    stop.hidden=true;
  }
  // Hold each spread, panning through content that exceeds one viewport.
  function tour(time){
    const s=Math.max(0,(time-start)/1000);
    const i=cuts.filter(n=>s>=n+1.5).length;
    const from=i?cuts[i-1]+1.5:0;
    const until=cuts[i]??playLength;
    const end=ends[i];
    const pan=smooth((s-from)/(until-from));
    const blend=smooth((s-until)/1.5);
    const y=anchors[i]+(end-anchors[i])*pan+((anchors[i+1]??end)-end)*blend;
    if(Math.abs(scrollY-y)>.49) window.scrollTo({top:y,behavior:'instant'});
    const remaining='0:'+String(Math.max(0,Math.ceil(playLength-s))).padStart(2,'0');
    if(seconds.textContent!==remaining) seconds.textContent=remaining;
    if(i===9) {
      const shot=Math.min(5,Math.floor((s-from)/.7));
      if(cue!==shot){ui.showShot(shot);cue=shot;}
    }
    if(s>=playLength)pauseTour();
    return y;
  }
  player.addEventListener('click',()=>{
    if(calm.matches) return;
    root.classList.add('playing');
    still=false;markPause();
    cue=-1;
    auto=true;
    start=performance.now();
    next.hidden=true;

    stop.hidden=false;
    stop.focus({preventScroll:true});
    drawSoon();
  });
  stop.addEventListener('click',pauseTour);
  for(const name of ['wheel','touchstart','pointerdown','keydown']){
    window.addEventListener(name,e=>{
      if(!auto || (name==='pointerdown'||name==='touchstart') && e.target.closest?.('#sound,#stop'))return;
      pauseTour();
    },{passive:true,capture:true});
  }
  // Fragments circulate independently of the wing surface and catch the cursor.
  const glyphs=['0A','.*','7f','01','{ }','< >','0x','[ ]','ff','D8','3A','01','\\n','0A','2F'];
  const motes=Array.from({length:164},(_,i)=>({
    x:Math.sin(i*42.77),y:Math.cos(i*25.563),r:Math.abs(Math.sin(i*12.081)),a:Math.sin(i*4.77)
  }));
  function air(t,p,cut) {
    ctx.clearRect(0,0,w,h);
    ctx.font=(short?'9':'11')+'px JetBrains,monospace';
    ctx.fillStyle=root.dataset.theme==='light'?'#39254e':'#d9d2fa';
    const len=short?76:164;
    for(let i=0;i<len;i++){
      const m=motes[i];
      const px=m.x+.11*Math.cos(t*.17+m.y*25)+.045*mx*m.r;
      const py=m.y+.09*Math.sin(t*.21+m.x*17)-.03*my;
      const z=1+cut*.4*m.r;
      const x=w*(.5+px*.53*z),y=h*(.5+py*.49*z);
      const flash=Math.max(0,1-Math.hypot(x-(mx+1)*w/2,y-(1-my)*h/2)/170)*hover;
      const a=.5+.5*Math.sin(t*(.4+m.r)+i);
      ctx.globalAlpha=Math.min(.92,(.08+.36*a+flash*.72+cut*.5)*clamp(Math.abs(px)*2.1));
      if(i%5===1||flash>.32||cut>.84){
        ctx.fillText(glyphs[(i+Math.floor(t*.5+m.a))%glyphs.length],x,y);
      }else ctx.fillRect(x,y,1+m.r,1+m.r);
    }
    ctx.globalAlpha=1;
  }
  // Page travel is always native. Keep the independent hover/float transform
  // separate from the scroll-driven CSS rotate, and never transition it.
  let activeModels=[];
  function compose(p,t) {
    const off=locked();
    const visible=[];
    for(let i=Math.floor(p);i<=Math.ceil(p);i++){
      const item=models[i];
      if(off || !item)continue;
      visible.push(i);
      const d=p-i,side=sides[i];
      const yaw=(-4+Math.sin(t*.51)*2)*side+mx*4+(nativeTimeline?0:d*20*side);
      const tilt=short?2:3;
      item.style.transform=`translate3d(0,${Math.sin(t*1.2)*4}px,0) rotateY(${yaw}deg) rotateX(${-my*tilt}deg) rotateZ(${(-1+d*tilt)*side}deg)`;
    }
    for(const i of activeModels)if(!visible.includes(i))models[i].style.removeProperty('transform');
    activeModels=visible;
    // Browsers without view timelines still get a gentle reversible fade.
    if(!nativeTimeline){
      stages.forEach((stage,i)=>{
        if(off) stage.style.removeProperty('opacity');
        else stage.style.opacity=1-.82*smooth((Math.abs(p-i)-.22)/.78);
      });
    }
  }
  let painted=false;
  $('#matter').addEventListener('webglcontextlost',()=>{
    invalid=true;
    drawSoon();
  });
  function drawSoon(){
    if(!request&&!document.hidden)request=requestAnimationFrame(render);
  }
  function render(now){
    request=0;
    const dt=Math.min(.08,(now-(before||now))/1000);
    before=now;
    if(dirty)measure();
    const y=auto?tour(now):scrollY;
    const off=locked();
    if(!off&&!modal)clock+=dt;
    const t=clock;
    const prior=progress;
    progress=atScroll(y);
    const p=progress;
    root.classList.toggle('reading',y>h*.64&&y<anchors[last]-h*.4||y>anchors[last]+h*.15);
    locate(p);
    const snap=off?Math.round(p):p;
    const useField=field&&!root.classList.contains('no-gl');
    if(!useField && (invalid||prior!==p) && (invalid || prior<1 || p<1))$('.poster').style.setProperty('--hero',1-clamp(p*1.72));
    const cut=Math.sin(Math.PI*(snap-Math.floor(snap)))**2;
    const mix=1-Math.exp(-dt*5);
    mx+=(tx-mx)*mix;my+=(ty-my)*mix;
    const color=palette[([0,0,0,1,3,4,0,2,0,0,0])[Math.round(p)]];
    color.forEach((n,i)=>tint[i]+=(n-tint[i])*(off?1:mix));
    if(invalid||!off||prior!==progress||p===last){
      compose(p,t);
      air(t,snap,cut);
      if(useField) {
        opening=off?1:1-Math.pow(1-clamp(t/1.45),3);
        const logoOffset=h/2-(markY-y);
        field.paint(t,snap,off?0:mx,off?0:my,off?0:hover,opening,tint,off?1:clamp((t-pressedAt)/1.22),logoOffset,markRadius);
        if(!painted)$('#matter').classList.add('lit');
        painted=true;
      }
      invalid=false;
    }
    if(!off&&!modal)drawSoon();
  }
  // Test only the visible wing lobes or the signature, not the full canvas.
  // No WebGL readback: use the same CSS-pixel scale as field.js.
  let tap=null, inkPath;
  function onParticles(e){
    if(!field || !painted || root.classList.contains('no-gl'))return false;
    const dx=e.clientX-w/2;
    if(progress<.14 && e.target.matches('#opening,.intro')){
      const span=Math.min(w*(short?.485:.421),h*.636);
      const x=Math.abs(dx)/span, y=(h/2-e.clientY)/(span*(short?1.64:1));
      return ((x-.56)/.47)**2+((y-.36*x)/.23)**2<1 ||
             ((x-.36)/.32)**2+((y+.61*x)/.22)**2<1;
    }
    if(progress>last-.14 && e.target.matches('#install,.end')){
      const k=markRadius/70;
      const dy=e.clientY+scrollY-markY;
      if(!k || Math.abs(dx)>markRadius || Math.abs(dy)>markRadius*.72)return false;
      if(!inkPath)inkPath=new Path2D($('#signature-line').getAttribute('d'));
      ctx.save();
      ctx.resetTransform();
      ctx.lineWidth=10+24/k;
      ctx.lineCap='round';
      const hit=ctx.isPointInStroke(inkPath,70+dx/k,46+dy/k);
      ctx.restore();
      return hit;
    }
    return false;
  }
  window.addEventListener('pointerdown',e=>{
    tap=null;
    if(!e.isPrimary||e.button!==0||locked()||modal||auto||e.target.closest('a,button,input,textarea,summary,.editor'))return;
    if(lastChapter===0||lastChapter===last){
      tx=mx=e.clientX/w*2-1;
      ty=my=1-e.clientY/h*2;
      pressedAt=clock;
      // Keep the visual ripple immediate, but wait for a confirmed tap to ring.
      if(soundOn && onParticles(e))tap={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,scene:lastChapter};
    }
  },{passive:true});
  const cancelTap=()=>{tap=null;};
  window.addEventListener('pointercancel',cancelTap,{passive:true});
  window.addEventListener('scroll',cancelTap,{passive:true});
  window.addEventListener('pointerup',e=>{
    const hit=tap;
    tap=null;
    if(!hit || e.pointerId!==hit.id || e.timeStamp-hit.time>400 || locked() || hit.scene!==lastChapter)return;
    if(Math.hypot(e.clientX-hit.x,e.clientY-hit.y)<=10 && onParticles(e))shimmer(hit.scene,true);
  },{passive:true});
  window.addEventListener('pointermove',e=>{
    if(tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)tap=null;
    if(locked()||modal||e.pointerType==='touch')return;
    tx=e.clientX/w*2-1;ty=1-e.clientY/h*2;hover=1;
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget){hover=0;tx=ty=0}});
  window.addEventListener('scroll',drawSoon,{passive:true});
  window.addEventListener('resize',scheduleMeasure);
  const observer=new ResizeObserver(scheduleMeasure);
  acts.forEach(act=>observer.observe(act));
  observer.observe(finalMark);
  new MutationObserver(()=>{
    invalid=true;
    next.setAttribute('aria-label',ui.t(lastChapter===last?'restart':'nextChapter'));
    scheduleMeasure();
  }).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
  const modalWatch=new MutationObserver(()=>{
    modal=!!$('dialog[open]');
    if(modal)pauseTour();
    drawSoon();
  });
  all('dialog').forEach(d=>modalWatch.observe(d,{attributes:true,attributeFilter:['open']}));
  calm.addEventListener('change',()=>{pauseTour();scheduleMeasure()});
  scheduleMeasure();
})();
