/* ==========================================================================
   Um pedacinho de nós — vídeo de encerramento (tela final)
   - Sem som: o vídeo não tem faixa de áudio e fica sempre mudo
   - Escurece no começo e no fim (fade já gravado no próprio vídeo)
   - Ao terminar, fica um instante no preto com "K & J" e recomeça
   - Começa sozinho quando aparece na tela; não é interativo (não dá pra clicar)
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});
  var BLACK_HOLD = 2600; // ms no preto antes de recomeçar

  function init() {
    var root = document.getElementById('ending');
    var video = document.getElementById('ending-video');
    var bar = root && root.querySelector('.ending__bar i');
    if (!root || !video) return;

    root.classList.add('ending-ready');
    video.removeAttribute('controls');
    video.controls = false;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('disablepictureinpicture', '');
    video.setAttribute('disableremoteplayback', '');
    video.setAttribute('tabindex', '-1');
    video.loop = false; // o recomeço é feito por aqui, depois da tela preta

    var visible = false;
    var holdTimer = null;
    var reduce = function () { return NS.reducedMotion && NS.reducedMotion(); };

    function play() {
      if (video.preload !== 'auto') video.preload = 'auto';
      video.muted = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () { root.classList.add('is-paused'); });
    }

    function restart() {
      holdTimer = null;
      root.classList.remove('is-black');
      video.currentTime = 0;
      if (visible) play();
    }

    video.addEventListener('play', function () { root.classList.remove('is-paused'); if (video.controls) video.controls = false; });
    video.addEventListener('pause', function () { root.classList.add('is-paused'); });
    video.addEventListener('ended', function () {
      root.classList.add('is-black');
      clearTimeout(holdTimer);
      holdTimer = setTimeout(restart, BLACK_HOLD);
    });
    video.addEventListener('timeupdate', function () {
      if (bar && video.duration) bar.style.transform = 'scaleX(' + (video.currentTime / video.duration) + ')';
    });

    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible = entry.isIntersecting;
        if (visible) {
          if (!reduce() && !holdTimer) play();
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.4 }).observe(video);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
