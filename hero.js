/* Hero: a developer ID badge that swings on its strap. Drag to pull it,
   click to flip it. Stays still for visitors who prefer reduced motion. */
(function () {
  var art = document.querySelector(".hero-art");
  if (!art) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Runs fn(seconds, step) every frame while the hero is on screen
  function loop(fn) {
    var id = 0, last = 0, seen = true;
    function frame(now) {
      id = requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      fn(now / 1000, dt);
    }
    function sync() {
      cancelAnimationFrame(id);
      id = 0;
      if (seen && !document.hidden) { last = performance.now(); id = requestAnimationFrame(frame); }
    }
    var io = new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); });
    io.observe(art);
    document.addEventListener("visibilitychange", sync);
    sync();
  }
  function listen(el, map) {
    Object.keys(map).forEach(function (k) { el.addEventListener(k, map[k]); });
  }

  function badge() {
    var rig = art.querySelector(".rig"), card = art.querySelector(".badge");
    var angle = 26, speed = 0, turn = -50, turnSpeed = 0, pull = 0, pullSpeed = 0;
    var side = 0, held = false, x0 = 0, y0 = 0, moved = 0, lean = 0;
    listen(card, {
      pointerdown: function (e) { held = true; moved = 0; x0 = e.clientX; y0 = e.clientY; card.setPointerCapture(e.pointerId); },
      pointermove: function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--gx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--gy", ((e.clientY - r.top) / r.height) * 100 + "%");
        lean = ((e.clientX - r.left) / r.width - 0.5) * 34;
        if (!held) return;
        var dx = e.clientX - x0, dy = e.clientY - y0;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        angle = Math.max(-42, Math.min(42, -dx * 0.13));
        pull = Math.max(-20, Math.min(60, dy * 0.4));
        speed = pullSpeed = 0;
      },
      pointerup: function () { if (held && moved < 6) side += 180; held = false; },
      pointercancel: function () { held = false; },
      pointerleave: function () { lean = 0; }
    });
    loop(function (t, dt) {
      if (!held) {
        speed += (-angle * 16 - speed * 1.1) * dt;
        angle += speed * dt;
        pullSpeed += (-pull * 130 - pullSpeed * 9) * dt;
        pull += pullSpeed * dt;
      }
      var goal = side + lean + Math.sin(t * 0.9) * 9 + angle * 0.7;
      turnSpeed += ((goal - turn) * 38 - turnSpeed * 7) * dt;
      turn += turnSpeed * dt;
      rig.style.transform = "translateY(" + pull.toFixed(2) + "px) rotate(" + (angle + Math.sin(t * 1.1) * 1.4).toFixed(2) + "deg)";
      card.style.transform = "rotateY(" + turn.toFixed(2) + "deg)";
    });
  }

  badge();
})();
