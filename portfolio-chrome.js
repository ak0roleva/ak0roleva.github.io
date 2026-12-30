/* Shared site navigation, localization and contact component. Works on file:// and hosted URLs. */
(() => {
// Prefer an explicit language, then a deliberate user preference, a recognizable
// source locale, and finally the browser locale. No geolocation or external calls.
const normalizeLang=value=>/^(ru|en)(?:[-_]|$)/i.test(value||'')?value.slice(0,2).toLowerCase():null;
function initialLanguage(){
 const explicit=normalizeLang(new URLSearchParams(location.search).get('lang'));
 if(explicit)return explicit;
 try{const preferred=normalizeLang(localStorage.getItem('portfolio-language-choice'));if(preferred)return preferred}catch{}
 try{
  if(document.referrer){
   const ref=new URL(document.referrer);
   if(ref.origin!==location.origin){
    const fromParam=normalizeLang(ref.searchParams.get('lang')||ref.searchParams.get('locale')||ref.searchParams.get('hl'));
    if(fromParam)return fromParam;
    const fromPath=normalizeLang(ref.pathname.split('/')[1]);
    if(fromPath)return fromPath;
    if(/\.(ru|xn--p1ai|su)$/i.test(ref.hostname)||/(^|\.)setka\.ru$/i.test(ref.hostname))return 'ru';
    if(/\.(uk|us|au|nz|ie)$/i.test(ref.hostname))return 'en';
   }
  }
 }catch{}
 const languages=navigator.languages?.length?navigator.languages:[navigator.language];
 return languages.map(normalizeLang).find(Boolean)||'en';
}
if(document.currentScript?.hasAttribute('data-portfolio-entry')){
 const next=new URL('Главная/index.html',location.href);
 next.search=location.search;
 next.searchParams.set('v','2'); // Internal switch for the approved motion system.
 next.searchParams.set('lang',initialLanguage());
 next.hash=location.hash;
 location.replace(next.href);
 return;
}

const portfolioV2=new URLSearchParams(location.search).get('v')==='2'||location.pathname.endsWith('/index-v2.html');
const cases=[{"id":"tempo","title":"Tempo Atlas","href":"../Tempo Atlas/index.html","sections":[["#research","Развитие","Evolution"],["#architecture","Архитектура","Architecture"],["#allocation","Распределение задач","Work allocation"],["#reporting","Отчётность","Reporting"],["#qa","AI и проверка","AI & review"],["#result","Результат","Outcome"]]},{"id":"b2b","title":"B2B Automation Website","href":"../B2B Automation Website/index.html","sections":[["#structure","Структура","Structure"],["#quiz","Квиз","Quiz"],["#visual","Дизайн","Design"],["#ai","AI-процесс","AI workflow"],["#result","Результат","Outcome"]]},{"id":"content","title":"Content Studio","href":"../Content Studio/index.html","sections":[["#process","Процесс","Process"],["#editors","Редакторы","Editors"],["#booklet","Буклет","Booklet"],["#result","Результат","Outcome"]]},{"id":"telegram","title":"Telegram Bots","href":"../Telegram Bots/index.html","sections":[["#task","Task Bot","Task Bot"],["#lead","Lead Bot","Lead Bot"],["#workload","Workload Bot","Workload Bot"],["#result","Результат","Outcome"]]},{"id":"source","title":"Source Lens","href":"../Source Lens/index.html","sections":[["#research","Источники","Sources"],["#analysis","AI-анализ","AI analysis"],["#result","Результат концепта","Concept outcome"]]}];
const headerTemplate="<header class=\"header shell portfolio-header\">\n <a class=\"wordmark\" href=\"#top\">Anka Koroleva<span>.</span></a>\n <nav class=\"glass nav\" aria-label=\"Навигация\">\n  <a href=\"#work\" data-ru=\"Работы\" data-en=\"Work\">Работы</a><a href=\"#about\" data-ru=\"Обо мне\" data-en=\"About me\">Обо мне</a><a href=\"#contacts\" data-ru=\"Контакты\" data-en=\"Contact\">Контакты</a>\n </nav>\n <div class=\"header-actions\"><div class=\"language-picker\"><button class=\"glass language\" id=\"language\" type=\"button\" aria-expanded=\"false\" aria-controls=\"language-options\" aria-label=\"Язык: русский\">RU</button><div class=\"language-options\" id=\"language-options\"><button class=\"glass language\" id=\"language-option\" type=\"button\" aria-label=\"Switch to English\">EN</button></div></div><button class=\"glass menu\" id=\"menu\" type=\"button\" aria-label=\"Открыть меню\" aria-expanded=\"false\">☰</button></div>\n</header>";
const footerTemplate="<footer class=\"shell footer contact-footer portfolio-footer\" id=\"contacts\">\n <div class=\"contact-layout\">\n  <h2 data-ru=\"Контакты\" data-en=\"Contact\">Контакты</h2>\n  <div class=\"contact-content\">\n   <div class=\"contact-socials\">\n    <a class=\"glass contact-pill\" href=\"https://t.me/akor0leva\" target=\"_blank\" rel=\"noopener\">Telegram <span aria-hidden=\"true\">↗</span></a>\n    <a class=\"glass contact-pill\" href=\"https://www.linkedin.com/in/anna-koroleva-6152b4402/\" target=\"_blank\" rel=\"noopener\">LinkedIn <span aria-hidden=\"true\">↗</span></a>\n    <a class=\"glass contact-pill\" href=\"https://setka.ru/users/019c0a21-7832-7513-a42c-6997158f9797\" target=\"_blank\" rel=\"noopener\">Сетка <span aria-hidden=\"true\">↗</span></a>\n   </div>\n   <div class=\"contact-email-row\"><a href=\"mailto:aakoroleva.2002@gmail.com\" class=\"contact-email\">aakoroleva.2002@gmail.com</a><button type=\"button\" class=\"contact-copy\" id=\"copy-email\" data-copy=\"email\" aria-label=\"Скопировать email\" title=\"Скопировать email\"><span class=\"copy-outline\" aria-hidden=\"true\"></span></button><span class=\"contact-feedback mono\" id=\"copy-feedback\" role=\"status\" aria-live=\"polite\"></span></div>\n  </div>\n </div>\n <div class=\"footer-end contact-footer-end mono\"><span>© Anka Koroleva.  /  Product &amp; Systems Designer • UX/ UI • Ai Native  /  2026</span><a class=\"glass contact-pill\" href=\"#top\"><span aria-hidden=\"true\">↑</span><span data-ru=\"Наверх\" data-en=\"Back to top\">Наверх</span></a></div>\n</footer>";
const mobileTemplate=`<dialog id="mobile-nav" class="mobile-nav portfolio-mobile-nav" aria-label="Меню" data-en-aria="Menu"><div class="mobile-nav-inner"><div class="mobile-nav-top"><a class="wordmark mobile-wordmark" href="#top">Anka Koroleva<span>.</span></a><button class="close" id="close-menu" type="button" aria-label="Закрыть">×</button></div><nav class="mobile-nav-links" aria-label="Навигация" data-en-aria="Navigation"><a href="#work" data-ru="Работы" data-en="Work">Работы</a><a href="#about" data-ru="Обо мне" data-en="About me">Обо мне</a></nav><div class="mobile-nav-contacts"></div></div></dialog>`;
const cvLink=(className='')=>`<a class="glass mobile-action ${className}" data-cv href="../assets/cv/Anka-Koroleva-CV-RU.pdf" target="_blank" rel="noopener"><span>CV</span><span aria-hidden="true">↗</span></a>`;
if(portfolioV2)cases.find(c=>c.id==='b2b').title='B2B Automation Website';
const isHome=document.body.dataset.page==='home';
const current=cases.findIndex(c=>c.id===document.body.dataset.page);
const home='../Главная/index.html';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(href,ru,en,extra='')=>`<a href="${escape(href)}" data-ru="${escape(ru)}" data-en="${escape(en)}" ${extra}>${escape(ru)}</a>`;
const mount=(selector,markup,where='beforeend')=>{let old=document.querySelector(selector);if(old)old.outerHTML=markup;else document.body.insertAdjacentHTML(where,markup)};
mount('body>header',headerTemplate,'afterbegin');
mount('body>footer',footerTemplate);
mount('#mobile-nav',mobileTemplate);
const header=document.querySelector('.portfolio-header'), nav=header.querySelector('.nav'), mobile=document.querySelector('#mobile-nav');
const socials=document.querySelector('.portfolio-footer .contact-socials');
const contactButtons=Array.from(socials.querySelectorAll('a'));contactButtons[0].classList.add('contact-primary-action');

contactButtons[0].insertAdjacentHTML('afterend',cvLink('contact-pill mobile-cv'));
const menuContacts=mobile.querySelector('.mobile-nav-contacts');
menuContacts.innerHTML=`<div class="mobile-nav-socials">${contactButtons[0].outerHTML}${cvLink()}${contactButtons.slice(1).map(a=>a.outerHTML).join('')}</div><div class="mobile-nav-direct"></div>`;
const direct=menuContacts.querySelector('.mobile-nav-direct');
document.querySelectorAll('.portfolio-footer .contact-email-row').forEach(row=>{const clone=row.cloneNode(true);clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));direct.append(clone)});
if(isHome){const heroBottom=document.querySelector('.hero-bottom');heroBottom.insertAdjacentHTML('beforeend',`<div class="mobile-hero-actions"><a class="glass mobile-action mobile-action-outline" href="${contactButtons[0].href}" target="_blank" rel="noopener"><span data-ru="Написать в Telegram" data-en="Message on Telegram">Написать в Telegram</span><span aria-hidden="true">↗</span></a>${cvLink()}</div>`)}
const mobileHeader=matchMedia('(max-width:600px)');
let previousScroll=Math.max(0,window.scrollY),scrollDirection=0,scrollTravel=0,headerFrame=0,headerHidden=false,headerScrolled=false;
const scrollPicker=header.querySelector('.language-picker'),scrollLanguage=header.querySelector('#language');
const showHeader=()=>{if(headerHidden){headerHidden=false;header.classList.remove('is-scroll-hidden')}};
const syncHeader=()=>{
 headerFrame=0;
 const y=Math.max(0,window.scrollY),delta=y-previousScroll;previousScroll=y;
 const scrolled=y>16;
 if(scrolled!==headerScrolled){headerScrolled=scrolled;header.classList.toggle('is-scrolled',scrolled);}
 if(!mobileHeader.matches||y<=24||mobile.open||header.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')){showHeader();scrollTravel=0;scrollDirection=0;return;}
 if(!delta)return;
 const direction=Math.sign(delta);
 if(direction!==scrollDirection){scrollDirection=direction;scrollTravel=0;}
 scrollTravel+=Math.abs(delta);
 if(direction<0&&scrollTravel>=10)showHeader();
 else if(direction>0&&y>80&&scrollTravel>=18&&!headerHidden){headerHidden=true;header.classList.add('is-scroll-hidden');scrollPicker.classList.remove('is-open');scrollLanguage.setAttribute('aria-expanded','false');}
};
const scheduleHeader=()=>{if(!headerFrame)headerFrame=requestAnimationFrame(syncHeader)};
window.addEventListener('scroll',scheduleHeader,{passive:true});mobileHeader.addEventListener('change',()=>{showHeader();previousScroll=Math.max(0,window.scrollY);scrollTravel=0;scrollDirection=0;scheduleHeader();});header.addEventListener('focusin',showHeader);syncHeader();
// A short kinetic tail for physical mouse wheels in narrow viewports (including emulators).
// Touch and trackpad gestures keep native momentum; links and keyboard scrolling are untouched.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let wheelFrame=0,wheelTarget=0,wheelLast=0,wheelPosition=0;
const scrollLimit=()=>Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
const cancelWheel=()=>{if(wheelFrame)cancelAnimationFrame(wheelFrame);wheelFrame=0;wheelLast=0};
const animateWheel=now=>{
 if(!mobileHeader.matches||reducedMotion.matches||mobile.open){cancelWheel();return;}
 const dt=wheelLast?Math.min(50,now-wheelLast):16;wheelLast=now;
 wheelTarget=Math.min(scrollLimit(),Math.max(0,wheelTarget));
 wheelPosition+=(wheelTarget-wheelPosition)*(1-Math.exp(-dt/86));
 if(Math.abs(wheelTarget-wheelPosition)<.8){window.scrollTo({top:wheelTarget,behavior:'instant'});wheelFrame=0;wheelLast=0;return;}
 window.scrollTo({top:wheelPosition,behavior:'instant'});wheelFrame=requestAnimationFrame(animateWheel);
};
window.addEventListener('wheel',e=>{
 if(!matchMedia("(hover:hover) and (pointer:fine)").matches||!mobileHeader.matches||reducedMotion.matches||mobile.open||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||e.target.closest?.('input,textarea,select,dialog,[contenteditable]'))return;
 // Small pixel deltas belong to precision trackpads; their own momentum is preferable.
 if(!wheelFrame&&e.deltaMode===0&&Math.abs(e.deltaY)<40)return;
 const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?window.innerHeight:1);
 if(!wheelFrame){wheelPosition=window.scrollY;wheelTarget=wheelPosition;wheelLast=0;}
 wheelTarget=Math.max(0,Math.min(scrollLimit(),wheelTarget+delta));e.preventDefault();
 if(!wheelFrame)wheelFrame=requestAnimationFrame(animateWheel);
},{passive:false});
['touchstart','pointerdown','keydown','resize','pagehide'].forEach(type=>window.addEventListener(type,cancelWheel,{passive:true}));
mobileHeader.addEventListener('change',cancelWheel);reducedMotion.addEventListener('change',cancelWheel);document.addEventListener('visibilitychange',cancelWheel);

if(!isHome){
 [header.querySelector('.wordmark'),mobile.querySelector('.mobile-wordmark')].forEach(a=>{a.setAttribute('href',home);a.setAttribute('data-case-link','')});
 // The home and case pages use the same header and mobile menu.
 [nav,mobile.querySelector('.mobile-nav-inner')].forEach(container=>{
  container.querySelectorAll('a[href="#work"],a[href="#about"]').forEach(a=>{a.setAttribute('href',home+a.getAttribute('href'));a.setAttribute('data-case-link','')});
 });
 const prev=cases[current-1],next=cases[current+1], make=(c,dir)=>`<a class="glass" data-case-link href="${escape(c?c.href:home+'#work')}"><small data-ru="${!c?(dir==='prev'?'← К списку проектов':'К списку проектов →'):(dir==='prev'?'← Предыдущий кейс':'Следующий кейс →')}" data-en="${!c?(dir==='prev'?'← Project index':'Project index →'):(dir==='prev'?'← Previous case':'Next case →')}">${!c?(dir==='prev'?'← К списку проектов':'К списку проектов →'):(dir==='prev'?'← Предыдущий кейс':'Следующий кейс →')}</small><strong ${c?'':'data-ru="Все работы" data-en="All work"'}>${escape(c?c.title:'Все работы')}</strong></a>`;
 document.querySelector('.portfolio-footer').insertAdjacentHTML('beforebegin',`<nav class="portfolio-case-links portfolio-shell" aria-label="Другие кейсы" data-en-aria="Other case studies">${make(prev,'prev')}${make(next,'next')}</nav>`);
}
// All page types share one language choice. An explicit link language wins over the saved value.
let lang=initialLanguage();
const labels=[...document.querySelectorAll('[data-en]')].map(el=>({el,ru:el.dataset.ru??el.textContent,en:el.dataset.en}));
const aria=[...document.querySelectorAll('[data-en-aria]')].map(el=>({el,ru:el.getAttribute('aria-label'),en:el.dataset.enAria}));
const picker=header.querySelector('.language-picker'),button=document.querySelector('#language'),option=document.querySelector('#language-option');
const menu=document.querySelector('#menu'),closeMenu=document.querySelector('#close-menu');
// A dialog should focus its close control, never the wordmark on opening.
closeMenu.setAttribute('autofocus','');
const setMenuInput=mode=>document.documentElement.dataset.menuInput=mode;
document.addEventListener('pointerdown',()=>setMenuInput('pointer'),{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(['Tab','Enter',' ','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))setMenuInput('keyboard')},true);
const closePicker=()=>{picker.classList.remove('is-open');button.setAttribute('aria-expanded','false')};const openPicker=()=>{picker.classList.add('is-open');button.setAttribute('aria-expanded','true')};
button.addEventListener('click',e=>{if(e.detail>0&&matchMedia('(hover:hover) and (pointer:fine)').matches){openPicker();return}picker.classList.contains('is-open')?closePicker():openPicker()});option.addEventListener('click',()=>{setLang(lang==='ru'?'en':'ru');closePicker();button.focus()});picker.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')openPicker()});picker.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')closePicker()});picker.addEventListener('focusout',e=>{if(!picker.contains(e.relatedTarget))closePicker()});picker.addEventListener('keydown',e=>{if(e.key==='Escape'){closePicker();button.focus()}else if(e.key==='ArrowDown'){e.preventDefault();openPicker();setTimeout(()=>{if(picker.classList.contains('is-open')&&picker.contains(document.activeElement))option.focus()},220)}});document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))closePicker()});
menu.setAttribute('aria-controls','mobile-nav');
// A single visual icon state is shared by the fixed header and the modal's close button.
const motionMenu=portfolioV2;
if(motionMenu){
 const icon='<svg class="menu-motion-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><g class="menu-motion-burger"><path d="M5 8h14M5 12h14M5 16h14"/></g><g class="menu-motion-cross"><path d="m6.5 6.5 11 11m0-11-11 11"/></g></svg>';
 menu.innerHTML=icon;closeMenu.innerHTML=icon;mobile.classList.add('has-menu-motion');menu.classList.add('has-menu-motion');
}
let menuCloseTimer=0,menuOpenFrame=0,menuClosing=false,previousBodyOverflow='';
function alignMobileMenuIcon(){
 if(!motionMenu||!mobile.open)return;
 closeMenu.style.setProperty('--menu-align-x','0px');closeMenu.style.setProperty('--menu-align-y','0px');
 const a=menu.getBoundingClientRect(),b=closeMenu.getBoundingClientRect();
 closeMenu.style.setProperty('--menu-align-x',((a.left+a.width/2)-(b.left+b.width/2))+'px');
 closeMenu.style.setProperty('--menu-align-y',((a.top+a.height/2)-(b.top+b.height/2))+'px');
}
window.addEventListener('resize',alignMobileMenuIcon,{passive:true});
function openMobile(){
 if(mobile.open)return;
 closePicker();previousBodyOverflow=document.body.style.overflow;
 mobile.classList.remove('is-menu-active','is-menu-closing');
 mobile.showModal();closeMenu.focus({preventScroll:true});menu.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';
 if(motionMenu){
  alignMobileMenuIcon();
  if(reducedMotion.matches){mobile.classList.add('is-menu-active');return}
  // Commit the initial hamburger before it rotates into the cross.
  closeMenu.getBoundingClientRect();
  menuOpenFrame=requestAnimationFrame(()=>{menuOpenFrame=0;if(mobile.open&&!menuClosing)mobile.classList.add('is-menu-active')});
 }
}
function closeMobile(immediate=false){
 if(!mobile.open||menuClosing)return;
 if(menuOpenFrame){cancelAnimationFrame(menuOpenFrame);menuOpenFrame=0}
 if(!motionMenu||immediate||reducedMotion.matches){mobile.close();return}
 menuClosing=true;mobile.classList.add('is-menu-closing');mobile.classList.remove('is-menu-active');
 menuCloseTimer=setTimeout(()=>{menuCloseTimer=0;if(mobile.open)mobile.close()},185);
}
menu.addEventListener('click',openMobile);
closeMenu.addEventListener('click',()=>closeMobile());
mobile.addEventListener('cancel',e=>{if(motionMenu){e.preventDefault();closeMobile()}});
mobile.addEventListener('click',e=>{if(e.target===mobile)closeMobile()});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>closeMobile(true)));
mobile.addEventListener('close',()=>{
 clearTimeout(menuCloseTimer);menuCloseTimer=0;cancelAnimationFrame(menuOpenFrame);menuOpenFrame=0;menuClosing=false;
 mobile.classList.remove('is-menu-active','is-menu-closing');menu.setAttribute('aria-expanded','false');document.body.style.overflow=previousBodyOverflow;menu.focus({preventScroll:true})
});
// Version 1 remains the default. Version 2 shares unchanged pages, and routes edited pages to their sibling index-v2.html.

const revisedCaseFolders=new Set(['Tempo Atlas','B2B Automation Website','Content Studio','Telegram Bots','Главная']);

function refreshLink(a){const original=a.dataset.originalHref??a.getAttribute('href');if(!original||original.startsWith('#'))return;a.dataset.originalHref=original;const dest=new URL(original,location.href);if(portfolioV2){dest.searchParams.set('v','2')}dest.searchParams.set('lang',lang);a.href=dest.href}
const copies=[...document.querySelectorAll('[data-copy]')];
function setLang(next,remember=true){lang=next==='en'?'en':'ru';document.documentElement.lang=lang;if(remember){try{localStorage.setItem('portfolio-language-choice',lang)}catch{}}try{let u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u.href)}catch{}
 labels.forEach(({el,ru,en})=>el.textContent=lang==='en'?en:ru);aria.forEach(({el,ru,en})=>el.setAttribute('aria-label',lang==='en'?en:ru));
 button.textContent=lang.toUpperCase();option.textContent=lang==='ru'?'EN':'RU';button.setAttribute('aria-label',lang==='ru'?'Язык: русский':'Language: English');option.setAttribute('aria-label',lang==='ru'?'Switch to English':'Переключить на русский');menu.setAttribute('aria-label',lang==='ru'?'Открыть меню':'Open menu');closeMenu.setAttribute('aria-label',lang==='ru'?'Закрыть':'Close');nav.setAttribute('aria-label',lang==='ru'?'Навигация':'Navigation');
 const skip=document.querySelector('.skip');if(skip)skip.textContent=lang==='ru'?'К работам':'Skip to work';
 document.querySelectorAll('[data-case-title]').forEach(a=>a.setAttribute('aria-label',a.dataset.caseTitle+(lang==='ru'?' — открыть кейс':' — open case study')));
 document.querySelectorAll('[data-src-ru][data-src-en]').forEach(el=>el.src=el.dataset[lang==='ru'?'srcRu':'srcEn']);
 document.querySelectorAll('[data-case-link]').forEach(refreshLink); document.querySelectorAll('[data-cv]').forEach(a=>a.href='../assets/cv/Anka-Koroleva-CV-'+lang.toUpperCase()+'.pdf');
 copies.forEach(b=>{const phone=b.dataset.copy==='phone';const label=lang==='ru'?(phone?'Скопировать номер телефона':'Скопировать email'):(phone?'Copy phone number':'Copy email');b.setAttribute('aria-label',label);b.title=label;b.nextElementSibling.textContent=''});
 window.dispatchEvent(new CustomEvent('portfolio:language',{detail:{lang}}));
}
copies.forEach(b=>{let timer;b.addEventListener('click',async()=>{const value=b.previousElementSibling.textContent.trim(),feedback=b.nextElementSibling;let copied=false;try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true}}catch{}if(!copied){const field=document.createElement('textarea');field.value=value;field.readOnly=true;field.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none';(b.closest('dialog')||document.body).append(field);field.select();try{copied=document.execCommand('copy')}catch{}finally{field.remove();b.focus({preventScroll:true})}}feedback.textContent=copied?(lang==='ru'?'Скопировано':'Copied'):(lang==='ru'?'Не удалось скопировать':'Could not copy');clearTimeout(timer);timer=setTimeout(()=>feedback.textContent='',2600)})});
window.PortfolioChrome={getLang:()=>lang,setLang,cases};setLang(lang,false);
})();
