/**
 * Danu Ranggana Portfolio - Interactive & Kinetic Motion Script
 * Features:
 * - Magnetic Glowing Dual Cursor (Lerp follow & hover expand)
 * - 3D Perspective Tilt Card with Dynamic Specular Glare
 * - Scroll-linked Parallax, Rotations, Translations, and Orbital Gauge
 * - Print Trigger for CV Mode
 * - Smooth Section Highlighting on Dock Navigation
 */

(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  function allowEffects() { return !reducedMotion.matches && finePointer.matches; }

  // 1. Download / Print CV Trigger
  var printButtons = document.querySelectorAll('[data-print]');
  printButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.print();
    });
  });

  // 2. Pointer field: contextual cursor and visual-only magnetic controls.
  (function initCursor() {
    var dot = document.getElementById('cursor-dot'), aura = document.getElementById('cursor-aura'), caption = document.getElementById('cursor-caption');
    if (!dot || !aura || !caption) return;
    var x=0,y=0,ax=0,ay=0,raf=0,visible=false;
    function clearCursor() {
      visible=false; cancelAnimationFrame(raf); raf=0;
      document.body.classList.remove('has-custom-cursor','cursor-hover','cursor-down');
      document.body.removeAttribute('data-cursor-mode'); dot.style.opacity='0'; aura.style.opacity='0'; caption.textContent='';
    }
    function follow() {
      raf=0; if(!visible || !allowEffects()) return;
      ax+=(x-ax)*.19; ay+=(y-ay)*.19;
      aura.style.left=ax+'px'; aura.style.top=ay+'px';
      if(Math.abs(x-ax)+Math.abs(y-ay)>.25) raf=requestAnimationFrame(follow);
    }
    function onPointer(e) {
      if(e.pointerType!=='mouse'||!allowEffects()||!(e.target instanceof Element)) return;
      x=e.clientX;y=e.clientY;
      if(!visible){visible=true;ax=x;ay=y;document.body.classList.add('has-custom-cursor');dot.style.opacity='1';aura.style.opacity='1';}
      dot.style.left=x+'px';dot.style.top=y+'px';
      aura.classList.toggle('caption-left',x>window.innerWidth-115);
      var target=e.target.closest('[data-cursor],a,button,.sticker-chip,.tech-pill,.tilt-card');
      var label=target?(target.disabled?'PRIVATE':target.getAttribute('data-cursor')||(target.matches('.sticker-chip,.tech-pill')?'STACK':target.matches('.nav-dock-link')?'JUMP':target.matches('a,button')?'OPEN':'TRACE')):'';
      document.body.dataset.cursorMode=label.toLowerCase()||'default';
      document.body.classList.toggle('cursor-hover',Boolean(label));caption.textContent=label;
      if(!raf)raf=requestAnimationFrame(follow);
      var surface=e.target.closest('[data-spotlight]');
      if(surface){var r=surface.getBoundingClientRect();surface.style.setProperty('--spot-x',((x-r.left)/r.width*100)+'%');surface.style.setProperty('--spot-y',((y-r.top)/r.height*100)+'%');surface.classList.add('spotlight-live');}
    }
    window.addEventListener('pointermove',onPointer,{passive:true});
    document.documentElement.addEventListener('pointerleave',clearCursor);
    window.addEventListener('blur',clearCursor);
    window.addEventListener('pointerdown',function(e){if(visible&&e.pointerType==='mouse')document.body.classList.add('cursor-down');});
    window.addEventListener('pointerup',function(){document.body.classList.remove('cursor-down');});
    window.addEventListener('pointercancel',clearCursor);
    window.addEventListener('keydown',function(e){if(e.key==='Tab')clearCursor();});
    [reducedMotion,finePointer].forEach(function(q){if(q.addEventListener)q.addEventListener('change',clearCursor);});
    document.querySelectorAll('[data-spotlight]').forEach(function(surface){surface.addEventListener('pointerleave',function(){surface.classList.remove('spotlight-live');});});
    document.querySelectorAll('.cta-primary,.cta-secondary,.cta-ghost,.btn-card-demo,.project-tab,.signal-jump,.nav-dock-btn').forEach(function(el){
      el.classList.add('magnetic-zone');
      el.addEventListener('pointermove',function(e){
        if(!allowEffects()||e.pointerType!=='mouse')return;
        var r=el.getBoundingClientRect();
        el.style.setProperty('--mag-x',Math.max(-10,Math.min(10,(e.clientX-r.left-r.width/2)*.16))+'px');
        el.style.setProperty('--mag-y',Math.max(-7,Math.min(7,(e.clientY-r.top-r.height/2)*.28))+'px');
      },{passive:true});
      el.addEventListener('pointerleave',function(){el.style.removeProperty('--mag-x');el.style.removeProperty('--mag-y');});
    });
  })();

  // Shared interactive signal/project selection. Both cards remain in the no-JS and print view.
  (function initProjectField(){
    var cards=Array.from(document.querySelectorAll('[data-project]'));
    var buttons=Array.from(document.querySelectorAll('[data-project-select]'));
    var machine=document.querySelector('.signal-machine'),stage=document.querySelector('[data-project-stage]');
    var title=document.querySelector('[data-signal-title]'),number=document.querySelector('[data-signal-number]'),stack=document.querySelector('[data-signal-stack]'),status=document.querySelector('[data-project-status]'),announce=document.querySelector('#project-announcement'),jump=document.querySelector('.signal-jump'),action=document.querySelector('[data-signal-action]');
    if(cards.length!==2||!machine||!stage||!title||!number||!stack||!status||!jump||!action)return;
    var projects={ruangasn:{name:'RuangASN',n:'02',stack:'JavaScript / PostgreSQL / Prisma'},temanten:{name:'Temanten',n:'01',stack:'Next.js 14 / TypeScript / Drizzle'}},current='ruangasn',timer,initialized=false;
    function select(key,{silent=false}={}){
      if(!Object.hasOwn(projects,key))return;
      var changed=key!==current;
      if(initialized&&!changed)return;
      var oldCard=cards.find(function(c){return c.dataset.project===current;});
      if(changed&&oldCard.contains(document.activeElement)){var target=stage.parentNode.querySelector('.project-tab[data-project-select='+key+']');if(target)target.focus({preventScroll:true});}
      current=key;initialized=true;var p=projects[key];
      clearTimeout(timer);
      machine.classList.remove('signal-switching');stage.classList.remove('stage-rephase');
      cards.forEach(function(card){var active=card.dataset.project===key;card.hidden=!active;card.inert=!active;card.setAttribute('aria-hidden',String(!active));card.classList.toggle('is-active',active);card.classList.remove('is-entering');});
      buttons.forEach(function(button){button.setAttribute('aria-pressed',String(button.dataset.projectSelect===key));});
      machine.dataset.signal=key;stage.dataset.signal=key;
      machine.querySelector('[data-signal-next]').setAttribute('aria-label','Ganti sinyal proyek. Saat ini '+p.name+'.');
      title.textContent=p.name;number.textContent=p.n;stack.textContent=p.stack;status.textContent=p.n+' '+p.name.toUpperCase();jump.dataset.openProject=key;
      if(changed&&!reducedMotion.matches){
        var activeCard=cards.find(function(c){return c.dataset.project===key;});
        void stage.offsetWidth;void machine.offsetWidth;activeCard.classList.add('is-entering');machine.classList.add('signal-switching');stage.classList.add('stage-rephase');
        timer=setTimeout(function(){activeCard.classList.remove('is-entering');machine.classList.remove('signal-switching');stage.classList.remove('stage-rephase');},720);
      }
      if(changed&&!silent&&announce)announce.textContent='Proyek '+p.name+' dipilih.';
    }
    document.documentElement.classList.add('js-chaos');
    action.textContent='CLICK TO SWITCH SIGNAL';
    select(current,{silent:true});
    buttons.forEach(function(b){b.addEventListener('click',function(){select(b.dataset.projectSelect);});});
    document.querySelector('[data-signal-next]').addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();select(current==='ruangasn'?'temanten':'ruangasn');});
    jump.addEventListener('click',function(){select(jump.dataset.openProject,{silent:true});});
    var start=null;
    stage.style.touchAction='pan-y pinch-zoom';
    stage.addEventListener('pointerdown',function(e){if((e.pointerType==='touch'||e.pointerType==='pen')&&!e.target.closest('a,button'))start={id:e.pointerId,x:e.clientX,y:e.clientY};});
    stage.addEventListener('pointerup',function(e){if(!start||e.pointerId!==start.id)return;var dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)select(current==='ruangasn'?'temanten':'ruangasn');});
    stage.addEventListener('pointercancel',function(){start=null;});
    document.querySelectorAll('.signal-selectors,.project-tabs').forEach(function(group){group.addEventListener('keydown',function(e){if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;var list=Array.from(group.querySelectorAll('button')),i=list.indexOf(document.activeElement);if(i<0)return;e.preventDefault();var next=e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length;list[next].focus();select(list[next].dataset.projectSelect);});});
    if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',function(){if(reducedMotion.matches){clearTimeout(timer);machine.classList.remove('signal-switching');stage.classList.remove('stage-rephase');cards.forEach(function(c){c.classList.remove('is-entering');});}});
    var signal=document.querySelector('.signal-target');
    signal.addEventListener('pointermove',function(e){if(!allowEffects()||e.pointerType!=='mouse')return;var r=signal.getBoundingClientRect();var nx=(e.clientX-r.left-r.width/2)/(r.width/2),ny=(e.clientY-r.top-r.height/2)/(r.height/2);machine.style.setProperty('--orbit-x',(nx*12)+'deg');machine.style.setProperty('--orbit-y',(-ny*10)+'deg');machine.style.setProperty('--trace-x',(nx*13)+'px');machine.style.setProperty('--trace-y',(ny*13)+'px');},{passive:true});
    signal.addEventListener('pointerleave',function(){['--orbit-x','--orbit-y','--trace-x','--trace-y'].forEach(v=>machine.style.removeProperty(v));});
    stage.querySelectorAll('[data-preview]').forEach(function(preview){preview.addEventListener('pointermove',function(e){if(!allowEffects()||e.pointerType!=='mouse')return;var r=preview.getBoundingClientRect();preview.style.setProperty('--preview-x',((e.clientX-r.left)/r.width*100)+'%');preview.style.setProperty('--preview-y',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});});
  })();

  // 3. 3D Perspective Tilt Cards with Dynamic Specular Glare
  (function initTilt() {
    if (!allowEffects()) return;
    var cards = document.querySelectorAll('.tilt-card');
    cards.forEach(function (card) {
      var baseTransform = card.style.transform;
      card.addEventListener('mousemove', function (e) {
        if (!allowEffects()) return;
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;

        var rotateX = ((y - centerY) / centerY) * -7;
        var rotateY = ((x - centerX) / centerX) * 7;

        card.style.transform = 'perspective(1000px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) scale3d(1.02, 1.02, 1.02)';
        card.style.setProperty('--mx', ((x / rect.width) * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((y / rect.height) * 100).toFixed(1) + '%');
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = baseTransform;
      });
    });
  })();

  // 4. Scroll-Linked Kinetics & Orbital Gauge
  (function initScrollKinetics() {
    var scrollProgress = document.getElementById('scroll-progress');
    var rotatables = document.querySelectorAll('.scroll-rotate');
    var translatables = document.querySelectorAll('.scroll-translate-x');
    var scalables = document.querySelectorAll('.scroll-scale');
    // Only decorative overlays may move out of normal layout; text/buttons remain in place.
    var parallaxes = Array.from(document.querySelectorAll('.scroll-parallax')).filter(function(el){return el.getAttribute('aria-hidden')==='true';});

    function onScroll() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var scrollPercent = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      var roundedPercent = Math.min(100, Math.max(0, Math.round(scrollPercent)));

      // Orbital progress gauge
      if (scrollProgress) {
        scrollProgress.style.setProperty('--scroll', roundedPercent + '%');
        scrollProgress.textContent = roundedPercent + '%';
      }

      if (!allowEffects()) return;

      // Bounded parallax for decoration only.
      parallaxes.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-speed') || '0.1');
        el.style.transform = 'translateY(' + Math.max(-40, Math.min(40, scrollY * speed)).toFixed(1) + 'px)';
      });

      // Rotating elements on scroll (preserving base degree)
      rotatables.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-speed') || '0.1');
        var styleAttr = el.getAttribute('style') || '';
        var baseMatch = styleAttr.match(/--r:\s*([-\d.]+)deg/);
        var baseDeg = baseMatch ? parseFloat(baseMatch[1]) : 0;
        el.style.transform = 'rotate(' + (baseDeg + Math.max(-15, Math.min(15, scrollY * speed / 25))).toFixed(1) + 'deg)';
      });

      // Translating hazard tapes & marquees
      translatables.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-speed') || '0.5');
        el.style.transform = 'translateX(' + (scrollY * speed).toFixed(1) + 'px)';
      });

      // Keep all content legible, including content below the fold.
      scalables.forEach(function (el) {
        el.style.opacity = '1';
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  // 5. Navigation Dock Active Link Highlighting
  (function initNavDock() {
    var navLinks = document.querySelectorAll('.nav-dock-link');
    var sections = Array.prototype.slice.call(navLinks).map(function (link) {
      var href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    }).filter(Boolean);

    function updateActiveNav() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      var currentId = sections[0] && sections[0].id;
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= Math.min(180, window.innerHeight / 3)) currentId = sec.id;
      });
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        currentId = sections[sections.length - 1].id;
      }
      navLinks.forEach(function (link) {
        var active = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }

    var dock=document.getElementById('main-nav');
    if(dock&&'ResizeObserver' in window){new ResizeObserver(function(){document.documentElement.style.setProperty('--dock-clearance',Math.ceil(dock.getBoundingClientRect().height+36)+'px');}).observe(dock);}
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
  })();

})();
