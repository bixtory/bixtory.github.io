"use strict";

(() => {
  const stage = document.querySelector(".book-stage");
  const pages = [...document.querySelectorAll("main > section, #closing")];
  const header = document.querySelector(".site-header");
  const art = document.createElement("div");
  art.className = "book-art";
  const archive = document.querySelector(".archive");
  const album = archive.querySelector(".album");
  const heroPrint = album.querySelector(".print");
  const heroPhoto = heroPrint.querySelector(".photo");
  const galleryControls = archive.querySelector(".archive-controls");
  const printHead = heroPrint.querySelector(".print-head");
  const band = document.querySelector(".brand-band");
  const sheet = document.querySelector(".darkroom-print");
  const field = document.querySelector("#experience-surface");
  const rearPrint = document.querySelector(".story-street");
  const comparison = document.querySelector(".proof-compare");
  const caption = sheet.querySelector("figcaption");
  const title = document.createElement("span");
  title.className = "sheet-title";
  caption.lastChild.replaceWith(title);
  caption.append(document.querySelector(".proof-caption"), comparison);
  field.insertBefore(document.querySelector(".proof-surface"), field.querySelector(".brush-cursor"));
  field.insertBefore(document.querySelector(".final-surface"), field.querySelector(".brush-cursor"));
  // 표지에서 보던 사진과 인화지를 계속 사용해야 스크롤을 되감아도 선택과 구도가 이어진다.
  const coverCaption = heroPrint.querySelector("figcaption");
  coverCaption.classList.add("cover-caption");
  caption.classList.add("scene-caption");
  sheet.append(coverCaption);
  field.querySelector(".fallback-photo").after(heroPhoto);
  sheet.prepend(printHead);
  heroPrint.replaceWith(sheet);
  sheet.classList.add("print");
  function showOtherPrint() {
    const streetSelected = heroPhoto.firstElementChild.hidden;
    stage.dataset.cover = streetSelected ? "street" : "window";
    rearPrint.querySelector(":scope > img").hidden = streetSelected;
    // 창가가 뒷장일 때부터 실제 닦기 표면을 그 종이에 둔다. 이후 전환은 두 종이의 위치만 바꾼다.
    if (streetSelected) {
      coverCaption.before(heroPhoto);
      rearPrint.append(field, caption);
    } else {
      coverCaption.before(field, caption);
      field.querySelector(".fallback-photo").after(heroPhoto);
    }
  }
  archive.addEventListener("archivechange", showOtherPrint);
  showOtherPrint();
  art.append(rearPrint, archive, band);
  stage.append(art);

  const captionText = ["", "창가에 머문 아침", "창가에 머문 아침", "", "한 장면씩, 나답게.", "Bixtory · Moment Archive"];
  let current = Math.max(0, pages.findIndex(page => "#" + page.id === location.hash));
  const clamp = value => Math.max(0, Math.min(1, value));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let turn = null;
  let frame = 0;
  let snapTimer = 0;
  let touch = null;
  let wheelEndDirection = 0;
  let lastWheelDirection = 0;
  let lastWheel = -Infinity;

  pages.forEach(page => {
    page.classList.add("book-page");
    page.tabIndex = -1;
  });

  function updateMenu() {
    header.querySelectorAll("nav a").forEach(link => {
      if (link.hash === "#" + pages[current].id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function layout(index) {
    stage.dataset.page = pages[index].id;
    pages.forEach((page, i) => page.classList.toggle("is-current", i === index));
  }

  function label(index) {
    if (stage.dataset.caption === pages[index].id) return;
    stage.dataset.caption = pages[index].id;
    pages.forEach((page, i) => page.classList.toggle("is-readable", i === index));
    title.textContent = captionText[index];
  }

  function lockInputs(busy) {
    stage.setAttribute("aria-busy", String(busy));
    stage.classList.toggle("is-turning", busy);
    pages.forEach((page, i) => { page.inert = busy || current !== i; });
    art.inert = busy;
    galleryControls.inert = busy || current !== 0;
    field.inert = busy || current !== 2;
    comparison.inert = busy || current !== 3;
    sheet.setAttribute("aria-hidden", String(busy));
    rearPrint.setAttribute("aria-hidden", String(busy || (current !== 1 && !(stage.dataset.cover === "street" && current >= 2))));
  }

  const paperGeometry = ["transform", "opacity", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"];
  const artwork = [
    [art, ["backgroundColor"]],
    [album, ["opacity", "transform"]], [sheet, paperGeometry], [rearPrint, paperGeometry],
    [heroPhoto, ["opacity", "filter"]], [printHead, ["height", "opacity"]],
    ...[...album.querySelectorAll(".back-print,.lime-sheet,.seal"), galleryControls, band]
      .map(element => [element, ["opacity"]]),
    ...[...field.querySelectorAll("canvas")].map(canvas => [canvas, ["opacity"]]),
    [caption, ["backgroundColor", "color"]]
  ];
  function appearance() {
    return artwork.map(([element, properties]) => {
      const style = getComputedStyle(element);
      return Object.fromEntries(properties.map(property => [property, style[property]]));
    });
  }

  // CSS에 정의된 양 끝의 구도를 읽는다. 중간 화면은 휠을 멈춘 동안 같은 시간에 고정한다.
  function buildTimeline(startAppearance) {
    layout(current);
    const from = startAppearance || appearance();
    layout(turn.to);
    const to = appearance();
    const still = reduced.matches || document.documentElement.classList.contains("photo-still");
    function track(element, keyframes) {
      const motion = element.animate(keyframes, { duration: 1000, fill: "both" });
      motion.pause();
      motion.currentTime = 0;
      turn.animations.push(motion);
    }
    const reverse = current === 2 && turn.to === 1;
    const uncoverWindow = stage.dataset.cover === "street" && (reverse || (current === 1 && turn.to === 2));
    artwork.forEach(([element], i) => {
      if (still) {
        delete from[i].transform;
        delete to[i].transform;
      }
      if (Object.keys(from[i]).some(property => from[i][property] !== to[i][property])) {
        let start = 0, end = 1;
        if (uncoverWindow) {
          if (element === album) end = .58;
          if (element === rearPrint) { start = .12; end = .82; }
          if (element.id === "sedimentCanvas") start = .62;
          if (reverse) [start, end] = [1-end, 1-start];
        }
        const frames = [from[i]];
        if (start > 0) frames.push({ ...from[i], offset: start });
        if (end < 1) frames.push({ ...to[i], offset: end });
        frames.push(to[i]);
        track(element, frames);
      }
    });
    track(caption, [{opacity: 1}, {opacity: 0, offset: .46},
      {opacity: 0, offset: .54}, {opacity: 1}]);
  }

  function begin(to, automatic = false, historyMode = "replace", startAppearance = null) {
    if (to === current || to < 0 || to >= pages.length) return false;
    turn = { to, automatic, historyMode, target: 0, progress: 0, lastTime: performance.now(), animations: [] };
    pages[to].scrollTop = 0;
    lockInputs(true);
    document.dispatchEvent(new Event("bookturn"));
    buildTimeline(startAppearance);
    label(current);
    return true;
  }

  function cancelTurn() {
    clearTimeout(snapTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    if (turn) {
      turn.animations.forEach(animation => animation.cancel());
      turn = null;
    }
  }

  function settle(index, historyMode = "replace", focusDestination = false) {
    cancelTurn();
    current = index;
    layout(index);
    label(index);
    lockInputs(false);
    updateMenu();
    const hash = "#" + pages[index].id;
    if (historyMode !== "restore" && location.hash !== hash) {
      history[historyMode === "push" ? "pushState" : "replaceState"](null, "", hash);
    }
    if (focusDestination || (!menuOpen() && !header.contains(document.activeElement))) {
      pages[index].focus({ preventScroll: true });
    }
  }

  function paint(progress) {
    turn.progress = progress;
    turn.animations.forEach(animation => { animation.currentTime = progress * 1000; });
    label(progress < .5 ? current : turn.to);
  }

  function draw(now) {
    frame = 0;
    const remaining = turn.target - turn.progress;
    const elapsed = Math.max(0, now - turn.lastTime);
    turn.lastTime = now;
    let value;
    if (turn.automatic) {
      const t = clamp((now - turn.started) / turn.duration);
      value = t === 1 ? turn.target : turn.origin + (turn.target-turn.origin) * t*t*(3-2*t);
    } else {
      const follow = 1 - Math.exp(-elapsed / 36);
      value = Math.abs(remaining) < .001 ? turn.target : turn.progress + remaining * follow;
    }
    paint(value);
    if (value !== turn.target) frame = requestAnimationFrame(draw);
    else if (value === 1 || value === 0) {
      const menuSelection = turn.historyMode === "push";
      const focusPage = menuSelection && !menuOpen() && document.activeElement === turn.focusOwner;
      settle(value === 1 ? turn.to : current, value === 0 && !menuSelection ? "restore" : turn.historyMode, focusPage);
    }
  }

  function aim(value) {
    turn.target = clamp(value);
    if (turn.automatic) {
      turn.origin = turn.progress;
      turn.started = performance.now();
      turn.duration = 180 + 480 * Math.abs(turn.target - turn.origin);
    }
    if (!frame) {
      turn.lastTime = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }

  function go(index, historyMode = "replace") {
    if (turn || !begin(index, true, historyMode)) return;
    if (reduced.matches || document.documentElement.classList.contains("photo-still")) settle(index, historyMode);
    else aim(1);
  }

  function navigate(index) {
    clearTimeout(snapTimer);
    touch = null;
    wheelEndDirection = lastWheelDirection;
    pages[index].scrollTop = 0;
    if ((!turn && index === current) || reduced.matches || document.documentElement.classList.contains("photo-still")) {
      document.dispatchEvent(new Event("bookturn"));
      settle(index, "push", true);
      return;
    }
    // 이미 넘기는 두 장 중 하나를 골랐으면 현재 프레임에서 그쪽 끝까지 이어 간다.
    if (turn && (index === current || index === turn.to)) {
      turn.automatic = true;
    } else {
      const startAppearance = turn ? appearance() : null;
      const visible = turn && turn.progress >= .5 ? turn.to : current;
      cancelTurn();
      current = visible;
      begin(index, true, "push", startAppearance);
    }
    turn.historyMode = "push";
    turn.focusOwner = document.activeElement;
    aim(index === current ? 0 : 1);
  }

  // 손을 놓은 뒤 양 끝의 13%에서만 가까운 장면으로 끌어당긴다. 가운데 구도는 계속 유지한다.
  function snapAtRest() {
    if (!turn || turn.automatic || (turn.target > .13 && turn.target < .87)) return;
    const endpoint = turn.target < .5 ? 0 : 1;
    if (endpoint === 1) wheelEndDirection = lastWheelDirection;
    turn.snapping = true;
    aim(endpoint);
  }

  function scrub(amount) {
    clearTimeout(snapTimer);
    const direction = Math.sign(amount);
    if (!direction || turn?.automatic) return false;
    if (!turn && !begin(current + direction)) return false;
    const position = turn.snapping ? turn.progress : turn.target;
    turn.snapping = false;
    aim(position + amount * Math.sign(turn.to - current));
    return turn.target === 0 || turn.target === 1;
  }

  document.documentElement.classList.add("book-ready");
  layout(current);
  label(current);
  lockInputs(false);
  updateMenu();
  window.addEventListener("hashchange", () => {
    const index = pages.findIndex(page => "#" + page.id === location.hash);
    settle(Math.max(0, index), "restore");
  });
  // 회전이나 창 크기 변경 뒤에도 같은 중간 위치에서 새 화면 크기의 사진 좌표를 사용한다.
  new ResizeObserver(() => {
    if (!turn) return;
    turn.animations.forEach(animation => animation.cancel());
    turn.animations.length = 0;
    buildTimeline();
    paint(turn.progress);
  }).observe(stage);

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash === "#main") {
      event.preventDefault();
      settle(turn && turn.progress >= .5 ? turn.to : current, "replace", true);
      return;
    }
    const index = pages.findIndex(page => "#" + page.id === link.hash);
    if (index < 0) return;
    event.preventDefault();
    if (header.contains(link)) {
      navigate(index);
    } else if (!turn) go(index, "push");
  });

  function canReadMore(target, direction) {
    const page = pages[current];
    if (turn || !page.contains(target)) return false;
    return direction < 0 ? page.scrollTop > 1 : page.scrollHeight - page.clientHeight - page.scrollTop > 1;
  }

  function menuOpen() {
    return document.querySelector(".menu-toggle").getAttribute("aria-expanded") === "true";
  }

  window.addEventListener("wheel", event => {
    if (event.ctrlKey || menuOpen() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (canReadMore(event.target, delta)) return;
    event.preventDefault();
    const direction = Math.sign(delta);
    const now = performance.now();
    lastWheelDirection = direction;
    if (now - lastWheel > 170 || wheelEndDirection !== direction) wheelEndDirection = 0;
    lastWheel = now;
    if (wheelEndDirection) return;
    const distance = Math.max(460, Math.min(800, stage.clientHeight * .78));
    if (scrub(direction * Math.min(.32, Math.abs(delta) / distance))) wheelEndDirection = direction;
    if (turn && !turn.automatic) snapTimer = setTimeout(snapAtRest, 135);
  }, { passive: false });

  document.addEventListener("keydown", event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (turn && event.key === "Tab" && document.activeElement === document.body && !event.shiftKey) {
      // 본문이 잠기면서 초점을 잃은 경우 첫 Tab이 헤더에서 탐색을 이어받는다.
      event.preventDefault();
      header.querySelector(".wordmark").focus({ preventScroll: true });
      return;
    }
    if (menuOpen() || event.key === "Tab" || event.key === "Escape") return;
    if (event.target.closest("header, .skip-link") && ["Enter", " "].includes(event.key)) return;
    const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, " ": event.shiftKey ? -1 : 1 };
    const step = keys[event.key];
    if (turn) {
      if (!step && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (step && !turn.automatic && !event.repeat) {
        aim(step === Math.sign(turn.to-current) ? 1 : 0);
      }
      return;
    }
    if (event.target.closest("input,select,textarea,[contenteditable=true]")) return;
    if (event.target.closest("#experience-surface") && event.key.startsWith("Arrow")) return;
    if (event.key === " " && event.target.closest("button,a,summary")) return;
    if (step && canReadMore(event.target, step)) return;
    if (!step && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    if (!event.repeat) go(step ? current + step : event.key === "Home" ? 0 : pages.length - 1);
  }, true);

  stage.addEventListener("touchstart", event => {
    touch = null;
    if (turn?.automatic || menuOpen() || event.touches.length !== 1 || event.target.closest("input")) return;
    clearTimeout(snapTimer);
    const point = event.touches[0];
    touch = { x: point.clientX, y: point.clientY, lastY: point.clientY, axis: "", ended: 0,
      more: canReadMore(event.target, 1), less: canReadMore(event.target, -1) };
  }, { passive: true });
  stage.addEventListener("touchmove", event => {
    if (!touch || event.touches.length !== 1) return;
    const point = event.touches[0];
    if (!touch.axis) {
      const dx = point.clientX - touch.x, dy = touch.y - point.clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
      touch.axis = Math.abs(dy) > Math.abs(dx) ? "scroll" : "brush";
      if (touch.axis === "scroll" && (dy > 0 ? touch.more : touch.less)) touch.axis = "read";
    }
    if (touch.axis !== "scroll") return;
    if (event.cancelable) event.preventDefault();
    const delta = touch.lastY - point.clientY;
    touch.lastY = point.clientY;
    if (touch.ended && touch.ended === Math.sign(delta)) return;
    touch.ended = scrub(delta / Math.max(220, Math.min(420, stage.clientHeight * .48))) ? Math.sign(delta) : 0;
  }, { passive: false });
  for (const type of ["touchend", "touchcancel"]) {
    stage.addEventListener(type, () => {
      if (touch?.axis === "scroll") snapAtRest();
      touch = null;
    }, { passive: true });
  }
})();
