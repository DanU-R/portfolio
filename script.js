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

  // 2. Custom Magnetic Glowing Cursor
  (function initCursor() {
    var dot = document.getElementById('cursor-dot');
    var aura = document.getElementById('cursor-aura');
    if (!dot || !aura || !allowEffects()) return;

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var auraX = mouseX;
    var auraY = mouseY;
    var hasMoved = false;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
      if (!allowEffects()) return;
      if (!hasMoved) {
        document.body.classList.add('has-custom-cursor');
        dot.style.opacity = '1';
        aura.style.opacity = '1';
        hasMoved = true;
      }
    });

    function loopAura() {
      auraX += (mouseX - auraX) * 0.16;
      auraY += (mouseY - auraY) * 0.16;
      aura.style.left = auraX + 'px';
      aura.style.top = auraY + 'px';
      if (allowEffects()) requestAnimationFrame(loopAura);
      else document.body.classList.remove('has-custom-cursor');
    }
    requestAnimationFrame(loopAura);

    var interactiveSelectors = 'a, button, .tilt-card, .sticker, .sticker-chip, .btn-card-demo, .btn-card-code, input';
    var interactives = document.querySelectorAll(interactiveSelectors);

    interactives.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        document.body.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', function () {
        document.body.classList.remove('cursor-hover');
      });
    });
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

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();
  })();

})();
