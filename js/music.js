/* ==========================================================================
   Um pedacinho de nós — música de fundo
   - Arquivo: assets/audio/musica.mp3 (substituível, mesmo nome)
   - Começa depois da primeira interação (botão "Entrar na nossa história")
   - Botão de tocar/pausar + controle de volume (onde o navegador permite;
     no iPhone/iPad o volume é controlado pelos botões do aparelho)
   - Pausa sozinha enquanto um vídeo com som está tocando
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});
  var STORAGE_KEY = 'pedacinho-musica';

  function init() {
    var wrap = document.getElementById('music');
    var audio = document.getElementById('bg-music');
    var btn = document.getElementById('music-toggle');
    var range = document.getElementById('music-volume');
    var toast = document.getElementById('music-toast');
    if (!wrap || !audio || !btn) return;

    wrap.classList.add('music-ready');

    var targetVolume = parseFloat(range && range.value) || 0.6;
    var unavailable = false;
    var pausedForMedia = false;
    var userPaused = false;
    var fadeRaf = null;
    var toastTimer = null;
    var expandTimer = null;

    // iPhone/iPad não permitem alterar o volume por código
    var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var canSetVolume = !isIOS;
    if (canSetVolume) {
      try { audio.volume = 0.5; canSetVolume = Math.abs(audio.volume - 0.5) < 0.01; } catch (e) { canSetVolume = false; }
    }
    if (!canSetVolume) wrap.classList.add('no-volume');
    audio.volume = canSetVolume ? targetVolume : 1;

    function setState(state) {
      wrap.setAttribute('data-state', state);
      var playing = state === 'playing';
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', state === 'unavailable' ? 'Música indisponível' : (playing ? 'Pausar música' : 'Tocar música'));
      btn.title = playing ? 'Pausar música' : 'Tocar música';
    }

    function showToast(text, ms) {
      toast.textContent = text;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, ms || 3500);
    }

    function fadeTo(vol, ms, cb) {
      cancelAnimationFrame(fadeRaf);
      if (!canSetVolume) { if (cb) cb(); return; }
      var start = audio.volume, t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / ms);
        audio.volume = Math.max(0, Math.min(1, start + (vol - start) * p));
        if (p < 1) fadeRaf = requestAnimationFrame(step);
        else if (cb) cb();
      })(t0);
    }

    function markUnavailable() {
      unavailable = true;
      setState('unavailable');
    }

    function play(opts) {
      opts = opts || {};
      if (unavailable) {
        showToast('A música ainda não foi adicionada. ♪ (assets/audio/musica.mp3)', 4500);
        return;
      }
      if (audio.preload !== 'auto') audio.preload = 'auto';
      if (canSetVolume) audio.volume = 0;
      var p = audio.play();
      var ok = function () {
        setState('playing');
        fadeTo(targetVolume, opts.fade === false ? 10 : 2200);
        try { localStorage.setItem(STORAGE_KEY, 'on'); } catch (e) {}
      };
      if (p && p.then) {
        p.then(ok).catch(function (err) {
          if (audio.error || (err && err.name === 'NotSupportedError')) {
            markUnavailable();
            if (opts.fromButton) showToast('A música ainda não foi adicionada. ♪ (assets/audio/musica.mp3)', 4500);
          } else {
            setState('paused');
            if (opts.fromButton) showToast('Toque de novo para ouvir a música.');
          }
        });
      } else {
        ok();
      }
    }

    function pause(opts) {
      opts = opts || {};
      fadeTo(0, opts.fast ? 150 : 600, function () {
        audio.pause();
        if (canSetVolume) audio.volume = targetVolume;
      });
      setState('paused');
    }

    audio.addEventListener('error', function () {
      // arquivo ausente ou formato não suportado
      markUnavailable();
    });
    audio.addEventListener('ended', function () { setState('paused'); });

    btn.addEventListener('click', function () {
      if (wrap.getAttribute('data-state') === 'playing') {
        userPaused = true;
        pause();
        try { localStorage.setItem(STORAGE_KEY, 'off'); } catch (e) {}
      } else {
        userPaused = false;
        play({ fromButton: true });
      }
      // em telas de toque, mostra o volume por alguns segundos
      if (canSetVolume && window.matchMedia && window.matchMedia('(hover: none)').matches) {
        wrap.classList.add('is-expanded');
        clearTimeout(expandTimer);
        expandTimer = setTimeout(function () { wrap.classList.remove('is-expanded'); }, 4000);
      }
    });

    if (range) {
      range.addEventListener('input', function () {
        targetVolume = parseFloat(range.value);
        cancelAnimationFrame(fadeRaf);
        if (canSetVolume) audio.volume = targetVolume;
        clearTimeout(expandTimer);
        expandTimer = setTimeout(function () { wrap.classList.remove('is-expanded'); }, 4000);
      });
    }

    // Pausa durante os vídeos com som e volta depois
    document.addEventListener('pedacinho:media-start', function () {
      if (wrap.getAttribute('data-state') === 'playing') { pausedForMedia = true; pause({ fast: true }); }
    });
    document.addEventListener('pedacinho:media-end', function () {
      if (pausedForMedia && !userPaused) play();
      pausedForMedia = false;
    });

    // API usada pelo main.js na primeira interação
    NS.music = {
      start: function () {
        var pref = null;
        try { pref = localStorage.getItem(STORAGE_KEY); } catch (e) {}
        if (pref === 'off') return; // a visitante desligou a música antes
        if (wrap.getAttribute('data-state') !== 'playing') play();
      },
      play: play,
      pause: pause
    };

    setState('paused');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
