{
  const B=document.documentElement.dataset.base||'';   // 2.19.0: '../' on the /ar/ and /en/ pages
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.documentElement;
  // 2.19.12: store-style posters in the gallery, phone-screen crops (s_) elsewhere.
  const names={ar:{town:'المدينة نامت',letters:'حروف النهارده',fingers:'كام صباع؟',tabs:'تبويب الألعاب',weekend:'لعبة الويك إند',feast:'ليالي الميلاد',job:'كارت الشغلانة',power:'كروت القوة',beach:'غرفة على البحر',water:'الجاسوس وقع في المية',dice:'رمي الزهر',book:'كتاب القواعد',faces:'اختيار الشخصية',forehead:'لعبة على الجبهة',throw:'طماطماية على لاعب',modes:'طرق اللعب',album:'ألبوم السهرات',pack:'حزمة كلمات',home:'الرئيسية',cats:'التصنيفات',card:'كارت الدور',ask:'الأسئلة',vote:'التصويت',result:'النتيجة',night:'ألقاب آخر السهرة',online:'غرفة أونلاين',rewards:'المكافآت',week:'الترتيب الأسبوعي',trophy:'غرفة الجوائز'},
               en:{town:'The town sleeps',letters:'Today\'s letters',fingers:'How many fingers?',tabs:'The Games tab',weekend:'Game of the weekend',feast:'Christmas nights',job:'The job card',power:'Power cards',beach:'A room at the beach',water:'The spy in the water',dice:'Throwing the dice',book:'The rules book',faces:'Picking a character',forehead:'Forehead game',throw:'A tomato thrown at a player',modes:'Ways to play',album:'Album of nights',pack:'Word pack',home:'Home',cats:'Categories',card:'Your role card',ask:'Questions',vote:'The vote',result:'The result',night:'End-of-night titles',online:'Online room',rewards:'Rewards',week:'Weekly leaderboard',trophy:'Trophy room'}};
  const shots=['home','card','ask','vote','result','cats','night'];
  const rail=document.getElementById('rail');
  rail.innerHTML=shots.map(s=>'<figure><div class="poster"><img data-p="'+s+'" loading="lazy" decoding="async"></div></figure>').join('');

  // Skeleton shimmer until each screenshot has loaded.
  const ready=i=>{const p=i.closest('.phone,.shot,.poster');if(p)p.classList.add('ready')};
  const watch=i=>{if(i.complete&&i.naturalWidth)ready(i);else i.addEventListener('load',()=>ready(i),{once:true})};

  const paint=()=>{const l=root.lang;
    for(const i of document.querySelectorAll('img[data-s]')){i.src=B+'img/s_'+i.dataset.s+'_'+l+'.webp';i.alt=(l==='ar'?'لقطة من اللعبة: ':'Game screen: ')+names[l][i.dataset.s];watch(i)}
    for(const i of document.querySelectorAll('img[data-p]')){i.src=B+'img/p_'+i.dataset.p+'_'+l+'.webp';i.alt=(l==='ar'?'صورة من اللعبة: ':'From the game: ')+names[l][i.dataset.p];watch(i)}};

  // Headline words rise in one by one.
  for(const h of document.querySelectorAll('.words > span')){
    const parts=h.textContent.split(/(\s+)/);h.textContent='';let d=0;
    for(const w of parts){if(/^\s+$/.test(w)){h.append(w);continue}const s=document.createElement('span');s.className='w';s.style.setProperty('--d',d++);s.textContent=w;h.append(s)}
  }

  const set=l=>{root.lang=l;root.dir=l==='ar'?'rtl':'ltr';const mb=document.getElementById('menu');mb.setAttribute('aria-label',l==='ar'?'القائمة':'Menu');document.getElementById('totop').setAttribute('aria-label',l==='ar'?'ارجع لأول الصفحة':'Back to top');document.title=l==='ar'?'برّه اللعبة | لعبة الجاسوس الجماعية':"Who's Out? | The spy party game";paint();cap();try{localStorage.setItem('bel-lang',l)}catch(e){}
    document.dispatchEvent(new Event('bel-lang'))};   // the puzzle on this page follows the language
  // 2.18.0: the middle phone plays a real recording of the game in the page language.
  // 2.19.12: the gameplay clip lives in a dialog and only downloads when someone opens it (lighter page).
  const vid=document.getElementById('tour'),vd=document.getElementById('vd');
  function cap(){if(vd&&vd.open)loadVid()}
  function loadVid(){const ext=vid.canPlayType('video/mp4; codecs="avc1.4D401E"')?'mp4':'webm';const src=B+'video/tour_'+root.lang+'.'+ext;
    if(!vid.src.endsWith(src)){vid.poster=B+'video/poster_'+root.lang+'.webp';vid.src=src}vid.play().catch(()=>{})}
  let start='ar';
  try{start=localStorage.getItem('bel-lang')||((navigator.language||'').startsWith('ar')?'ar':'en')}catch(e){}
  const q=new URLSearchParams(location.search).get('lang');if(q==='ar'||q==='en')start=q;
  const fixed=root.dataset.fixed;if(fixed)start=fixed;
  set(start);
  document.getElementById('lang').addEventListener('click',()=>{const to=root.lang==='ar'?'en':'ar';
    if(fixed){try{localStorage.setItem('bel-lang',to)}catch(e){}location.href='../'+to+'/'+location.hash;return}
    if(document.startViewTransition)document.startViewTransition(()=>set(to));else set(to)});

  // Pressing a menu link or button glides to its section. The site owner asked for this on every device, so it
  // also runs when the system has animations turned off (CSS smooth scrolling is switched off there).
  // Any touch, wheel or key stops it at once.
  let glide=0;
  const stopGlide=()=>{cancelAnimationFrame(glide);glide=0};
  const glideTo=(el,done)=>{stopGlide();
    const from=scrollY,t0=performance.now();
    const goal=()=>el.id==='top'?0:Math.max(0,Math.min(el.getBoundingClientRect().top+scrollY-66,root.scrollHeight-innerHeight));
    const ms=Math.min(1000,480+Math.abs(goal()-from)*.11);
    const tick=now=>{const p=Math.min(1,Math.max(0,(now-t0)/ms)),e=p<.5?4*p*p*p:1-(-2*p+2)**3/2;
      scrollTo({top:from+(goal()-from)*e,behavior:'instant'});
      if(p<1)glide=requestAnimationFrame(tick);else{glide=0;done()}};
    glide=requestAnimationFrame(tick)};
  for(const ev of ['wheel','touchstart','keydown','mousedown'])addEventListener(ev,stopGlide,{passive:true});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');
    if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.classList.contains('skip'))return;
    const el=document.getElementById(a.getAttribute('href').slice(1));if(!el)return;
    e.preventDefault();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    glideTo(el,()=>{if(!el.hasAttribute('tabindex'))el.tabIndex=-1;el.focus({preventScroll:true})})});

  if(vd){
    document.getElementById('watch').addEventListener('click',()=>{vd.showModal();loadVid()});
    document.getElementById('vx').addEventListener('click',()=>vd.close());
    vd.addEventListener('click',e=>{if(e.target===vd)vd.close()});
    vd.addEventListener('close',()=>vid.pause());
    vid.controls=reduce;
  }
  // Header picks up a shadow once the page scrolls.
  const hdr=document.querySelector('header');const prgs=document.getElementById('prgs'),totop=document.getElementById('totop');
  let queued=false;
  const onScroll=()=>{queued=false;const max=root.scrollHeight-innerHeight;hdr.classList.toggle('scrolled',scrollY>8);
    prgs.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';totop.classList.toggle('show',scrollY>innerHeight*1.5)};
  const askScroll=()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}};
  addEventListener('scroll',askScroll,{passive:true});addEventListener('resize',askScroll);onScroll();

  // Phone menu: opens under the header; a link, Escape or a press outside closes it.
  const menu=document.getElementById('menu'),nav=document.getElementById('nav');
  const openMenu=on=>{nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on))};
  const isOpen=()=>nav.classList.contains('open');
  menu.addEventListener('click',()=>openMenu(!isOpen()));
  document.addEventListener('click',e=>{if(isOpen()&&!menu.contains(e.target)&&(!nav.contains(e.target)||e.target.closest('a')))openMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){openMenu(false);menu.focus()}});
  hdr.addEventListener('focusout',e=>{if(isOpen()&&e.relatedTarget&&!hdr.contains(e.relatedTarget))openMenu(false)});

  // Send the game to friends: the phone's own share sheet, or copy the link on a computer.
  const share=document.getElementById('share'),shared=document.getElementById('shared'),link='https://barah.joo-apps.com/';
  let back=0;
  share.addEventListener('click',async()=>{const ar=root.lang==='ar';
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){
      try{await navigator.share({title:ar?'برّه اللعبة':"Who's Out?",text:ar?'مين هيكشف الجاسوس؟ تعالوا نلعب':'Who will catch the spy? Come and play',url:link});return}
      catch(e){if(e.name==='AbortError')return}}
    let ok=true;try{await navigator.clipboard.writeText(link)}catch(e){ok=false}
    const say=ok?{ar:'اللينك اتنسخ',en:'Link copied'}:{ar:link.slice(8,-1),en:link.slice(8,-1)};
    for(const s of share.querySelectorAll('[data-t]'))s.textContent=say[s.className];
    shared.textContent=say[root.lang];clearTimeout(back);
    back=setTimeout(()=>{for(const s of share.querySelectorAll('[data-t]'))s.textContent=s.dataset.t;shared.textContent=''},2600)});

  // Staggered reveal on scroll.
  const items=[...document.querySelectorAll('section .head,.step,.feat,.card,.faq details,.rail figure,.mode,.olist li,.news > div,.prog figure')];
  items.forEach(e=>{e.classList.add('rv');const sib=[...e.parentElement.children].indexOf(e);e.style.setProperty('--i',e.matches('.head')?0:Math.min(sib,5))});
  const io='IntersectionObserver' in window;
  if(reduce||!io)items.forEach(e=>e.classList.add('in'));
  else{const o=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');o.unobserve(x.target)}}),{threshold:.12});items.forEach(e=>o.observe(e))}

  // Count-up on the numbers (tabular digits so they don't jitter).
  if(!reduce&&io){const no=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;no.unobserve(x.target);
    const b=x.target,t=b.textContent,end=+b.dataset.to,pre=b.dataset.from?b.dataset.from+'–':'',t0=performance.now();
    const tick=n=>{const p=Math.min(1,(n-t0)/900);b.textContent=pre+Math.round(end*(1-(1-p)**3));if(p<1)requestAnimationFrame(tick);else b.textContent=t};requestAnimationFrame(tick)}),{threshold:.6});
    document.querySelectorAll('.feat .num[data-to]').forEach(b=>no.observe(b))}

  // Round stepper follows the step card you're looking at.
  const steps=[...document.querySelectorAll('.step')],marks=[...document.querySelectorAll('#stepper li')];
  const mark=n=>{marks.forEach((m,i)=>{m.classList.toggle('on',i===n);m.classList.toggle('done',i<n)});steps.forEach((s,i)=>s.classList.toggle('on',i===n))};
  steps.forEach((s,i)=>{s.addEventListener('mouseenter',()=>mark(i));s.addEventListener('focusin',()=>mark(i))});
  if(io){const so=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting&&matchMedia('(max-width:960px)').matches)mark(steps.indexOf(x.target))}),{rootMargin:'-45% 0px -45% 0px'});steps.forEach(s=>so.observe(s))}
  mark(0);

  // Header link for the section on screen.
  const links=[...document.querySelectorAll('nav a')],secs=links.map(a=>document.querySelector(a.getAttribute('href')));
  if(io){const ho=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){const i=secs.indexOf(x.target);links.forEach((a,j)=>{a.classList.toggle('on',j===i);if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}}),{rootMargin:'-40% 0px -55% 0px'});secs.forEach(s=>s&&ho.observe(s))}

  // Phone dock button: shows after the hero, hides at the download section.
  const dock=document.getElementById('dock'),hero=document.querySelector('.hero'),dl=document.getElementById('download');
  if(io){let pastHero=false,atDl=false,atPz=false;const upd=()=>dock.classList.toggle('show',pastHero&&!atDl&&!atPz);
    const pz=document.getElementById('puzzle');   // the button never covers the puzzle's own buttons
    if(pz)new IntersectionObserver(([x])=>{atPz=x.isIntersecting;upd()}).observe(pz);
    new IntersectionObserver(([x])=>{pastHero=!x.isIntersecting&&x.boundingClientRect.top<0;upd()}).observe(hero);
    new IntersectionObserver(([x])=>{atDl=x.isIntersecting;upd()}).observe(dl)}

  // Pressing the Android download opens the install steps under it, ready for when the phone asks.
  const apk=document.getElementById("apk"),how=document.getElementById("howto");
  if(apk&&how)apk.addEventListener("click",()=>{how.open=true});

  // Screenshot rail arrows.
  const step=d=>{const w=rail.firstElementChild.offsetWidth+18;rail.scrollBy({left:d*w*(root.dir==='rtl'?-1:1),behavior:'smooth'})};
  document.getElementById('prev').addEventListener('click',()=>step(-1));
  document.getElementById('next').addEventListener('click',()=>step(1));
  rail.tabIndex=0;
  rail.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(root.dir==='rtl'?1:-1);if(e.key==='ArrowRight')step(root.dir==='rtl'?-1:1)});
}
