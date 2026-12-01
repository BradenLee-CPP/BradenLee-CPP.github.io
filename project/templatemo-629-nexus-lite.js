(function () {
  "use strict";

  var cards = Array.prototype.slice.call(document.querySelectorAll(".zcard"));
  var navUp = document.getElementById("navUp");
  var navDown = document.getElementById("navDown");
  var hudFill = document.getElementById("hudFill");
  var hudPct = document.getElementById("hudPct");
  var ticking = false;

  function updateProgress() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.max(0, Math.min(1, window.scrollY / max));
    hudFill.style.width = (progress * 100) + "%";
    hudPct.textContent = String(Math.round(progress * 100)).padStart(3, "0") + "%";
    navUp.disabled = progress <= 0.001;
    navDown.disabled = progress >= 0.999;
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(updateProgress);
  }, { passive: true });

  window.addEventListener("resize", updateProgress);
  updateProgress();

  function moveBetweenCards(direction) {
    var current = 0;
    var distance = Infinity;

    cards.forEach(function (card, index) {
      var topDistance = Math.abs(card.getBoundingClientRect().top);
      if (topDistance < distance) {
        distance = topDistance;
        current = index;
      }
    });

    var next = Math.max(0, Math.min(cards.length - 1, current + direction));
    cards[next].scrollIntoView();
  }

  navUp.addEventListener("click", function () { moveBetweenCards(-1); });
  navDown.addEventListener("click", function () { moveBetweenCards(1); });

  var accordion = document.getElementById("accordion");
  var slices = Array.prototype.slice.call(accordion.querySelectorAll(".slice"));
  var hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function setActiveSlice(target) {
    slices.forEach(function (slice) {
      var active = slice === target;
      slice.classList.toggle("active", active);
      slice.setAttribute("aria-expanded", active ? "true" : "false");
    });
  }

  slices.forEach(function (slice) {
    if (hoverCapable) {
      slice.addEventListener("mouseenter", function () { setActiveSlice(slice); });
      slice.addEventListener("focus", function () { setActiveSlice(slice); });
    }

    slice.addEventListener("click", function () {
      setActiveSlice(slice.classList.contains("active") && !hoverCapable ? null : slice);
    });
  });

  if (hoverCapable) {
    accordion.addEventListener("mouseleave", function () { setActiveSlice(null); });
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".matrix-tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".matrix-img"));
  var caption = document.getElementById("matrixCaption");
  var captions = {
    braden: "STUDENT 1 / BRADEN LEE",
    thien: "STUDENT 2 / THIEN NGUYEN"
  };

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-goto");
      tabs.forEach(function (item) {
        var active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach(function (panel) {
        panel.classList.toggle("active", panel.getAttribute("data-panel") === key);
      });
      caption.textContent = captions[key];
    });
  });
})();
