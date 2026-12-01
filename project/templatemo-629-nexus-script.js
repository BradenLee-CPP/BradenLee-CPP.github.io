/*
  Nexus System Template
  https://templatemo.com/tm-629-nexus-system
*/

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cards = Array.prototype.slice.call(document.querySelectorAll(".zcard"));
  var hudFill = document.getElementById("hudFill");
  var hudPct = document.getElementById("hudPct");
  var navUp = document.getElementById("navUp");
  var navDown = document.getElementById("navDown");

  var vh = window.innerHeight;
  var ticking = false;

  if (document.documentElement.classList.contains("low-resource")) {
    var lowSlices = Array.prototype.slice.call(
      document.querySelectorAll(".slice")
    );
    var lowTabs = Array.prototype.slice.call(
      document.querySelectorAll(".matrix-tab")
    );
    var lowPanels = Array.prototype.slice.call(
      document.querySelectorAll(".matrix-img")
    );
    var lowCaption = document.getElementById("matrixCaption");
    var lowCaptions = {
      braden: "STUDENT 1 / BRADEN LEE",
      thien: "STUDENT 2 / THIEN NGUYEN"
    };

    lowSlices.forEach(function (slice) {
      slice.addEventListener("click", function () {
        var active = !slice.classList.contains("active");
        lowSlices.forEach(function (item) {
          var selected = item === slice && active;
          item.classList.toggle("active", selected);
          item.setAttribute("aria-expanded", selected ? "true" : "false");
        });
      });
    });

    lowTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-goto");
        lowTabs.forEach(function (item) {
          var selected = item === tab;
          item.classList.toggle("active", selected);
          item.setAttribute("aria-selected", selected ? "true" : "false");
        });
        lowPanels.forEach(function (panel) {
          panel.classList.toggle("active", panel.getAttribute("data-panel") === key);
        });
        if (lowCaption) {
          lowCaption.textContent = lowCaptions[key];
        }
      });
    });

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
    return;
  }

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  /* the z-depth escalator engine */
  function renderEngine() {
    var y = window.scrollY || window.pageYOffset || 0;
    var i, entry, recede, scale, ty;

    for (i = 0; i < cards.length; i++) {
      entry = i === 0 ? 1 : clamp01((y - (i - 1) * vh) / vh);
      recede = i === cards.length - 1 ? 0 : clamp01((y - i * vh) / vh);
      scale = 1 - 0.1 * recede;
      ty = (1 - entry) * 100;
      cards[i].style.transform = "translateY(" + ty + "%) scale(" + scale + ")";
      cards[i].style.opacity = String(1 - 0.6 * recede);
    }
  }

  /* hud scroll progress, works in both engine and static modes */
  function renderProgress() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var p = clamp01((window.scrollY || window.pageYOffset || 0) / max);
    hudFill.style.width = (p * 100) + "%";
    hudPct.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
    navUp.disabled = p <= 0.001;
    navDown.disabled = p >= 0.999;
  }

  function onFrame() {
    if (!reduceMotion) { renderEngine(); }
    renderProgress();
    ticking = false;
  }

  function requestRender() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onFrame);
    }
  }

  window.addEventListener("scroll", requestRender, { passive: true });

  window.addEventListener("resize", function () {
    vh = window.innerHeight;
    requestRender();
  });

  /* fallback render for iframe previews where scroll may never fire */
  setTimeout(requestRender, 3000);
  requestRender();

  /* up and down arrow nav: snaps to exact card boundaries */
  function gotoCard(index) {
    var i = Math.max(0, Math.min(cards.length - 1, index));
    var top;

    if (reduceMotion) {
      top = cards[i].getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      window.scrollTo(0, top);
    } else {
      window.scrollTo({ top: i * vh, behavior: "smooth" });
    }
  }

  navUp.addEventListener("click", function () {
    var y = window.scrollY || window.pageYOffset || 0;
    gotoCard(Math.ceil(y / vh - 0.001) - 1);
  });

  navDown.addEventListener("click", function () {
    var y = window.scrollY || window.pageYOffset || 0;
    gotoCard(Math.floor(y / vh + 0.001) + 1);
  });

  /* kinetic accordion: hover on fine pointers, tap or click everywhere */
  var accordion = document.getElementById("accordion");
  var slices = Array.prototype.slice.call(accordion.querySelectorAll(".slice"));
  var hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function setActiveSlice(target) {
    slices.forEach(function (s) {
      var on = s === target;
      s.classList.toggle("active", on);
      s.setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  slices.forEach(function (slice) {
    if (hoverCapable) {
      slice.addEventListener("mouseenter", function () { setActiveSlice(slice); });
      slice.addEventListener("focus", function () { setActiveSlice(slice); });
    }
    slice.addEventListener("click", function () {
      if (slice.classList.contains("active") && !hoverCapable) {
        setActiveSlice(null);
      } else {
        setActiveSlice(slice);
      }
    });
  });

  if (hoverCapable) {
    accordion.addEventListener("mouseleave", function () { setActiveSlice(null); });
  }

  /* matrix tabs with data-goto switching */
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

      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });

      panels.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-panel") === key);
      });

      if (caption) {
        caption.textContent = captions[key];
      }
    });
  });

  var heroCard = document.querySelector(".card-hero");
  var decorations = heroCard ? Array.prototype.slice.call(heroCard.querySelectorAll(".college-decor")) : [];
  var heroLogo = heroCard ? heroCard.querySelector(".hero-title") : null;
  var cursorFollower = document.querySelector(".college-cursor-follow");

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function getDecorationBaseSize(item) {
    var styles = window.getComputedStyle(item);
    return {
      width: parseFloat(styles.getPropertyValue("--decor-base-width")) || item.offsetWidth,
      height: parseFloat(styles.getPropertyValue("--decor-base-height")) || item.offsetHeight
    };
  }

  function setDecorationZoomScale(item, scale) {
    var size = getDecorationBaseSize(item);
    var width = size.width * scale;
    var height = size.height * scale;
    var styles = window.getComputedStyle(item);
    var padding = parseFloat(styles.getPropertyValue("--decor-base-padding")) || 4;
    var borderWidth = parseFloat(styles.getPropertyValue("--decor-base-border-width")) || 1;

    item.style.setProperty("--decor-zoom-scale", scale.toFixed(2));
    item.style.setProperty("--decor-zoom-width", width + "px");
    item.style.setProperty("--decor-zoom-height", height + "px");
    item.style.setProperty("--decor-zoom-padding", padding * scale + "px");
    item.style.setProperty("--decor-zoom-border-width", borderWidth * scale + "px");
    item.style.setProperty("--decor-zoom-offset-x", (size.width - width) / 2 + "px");
    item.style.setProperty("--decor-zoom-offset-y", (size.height - height) / 2 + "px");
  }

  function configureDecorationImageSize(item) {
    var image = item.querySelector("img");
    if (!image) { return; }

    var imageWidth = image.naturalWidth || parseFloat(image.getAttribute("width"));
    var imageHeight = image.naturalHeight || parseFloat(image.getAttribute("height"));
    if (!imageWidth || !imageHeight) { return; }

    var itemStyles = window.getComputedStyle(item);
    var width = parseFloat(itemStyles.getPropertyValue("--decor-base-width")) || 87;
    var horizontalSpace =
      parseFloat(itemStyles.paddingLeft) +
      parseFloat(itemStyles.paddingRight) +
      parseFloat(itemStyles.borderLeftWidth) +
      parseFloat(itemStyles.borderRightWidth);
    var verticalSpace =
      parseFloat(itemStyles.paddingTop) +
      parseFloat(itemStyles.paddingBottom) +
      parseFloat(itemStyles.borderTopWidth) +
      parseFloat(itemStyles.borderBottomWidth);
    var imageContentWidth = width - horizontalSpace;
    var height = imageContentWidth * imageHeight / imageWidth + verticalSpace;

    item.style.setProperty("--decor-base-height", height + "px");
  }

  function raiseDecoration(item) {
    decorations.forEach(function (decoration, index) {
      decoration.style.zIndex = String(12 + index);
    });
    item.style.zIndex = String(12 + decorations.length);
  }

  function isInsideDecorationArea(item, clientX, clientY, expansion) {
    var cardRect = heroCard.getBoundingClientRect();
    var scaleX = cardRect.width / heroCard.offsetWidth || 1;
    var scaleY = cardRect.height / heroCard.offsetHeight || 1;
    var left = cardRect.left + item.offsetLeft * scaleX;
    var top = cardRect.top + item.offsetTop * scaleY;
    var size = getDecorationBaseSize(item);
    var width = size.width * scaleX;
    var height = size.height * scaleY;
    var extraX = width * expansion;
    var extraY = height * expansion;

    return clientX >= left - extraX &&
      clientX <= left + width + extraX &&
      clientY >= top - extraY &&
      clientY <= top + height + extraY;
  }

  function getHeroLogoBounds() {
    if (!heroLogo) { return null; }

    var cardRect = heroCard.getBoundingClientRect();
    var scaleX = cardRect.width / heroCard.offsetWidth || 1;
    var scaleY = cardRect.height / heroCard.offsetHeight || 1;
    var logoRect = heroLogo.getBoundingClientRect();

    return {
      left: (logoRect.left - cardRect.left) / scaleX,
      top: (logoRect.top - cardRect.top) / scaleY,
      right: (logoRect.right - cardRect.left) / scaleX,
      bottom: (logoRect.bottom - cardRect.top) / scaleY
    };
  }

  function getHeroTextBounds() {
    return Array.prototype.slice.call(
      heroCard.querySelectorAll(".hero-eyebrow, .hero-title, .hero-sub")
    ).map(function (text) {
      var cardRect = heroCard.getBoundingClientRect();
      var scaleX = cardRect.width / heroCard.offsetWidth || 1;
      var scaleY = cardRect.height / heroCard.offsetHeight || 1;
      var rect = text.getBoundingClientRect();

      return {
        left: (rect.left - cardRect.left) / scaleX,
        top: (rect.top - cardRect.top) / scaleY,
        right: (rect.right - cardRect.left) / scaleX,
        bottom: (rect.bottom - cardRect.top) / scaleY
      };
    });
  }

  function canPlaceDecoration(item, left, top, scale) {
    var size = getDecorationBaseSize(item);
    var width = size.width;
    var height = size.height;
    var extraX = (scale - 1) * width / 2;
    var extraY = (scale - 1) * height / 2;

    if (left - extraX < 0 || top - extraY < 0 ||
        left + width + extraX > heroCard.offsetWidth ||
        top + height + extraY > heroCard.offsetHeight) {
      return false;
    }

    if (!heroLogo) { return true; }

    var logo = getHeroLogoBounds();
    var decoration = {
      left: left - extraX,
      top: top - extraY,
      right: left + width + extraX,
      bottom: top + height + extraY
    };
    var clearance = 6;
    var avoidsLogo = decoration.right <= logo.left - clearance ||
      decoration.left >= logo.right + clearance ||
      decoration.bottom <= logo.top - clearance ||
      decoration.top >= logo.bottom + clearance;

    if (!avoidsLogo) { return false; }

    return !getHeroTextBounds().some(function (text) {
      return decoration.left >= text.left &&
        decoration.top >= text.top &&
        decoration.right <= text.right &&
        decoration.bottom <= text.bottom;
    });
  }

  function getDecorationScale(item) {
    if (!item.classList.contains("is-zoomed")) { return 1; }
    return parseFloat(item.style.getPropertyValue("--decor-zoom-scale")) || 3;
  }

  function getAvailableZoomScale(item, left, top) {
    if (!canPlaceDecoration(item, left, top, 1)) { return 1; }

    var low = 1;
    var high = 3;
    var attempt;

    if (canPlaceDecoration(item, left, top, high)) { return high; }

    for (attempt = 0; attempt < 8; attempt++) {
      var middle = (low + high) / 2;
      if (canPlaceDecoration(item, left, top, middle)) {
        low = middle;
      } else {
        high = middle;
      }
    }

    return low;
  }

  function moveDecoration(item, left, top) {
    var scale = getDecorationScale(item);
    var size = getDecorationBaseSize(item);
    var extraX = (scale - 1) * size.width / 2;
    var extraY = (scale - 1) * size.height / 2;
    var minLeft = extraX;
    var minTop = extraY;
    var maxLeft = heroCard.offsetWidth - size.width - extraX;
    var maxTop = heroCard.offsetHeight - size.height - extraY;

    if (maxLeft < minLeft || maxTop < minTop) { return false; }

    item.style.left = clamp(left, minLeft, maxLeft) + "px";
    item.style.top = clamp(top, minTop, maxTop) + "px";
    return true;
  }

  function findSafeDecorationPosition(item) {
    var originalLeft = item.offsetLeft;
    var originalTop = item.offsetTop;
    var startingScale = getDecorationScale(item);
    var size = getDecorationBaseSize(item);
    var obstacles = [];
    var logo = getHeroLogoBounds();

    if (logo) { obstacles.push(logo); }
    obstacles = obstacles.concat(getHeroTextBounds());

    for (var scaleStep = 0; scaleStep <= 20; scaleStep++) {
      var scale = Math.max(1, startingScale - scaleStep * 0.1);
      var extraX = (scale - 1) * size.width / 2;
      var extraY = (scale - 1) * size.height / 2;
      var minLeft = extraX;
      var minTop = extraY;
      var maxLeft = heroCard.offsetWidth - size.width - extraX;
      var maxTop = heroCard.offsetHeight - size.height - extraY;

      if (maxLeft < minLeft || maxTop < minTop) { continue; }

      var baseLeft = clamp(originalLeft, minLeft, maxLeft);
      var baseTop = clamp(originalTop, minTop, maxTop);
      var bestPosition = null;
      var bestDistance = Infinity;

      function considerPosition(left, top) {
        left = clamp(left, minLeft, maxLeft);
        top = clamp(top, minTop, maxTop);
        if (!canPlaceDecoration(item, left, top, scale)) { return; }

        var distance = Math.pow(left - originalLeft, 2) + Math.pow(top - originalTop, 2);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestPosition = { left: left, top: top, scale: scale };
        }
      }

      considerPosition(baseLeft, baseTop);
      obstacles.forEach(function (obstacle) {
        var clearance = 8;
        considerPosition(
          obstacle.left - size.width - extraX - clearance,
          baseTop
        );
        considerPosition(
          obstacle.right + extraX + clearance,
          baseTop
        );
        considerPosition(
          baseLeft,
          obstacle.top - size.height - extraY - clearance
        );
        considerPosition(
          baseLeft,
          obstacle.bottom + extraY + clearance
        );
      });

      if (bestPosition) { return bestPosition; }
      if (scale === 1) { break; }
    }

    var minGridLeft = 0;
    var minGridTop = 0;
    var maxGridLeft = heroCard.offsetWidth - size.width;
    var maxGridTop = heroCard.offsetHeight - size.height;

    for (var gridTop = minGridTop; gridTop <= maxGridTop; gridTop += 12) {
      for (var gridLeft = minGridLeft; gridLeft <= maxGridLeft; gridLeft += 12) {
        if (canPlaceDecoration(item, gridLeft, gridTop, 1)) {
          return { left: gridLeft, top: gridTop, scale: 1 };
        }
      }
    }

    return null;
  }

  function positionDecorations() {
    decorations.forEach(function (item) {
      item.classList.add("is-dragging");
      item.classList.remove("is-zoomed");
      item.classList.remove("is-positioned");
      configureDecorationImageSize(item);
    });

    var cardRect = heroCard.getBoundingClientRect();
    var scaleX = cardRect.width / heroCard.offsetWidth || 1;
    var scaleY = cardRect.height / heroCard.offsetHeight || 1;
    var navbar = document.querySelector(".navbar");
    var hud = document.querySelector(".hud");
    var stage = heroCard.querySelector(".hero-stage");
    var navBottom = navbar ? navbar.getBoundingClientRect().bottom : 0;
    var hudTop = hud ? hud.getBoundingClientRect().top : window.innerHeight;
    var minTop = Math.max(12, (navBottom - cardRect.top) / scaleY + 12);
    var maxBottom = Math.min(
      heroCard.offsetHeight - 12,
      (hudTop - cardRect.top) / scaleY - 12
    );
    var stageRect = stage.getBoundingClientRect();
    var stageBounds = {
      left: (stageRect.left - cardRect.left) / scaleX - 20,
      top: (stageRect.top - cardRect.top) / scaleY - 20,
      right: (stageRect.right - cardRect.left) / scaleX + 20,
      bottom: (stageRect.bottom - cardRect.top) / scaleY + 20
    };
    var placed = [];

    decorations.forEach(function (item, index) {
      var size = getDecorationBaseSize(item);
      var width = size.width;
      var height = size.height;
      var maxLeft = Math.max(12, heroCard.offsetWidth - width - 12);
      var maxTop = Math.max(minTop, maxBottom - height);
      var left = 12;
      var top = minTop;
      var found = false;
      var attempt;

      for (attempt = 0; attempt < 80; attempt++) {
        left = 12 + Math.random() * Math.max(0, maxLeft - 12);
        top = minTop + Math.random() * Math.max(0, maxTop - minTop);

        var overlapsStage = !(
          left + width < stageBounds.left ||
          left > stageBounds.right ||
          top + height < stageBounds.top ||
          top > stageBounds.bottom
        );
        var overlapsDecoration = placed.some(function (other) {
          return !(
            left + width + 12 < other.left ||
            left > other.left + other.width + 12 ||
            top + height + 12 < other.top ||
            top > other.top + other.height + 12
          );
        });

        if (!overlapsStage && !overlapsDecoration &&
            canPlaceDecoration(item, left, top, 1)) {
          found = true;
          break;
        }
      }

      if (!found) {
        var fallbackLeft;
        var fallbackTop;

        for (fallbackTop = minTop; fallbackTop <= maxTop && !found; fallbackTop += 12) {
          for (fallbackLeft = 12; fallbackLeft <= maxLeft; fallbackLeft += 12) {
            var overlapsPlaced = placed.some(function (other) {
              return !(
                fallbackLeft + width + 12 < other.left ||
                fallbackLeft > other.left + other.width + 12 ||
                fallbackTop + height + 12 < other.top ||
                fallbackTop > other.top + other.height + 12
              );
            });

            if (!overlapsPlaced && canPlaceDecoration(item, fallbackLeft, fallbackTop, 1)) {
              left = fallbackLeft;
              top = fallbackTop;
              found = true;
              break;
            }
          }
        }
      }

      if (found) {
        item.style.left = left + "px";
        item.style.top = top + "px";
        item.style.zIndex = String(12 + index);
        item.classList.add("is-positioned");
        placed.push({ left: left, top: top, width: width, height: height });
      }
    });

    window.requestAnimationFrame(function () {
      decorations.forEach(function (item) {
        item.classList.remove("is-dragging");
      });
    });
  }

  decorations.forEach(function (item) {
    var image = item.querySelector("img");
    var activePointerId = null;
    var dragOffsetX = 0;
    var dragOffsetY = 0;
    var settleTimer;

    function settleDecoration() {
      var destination = findSafeDecorationPosition(item);
      if (!destination) { return; }

      window.clearTimeout(settleTimer);
      item.classList.add("is-settling");
      setDecorationZoomScale(item, destination.scale);
      item.classList.toggle("is-zoomed", destination.scale > 1.05);
      item.style.left = destination.left + "px";
      item.style.top = destination.top + "px";
      settleTimer = window.setTimeout(function () {
        item.classList.remove("is-settling");
      }, 500);
    }

    if (image) {
      if (image.complete && image.naturalWidth > 0) {
        item.classList.add("has-image");
      } else {
        image.addEventListener("load", function () {
          item.classList.add("has-image");
        });
      }
    }

    item.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "touch" || activePointerId !== null) { return; }
      var zoomScale = getAvailableZoomScale(item, item.offsetLeft, item.offsetTop);
      if (zoomScale <= 1.05) { return; }
      setDecorationZoomScale(item, zoomScale);
      item.classList.add("is-zoomed");
      raiseDecoration(item);
    });

    document.addEventListener("pointermove", function (event) {
      if (activePointerId !== null || !item.classList.contains("is-zoomed")) { return; }
      if (!isInsideDecorationArea(item, event.clientX, event.clientY, 0.7)) {
        item.classList.remove("is-zoomed");
      }
    }, { passive: true });

    item.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) { return; }

      var itemRect = item.getBoundingClientRect();
      var cardRect = heroCard.getBoundingClientRect();
      var cardScaleX = cardRect.width / heroCard.offsetWidth || 1;
      var cardScaleY = cardRect.height / heroCard.offsetHeight || 1;
      var size = getDecorationBaseSize(item);
      var renderedScaleX = itemRect.width / (size.width * cardScaleX) || 1;
      var renderedScaleY = itemRect.height / (size.height * cardScaleY) || 1;
      var left = (itemRect.left - cardRect.left) / cardScaleX +
        (renderedScaleX - 1) * size.width / 2;
      var top = (itemRect.top - cardRect.top) / cardScaleY +
        (renderedScaleY - 1) * size.height / 2;

      event.preventDefault();
      window.clearTimeout(settleTimer);
      item.classList.add("is-dragging");
      item.classList.remove("is-settling");
      if (item.classList.contains("is-zoomed")) {
        setDecorationZoomScale(item, (renderedScaleX + renderedScaleY) / 2);
      }
      item.style.left = left + "px";
      item.style.top = top + "px";
      activePointerId = event.pointerId;
      dragOffsetX = clamp((event.clientX - itemRect.left) / itemRect.width, 0, 1) * size.width;
      dragOffsetY = clamp((event.clientY - itemRect.top) / itemRect.height, 0, 1) * size.height;
      raiseDecoration(item);
      item.setPointerCapture(event.pointerId);
    });

    item.addEventListener("pointermove", function (event) {
      if (event.pointerId !== activePointerId) { return; }

      var cardRect = heroCard.getBoundingClientRect();
      var scaleX = cardRect.width / heroCard.offsetWidth || 1;
      var scaleY = cardRect.height / heroCard.offsetHeight || 1;
      var left = (event.clientX - cardRect.left) / scaleX - dragOffsetX;
      var top = (event.clientY - cardRect.top) / scaleY - dragOffsetY;

      moveDecoration(item, left, top);
    });

    function finishDrag(event) {
      if (event.pointerId !== activePointerId) { return; }
      activePointerId = null;
      item.classList.remove("is-dragging");
      if (item.hasPointerCapture(event.pointerId)) {
        item.releasePointerCapture(event.pointerId);
      }
      settleDecoration();
    }

    item.addEventListener("pointerup", finishDrag);
    item.addEventListener("pointercancel", finishDrag);
    item.addEventListener("keydown", function (event) {
      var distance = event.shiftKey ? 20 : 8;
      var left = item.offsetLeft;
      var top = item.offsetTop;

      if (event.key === "ArrowLeft") { left -= distance; }
      else if (event.key === "ArrowRight") { left += distance; }
      else if (event.key === "ArrowUp") { top -= distance; }
      else if (event.key === "ArrowDown") { top += distance; }
      else { return; }

      event.preventDefault();
      if (moveDecoration(item, left, top)) {
        raiseDecoration(item);
      }
    });
    item.addEventListener("keyup", function (event) {
      if (/^Arrow(Left|Right|Up|Down)$/.test(event.key)) {
        settleDecoration();
      }
    });
  });

  if (decorations.length) {
    positionDecorations();
    var decorationResizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(decorationResizeTimer);
      decorationResizeTimer = window.setTimeout(positionDecorations, 120);
    });
  }

  if (cursorFollower && !window.matchMedia("(hover: none)").matches) {
    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") {
        cursorFollower.classList.remove("is-visible");
        return;
      }

      var left = clamp(event.clientX + 12, 0, window.innerWidth - cursorFollower.offsetWidth);
      var top = clamp(event.clientY + 12, 0, window.innerHeight - cursorFollower.offsetHeight);
      cursorFollower.style.transform = "translate3d(" + left + "px, " + top + "px, 0)";
      cursorFollower.classList.add("is-visible");
    }, { passive: true });

    window.addEventListener("blur", function () {
      cursorFollower.classList.remove("is-visible");
    });
  }

  var hamburgerButton = document.querySelector(".hamburger-button");
  var mobileMenu = document.querySelector(".mobile-menu");

  if (hamburgerButton && mobileMenu) {
    hamburgerButton.addEventListener("click", function () {
      mobileMenu.classList.toggle("active");
    });
  }
})();
