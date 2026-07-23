/* =====================================================================
   main.js  —  interações da página (sem dependências)
   nav sticky + menu mobile, scroll reveal, tilt 3D, ano do rodapé,
   smooth-scroll com offset do header.
   ===================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ano no rodapé ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- nav: sombra ao rolar ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- menu mobile ---------- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  function closeMenu() {
    if (!toggle || !links) return;
    toggle.classList.remove('open');
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- tilt 3D (mouse) — só em telas com ponteiro fino ---------- */
  var finePointer = window.matchMedia('(pointer:fine)').matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var max = 10; // graus
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          'perspective(900px) rotateY(' + (px * max) + 'deg) rotateX(' + (-py * max) + 'deg)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
      });
    });
  }

  /* ---------- marquee: garante loop sem gap em qualquer largura ----------
     Cada um dos 2 grupos precisa ser >= largura da tela. Se não for
     (telas ultrawide), duplica o conteúdo dos grupos até cobrir. */
  (function () {
    var track = document.getElementById('marqueeTrack');
    if (!track) return;
    var groups = track.querySelectorAll('.marquee__group');
    if (groups.length < 2) return;
    var need = function () { return track.parentElement.clientWidth; };
    function ensureWidth() {
      var guard = 0;
      while (groups[0].scrollWidth < need() && guard < 6) {
        for (var i = 0; i < groups.length; i++) groups[i].innerHTML += groups[i].innerHTML;
        guard++;
      }
    }
    ensureWidth();
    window.addEventListener('resize', ensureWidth, { passive: true });
  })();

  /* ---------- smooth scroll com offset do header ---------- */
  var headerH = 68;
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - headerH + 2;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();

/* =====================================================================
   PORTFÓLIO — preview ao vivo (iframe escalado + lazy) e modal
   ===================================================================== */
(function () {
  'use strict';

  /* --- escala e lazy-load dos iframes de preview --- */
  var frames = Array.prototype.slice.call(document.querySelectorAll('.proj__iframe'));

  function scaleFrame(iframe) {
    var vp = iframe.parentElement;
    if (!vp) return;
    var s = vp.clientWidth / 1280;
    iframe.style.transform = 'scale(' + s + ')';
  }
  function scaleAll() { frames.forEach(scaleFrame); }
  scaleAll();
  window.addEventListener('resize', scaleAll, { passive: true });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var iframe = entry.target;
        obs.unobserve(iframe);
        scaleFrame(iframe);
        if (iframe.dataset.src && !iframe.src) {
          iframe.addEventListener('load', function () { iframe.classList.add('loaded'); });
          iframe.src = iframe.dataset.src;
        }
      });
    }, { rootMargin: '200px 0px' });
    frames.forEach(function (f) { io.observe(f); });
  } else {
    frames.forEach(function (f) {
      if (f.dataset.src) { f.src = f.dataset.src; f.classList.add('loaded'); }
    });
  }

  /* --- modal de preview ao vivo --- */
  var modal = document.getElementById('modal');
  if (!modal) return;
  var mFrame = document.getElementById('modalFrame');
  var mUrl = document.getElementById('modalUrl');
  var mOpen = document.getElementById('modalOpen');

  function openModal(url) {
    if (!url) return;
    mFrame.src = url;
    mUrl.textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    mOpen.href = url;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    mFrame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-live]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(btn.getAttribute('data-live'));
    });
  });
  modal.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();
