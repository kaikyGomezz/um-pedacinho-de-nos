/* ==========================================================================
   Um pedacinho de nós — efeitos visuais
   - Revelação dos elementos ao rolar a página
   - Vídeos curtos da "Nossa história" tocando quando aparecem
   - Céu estrelado (canvas) da tela final
   - Fotos surgindo no céu e cascata de corações/emojis
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.Pedacinho = window.Pedacinho || {});
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  NS.reducedMotion = function () { return reduceQuery.matches; };

  // Ativa os estilos de animação somente quando este arquivo carregou.
  document.documentElement.classList.add('anim');

  var hasIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------
     1. Revelação ao rolar
     ------------------------------------------------------------------ */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!hasIO) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     2. Vídeos curtos dentro da história (mudos, em loop)
     ------------------------------------------------------------------ */
  function initStoryClips() {
    var clips = document.querySelectorAll('.story-clip');
    if (!clips.length) return;

    clips.forEach(function (video) {
      video.removeAttribute('controls');
      video.controls = false;
      video.muted = true;
      video.setAttribute('muted', '');
      video.setAttribute('disablepictureinpicture', '');
      video.setAttribute('disableremoteplayback', '');
      // tocar no vídeo pausa/continua, sem mostrar a barra de controles
      video.addEventListener('click', function () {
        if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        else video.pause();
      });
      // garante que os controles não voltem (alguns navegadores os reativam)
      video.addEventListener('play', function () { if (video.controls) video.controls = false; });
    });

    // Movimento reduzido: não toca sozinho — só ao tocar no vídeo
    if (NS.reducedMotion() || !hasIO) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (v.preload !== 'auto') v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* ex.: modo economia de energia — tocar no vídeo inicia */ });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { io.observe(v); });
  }

  /* ------------------------------------------------------------------
     2b. Miniaturas da seção de vídeos tocam sozinhas (sem som) na tela
     ------------------------------------------------------------------ */
  function initCardPreviews() {
    var cards = document.querySelectorAll('.video-card a[data-video]');
    if (!cards.length || !hasIO || NS.reducedMotion()) return;

    function ensureVideo(a) {
      var v = a.querySelector('.video-card__preview');
      if (v) return v;
      v = document.createElement('video');
      v.className = 'video-card__preview';
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('aria-hidden', 'true');
      v.preload = 'auto';
      var img = a.querySelector('img');
      if (img) v.poster = img.getAttribute('src');
      v.src = a.getAttribute('href');
      a.insertBefore(v, a.querySelector('.video-card__play'));
      return v;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = entry.target;
        if (entry.isIntersecting) {
          var v = ensureVideo(a);
          var p = v.play();
          var ok = function () { a.classList.add('is-previewing'); };
          if (p && p.then) p.then(ok).catch(function () { /* economia de energia: fica a miniatura */ });
          else ok();
        } else {
          var v2 = a.querySelector('.video-card__preview');
          if (v2) v2.pause();
        }
      });
    }, { threshold: 0.45 });
    cards.forEach(function (a) { io.observe(a); });

    // Enquanto um vídeo com som está aberto, as prévias ficam pausadas
    document.addEventListener('pedacinho:media-start', function () {
      document.querySelectorAll('.video-card__preview, .story-clip').forEach(function (v) { v.pause(); });
    });
    document.addEventListener('pedacinho:media-end', function () {
      document.querySelectorAll('.video-card__preview').forEach(function (v) {
        var r = v.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
    });
  }

  /* ------------------------------------------------------------------
     3. Céu estrelado
     ------------------------------------------------------------------ */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function gauss() { // aproximação de distribuição normal
    return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
  }

  var STAR_COLORS = ['255,255,255', '255,255,255', '226,234,255', '205,218,255', '255,244,226', '255,232,205'];

  function Starfield(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.back = document.createElement('canvas'); // camada estática (estrelas fracas + Via Láctea)
    this.stars = [];
    this.meteors = [];
    this.running = false;
    this.nextMeteor = 0;
    this.scrollShift = 0;
    this._frame = this.frame.bind(this);
    this.resize();
  }

  Starfield.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = this.back.width = Math.round(w * dpr);
    this.canvas.height = this.back.height = Math.round(h * dpr);
    this.build();
    this.draw(performance.now());
  };

  Starfield.prototype.build = function () {
    var w = this.w, h = this.h, dpr = this.dpr;
    var area = w * h;
    var b = this.back.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.clearRect(0, 0, w, h);

    // Poeira de estrelas muito fracas
    var faint = Math.min(2600, Math.round(area / 380));
    for (var i = 0; i < faint; i++) {
      b.fillStyle = 'rgba(' + STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0] + ',' + rand(0.08, 0.45).toFixed(2) + ')';
      var s = Math.random() < 0.9 ? 0.6 : 1;
      b.fillRect(Math.random() * w, Math.random() * h, s, s);
    }

    // Faixa da Via Láctea (diagonal), com estrelas concentradas e brilho difuso
    var angle = -0.42;
    var cx = w * 0.5, cy = h * 0.42;
    var len = Math.hypot(w, h);
    b.save();
    b.translate(cx, cy);
    b.rotate(angle);
    var glow = b.createLinearGradient(0, -h * 0.22, 0, h * 0.22);
    glow.addColorStop(0, 'rgba(120,135,180,0)');
    glow.addColorStop(0.5, 'rgba(150,160,200,0.07)');
    glow.addColorStop(1, 'rgba(120,135,180,0)');
    b.fillStyle = glow;
    b.fillRect(-len / 2, -h * 0.22, len, h * 0.44);
    var band = Math.min(3200, Math.round(area / 260));
    for (var j = 0; j < band; j++) {
      var x = rand(-len / 2, len / 2);
      var y = gauss() * h * 0.11;
      b.fillStyle = 'rgba(' + STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0] + ',' + rand(0.06, 0.38).toFixed(2) + ')';
      b.fillRect(x, y, 0.7, 0.7);
    }
    // nuvens escuras de poeira para dar profundidade
    for (var k = 0; k < 9; k++) {
      var gx = rand(-len / 3, len / 3), gy = gauss() * h * 0.05;
      var gr = rand(30, 110);
      var dust = b.createRadialGradient(gx, gy, 0, gx, gy, gr);
      dust.addColorStop(0, 'rgba(4,6,14,0.35)');
      dust.addColorStop(1, 'rgba(4,6,14,0)');
      b.fillStyle = dust;
      b.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }
    b.restore();

    // Estrelas que piscam (camadas com profundidade diferente)
    var count = Math.min(420, Math.round(area / 2600));
    this.stars = [];
    for (var n = 0; n < count; n++) {
      var z = Math.pow(Math.random(), 1.6); // 0 = distante, 1 = próxima
      this.stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: z,
        r: 0.35 + z * 1.25 + (Math.random() < 0.04 ? 0.9 : 0),
        a: 0.35 + z * 0.55,
        tw: rand(0.4, 2.6),          // velocidade do brilho
        amp: rand(0.15, 0.6),        // intensidade da cintilação
        ph: Math.random() * Math.PI * 2,
        c: STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0]
      });
    }
  };

  Starfield.prototype.draw = function (t) {
    var ctx = this.ctx, w = this.w, h = this.h, dpr = this.dpr;
    var time = t / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.back, 0, this.scrollShift * 0.15 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var still = NS.reducedMotion();
    for (var i = 0; i < this.stars.length; i++) {
      var s = this.stars[i];
      var flicker = still ? 1 : 1 - s.amp * (0.5 + 0.5 * Math.sin(time * s.tw + s.ph)) * (0.7 + 0.3 * Math.sin(time * s.tw * 2.7 + s.ph * 1.3));
      var alpha = Math.max(0, Math.min(1, s.a * flicker));
      var y = s.y + this.scrollShift * (0.15 + s.z * 0.35);
      y = ((y % h) + h) % h;
      ctx.fillStyle = 'rgba(' + s.c + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.2) { // halo nas estrelas mais brilhantes
        var g = ctx.createRadialGradient(s.x, y, 0, s.x, y, s.r * 6);
        g.addColorStop(0, 'rgba(' + s.c + ',' + (alpha * 0.35).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + s.c + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(s.x - s.r * 6, y - s.r * 6, s.r * 12, s.r * 12);
      }
    }

    // Estrelas cadentes
    if (!still) {
      if (t > this.nextMeteor) {
        this.spawnMeteor();
        this.nextMeteor = t + rand(5000, 11000);
      }
      for (var m = this.meteors.length - 1; m >= 0; m--) {
        var me = this.meteors[m];
        me.life += 16;
        var p = me.life / me.dur;
        if (p >= 1) { this.meteors.splice(m, 1); continue; }
        var hx = me.x + me.vx * p, hy = me.y + me.vy * p;
        var tx = hx - me.vx * 0.18, ty = hy - me.vy * 0.18;
        var fade = Math.sin(p * Math.PI);
        var grad = ctx.createLinearGradient(hx, hy, tx, ty);
        grad.addColorStop(0, 'rgba(255,255,255,' + (0.85 * fade).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(200,215,255,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
    }
  };

  Starfield.prototype.spawnMeteor = function () {
    var dir = Math.random() < 0.5 ? 1 : -1;
    this.meteors.push({
      x: rand(this.w * 0.15, this.w * 0.85),
      y: rand(0, this.h * 0.35),
      vx: dir * rand(220, 420),
      vy: rand(120, 240),
      life: 0,
      dur: rand(700, 1200)
    });
  };

  Starfield.prototype.frame = function (t) {
    if (!this.running) return;
    this.draw(t);
    requestAnimationFrame(this._frame);
  };
  Starfield.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    if (NS.reducedMotion()) { this.running = false; this.draw(performance.now()); return; }
    requestAnimationFrame(this._frame);
  };
  Starfield.prototype.stop = function () { this.running = false; };
  Starfield.prototype.meteorShower = function (n) {
    var self = this;
    for (var i = 0; i < n; i++) setTimeout(function () { self.spawnMeteor(); }, i * 450);
  };

  /* ------------------------------------------------------------------
     4. Cascata de corações e emojis
     ------------------------------------------------------------------ */
  // \uFE0E força o coração "♥" a aparecer como texto (cor controlada no CSS)
  var DRIFT_ITEMS = [
    { ch: '\u2665\uFE0E', cls: '' },
    { ch: '\u2665\uFE0E', cls: '' },
    { ch: '\u2665\uFE0E', cls: 'drift--gold' },
    { ch: '\u2726', cls: 'drift--gold' },
    { ch: '\uD83E\uDD0D', cls: 'drift--emoji' },   // 🤍
    { ch: '\uD83C\uDF39', cls: 'drift--emoji' },   // 🌹
    { ch: '\u2728', cls: 'drift--emoji' },         // ✨
    { ch: '\u2764\uFE0F', cls: 'drift--emoji' },   // ❤️
    { ch: '\uD83D\uDCAB', cls: 'drift--emoji' },   // 💫
    { ch: 'K', cls: 'drift--letter', big: true },
    { ch: 'J', cls: 'drift--letter', big: true },
    { ch: 'K', cls: 'drift--letter drift--wine', big: true },
    { ch: 'J', cls: 'drift--letter drift--wine', big: true }
  ];

  function Cascade(container) {
    this.el = container;
    this.timer = null;
    this.alive = 0;
  }
  Cascade.prototype.spawn = function () {
    if (this.alive > 34 || !this.el.animate) return;
    var item = DRIFT_ITEMS[(Math.random() * DRIFT_ITEMS.length) | 0];
    var span = document.createElement('span');
    span.className = 'drift ' + item.cls;
    span.textContent = item.ch;
    var size = item.big ? rand(26, 40) : rand(12, 26);
    span.style.setProperty('--size', size.toFixed(0) + 'px');
    span.style.left = rand(2, 96).toFixed(2) + '%';
    this.el.appendChild(span);
    this.alive++;

    var h = this.el.clientHeight + 80;
    var sway = rand(18, 60) * (Math.random() < 0.5 ? -1 : 1);
    var rot = rand(-35, 35);
    var dur = rand(9000, 16000);
    var peak = rand(0.55, 0.95);
    var self = this;
    var anim = span.animate([
      { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 0 },
      { transform: 'translate3d(' + sway + 'px,' + (h * 0.25) + 'px,0) rotate(' + rot * 0.4 + 'deg)', opacity: peak, offset: 0.2 },
      { transform: 'translate3d(' + (-sway * 0.6) + 'px,' + (h * 0.55) + 'px,0) rotate(' + (-rot * 0.5) + 'deg)', opacity: peak, offset: 0.55 },
      { transform: 'translate3d(' + sway * 0.8 + 'px,' + (h * 0.82) + 'px,0) rotate(' + rot + 'deg)', opacity: peak * 0.7, offset: 0.82 },
      { transform: 'translate3d(0,' + h + 'px,0) rotate(' + rot * 1.2 + 'deg)', opacity: 0 }
    ], { duration: dur, easing: 'linear', fill: 'forwards' });
    anim.onfinish = function () { span.remove(); self.alive--; };
  };
  Cascade.prototype.burst = function (ms) {
    var self = this;
    var end = Date.now() + ms;
    (function tick() {
      if (Date.now() > end) return;
      self.spawn();
      self.burstTimer = setTimeout(tick, rand(160, 380));
    })();
  };
  Cascade.prototype.drizzle = function () {
    var self = this;
    this.stopDrizzle();
    this.timer = setInterval(function () { self.spawn(); }, 1300);
  };
  Cascade.prototype.stopDrizzle = function () { clearInterval(this.timer); this.timer = null; };
  Cascade.prototype.clear = function () {
    this.stopDrizzle();
    clearTimeout(this.burstTimer);
    this.el.innerHTML = '';
    this.alive = 0;
  };

  /* ------------------------------------------------------------------
     5. Tela final — orquestração
     ------------------------------------------------------------------ */
  function initFinale() {
    var section = document.getElementById('final');
    if (!section) return;
    var canvas = section.querySelector('.finale__sky');
    var photos = Array.prototype.slice.call(section.querySelectorAll('.star-photo'));
    var cascadeEl = section.querySelector('.finale__cascade');
    var replay = document.getElementById('replay-finale');

    var sky = canvas && canvas.getContext ? new Starfield(canvas) : null;
    var cascade = new Cascade(cascadeEl);
    var timers = [];
    var played = false;

    photos.forEach(function (p, i) { p.style.setProperty('--float-delay', (-i * 1.1) + 's'); });

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function sequence() {
      played = true;
      clearTimers();
      if (NS.reducedMotion()) {
        photos.forEach(function (p) { p.classList.add('is-lit'); });
        return;
      }
      photos.forEach(function (p, i) {
        timers.push(setTimeout(function () { p.classList.add('is-lit'); }, 700 + i * 1100));
      });
      timers.push(setTimeout(function () { cascade.burst(7000); }, 1600));
      timers.push(setTimeout(function () { cascade.drizzle(); }, 8600));
    }

    function resetAndReplay() {
      clearTimers();
      cascade.clear();
      photos.forEach(function (p) { p.classList.remove('is-lit'); });
      if (sky && !NS.reducedMotion()) sky.meteorShower(4);
      timers.push(setTimeout(sequence, 500));
    }

    if (replay) replay.addEventListener('click', resetAndReplay);

    if (!hasIO) {
      if (sky) sky.start();
      sequence();
      return;
    }

    // Liga o céu só quando a seção está na tela (economia de bateria)
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!sky) return;
        if (entry.isIntersecting) sky.start(); else sky.stop();
        if (!entry.isIntersecting) cascade.stopDrizzle();
        else if (played && !cascade.timer && !NS.reducedMotion()) cascade.drizzle();
      });
    }, { threshold: 0 }).observe(section);

    // Inicia a sequência quando boa parte da seção estiver visível
    var startIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !played) { sequence(); startIO.disconnect(); }
      });
    }, { threshold: 0.25 });
    startIO.observe(section.querySelector('.finale__photos') || section);

    // Paralaxe suave das estrelas ao rolar
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!sky || ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var r = section.getBoundingClientRect();
        sky.scrollShift = -r.top * 0.12;
        if (!sky.running) sky.draw(performance.now());
        ticking = false;
      });
    }, { passive: true });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (sky) sky.resize(); }, 200);
    });
  }

  function init() {
    initReveal();
    initStoryClips();
    initCardPreviews();
    initFinale();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
