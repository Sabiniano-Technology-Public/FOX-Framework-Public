// Progressive enhancement only: the page is complete without this file.
(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // The loop: one panel per step
  document.querySelectorAll("[data-step]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = button.getAttribute("data-step");
      document.querySelectorAll("[data-step]").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === button));
      });
      document.querySelectorAll("[data-panel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-panel") !== target;
      });
    });
  });

  // Anatomy tabs
  document.querySelectorAll("[data-tab]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var name = tab.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function (t) {
        t.setAttribute("aria-selected", String(t === tab));
      });
      document.querySelectorAll("[data-tabpanel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-tabpanel") !== name;
      });
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy"));
      if (!target) return;
      var text = target.innerText;
      var done = function () {
        var original = button.textContent;
        button.textContent = "copied";
        setTimeout(function () { button.textContent = original; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  // Status band: numbers from docs/fox-state.json, written by `fox sync`
  var band = document.getElementById("status-band");
  if (band && window.fetch) {
    fetch("docs/fox-state.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (fox) {
        if (!fox) return;
        var open = (fox.tasks || []).filter(function (t) { return t.status !== "closed"; });
        var gaps = ((fox.governance || {}).gaps || []).filter(function (g) { return g.status === "open"; });
        var values = {
          scouts: (fox.scouts || []).length,
          ready: (fox.ready || []).length,
          open: open.length,
          gaps: gaps.length,
          score: fox.score == null ? "—" : fox.score,
        };
        Object.keys(values).forEach(function (key) {
          var cell = band.querySelector('[data-stat="' + key + '"]');
          if (cell) cell.textContent = String(values[key]);
        });
        band.hidden = false;
      })
      .catch(function () {});
  }

  // Reveal on scroll
  var reveal = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || !reveal.length) {
    reveal.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveal.forEach(function (el) { io.observe(el); });
})();
