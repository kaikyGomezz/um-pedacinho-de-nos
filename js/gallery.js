/* ==========================================================================
   Um pedacinho de nós — galeria de fotos e player de vídeos
   - Filtros (Todas / Nós dois / Evento de carros)
   - Visualizador ampliado com navegação (botões, teclado e deslizar)
   - Player de vídeo em tela cheia com controles nativos
   Sem JavaScript, cada foto/vídeo continua sendo um link para o arquivo.
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});

  /* ---------- utilidades de modal ---------- */
  var openModals = 0;
  function lockScroll() { openModals++; document.documentElement.classList.add('modal-open'); }
  function unlockScroll() { openModals = Math.max(0, openModals - 1); if (!openModals) document.documentElement.classList.remove('modal-open'); }

  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(
      container.querySelectorAll('button, [href], video[controls], [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetParent !== null; }
    );
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  NS.modal = { lock: lockScroll, unlock: unlockScroll, trapFocus: trapFocus };

  /* ------------------------------------------------------------------
     Filtros
     ------------------------------------------------------------------ */
  function initFilters() {
    var chips = document.querySelectorAll('.gallery__filters .chip');
    var items = document.querySelectorAll('.gallery__grid .polaroid');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        items.forEach(function (item) {
          var show = filter === 'todas' || item.getAttribute('data-category') === filter;
          var wasHidden = item.classList.contains('is-hidden');
          item.classList.toggle('is-hidden', !show);
          if (show && wasHidden) {
            item.classList.add('is-visible');
            item.classList.remove('is-filtering-in');
            void item.offsetWidth; // reinicia a animação
            item.classList.add('is-filtering-in');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Lightbox de fotos
     ------------------------------------------------------------------ */
  function initLightbox() {
    var box = document.getElementById('lightbox');
    if (!box) return;
    var img = box.querySelector('.lightbox__img');
    var caption = box.querySelector('.lightbox__caption');
    var counter = box.querySelector('.lightbox__counter');
    var btnClose = box.querySelector('.lightbox__close');
    var btnPrev = box.querySelector('.lightbox__prev');
    var btnNext = box.querySelector('.lightbox__next');
    var links = Array.prototype.slice.call(document.querySelectorAll('.gallery__grid .polaroid a'));
    var list = [];
    var index = 0;
    var lastFocus = null;

    function visibleLinks() {
      return links.filter(function (a) { return !a.parentElement.classList.contains('is-hidden'); });
    }

    function preload(i) {
      var a = list[(i + list.length) % list.length];
      if (a) { var p = new Image(); p.src = a.getAttribute('href'); }
    }

    function show(i, animate) {
      index = (i + list.length) % list.length;
      var a = list[index];
      var thumb = a.querySelector('img');
      img.src = a.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
      caption.textContent = a.getAttribute('data-caption') || '';
      counter.textContent = (index + 1) + ' / ' + list.length;
      if (animate) {
        img.classList.remove('is-changing');
        void img.offsetWidth;
        img.classList.add('is-changing');
      }
      preload(index + 1);
      preload(index - 1);
    }

    function open(a) {
      list = visibleLinks();
      lastFocus = document.activeElement;
      box.hidden = false;
      lockScroll();
      show(list.indexOf(a), false);
      btnClose.focus({ preventScroll: true });
    }

    function close() {
      box.hidden = true;
      img.removeAttribute('src');
      unlockScroll();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
    });
    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', function () { show(index - 1, true); });
    btnNext.addEventListener('click', function () { show(index + 1, true); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('keydown', function (e) { trapFocus(box, e); });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1, true);
      else if (e.key === 'ArrowRight') show(index + 1, true);
    });

    // Deslizar o dedo para navegar
    var startX = 0, startY = 0, tracking = false;
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) show(index + (dx < 0 ? 1 : -1), true);
      else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Player de vídeos
     ------------------------------------------------------------------ */
  function initVideos() {
    var modal = document.getElementById('video-modal');
    if (!modal) return;
    var player = modal.querySelector('.video-modal__player');
    var title = modal.querySelector('.video-modal__title');
    var btnClose = modal.querySelector('.video-modal__close');
    var lastFocus = null;

    function open(a) {
      lastFocus = document.activeElement;
      var poster = a.querySelector('img');
      player.poster = poster ? poster.getAttribute('src') : '';
      player.src = a.getAttribute('href');
      title.textContent = a.getAttribute('data-title') || '';
      modal.hidden = false;
      lockScroll();
      document.dispatchEvent(new CustomEvent('pedacinho:media-start'));
      var p = player.play();
      if (p && p.catch) p.catch(function () { /* o usuário aperta o play nos controles */ });
      btnClose.focus({ preventScroll: true });
    }

    function close() {
      player.pause();
      player.removeAttribute('src');
      player.load();
      modal.hidden = true;
      unlockScroll();
      document.dispatchEvent(new CustomEvent('pedacinho:media-end'));
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    document.querySelectorAll('[data-video]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
    });
    btnClose.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.classList.contains('video-modal__frame')) close(); });
    modal.addEventListener('keydown', function (e) { trapFocus(modal, e); });
    document.addEventListener('keydown', function (e) { if (!modal.hidden && e.key === 'Escape') close(); });
  }

  function init() {
    initFilters();
    initLightbox();
    initVideos();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
