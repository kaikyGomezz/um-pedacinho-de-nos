/* ==========================================================================
   Um pedacinho de nós — vídeo de encerramento (tela final)
   - Começa sozinho, sem som, quando aparece na tela
   - "Assistir com som" recomeça do início com áudio e pausa a música
   - Tocar no vídeo pausa/continua (sem barra de controles nativa)
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});

  function init() {
    var root = document.getElementById('ending');
    var video = document.getElementById('ending-video');
    var soundBtn = document.getElementById('ending-sound');
    var bar = root && root.querySelector('.ending__bar i');
    if (!root || !video || !soundBtn) return;

    root.classList.add('ending-ready');
    video.removeAttribute('controls');
    video.controls = false;
    video.muted = true;
    video.setAttribute('muted', '');
    video.loop = true;
    soundBtn.hidden = false;

    var withSound = false;
    var reduce = function () { return NS.reducedMotion && NS.reducedMotion(); };

    function play() {
      if (video.preload !== 'auto') video.preload = 'auto';
      var p = video.play();
      if (p && p.catch) p.catch(function () { root.classList.add('is-paused'); });
    }

    function stopSound() {
      if (!withSound) return;
      withSound = false;
      video.muted = true;
      video.loop = true;
      root.classList.remove('has-sound');
      document.dispatchEvent(new CustomEvent('pedacinho:media-end'));
    }

    soundBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      withSound = true;
      root.classList.add('has-sound');
      document.dispatchEvent(new CustomEvent('pedacinho:media-start'));
      video.loop = false;
      video.currentTime = 0;
      video.muted = false;
      play();
    });

    video.addEventListener('click', function () {
      if (video.paused) play(); else video.pause();
    });
    video.addEventListener('play', function () { root.classList.remove('is-paused'); if (video.controls) video.controls = false; });
    video.addEventListener('pause', function () { root.classList.add('is-paused'); });
    video.addEventListener('ended', function () {
      stopSound();
      video.currentTime = 0;
      play();
    });
    video.addEventListener('timeupdate', function () {
      if (bar && video.duration) bar.style.transform = 'scaleX(' + (video.currentTime / video.duration) + ')';
    });

    // Outro vídeo/áudio começou: este volta a ficar mudo
    document.addEventListener('pedacinho:media-start', function () {
      if (!withSound) video.pause();
    });

    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!reduce() || withSound) play();
        } else {
          video.pause();
          stopSound();
        }
      });
    }, { threshold: 0.4 }).observe(video);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
