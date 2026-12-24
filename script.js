(() => {
  'use strict';
  const gallery = document.querySelector('.gallery');
  const stage = gallery?.querySelector('.stage');
  const rotor = gallery?.querySelector('.sculpture-rotor');
  const panels = [...(gallery?.querySelectorAll('[data-panel]') || [])];
  const notes = [...document.querySelectorAll('[data-note]')];
  const dots = [...(gallery?.querySelectorAll('[data-select]') || [])];
  const count = gallery?.querySelector('[data-current]');
  const announce = document.getElementById('gallery-announcement');
  const wing = gallery?.querySelector('.wing-target');
  const hit = gallery?.querySelector('.project-hit-target');
  const names = ['RuangASN', 'Temanten'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let transitionTimer;
  let wingFrame;
  let startPoint = null;
  let cancelClickUntil = 0;

  function positionWing() {
    if (!stage || !wing || !hit || !panels[1-current]) return;
    // HTML controls live outside the CSS perspective tree. Align them to the
    // projected screen rectangle; this avoids browser 3D hit-test gaps.
    const galleryRect = gallery.getBoundingClientRect();
    const base = stage.getBoundingClientRect();
    const side = panels[1-current].getBoundingClientRect();
    const left = Math.max(base.left, side.left), right = Math.min(base.right, side.right);
    const top = Math.max(base.top, side.top), bottom = Math.min(base.bottom, side.bottom);
    Object.assign(wing.style, {left:(left-galleryRect.left)+'px',right:'auto',top:(top-galleryRect.top)+'px',width:Math.max(30,right-left)+'px',height:Math.max(35,bottom-top)+'px'});
    const projected = panels[current].querySelector('.exhibit-action').getBoundingClientRect();
    const pad = 5;
    Object.assign(hit.style, {left:(projected.left-galleryRect.left-pad)+'px',top:(projected.top-galleryRect.top-pad)+'px',width:(projected.width+pad*2)+'px',height:(projected.height+pad*2)+'px'});
  }
  function select(index, { animate = true, speak = true } = {}) {
    if (!stage || panels.length !== 2 || notes.length !== 2) return;
    const next = ((index % panels.length) + panels.length) % panels.length;
    const changed = next !== current;
    const previousPanel = panels[current];
    if (changed && previousPanel.contains(document.activeElement)) {
      dots[next]?.focus({ preventScroll: true });
    }
    current = next;
    stage.dataset.face = String(current);
    clearTimeout(transitionTimer);
    stage.classList.remove('is-switching');
    gallery.classList.remove('is-switching');
    if (changed && animate && !reduced.matches) {
      void stage.offsetWidth;
      stage.classList.add('is-switching');
      gallery.classList.add('is-switching');
      transitionTimer = setTimeout(() => { stage.classList.remove('is-switching'); gallery.classList.remove('is-switching'); positionWing(); }, 1280);
    }
    panels.forEach((panel, i) => {
      const active = i === current;
      panel.classList.toggle('is-active', active);
      panel.classList.toggle('is-wing', !active);
      panel.inert = !active;
      if (active) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    panels.forEach(panel => { const a=panel.querySelector('.exhibit-action'); a.tabIndex=-1; a.setAttribute('aria-hidden','true'); });
    const activeLink=panels[current].querySelector('.exhibit-action');
    hit.href=activeLink.href;
    hit.setAttribute('aria-label',current===0?'Lihat website RuangASN':'Request demo Temanten');
    for(const key of ['target','rel']) { if(activeLink.hasAttribute(key)) hit.setAttribute(key,activeLink.getAttribute(key)); else hit.removeAttribute(key); }
    notes.forEach((note, i) => { note.hidden = i !== current; });
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    count.textContent = String(current + 1).padStart(2, '0');
    const other = names[1 - current];
    wing.setAttribute('aria-label', 'Tampilkan ' + other);
    wing.firstElementChild.firstChild.nodeValue = other + ' ';
    if (!changed || !animate || reduced.matches) { cancelAnimationFrame(wingFrame); positionWing(); }
    if (changed && speak) announce.textContent = `${names[current]}, proyek ${current + 1} dari ${panels.length}.`;
  }
  if (gallery && stage && rotor && panels.length === 2 && notes.length === 2 && count && wing && hit && announce) {
    function sizeSculpture() {
      const ratio = window.matchMedia('(max-width: 800px)').matches ? .86 : .75;
      const width = Math.max(240, Math.round(stage.clientWidth * ratio));
      stage.style.setProperty('--face-size', width + 'px');
      cancelAnimationFrame(wingFrame); wingFrame=requestAnimationFrame(positionWing);
    }
    stage.classList.add('is-initializing');
    document.documentElement.classList.add('js-gallery');
    sizeSculpture();
    if ('ResizeObserver' in window) new ResizeObserver(sizeSculpture).observe(stage);
    else window.addEventListener('resize', sizeSculpture, {passive:true});
    select(0, { animate: false, speak: false });
    // Resolve the initial panel geometry without an entrance flip on page load.
    void stage.offsetWidth;
    stage.classList.remove('is-initializing');
    gallery.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => select(current + Number(button.dataset.step))));
    dots.forEach(button => button.addEventListener('click', () => select(Number(button.dataset.select))));
    wing.addEventListener('click', () => select(1 - current));
    gallery.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        select(current + (event.key === 'ArrowLeft' ? -1 : 1));
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        select(event.key === 'Home' ? 0 : panels.length - 1);
      }
    });
    // Horizontal gesture only: vertical scrolling remains native, and links still work on taps.
    stage.style.touchAction = 'pan-y pinch-zoom';
    stage.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('a,button')) return;
      startPoint = { x: event.clientX, y: event.clientY, id: event.pointerId, type:event.pointerType, dragging:false };
    });
    stage.addEventListener('pointermove', event => {
      if (!startPoint || event.pointerId !== startPoint.id || reduced.matches) return;
      const dx = event.clientX - startPoint.x, dy = event.clientY - startPoint.y;
      if (!startPoint.dragging && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.4)) return;
      startPoint.dragging = true;
      stage.classList.add('is-dragging');
      gallery.classList.add('is-dragging');
      const towardOther = current === 0 ? Math.min(0, dx) : Math.max(0, dx);
      stage.style.setProperty('--drag-turn', Math.max(-48, Math.min(48, towardOther * .16)) + 'deg');
    });
    function resetDrag() {
      stage.classList.remove('is-dragging');
      gallery.classList.remove('is-dragging');
      stage.style.removeProperty('--drag-turn');
      startPoint = null;
    }
    stage.addEventListener('pointerup', event => {
      if (!startPoint || startPoint.id !== event.pointerId) return;
      const dx = event.clientX - startPoint.x;
      const dy = event.clientY - startPoint.y;
      resetDrag();
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        cancelClickUntil = performance.now() + 350;
        select(current + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener('pointercancel', resetDrag);
    stage.addEventListener('pointerleave', event => { if (startPoint?.type === 'mouse') resetDrag(); });
    stage.addEventListener('click', event => {
      if (performance.now() < cancelClickUntil) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    reduced.addEventListener?.('change', () => { clearTimeout(transitionTimer); stage.classList.remove('is-switching'); gallery.classList.remove('is-switching'); positionWing(); });
  }

  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));
  const links = [...document.querySelectorAll('.site-header nav a')];
  function setNav() {
    const threshold = 140;
    const active = [...links].reverse().find(link => {
      const target = document.querySelector(link.hash);
      return target && target.getBoundingClientRect().top <= threshold;
    }) || links[0];
    links.forEach(link => active === link ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
  }
  let scheduled = false;
  const refresh = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; setNav(); });
    }
  };
  window.addEventListener('scroll', refresh, { passive:true });
  window.addEventListener('resize', refresh, { passive:true });
  window.addEventListener('hashchange', refresh);
  setNav();
})();
