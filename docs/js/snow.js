(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var canvas = document.getElementById("snow-canvas");
  if (!canvas || !canvas.getContext) {
    return;
  }

  var ctx = canvas.getContext("2d");
  var width = 0;
  var height = 0;
  var flakes = [];
  var rafId = null;

  function createFlake(startRandomY) {
    var radius = 1.8 + Math.random() * 3.4;
    var isCrystal = radius > 3.9 && Math.random() > 0.45;
    return {
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : -12 - Math.random() * 40,
      r: radius,
      speedY: 0.45 + Math.random() * 0.95,
      swayAmp: 0.35 + Math.random() * 0.75,
      swayFreq: 0.006 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.4,
      crystal: isCrystal,
      warm: Math.random() > 0.78
    };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var targetCount = width < 640 ? 34 : 56;
    if (flakes.length === 0) {
      for (var i = 0; i < targetCount; i++) {
        flakes.push(createFlake(true));
      }
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) {
        flakes.push(createFlake(true));
      }
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function drawCrystal(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.15;
    ctx.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function tick() {
    if (document.hidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speedY;
      f.phase += f.swayFreq;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > height + 14) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x < -14) {
        f.x = width + 10;
      } else if (f.x > width + 14) {
        f.x = -10;
      }

      if (f.crystal) {
        var strokeColor = f.warm
          ? "rgba(212, 164, 67, " + (f.alpha * 0.72).toFixed(2) + ")"
          : "rgba(182, 200, 222, " + (f.alpha * 0.85).toFixed(2) + ")";
        drawCrystal(f.x, f.y, f.r + 1.2, strokeColor);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.warm
          ? "rgba(246, 224, 173, " + (f.alpha * 0.75).toFixed(2) + ")"
          : "rgba(255, 255, 255, " + f.alpha.toFixed(2) + ")";
        ctx.fill();
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = "rgba(164, 184, 208, " + (f.alpha * 0.42).toFixed(2) + ")";
        ctx.stroke();
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (!rafId && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  resize();
  start();

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      start();
    }
  });
})();
