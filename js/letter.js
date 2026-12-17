/* ==========================================================================
   Um pedacinho de nós — envelope e carta
   1. A aba do envelope abre (CSS: .envelope.is-open)
   2. A folha sai de dentro do envelope
   3. A folha se expande até ocupar a tela (animação FLIP)
   4. O texto aparece linha a linha
   Sem JavaScript, a carta já aparece aberta abaixo do envelope.
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});

  function init() {
    var envelope = document.getElementById('envelope');
    var letter = document.getElementById('letter');
    var overlay = document.getElementById('letter-overlay');
    if (!envelope || !letter || !overlay) return;

    document.documentElement.classList.add('letter-ready');

    var paper = envelope.querySelector('.envelope__paper');
    var btnClose = letter.querySelector('.letter__close');
    var scroller = letter.querySelector('.letter__scroll');
    var busy = false;
    var isOpen = false;
    var reduce = function () { return NS.reducedMotion && NS.reducedMotion(); };

    // Ordem de aparecimento de cada parágrafo
    Array.prototype.forEach.call(letter.querySelectorAll('.letter__body > *'), function (el, i) {
      el.style.setProperty('--i', i);
    });

    function lock() { if (NS.modal) NS.modal.lock(); else document.documentElement.classList.add('modal-open'); }
    function unlock() { if (NS.modal) NS.modal.unlock(); else document.documentElement.classList.remove('modal-open'); }

    // Calcula a transformação que leva a carta (no centro da tela) até a folha dentro do envelope
    function paperTransform() {
      var from = paper.getBoundingClientRect();
      var to = letter.getBoundingClientRect();
      var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
      var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
      var sx = from.width / to.width;
      var sy = from.height / to.height;
      return 'translate(-50%, -50%) translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
    }

    function expandSheet() {
      overlay.hidden = false;
      letter.classList.add('is-open');
      scroller.scrollTop = 0;
      lock();

      var done = function () {
        letter.classList.add('is-revealed');
        letter.focus({ preventScroll: true });
        busy = false;
        isOpen = true;
      };

      if (reduce() || !letter.animate) { done(); return; }

      overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
      var anim = letter.animate([
        { transform: paperTransform(), opacity: 0.85, borderRadius: '2px' },
        { transform: 'translate(-50%, -50%)', opacity: 1, borderRadius: '2px' }
      ], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
      anim.onfinish = done;
    }

    function open() {
      if (busy || isOpen) return;
      busy = true;
      envelope.classList.add('is-open');
      envelope.setAttribute('aria-expanded', 'true');
      document.dispatchEvent(new CustomEvent('pedacinho:letter-open'));
      // tempo para a aba abrir e a folha começar a sair
      setTimeout(expandSheet, reduce() ? 0 : 1650);
    }

    function close() {
      if (busy || !isOpen) return;
      busy = true;

      var finish = function () {
        letter.classList.remove('is-open', 'is-revealed');
        overlay.hidden = true;
        unlock();
        isOpen = false;
        // a folha volta e a aba fecha
        setTimeout(function () {
          envelope.classList.remove('is-open');
          envelope.setAttribute('aria-expanded', 'false');
          busy = false;
        }, reduce() ? 0 : 500);
        envelope.focus({ preventScroll: true });
      };

      if (reduce() || !letter.animate) { finish(); return; }

      var fadeOut = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
      var anim = letter.animate([
        { transform: 'translate(-50%, -50%)', opacity: 1 },
        { transform: paperTransform(), opacity: 0 }
      ], { duration: 750, easing: 'cubic-bezier(.55,0,.45,1)', fill: 'forwards' });
      anim.onfinish = function () { finish(); anim.cancel(); fadeOut.cancel(); };
    }

    envelope.addEventListener('click', open);
    btnClose.addEventListener('click', close);
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (NS.modal) NS.modal.trapFocus(letter, e);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
