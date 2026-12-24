(() => {
  'use strict';
  const gallery = document.querySelector('.gallery');
  const stage = gallery?.querySelector('.stage');
  const panels = [...(gallery?.querySelectorAll('[data-panel]') || [])];
  const notes = [...document.querySelectorAll('[data-note]')];
  const dots = [...(gallery?.querySelectorAll('[data-select]') || [])];
  const count = gallery?.querySelector('[data-current]');
  const announce = document.getElementById('gallery-announcement');
  const wing = gallery?.querySelector('.wing-target');
  const names = ['RuangASN', 'Temanten'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let transitionTimer;
  let startPoint = null;
  let cancelClickUntil = 0;

  function select(index, { animate = true, speak = true } = {}) {
    if (!stage || panels.length !== 2 || notes.length !== 2) return;
    const next = ((index % panels.length) + panels.length) % panels.length;
    const changed = next !== current;
    const previousPanel = panels[current];
    if (changed && previousPanel.contains(document.activeElement)) {
      dots[next]?.focus({ preventScroll: true });
    }
    current = next;
    clearTimeout(transitionTimer);
    stage.classList.remove('is-switching');
    if (changed && animate && !reduced.matches) {
      void stage.offsetWidth;
      stage.classList.add('is-switching');
      transitionTimer = setTimeout(() => stage.classList.remove('is-switching'), 980);
    }
    panels.forEach((panel, i) => {
      const active = i === current;
      panel.classList.toggle('is-active', active);
      panel.classList.toggle('is-wing', !active);
      panel.inert = !active;
      if (active) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    notes.forEach((note, i) => { note.hidden = i !== current; });
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    count.textContent = String(current + 1).padStart(2, '0');
    const other = names[1 - current];
    wing.setAttribute('aria-label', 'Tampilkan ' + other);
    wing.firstElementChild.firstChild.nodeValue = other + ' ';
    if (changed && speak) announce.textContent = `${names[current]}, proyek ${current + 1} dari ${panels.length}.`;
  }
  if (gallery && stage && panels.length === 2 && notes.length === 2 && count && wing && announce) {
    stage.classList.add('is-initializing');
    document.documentElement.classList.add('js-gallery');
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
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
      if (event.target.closest('a,button')) return;
      startPoint = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    stage.addEventListener('pointerup', event => {
      if (!startPoint || startPoint.id !== event.pointerId) return;
      const dx = event.clientX - startPoint.x;
      const dy = event.clientY - startPoint.y;
      startPoint = null;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        cancelClickUntil = performance.now() + 350;
        select(current + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener('pointercancel', () => { startPoint = null; });
    stage.addEventListener('click', event => {
      if (performance.now() < cancelClickUntil) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    reduced.addEventListener?.('change', () => { clearTimeout(transitionTimer); stage.classList.remove('is-switching'); });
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
