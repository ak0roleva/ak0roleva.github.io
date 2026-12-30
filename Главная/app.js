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
    let scheduled=false,ready=false,near=true,configuredGap=160,lastTop=-1,lastBottom=-1;
    function updateGap(){configuredGap=parseFloat(getComputedStyle(portrait).getPropertyValue("--portrait-mask-gap"))||160}
    function paintPortrait(){
      scheduled=false;if(!ready||!near||reduced.matches)return;
      const rect=portrait.getBoundingClientRect(),vh=window.innerHeight;
      const gap=Math.min(vh/4,configuredGap);
      const cutTop=Math.round(Math.min(rect.height,Math.max(0,gap-rect.top))*2)/2;
      const cutBottom=Math.round(Math.min(rect.height,Math.max(0,rect.bottom-(vh-gap)))*2)/2;
      if(cutTop!==lastTop){lastTop=cutTop;portrait.style.setProperty("--portrait-cut-top",cutTop+"px")}
      if(cutBottom!==lastBottom){lastBottom=cutBottom;portrait.style.setProperty("--portrait-cut-bottom",cutBottom+"px")}
    }
    function onPortraitScroll(){if(near&&ready&&!reduced.matches&&!scheduled){scheduled=true;requestAnimationFrame(paintPortrait)}}
    function onPortraitResize(){updateGap();onPortraitScroll()}
    function onPortraitLoad(){if(!photo.naturalWidth)return;ready=true;portrait.classList.add("is-loaded");onPortraitResize()}
    photo.addEventListener("load",onPortraitLoad);
    photo.addEventListener("error",()=>{ready=false;portrait.classList.remove("is-loaded")});
    if(photo.complete&&photo.naturalWidth)onPortraitLoad();
    if("IntersectionObserver" in window){
      new IntersectionObserver(([entry])=>{near=entry.isIntersecting;if(near)onPortraitScroll()},{rootMargin:"200px 0px",threshold:0}).observe(portrait);
    }
    window.addEventListener("scroll",onPortraitScroll,{passive:true});
    window.addEventListener("resize",onPortraitResize,{passive:true});
    reduced.addEventListener("change",()=>{
      if(reduced.matches){portrait.style.removeProperty("--portrait-cut-top");portrait.style.removeProperty("--portrait-cut-bottom");lastTop=lastBottom=-1}
      else onPortraitResize();
    });
    if("ResizeObserver" in window)new ResizeObserver(onPortraitResize).observe(portrait);
    window.addEventListener("portfolio:language",onPortraitResize);
  }
})();



