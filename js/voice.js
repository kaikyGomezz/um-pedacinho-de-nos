/* ==========================================================================
   Um pedacinho de nós — mensagem de voz (tela final)
   Arquivo: assets/audio/mensagem.m4a
   A forma de onda abaixo foi calculada a partir do próprio áudio.
   Enquanto a mensagem toca, a música de fundo pausa e volta depois.
   ========================================================================== */
(function () {
  'use strict';

  var PEAKS = [0.12,0.89,0.62,0.55,0.43,0.56,0.3,0.58,0.25,0.5,0.65,0.58,0.21,0.12,1.0,0.3,0.63,0.52,0.59,0.52,0.12,0.61,0.46,0.32,0.12,0.73,0.45,0.64,0.54,0.62,0.57,0.44,0.65,0.54,0.13,0.12,0.63,0.12,0.12,0.95,0.76,0.25,0.42,0.12];

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function init() {
    var root = document.getElementById('voice');
    var audio = document.getElementById('voice-audio');
    var btn = document.getElementById('voice-play');
    var wave = root && root.querySelector('.voice__wave');
    var cur = document.getElementById('voice-current');
    var tot = document.getElementById('voice-total');
    if (!root || !audio || !btn || !wave) return;

    root.classList.add('voice-ready');
    audio.removeAttribute('controls');

    var bars = PEAKS.map(function (h) {
      var i = document.createElement('i');
      i.style.height = Math.round(h * 100) + '%';
      wave.appendChild(i);
      return i;
    });

    var started = false;

    function paint() {
      var d = audio.duration || 25.17;
      var p = Math.min(1, audio.currentTime / d);
      var lit = Math.round(p * bars.length);
      bars.forEach(function (b, i) { b.classList.toggle('is-played', i < lit); });
      cur.textContent = fmt(audio.currentTime);
    }

    function setPlaying(on) {
      root.classList.toggle('is-playing', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Pausar minha mensagem' : 'Ouvir minha mensagem');
    }

    btn.addEventListener('click', function () {
      if (audio.paused) {
        if (!started) { started = true; audio.preload = 'auto'; }
        document.dispatchEvent(new CustomEvent('pedacinho:media-start'));
        var p = audio.play();
        if (p && p.catch) p.catch(function () { setPlaying(false); });
      } else {
        audio.pause();
      }
    });

    // tocar na onda pula para aquele ponto
    wave.addEventListener('click', function (e) {
      var r = wave.getBoundingClientRect();
      var d = audio.duration;
      if (!d || !isFinite(d)) return;
      audio.currentTime = Math.max(0, Math.min(d, ((e.clientX - r.left) / r.width) * d));
      paint();
    });

    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('pause', function () {
      setPlaying(false);
      document.dispatchEvent(new CustomEvent('pedacinho:media-end'));
    });
    audio.addEventListener('ended', function () {
      audio.currentTime = 0;
      paint();
      root.classList.add('is-done');
    });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', function () { tot.textContent = fmt(audio.duration); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
