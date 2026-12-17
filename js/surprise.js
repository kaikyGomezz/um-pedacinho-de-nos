/* ==========================================================================
   Um pedacinho de nós — surpresa com senha (tela final)
   A senha não fica escrita no código: comparamos o SHA-256 do que foi
   digitado com o valor em data-hash do elemento #secret.
   Para trocar a senha, gere o SHA-256 da nova senha e substitua data-hash
   (ver docs/estrutura.md).
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});

  function toHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function sha256(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(toHex);
    }
    return Promise.resolve(null);
  }

  function init() {
    var root = document.getElementById('secret');
    if (!root) return;
    var openBtn = document.getElementById('secret-open');
    var form = document.getElementById('secret-lock');
    var input = document.getElementById('secret-pin');
    var msg = document.getElementById('secret-msg');
    var reveal = document.getElementById('secret-reveal');
    var closeBtn = document.getElementById('secret-close');
    var dots = root.querySelectorAll('.secret__dots i');
    var snow = root.querySelector('.secret__snow');
    var expected = root.getAttribute('data-hash');
    var reduce = function () { return NS.reducedMotion && NS.reducedMotion(); };

    function paintDots() {
      var n = input.value.length;
      Array.prototype.forEach.call(dots, function (d, i) { d.classList.toggle('is-filled', i < n); });
    }

    function showLock() {
      openBtn.setAttribute('aria-expanded', 'true');
      root.classList.add('is-asking');
      form.hidden = false;
      input.value = '';
      msg.textContent = '';
      paintDots();
      setTimeout(function () { input.focus(); }, 60);
    }

    function letItSnow() {
      if (reduce() || !snow.animate) return;
      snow.innerHTML = '';
      for (var i = 0; i < 26; i++) {
        var f = document.createElement('span');
        f.textContent = '\u2744\uFE0E';
        f.style.left = (Math.random() * 100).toFixed(1) + '%';
        f.style.fontSize = (8 + Math.random() * 12).toFixed(0) + 'px';
        snow.appendChild(f);
        var h = (snow.clientHeight || 400) + 40;
        f.animate([
          { transform: 'translate3d(0,-20px,0) rotate(0deg)', opacity: 0 },
          { opacity: 0.9, offset: 0.15 },
          { transform: 'translate3d(' + (Math.random() * 40 - 20) + 'px,' + h + 'px,0) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }
        ], { duration: 3500 + Math.random() * 3500, delay: Math.random() * 2500, iterations: 2, easing: 'linear', fill: 'both' });
      }
    }

    function unlock() {
      form.hidden = true;
      root.classList.remove('is-asking');
      root.classList.add('is-open');
      openBtn.hidden = true;
      reveal.hidden = false;
      letItSnow();
      reveal.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' });
      closeBtn.focus({ preventScroll: true });
    }

    var misses = 0;
    function wrong() {
      misses++;
      msg.textContent = misses >= 2
        ? 'Dica: é o número mais redondinho que existe… repetido 6 vezes 😏'
        : 'Hmm… não é essa. Lembra da senha do meu celular? 😜';
      root.classList.remove('is-wrong');
      void root.offsetWidth;
      root.classList.add('is-wrong');
      input.value = '';
      paintDots();
      input.focus();
    }

    function check() {
      var value = input.value;
      if (!/^\d{6}$/.test(value)) {
        msg.textContent = 'São 6 números.';
        return;
      }
      sha256(value).then(function (h) {
        if (!h) { msg.textContent = 'Abra o site pelo link (https) para usar a senha.'; return; }
        if (h === expected) unlock(); else wrong();
      });
    }

    openBtn.addEventListener('click', showLock);
    input.addEventListener('input', function () {
      input.value = input.value.replace(/\D/g, '').slice(0, 6);
      paintDots();
      msg.textContent = '';
      if (input.value.length === 6) check();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); check(); });
    root.querySelector('.secret__pin').addEventListener('click', function () { input.focus(); });

    closeBtn.addEventListener('click', function () {
      reveal.hidden = true;
      snow.innerHTML = '';
      root.classList.remove('is-open');
      openBtn.hidden = false;
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !form.hidden) {
        form.hidden = true;
        root.classList.remove('is-asking');
        openBtn.setAttribute('aria-expanded', 'false');
        openBtn.focus({ preventScroll: true });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
