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

  // ---- 3D: cubes beside section titles, previews that turn on scroll ----
  if (!reduce) {
    var faces = {
      projects: ["Web", "App", "API", "3D", "UI", "UX"],
      experience: ["C#", ".NET", "Word", "SQL", "AI", "Git"],
      more: ["JS", "CSS", "API", "HTML", "Git", "UI"],
      skills: ["C#", "TS", "SQL", "JS", "AI", "Py"],
      education: ["B.E.", "MERN", "CSE", "Code", "2019", "2024"]
    };
    Object.keys(faces).forEach(function (id) {
      var head = document.querySelector("#" + id + " .section-head");
      if (!head) return;
      var stage = document.createElement("div");
      var cube = document.createElement("div");
      stage.className = "cube-stage";
      stage.setAttribute("aria-hidden", "true");
      cube.className = "cube turn";
      faces[id].forEach(function (label) {
        var side = document.createElement("span");
        side.textContent = label;
        cube.appendChild(side);
      });
      stage.appendChild(cube);
      head.appendChild(stage);
    });

    // --s: -1 when the element enters at the bottom, 1 when it leaves at the top
    document.querySelectorAll(".browser, .phone").forEach(function (el) { el.classList.add("turn"); });
    var turning = [];
    var queued = false;
    function turn() {
      queued = false;
      var h = window.innerHeight;
      var spots = turning.map(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        return Math.max(-1, Math.min(1, 1 - (r.top + r.height / 2) / (h / 2)));
      });
      turning.forEach(function (el, n) { el.style.setProperty("--s", spots[n].toFixed(3)); });
    }
    function queue() {
      if (!queued) { queued = true; requestAnimationFrame(turn); }
    }
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var at = turning.indexOf(en.target);
          if (en.isIntersecting && at < 0) turning.push(en.target);
          if (!en.isIntersecting && at >= 0) turning.splice(at, 1);
        });
        queue();
      }, { rootMargin: "120px" });
      document.querySelectorAll(".turn").forEach(function (el) { near.observe(el); });
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
    }
  }

  // ---- Play the entrance once fonts are ready ----
  function go() { requestAnimationFrame(function () { root.classList.add("loaded"); }); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 800); })]).then(go);
  } else {
    go();
  }
})();
