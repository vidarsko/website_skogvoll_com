/*
  A small interactive wave simulation for the "Interaktiva simuleringar" offer
  on the front page: a transverse and a longitudinal wave, side by side in
  time, driven by three sliders (amplitude, wavelength, frequency). One
  particle in each wave is drawn in the accent colour, so it is easy to see
  that the particles only move back and forth while the wave travels.

  No libraries, no network calls. Colours and font come from css/tokens.css.
  With prefers-reduced-motion the wave stands still and only the sliders
  change it. The animation also stops while the box is off screen.
*/
(function () {
  "use strict";

  function init(root) {
    var canvas = root.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var inputs = {
      amp: root.querySelector('[name="amp"]'),
      lam: root.querySelector('[name="lam"]'),
      freq: root.querySelector('[name="freq"]')
    };

    var css = getComputedStyle(document.documentElement);
    function token(name, fallback) {
      var v = css.getPropertyValue(name).trim();
      return v || fallback;
    }
    var C = {
      primary: token("--primary", "#1E4D43"),
      accent: token("--accent", "#B4492A"),
      ink3: token("--ink-3", "#626A66"),
      surface: token("--surface", "#FFFFFF"),
      rule: "rgba(24, 33, 30, 0.10)"
    };
    var FONT = token("--font-sans", "Inter, sans-serif");

    var reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var W = 0, H = 0, dpr = 1;
    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    var t = 0;          // simulated time, seconds
    var last = null;

    function val(input) { return parseFloat(input.value); }

    function label(text, x, y) {
      ctx.font = "600 11px " + FONT;
      ctx.fillStyle = C.ink3;
      ctx.textBaseline = "top";
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.08em";
      ctx.fillText(text.toUpperCase(), x, y);
      if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0px";
    }

    function draw() {
      if (!W || !H) return;
      var pad = Math.max(14, W * 0.04);
      var x0 = pad, x1 = W - pad, span = x1 - x0;

      var amp = val(inputs.amp);                 // 0..1
      var lam = span * val(inputs.lam);          // px
      var f = val(inputs.freq);                  // Hz
      var k = 2 * Math.PI / lam;
      var w = 2 * Math.PI * f;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.surface;
      ctx.fillRect(0, 0, W, H);

      var half = H / 2;

      // Divider between the two panels.
      ctx.strokeStyle = C.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, half + 0.5); ctx.lineTo(W - pad, half + 0.5);
      ctx.stroke();

      // ---- Transverse wave (top) --------------------------------------
      label("Transversell våg", pad, 12);
      var yMid = half * 0.56 + 6;
      var A = amp * half * 0.30;
      var phase = function (x) { return k * (x - x0) - w * t; };

      // Equilibrium line.
      ctx.strokeStyle = C.rule;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(x0, yMid); ctx.lineTo(x1, yMid); ctx.stroke();
      ctx.setLineDash([]);

      // The string.
      ctx.strokeStyle = C.primary;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var px = 0; px <= span; px += 2) {
        var xx = x0 + px, yy = yMid - A * Math.sin(phase(xx));
        if (px === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      var N = Math.max(18, Math.round(span / 14));
      var hi = Math.round(N * 0.38);
      var r = Math.max(2.6, Math.min(4, W / 140));
      for (var i = 0; i <= N; i++) {
        var x = x0 + span * i / N;
        var y = yMid - A * Math.sin(phase(x));
        if (i === hi) {
          // The highlighted particle's path: straight up and down.
          ctx.strokeStyle = C.accent;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, yMid - A); ctx.lineTo(x, yMid + A); ctx.stroke();
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.fillStyle = C.primary;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      var xh = x0 + span * hi / N, yh = yMid - A * Math.sin(phase(xh));
      ctx.fillStyle = C.accent;
      ctx.beginPath(); ctx.arc(xh, yh, r * 1.6, 0, Math.PI * 2); ctx.fill();

      // ---- Longitudinal wave (bottom) ---------------------------------
      label("Longitudinell våg", pad, half + 12);
      // Margins shrink with the box, so a small canvas still gets rows.
      var top = half + Math.min(36, half * 0.42);
      var bottom = H - Math.min(26, half * 0.2);
      var rows = Math.max(3, Math.min(5, Math.round((bottom - top) / 16)));
      var cols = Math.max(22, Math.round(span / 11));
      // Particles pushed past the ends are cut off at the panel's edge.
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 6, half + 1, span + 12, H - half);
      ctx.clip();
      var D = amp * 0.75 / k;               // keeps neighbours from crossing
      var rr = Math.max(1.8, Math.min(2.8, W / 200));
      var hiCol = Math.round(cols * 0.38);
      for (var c = 0; c <= cols; c++) {
        var xe = x0 + span * c / cols;
        var xd = xe + D * Math.sin(phase(xe));
        var isHi = c === hiCol;
        if (isHi) {
          ctx.strokeStyle = C.accent;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1.5;
          var yl = bottom + Math.min(9, (H - bottom) * 0.6);
          ctx.beginPath(); ctx.moveTo(xe - D, yl); ctx.lineTo(xe + D, yl); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = isHi ? C.accent : C.primary;
        for (var j = 0; j < rows; j++) {
          var yj = top + (bottom - top) * (rows === 1 ? 0.5 : j / (rows - 1));
          ctx.beginPath();
          ctx.arc(xd, yj, isHi ? rr * 1.35 : rr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    var visible = true, running = false;
    function frame(now) {
      if (!visible || reduceMotion) { running = false; last = null; return; }
      if (last !== null) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduceMotion || !visible) return;
      running = true;
      requestAnimationFrame(frame);
    }

    Object.keys(inputs).forEach(function (key) {
      inputs[key].addEventListener("input", draw);
    });

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(root);
    }

    var go = function () { resize(); start(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    else go();
  }

  document.querySelectorAll("[data-wavesim]").forEach(init);
})();
