(() => {
  'use strict';
  const stack = document.getElementById('paper-stack');
  const pages = [...document.querySelectorAll('[data-dossier]')];
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const indexLinks = [...document.querySelectorAll('.spine-index [data-file]')];
  const announce = document.getElementById('dossier-announcement');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Set(pages.map(page => page.dataset.dossier));
  const motionMs = 900;
  let current = 'ruangasn';
  let currentProject = 'ruangasn';
  let cleanupTimer;
  let revision = 0;
  const title = id => ({profile:'Profil',ruangasn:'RuangASN',temanten:'Temanten',notes:'Catatan proyek',process:'Pengalaman dan pendidikan',skills:'Teknologi',contact:'Kontak'}[id] || id);

  function finalize() {
    pages.forEach(page => {
      const active = page.dataset.dossier === current;
      page.classList.remove('is-leaving','is-entering');
      page.classList.toggle('is-active',active);
      page.hidden = !active;
      page.inert = !active;
      if (active) page.removeAttribute('aria-hidden');
      else page.setAttribute('aria-hidden','true');
    });
  }

  function show(id, { animate = true, push = false, focus = false } = {}) {
    if (id === 'works') id = currentProject;
    if (!keys.has(id)) return;
    const old = pages.find(page => page.dataset.dossier === current);
    const changed = id !== current;
    current = id;
    if (id === 'ruangasn' || id === 'temanten') currentProject = id;
    clearTimeout(cleanupTimer);
    revision++;
    finalize();
    const newPage = pages.find(page => page.dataset.dossier === current);
    if (changed && animate && !reduced.matches) {
      const rev = revision;
      old.hidden = false;
      old.inert = true;
      old.setAttribute('aria-hidden','true');
      old.classList.add('is-leaving');
      newPage.classList.add('is-entering');
      cleanupTimer = setTimeout(() => {if(rev===revision) finalize()},motionMs);
    }
    const group = ['ruangasn','temanten'].includes(id) ? 'works' : id;
    tabs.forEach(tab => tab.dataset.tab === group ? tab.setAttribute('aria-current','page') : tab.removeAttribute('aria-current'));
    const selected = id === 'notes' ? currentProject : ['process','skills'].includes(id) ? 'profile' : id;
    indexLinks.forEach(link => link.dataset.file === selected ? link.setAttribute('aria-current','page') : link.removeAttribute('aria-current'));
    document.querySelector('.tab-works')?.setAttribute('href','#'+currentProject);
    if (push && location.hash !== '#'+id) history.pushState({dossier:id},'', '#'+id);
    if (changed) announce.textContent = 'Berkas '+title(id)+' dibuka.';
    if (focus) newPage.querySelector('h2')?.focus({preventScroll:true});
    // A new dossier opens at the binder cover, not halfway into the paper sheet.
    if (changed && window.scrollY > 8) {
      window.scrollTo({top:0, behavior:reduced.matches?'instant':'smooth'});
    }
  }

  if (stack && pages.length && announce) {
    document.documentElement.classList.add('js-archive');
    const initial = location.hash.slice(1);
    show(keys.has(initial)?initial:'ruangasn',{animate:false});
    if ('scrollRestoration' in history) history.scrollRestoration='manual';
    if (keys.has(initial)) {
      // The fragment represents a selected file, not an in-page scroll target.
      // Defer once until the browser has handled its native initial fragment.
      const resetToCover=()=>window.scrollTo({top:0,behavior:'instant'});
      resetToCover();
      requestAnimationFrame(resetToCover);
      window.addEventListener('load',resetToCover,{once:true});
    }
    document.addEventListener('click',event=>{
      const link = event.target.closest('a[data-file]');
      if(!link||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      event.preventDefault();
      show(link.dataset.file,{push:true,focus:event.detail===0});
    });
    window.addEventListener('popstate',()=>{const id=location.hash.slice(1);show(keys.has(id)?id:'ruangasn',{animate:true})});
    window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(keys.has(id)&&id!==current)show(id,{animate:true})});
    reduced.addEventListener?.('change',()=>{clearTimeout(cleanupTimer);finalize()});
    // Touch navigation between the two physical project files. Vertical browsing remains native.
    stack.style.touchAction='pan-y pinch-zoom';
    let start=null;
    stack.addEventListener('pointerdown',event=>{if(event.button!==0||event.target.closest('a,button'))return; if(event.pointerType==='touch'||event.pointerType==='pen')start={x:event.clientX,y:event.clientY,id:event.pointerId}});
    stack.addEventListener('pointerup',event=>{if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;start=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5&&['ruangasn','temanten'].includes(current))show(current==='ruangasn'?'temanten':'ruangasn',{push:true})});
    stack.addEventListener('pointercancel',()=>{start=null});
    // Keyboard arrows only when the index/tabs are focused, never hijack normal page scrolling.
    document.querySelectorAll('.folder-tabs,.spine-index').forEach(nav=>nav.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      const links=[...nav.querySelectorAll('a')],i=links.indexOf(document.activeElement);if(i<0)return;
      e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?links.length-1:(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+links.length)%links.length;
      links[next].focus();
    }));
  }
  document.querySelectorAll('[data-print]').forEach(button=>button.addEventListener('click',()=>window.print()));
})();
