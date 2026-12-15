/* Motion layer: hero entrance, background, cursor effects, card tilt.
   Everything here is decorative and switches off for reduced motion. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---- Split the headline into words that rise in one by one ----
  var h1 = document.querySelector(".hero h1");
  if (h1) {
    var i = 0;
    var parts = Array.prototype.slice.call(h1.childNodes);
    h1.textContent = "";
    parts.forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (chunk) {
          if (!chunk) return;
          if (/^\s+$/.test(chunk)) { h1.appendChild(document.createTextNode(" ")); return; }
          h1.appendChild(word(document.createTextNode(chunk)));
        });
      } else {
        h1.appendChild(word(node));
      }
    });
    function word(content) {
      var outer = document.createElement("span");
      var inner = document.createElement("span");
      outer.className = "w";
      outer.style.setProperty("--i", i++);
      inner.appendChild(content);
      outer.appendChild(inner);
      return outer;
    }
  }

  // ---- Photo: spinning ring + mouse parallax ----
  var art = document.querySelector(".hero-art");
  var photo = document.querySelector(".photo-wrap");
  if (art && photo) {
    var ring = document.createElement("span");
    ring.className = "photo-ring";
    ring.setAttribute("aria-hidden", "true");
    photo.parentNode.insertBefore(ring, photo);
    if (finePointer && !reduce) {
      var hero = document.querySelector(".hero");
      hero.addEventListener("mousemove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        art.classList.add("tracking");
        art.style.transform = "perspective(900px) rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)";
        art.querySelectorAll(".float-card").forEach(function (c, n) {
          var d = n ? -18 : 18;
          c.style.translate = x * d + "px " + y * d + "px";
        });
      });
      hero.addEventListener("mouseleave", function () {
        art.style.transform = "";
        art.querySelectorAll(".float-card").forEach(function (c) { c.style.translate = ""; });
      });
    }
  }

  // ---- Rotating skills in the floating card ----
  var swapTarget = document.querySelector(".fc-1 b");
  if (swapTarget && !reduce) {
    var roles = ["C# · .NET · React", "Word VSTO automation", "React Native apps", "SQL Server", "OpenAI & Claude APIs"];
    var k = 0;
    swapTarget.classList.add("swap");
    setInterval(function () {
      swapTarget.classList.add("out");
      setTimeout(function () {
        k = (k + 1) % roles.length;
        swapTarget.textContent = roles[k];
        swapTarget.classList.remove("out");
      }, 350);
    }, 2600);
  }

  // ---- Varied reveal directions ----
  function addClass(sel, cls) {
    document.querySelectorAll(sel).forEach(function (el) { el.classList.add(cls); });
  }
  addClass(".feature", "zoom");
  addClass(".exp-card", "from-left");
  addClass(".chart", "from-right");
  addClass(".edu .card:nth-child(odd)", "from-left");
  addClass(".edu .card:nth-child(even)", "from-right");
  addClass(".recent-grid .card, .proj-grid .card, .skill", "zoom");
  document.querySelectorAll(".tags, .points").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (child, n) {
      child.style.setProperty("--t", n);
    });
  });

  // ---- Scroll progress ----
  var bar = document.getElementById("progress");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      ticking = false;
    });
  }
  if (bar) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (finePointer && !reduce) {
    // ---- Cursor glow ----
    var glow = document.getElementById("glow");
    var gx = 0, gy = 0, tx = 0, ty = 0, running = false;
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      glow.classList.add("on");
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { glow.classList.remove("on"); });
    function follow() {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      glow.style.transform = "translate(" + gx + "px," + gy + "px)";
      if (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) requestAnimationFrame(follow);
      else running = false;
    }

    // ---- Spotlight + 3D tilt on cards ----
    document.querySelectorAll(".card, .feature, .skill, .exp-card").forEach(function (card) {
      card.classList.add("spot");
      var tilt = !card.classList.contains("feature") && !card.classList.contains("exp-card");
      if (tilt) card.classList.add("tilt-card");
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        if (tilt && card.classList.contains("in")) {
          var rx = (y / r.height - 0.5) * -8;
          var ry = (x / r.width - 0.5) * 8;
          card.classList.add("tilting");
          card.style.transform = "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
        }
      });
      card.addEventListener("mouseleave", function () {
        card.classList.remove("tilting");
        card.style.transform = "";
      });
    });

    // ---- Magnetic buttons ----
    document.querySelectorAll(".btn.primary, .mail, .icon-btn").forEach(function (btn) {
      btn.classList.add("magnetic");
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * 0.18 + "px," + y * 0.25 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  // ---- Play the entrance once fonts are ready ----
  function go() { requestAnimationFrame(function () { root.classList.add("loaded"); }); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 800); })]).then(go);
  } else {
    go();
  }
})();
