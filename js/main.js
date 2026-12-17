/* ==========================================================================
   Um pedacinho de nós — inicialização e navegação
   - Tela de abertura e transição para o conteúdo
   - Início da música na primeira interação
   - Barra de navegação (seção atual e progresso de leitura)
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});
  var body = document.body;
  var root = document.documentElement;
  var reduce = function () { return NS.reducedMotion ? NS.reducedMotion() : false; };

  /* ------------------------------------------------------------------
     Abertura
     ------------------------------------------------------------------ */
  function initIntro() {
    var intro = document.getElementById('abertura');
    var enter = document.getElementById('enter-btn');
    var historia = document.getElementById('historia');
    if (!intro || !enter || !historia) return;

    // Se o link já aponta para uma seção (ex.: .../#carta), pula a abertura.
    var hash = window.location.hash;
    var deepLink = hash && hash !== '#abertura' && document.getElementById(hash.slice(1));
    if (!deepLink) body.classList.add('intro-active');

    var leaving = false;

    function finishIntro() {
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      body.classList.remove('intro-active');
      intro.classList.remove('is-leaving');
      window.scrollTo(0, historia.getBoundingClientRect().top + window.pageYOffset);
      root.style.scrollBehavior = prev;
      var title = document.getElementById('historia-titulo');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
      leaving = false;
    }

    enter.addEventListener('click', function (e) {
      // Depois da primeira entrada, o botão funciona como um link normal.
      if (!body.classList.contains('intro-active')) {
        if (NS.music) NS.music.start();
        return;
      }
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      if (NS.music) NS.music.start(); // primeira interação → música
      if (reduce()) { finishIntro(); return; }
      intro.classList.add('is-leaving');
      setTimeout(finishIntro, 1850);
    });

    // O link "Pular para o conteúdo" também sai da abertura
    var skip = document.querySelector('.skip-link');
    if (skip) skip.addEventListener('click', function (e) {
      if (body.classList.contains('intro-active')) { e.preventDefault(); enter.click(); }
    });

    // Teclado: Enter/Espaço em qualquer lugar da abertura também entram
    intro.addEventListener('keydown', function (e) {
      if (body.classList.contains('intro-active') && (e.key === 'Enter' || e.key === ' ') && e.target === intro) {
        e.preventDefault();
        enter.click();
      }
    });
  }

  /* ------------------------------------------------------------------
     Navegação
     ------------------------------------------------------------------ */
  function initNav() {
    var nav = document.querySelector('.site-nav');
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('.site-nav__list a'));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
          var link = map[entry.target.id];
          if (link) {
            link.classList.add('is-current');
            link.setAttribute('aria-current', 'true');
            if (link.scrollIntoView && nav.querySelector('.site-nav__list').scrollWidth > nav.clientWidth) {
              var list = link.parentElement.parentElement;
              list.scrollTo({ left: link.offsetLeft - 24, behavior: reduce() ? 'auto' : 'smooth' });
            }
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) {
        var s = document.getElementById(id);
        if (s) io.observe(s);
      });
    }

    var ticking = false;
    function updateProgress() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.pageYOffset / max : 0;
      nav.style.setProperty('--progress', p.toFixed(4));
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
    }, { passive: true });
    updateProgress();

    // Clicar em "Voltar ao início" ou na pétala mostra a abertura de novo
    document.querySelectorAll('a[href="#abertura"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' });
      });
    });
  }

  function init() {
    initIntro();
    initNav();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
