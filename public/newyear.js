/* AfoLux Homes New Year 2027 greeting.
 * Shows on the home page only, from 12:00 AM on 1 January 2027 Lagos time
 * (UTC+1) until 12:00 AM on 15 January 2027, then stops for good.
 * Light and non-blocking: it never covers the page for long and can be closed. */
(function () {
  'use strict';
  var START = Date.UTC(2026, 11, 31, 23, 0, 0); // 2027-01-01 00:00 Lagos
  var END = Date.UTC(2027, 0, 14, 23, 0, 0); // 2027-01-15 00:00 Lagos
  var now = Date.now();
  if (now < START || now >= END) return;
  var path = location.pathname;
  if (path !== '/' && path !== '/index.html') return;
  if (window.__afoNewYear) return;
  window.__afoNewYear = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function start() {
    var style = document.createElement('style');
    style.textContent =
      '#afo-ny{position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .5s ease;background:rgba(6,5,4,.5)}' +
      '#afo-ny.on{opacity:1}' +
      '#afo-ny canvas{position:absolute;inset:0;width:100%;height:100%}' +
      '#afo-ny .afo-ny-card{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);text-align:center;width:min(88vw,520px);padding:20px 22px;border-radius:18px;background:rgba(10,8,6,.72);border:1px solid rgba(255,208,110,.55);box-shadow:0 10px 40px rgba(0,0,0,.45);color:#fff;font-family:Georgia,"Times New Roman",serif;pointer-events:auto}' +
      '#afo-ny .afo-ny-small{margin:0;font:600 12px/1.2 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#ffd06e}' +
      '#afo-ny h2{margin:8px 0 6px;font-size:clamp(26px,7vw,44px);line-height:1.1;font-weight:700;color:#ffe2a3;text-shadow:0 2px 18px rgba(255,190,80,.45)}' +
      '#afo-ny .afo-ny-line{margin:0 0 12px;font:400 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#f4ead8}' +
      '#afo-ny .afo-ny-close{appearance:none;border:0;border-radius:999px;padding:10px 20px;font:600 14px/1 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#ffd06e;color:#1b1306;cursor:pointer}' +
      '#afo-ny .afo-ny-close:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@media (max-width:480px){#afo-ny .afo-ny-card{top:30%;padding:16px 16px}}';
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.id = 'afo-ny';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Happy New Year 2027 from AfoLux Homes');
    var canvas = document.createElement('canvas');
    var card = document.createElement('div');
    card.className = 'afo-ny-card';
    var small = document.createElement('p');
    small.className = 'afo-ny-small';
    small.textContent = 'AfoLux Homes';
    var h = document.createElement('h2');
    h.textContent = 'Happy New Year 2027';
    var line = document.createElement('p');
    line.className = 'afo-ny-line';
    line.textContent = 'Thank you for trusting us with your property. We wish you a bright and prosperous year.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'afo-ny-close';
    btn.textContent = 'Close';
    card.appendChild(small);
    card.appendChild(h);
    card.appendChild(line);
    card.appendChild(btn);
    root.appendChild(canvas);
    root.appendChild(card);
    document.body.appendChild(root);

    var closed = false;
    var raf = 0;
    var timer = 0;
    function close() {
      if (closed) return;
      closed = true;
      root.classList.remove('on');
      if (raf) cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
      setTimeout(function () {
        if (root.parentNode) root.parentNode.removeChild(root);
        if (style.parentNode) style.parentNode.removeChild(style);
      }, 600);
    }
    btn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    requestAnimationFrame(function () {
      root.classList.add('on');
    });

    if (reduced) {
      timer = setTimeout(close, 8000);
      return;
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      timer = setTimeout(close, 8000);
      return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0;
    var hgt = 0;
    function size() {
      w = window.innerWidth;
      hgt = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(hgt * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var colors = ['#ffd06e', '#ff8f5a', '#fff3d1', '#ff5d7a', '#7fe3ff', '#b6ff8a'];
    var particles = [];
    var rockets = [];
    var last = 0;
    var nextLaunch = 0;
    var endAt = performance.now() + 8500;
    var small_screen = w < 480;

    function launch(t) {
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: hgt + 8,
        vx: (Math.random() - 0.5) * 60,
        vy: -(hgt * (0.55 + Math.random() * 0.2)),
        targetY: hgt * (0.12 + Math.random() * 0.3),
        color: colors[(Math.random() * colors.length) | 0],
        t: t
      });
    }

    function burst(x, y, color, t) {
      var n = small_screen ? 34 : 56;
      for (var i = 0; i < n; i++) {
        var a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
        var sp = 60 + Math.random() * 150;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: 700 + Math.random() * 500,
          color: Math.random() < 0.75 ? color : colors[(Math.random() * colors.length) | 0],
          t: t
        });
      }
    }

    function frame(t) {
      if (closed) return;
      var dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      ctx.clearRect(0, 0, w, hgt);

      if (t < endAt && t >= nextLaunch) {
        launch(t);
        nextLaunch = t + (small_screen ? 420 + Math.random() * 320 : 300 + Math.random() * 350);
      }

      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 190 * dt;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        if (r.vy >= -30 || r.y <= r.targetY) {
          burst(r.x, r.y, r.color, t);
          rockets.splice(i, 1);
        }
      }

      for (var j = particles.length - 1; j >= 0; j--) {
        var p = particles[j];
        p.life = t - p.t;
        if (p.life >= p.max) {
          particles.splice(j, 1);
          continue;
        }
        var k = p.life / p.max;
        p.vx *= 1 - 1.6 * dt;
        p.vy = p.vy * (1 - 1.2 * dt) + 55 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.4 * (1 - k * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (t >= endAt && rockets.length === 0 && particles.length === 0) {
        close();
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    timer = setTimeout(close, 11000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
