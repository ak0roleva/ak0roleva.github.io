(() => {
  const frame = document.querySelector('.orbit-frame');
  if (!frame) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMotion=matchMedia('(max-width:600px) and (pointer:coarse)');
  let scrolling=false,scrollEnd=0;
  const ns = 'http://www.w3.org/2000/svg';
  const create = (tag, attrs = {}) => {
    const element = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k,v]) => element.setAttribute(k,v));
    return element;
  };
  const svg = create('svg', {viewBox:'0 0 500 500', class:'orbit-interactive', 'aria-hidden':'true'});
  const tau = 2 * Math.PI, rad = Math.PI / 180, center = 250, maxRadius = 248;
  const specs = [
    [0,0,1,1,1,0],
    [0,360,.32,.82,19,1],
    [12,-360,.6,.35,25,5],
    [90,360,.28,.7,23,4],
    [90,-360,.76,.35,21,7],
    [45,360,.36,.83,29,2],
    [-45,-360,.46,.24,27,6]
  ];
  const rings = specs.map(([angle,turn,thin,wide,period,phase],i) => {
    const el = create('ellipse',{cx:center,cy:center,class:'orbital-line'+(i===0?' orbital-outline':''),'data-orbit':i});
    svg.append(el);
    return {el,i,angle,turn,thin,wide,period,clock:phase,held:null,release:null,geometry:null};
  });
  const point = create('circle',{r:3.5,class:'orbital-point'});
  svg.append(point);
  frame.append(svg);
  frame.classList.add('orbit-ready');
  let active = null, track = rings[0], theta = -115*rad, time = 0, last = null, raf = 0, visible = true;
  const smooth = x => (1-Math.cos(Math.PI*Math.max(0,Math.min(1,x))))/2;
  const breath = () => {
    const p = (time%3.2)/3.2;
    return maxRadius * (.82+.18*smooth(p<.43?p/.43:(1-p)/.57));
  };
  const geometry = (ring,dt) => {
    if(ring.held) return ring.held;
    ring.clock += dt;
    const r = breath();
    let radius = r;
    if(ring.release){
      ring.release.elapsed += dt;
      const t = smooth(ring.release.elapsed/.35);
      radius = ring.release.radius+(r-ring.release.radius)*t;
      if(ring.release.elapsed>=.35) ring.release=null;
    }
    const a = ring.i ? (ring.angle + ring.clock*(ring.turn/ring.period+6))*rad : 0;
    const tilt = ring.i ? (1-Math.cos(Math.PI*ring.clock/(ring.period*.42)))/2 : 0;
    const scale = ring.thin+(ring.wide-ring.thin)*tilt;
    return {rx:radius*scale,ry:radius,a};
  };
  function position(g,t) {
    const x=g.rx*Math.cos(t), y=g.ry*Math.sin(t), c=Math.cos(g.a), s=Math.sin(g.a);
    return {x:center+x*c-y*s,y:center+x*s+y*c};
  }
  function draw(dt=0){
    time += dt;
    for(const ring of rings){
      const g = ring.geometry=geometry(ring,dt);
      ring.el.setAttribute('rx',g.rx.toFixed(3));
      ring.el.setAttribute('ry',g.ry.toFixed(3));
      ring.el.setAttribute('transform','rotate('+(g.a/rad).toFixed(3)+' 250 250)');
      const held=ring===active;
      ring.el.classList.toggle('is-held',held);
    }
    if(!active) theta=(theta+tau*dt/36)%tau;
    const p=position(track.geometry,theta);
    point.setAttribute('cx',p.x.toFixed(3));
    point.setAttribute('cy',p.y.toFixed(3));
    point.classList.toggle('is-held',!!active);
    svg.classList.toggle('has-held',!!active);
  }
  function release(){
    if(!active)return;
    active.release={radius:active.held.ry,elapsed:0};
    active.held=null; active=null;
  }
  // Project the pointer onto each rendered ellipse; only the stroke is interactive.
  // Segment projection also works for narrow ellipses, unlike bounding-box hover.
  function nearest(ring,x,y){
    const g=ring.geometry, n=96;
    let best={d:Infinity,t:0}, p=position(g,0);
    for(let i=1;i<=n;i++){
      const q=position(g,i*tau/n), dx=q.x-p.x,dy=q.y-p.y;
      const u=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)));
      const d=(x-p.x-u*dx)**2+(y-p.y-u*dy)**2;
      if(d<best.d)best={d,t:(i-1+u)*tau/n};
      p=q;
    }
    return {ring,t:best.t,d:Math.sqrt(best.d)};
  }
  svg.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch'||reduced.matches)return;
    const rect=svg.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const x=(ev.clientX-rect.left)*500/rect.width,y=(ev.clientY-rect.top)*500/rect.height;
    const hit=7*500/rect.width, current=active&&nearest(active,x,y);
    const candidates=rings.map(r=>nearest(r,x,y)).sort((a,b)=>a.d-b.d);
    const best=candidates[0];
    // Hold on crossings to prevent rapid switching; leave once the cursor is off the stroke.
    if(current&&current.d<=hit*1.35&&(best.ring===active||current.d<=best.d+hit*.3))return;
    if(best.d>hit){release();draw();return;}
    if(best.ring===active)return;
    release();
    active=best.ring;
    active.held={...active.geometry};
    active.release=null;
    track=active;theta=best.t;
    // Render immediately, so the dot appears at the exact chosen position.
    draw();
  });
  svg.addEventListener('pointerleave',()=>{release();draw()});
  svg.addEventListener('pointercancel',()=>{release();draw()});
  function tick(now){
    raf=0;
    if(document.hidden||!visible||reduced.matches||scrolling){last=null;return;}
    const dt=last===null?0:Math.min((now-last)/1000,.05);
    last=now;draw(dt);
    raf=requestAnimationFrame(tick);
  }
  function refresh(){
    if(document.hidden||!visible||reduced.matches||scrolling){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=null;release();draw();
    }else if(!raf)raf=requestAnimationFrame(tick);
  }
  window.addEventListener('scroll',()=>{
    if(!mobileMotion.matches||!visible||reduced.matches)return;
    if(!scrolling){scrolling=true;refresh()}
    clearTimeout(scrollEnd);scrollEnd=setTimeout(()=>{scrolling=false;refresh()},120);
  },{passive:true});
  mobileMotion.addEventListener('change',()=>{clearTimeout(scrollEnd);scrolling=false;refresh()});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()},{threshold:.05}).observe(frame);
  draw();refresh();
})();
