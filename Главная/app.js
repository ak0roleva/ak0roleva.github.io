(() => {
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let lang=window.PortfolioChrome.getLang();
  
  window.addEventListener('portfolio:language',e=>{lang=e.detail.lang;refreshOrbit()});
  const orbitWrap=document.getElementById("orbit-wrap");
  let orbitInView=true;
  function refreshOrbit(){
    orbitWrap.classList.toggle("orbit-paused",!orbitInView||document.hidden||reduced.matches);
  }
  document.addEventListener("visibilitychange",refreshOrbit);
  reduced.addEventListener("change",refreshOrbit);
  if("IntersectionObserver" in window){
    new IntersectionObserver(([entry])=>{orbitInView=entry.isIntersecting;refreshOrbit()},{threshold:.05}).observe(orbitWrap);
  }
  refreshOrbit();
  // Clip a static portrait to a viewport-fixed window without moving its image.
  const portrait=document.getElementById("journey-portrait");
  if(portrait){
    const photo=portrait.querySelector("img");
    let frame=0,ready=false,near=true,configuredGap=160,lastTop=-1,lastBottom=-1,lastTime=0;
    const mobilePortrait=window.matchMedia("(max-width:600px)");
    const viewport=window.visualViewport;
    let stableHeight=window.innerHeight;
    // svh is stable while Safari's address bar expands or collapses.
    function updateGap(){
      configuredGap=parseFloat(getComputedStyle(portrait).getPropertyValue("--portrait-mask-gap"))||160;
      if(mobilePortrait.matches&&CSS.supports("height","100svh")){
        const probe=document.createElement("div");
        probe.style.cssText="position:fixed;visibility:hidden;pointer-events:none;width:0;height:100svh;inset:0 auto auto 0";
        document.body.append(probe);stableHeight=probe.getBoundingClientRect().height||window.innerHeight;probe.remove();
      }else stableHeight=window.innerHeight;
    }
    function paintPortrait(now){
      frame=0;if(!ready||!near||reduced.matches)return;
      const rect=portrait.getBoundingClientRect(),mobile=mobilePortrait.matches;
      const vh=mobile?stableHeight:window.innerHeight;
      const gap=Math.min(vh/4,configuredGap);
      const targetTop=Math.min(rect.height,Math.max(0,gap-rect.top));
      const targetBottom=Math.min(rect.height,Math.max(0,rect.bottom-(vh-gap)));
      // Ease toward the scroll-linked position, including fast changes of direction.
      const dt=lastTime?Math.min(50,Math.max(1,now-lastTime)):16.7;
      const alpha=mobile?1-Math.exp(-dt/65):1;
      const ease=(current,target)=>current<0||Math.abs(current-target)<.2?target:current+(target-current)*alpha;
      const top=ease(lastTop,targetTop),bottom=ease(lastBottom,targetBottom);
      if(top!==lastTop){lastTop=top;portrait.style.setProperty("--portrait-cut-top",top+"px")}
      if(bottom!==lastBottom){lastBottom=bottom;portrait.style.setProperty("--portrait-cut-bottom",bottom+"px")}
      if(Math.abs(top-targetTop)>.01||Math.abs(bottom-targetBottom)>.01){lastTime=now;frame=requestAnimationFrame(paintPortrait)}else lastTime=0;
    }
    function onPortraitScroll(){if(near&&ready&&!reduced.matches&&!frame){frame=requestAnimationFrame(paintPortrait)}}
    function onPortraitResize(){updateGap();onPortraitScroll()}
    function onPortraitLoad(){if(!photo.naturalWidth)return;ready=true;portrait.classList.add("is-loaded");onPortraitResize()}
    photo.addEventListener("load",onPortraitLoad);
    photo.addEventListener("error",()=>{ready=false;portrait.classList.remove("is-loaded")});
    if(photo.complete&&photo.naturalWidth)onPortraitLoad();
    if("IntersectionObserver" in window){
      new IntersectionObserver(([entry])=>{near=entry.isIntersecting;if(near)onPortraitScroll();else{cancelAnimationFrame(frame);frame=0;lastTime=0;lastTop=lastBottom=-1}},{rootMargin:"200px 0px",threshold:0}).observe(portrait);
    }
    window.addEventListener("scroll",onPortraitScroll,{passive:true});
    window.addEventListener("resize",onPortraitResize,{passive:true});
    if(viewport){viewport.addEventListener("resize",onPortraitScroll,{passive:true});viewport.addEventListener("scroll",onPortraitScroll,{passive:true});}
    mobilePortrait.addEventListener("change",onPortraitResize);
    reduced.addEventListener("change",()=>{
      if(reduced.matches){cancelAnimationFrame(frame);frame=0;lastTime=0;portrait.style.removeProperty("--portrait-cut-top");portrait.style.removeProperty("--portrait-cut-bottom");lastTop=lastBottom=-1}
      else onPortraitResize();
    });
    if("ResizeObserver" in window)new ResizeObserver(onPortraitResize).observe(portrait);
    window.addEventListener("portfolio:language",onPortraitResize);
  }
})();



