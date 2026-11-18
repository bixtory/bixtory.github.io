"use strict";

(() => {
  const archive = document.querySelector(".archive");
  const album = archive.querySelector(".album");
  const images = [...album.querySelectorAll(".photo img")];
  const titles = ["창가에 머문 아침", "비가 지난 골목"];
  const controls = archive.querySelector(".archive-controls");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let transition;
  let touchStart;

  function turnPage(step) {
    if (controls.inert) return;
    active = (active + step + images.length) % images.length;
    images.forEach((image, index) => { image.hidden = index !== active; });
    const number = String(active + 1).padStart(2, "0");
    album.querySelector(".print-number").textContent = "FIG. " + number;
    album.querySelector(".print-title").textContent = titles[active];
    const count = controls.querySelector("output");
    count.firstChild.textContent = number + " / 02";
    count.querySelector(".sr-only").textContent = " " + titles[active];
    archive.dispatchEvent(new Event("archivechange"));
    transition?.cancel();
    if (!reducedMotion.matches) {
      transition = album.querySelector(".print").animate([
        { transform: `translateX(${step * 12}px) rotate(${step * 5}deg)` },
        { transform: "none" }
      ], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
  }

  controls.hidden = false;
  controls.addEventListener("click", event => {
    const button = event.target.closest("button[data-step]");
    if (button) turnPage(Number(button.dataset.step));
  });
  album.addEventListener("touchstart", event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  album.addEventListener("touchend", event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      turnPage(dx < 0 ? 1 : -1);
    }
    touchStart = null;
  });
  album.addEventListener("touchcancel", () => { touchStart = null; });
})();

(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#site-navigation");
  const narrowScreen = window.matchMedia("(max-width: 760px)");

  function setMenu(open, returnFocus = false) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.querySelector(".menu-label").textContent = open ? "닫기" : "메뉴";
    navigation.hidden = narrowScreen.matches && !open;
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    setMenu(false);
    if (document.documentElement.classList.contains("book-ready")) return;
    const destination = document.querySelector(link.hash);
    destination.setAttribute("tabindex", "-1");
    destination.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (menuToggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
  });

  narrowScreen.addEventListener("change", () => setMenu(false));
  setMenu(false);
})();


(() => {
  const source = document.querySelector(".story-window img");
  const field = document.querySelector("#experience-surface");
  const scene = document.querySelector("#sedimentCanvas");
  const proof = document.querySelector(".proof-surface");
  const comparison = document.querySelector(".proof-compare");
  const split = comparison.querySelector("input");
  const final = document.querySelector(".final-surface");
  const cursor = field.querySelector(".brush-cursor");
  const controls = document.querySelector(".experience-controls");
  const motion = document.querySelector("#motion-toggle");
  const status = document.querySelector("#scene-status");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let touchStart = null;
  let previous = null;
  let keyPoint = { x: .5, y: .5 };
  let marked = false;
  let view = document.querySelector(".principle-list details[open]").dataset.view;
  let ready = false;
  let pending = 0;
  let grainFrame = 0;
  let lastGrain = 0;
  const grains = [];
  const width = Number(source.getAttribute("width"));
  const height = Math.round(width * Number(source.getAttribute("height")) / Number(source.getAttribute("width")));
  function sheet() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  const screen = sheet();
  const mask = sheet();
  const detail = sheet();
  const record = sheet();
  const cyanotype = sheet();
  const brush = mask.getContext("2d");
  const captions = { original: "처음의 창가", compare: "왼쪽은 원본 · 오른쪽은 쌓인 흔적",
    record: "창가에 남은 빛", marks: "직접 남긴 흔적" };
  function copy(canvas, layer) {
    canvas.getContext("2d").drawImage(layer, 0, 0, width, height);
  }

  // 사진의 밝기와 방사형 스크린을 합친 뒤 대비를 높인다. 원본의 창틀과 빗방울 위치가 그대로 망점의 농도가 된다.
  // 픽셀을 읽어내지 않아 파일로 직접 열 때도 같은 사진을 이용할 수 있다.
  function expose() {
    const tile = document.createElement("canvas");
    const pitch = 7;
    tile.width = tile.height = pitch;
    const tc = tile.getContext("2d");
    const center = pitch / 2;
    const radial = tc.createRadialGradient(center, center, 0, center, center, center * Math.SQRT2);
    radial.addColorStop(0,"black");
    radial.addColorStop(1,"white");
    tc.fillStyle = radial;
    tc.fillRect(0,0,pitch,pitch);
    const negative = sheet();
    const nc = negative.getContext("2d");
    nc.filter = "grayscale(1) blur(1.4px)";
    nc.drawImage(source,0,0,width,height);
    nc.filter = "none";
    nc.globalAlpha = .5;
    nc.fillStyle = nc.createPattern(tile,"repeat");
    nc.fillRect(0,0,width,height);
    const sc = screen.getContext("2d");
    sc.filter = "contrast(6)";
    copy(screen,negative);
    sc.filter = "none";
    sc.globalCompositeOperation = "multiply";
    sc.fillStyle = "#dbeabf";
    sc.fillRect(0,0,width,height);
    sc.globalCompositeOperation = "screen";
    sc.fillStyle = "#213f9b";
    sc.fillRect(0,0,width,height);
    sc.globalCompositeOperation = "source-over";

    copy(cyanotype,source);
    const cc = cyanotype.getContext("2d");
    cc.globalCompositeOperation = "multiply";
    cc.fillStyle = "#a2bbfa";
    cc.fillRect(0,0,width,height);
    cc.globalCompositeOperation = "screen";
    cc.fillStyle = "#112967";
    cc.fillRect(0,0,width,height);
    cc.globalCompositeOperation = "source-over";
    // 중간 명암을 조금 남겨 화면이 커져도 망점 사이에서 창틀과 유리의 결을 따라갈 수 있게 한다.
    sc.globalAlpha = .60;
    copy(screen,cyanotype);
    sc.globalAlpha = 1;

    for (const canvas of [scene, proof, final]) {
      canvas.width = width;
      canvas.height = height;
    }
    ready = true;
    composeRecord();
  }

  function renderProof() {
    if (!ready) return;
    const ctx = proof.getContext("2d");
    copy(proof,view === "original" || view === "compare" ? source : record);
    comparison.hidden = view !== "compare";
    if (view === "compare") {
      const box = proof.getBoundingClientRect();
      const visibleWidth = box.width / Math.max(box.width / width, box.height / height);
      const divider = (width - visibleWidth) / 2 + visibleWidth * split.valueAsNumber / 100;
      ctx.save();
      ctx.beginPath();
      ctx.rect(divider, 0, width - divider, height);
      ctx.clip();
      copy(proof,record);
      ctx.restore();
      ctx.fillStyle = "#d1f568";
      if (split.valueAsNumber > 0 && split.valueAsNumber < 100) ctx.fillRect(divider - 2,0,4,height);
    } else if (view === "marks") {
      copy(proof,cyanotype);
      ctx.fillStyle = "rgba(17,30,64,.43)";
      ctx.fillRect(0,0,width,height);
      copy(proof,detail);
    }
    document.querySelector(".proof-caption").textContent = captions[view];
  }

  function renderFinal() {
    if (!ready) return;
    const ctx = final.getContext("2d");
    copy(final,screen);
    ctx.globalAlpha = .78;
    copy(final,cyanotype);
    ctx.globalAlpha = 1;
    copy(final,detail);
  }

  function composeRecord() {
    pending = 0;
    const dc = detail.getContext("2d");
    dc.globalCompositeOperation = "source-over";
    copy(detail,source);
    dc.globalCompositeOperation = "screen";
    dc.globalAlpha = .50;
    copy(detail,source);
    dc.globalAlpha = 1;
    dc.globalCompositeOperation = "destination-in";
    copy(detail,mask);
    dc.globalCompositeOperation = "source-over";
    copy(record,screen);
    copy(record,detail);
    copy(scene,record);
    renderProof();
    renderFinal();
  }

  // 모든 장면이 한 장의 사진 좌표를 공유한다. 화면 비율이 달라져도 손이 지나간 창틀의 위치는 같다.
  function photoPoint(x, y) {
    const box = field.getBoundingClientRect();
    const scale = Math.max(box.width / width, box.height / height);
    const px = x * box.width, py = y * box.height;
    const radius = Math.max(24, Math.min(84, Math.min(box.width,box.height) * .11)) / scale;
    cursor.style.left = px + "px";
    cursor.style.top = py + "px";
    cursor.style.setProperty("--brush-size", 2 * radius * scale + "px");
    return { x: (px - (box.width - width * scale) * .5) / scale,
      y: (py - (box.height - height * scale) * .62) / scale, radius };
  }

  function drawGrains(time) {
    grainFrame = 0;
    copy(scene,record);
    const ctx = scene.getContext("2d");
    for (let i = grains.length - 1; i >= 0; i--) {
      const grain = grains[i];
      const age = (time - grain.start) / 390;
      if (age >= 1) {
        grains.splice(i, 1);
        continue;
      }
      const distance = Math.pow(1 - Math.max(0,age), 2);
      ctx.globalAlpha = distance;
      ctx.fillStyle = grain.ink;
      ctx.beginPath();
      ctx.arc(grain.x + distance * grain.dx, grain.y + distance * grain.dy, grain.size, 0, 2*Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (grains.length) grainFrame = requestAnimationFrame(drawGrains);
  }

  function collectGrains(point) {
    const time = performance.now();
    if (paused || time - lastGrain < 24) return;
    lastGrain = time;
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const radius = point.radius * (.75 + Math.random() * .34);
      grains.push({ x: point.x, y: point.y, dx: Math.cos(angle)*radius, dy: Math.sin(angle)*radius,
        ink: i % 3 ? "#d1f568" : "#f5f7fa", size: point.radius * (.022 + Math.random()*.018), start: time });
    }
    if (!grainFrame) grainFrame = requestAnimationFrame(drawGrains);
  }

  function brushAt(x,y) {
    if (!ready || field.inert || field.closest("[inert]")) return;
    keyPoint = { x, y };
    const point = photoPoint(x,y);
    const from = previous || point;
    const steps = Math.max(1,Math.ceil(Math.hypot(point.x-from.x,point.y-from.y) / (point.radius * .30)));
    for (let i=1;i<=steps;i++) {
      const px = from.x + (point.x-from.x) * i/steps;
      const py = from.y + (point.y-from.y) * i/steps;
      const g = brush.createRadialGradient(px,py,0,px,py,point.radius);
      g.addColorStop(0,"rgba(255,255,255,.98)");
      g.addColorStop(.45,"rgba(255,255,255,.84)");
      g.addColorStop(1,"rgba(255,255,255,0)");
      brush.fillStyle = g;
      brush.fillRect(px-point.radius,py-point.radius,2*point.radius,2*point.radius);
    }
    previous = point;
    if (!marked) {
      marked = true;
      status.textContent = "창가에 흔적을 남겼습니다.";
    }
    if (!pending) pending = requestAnimationFrame(composeRecord);
    collectGrains(point);
  }

  function atPointer(event) {
    if (field.inert) return;
    const box = field.getBoundingClientRect();
    field.classList.toggle("has-cursor",event.pointerType !== "touch");
    brushAt(Math.max(0, Math.min(1,(event.clientX-box.left)/box.width)),
      Math.max(0, Math.min(1,(event.clientY-box.top)/box.height)));
  }
  field.addEventListener("pointerdown",event=>{
    if (!event.isPrimary || event.button !== 0) return;
    previous = null;
    if (event.pointerType === "touch") touchStart = { x:event.clientX, y:event.clientY };
    else atPointer(event);
  });
  field.addEventListener("pointermove",event=>{
    if (!event.isPrimary) return;
    if (event.pointerType === "mouse" && !event.movementX && !event.movementY) return;
    if (event.pointerType === "touch" && touchStart) {
      const dx = Math.abs(event.clientX-touchStart.x), dy = Math.abs(event.clientY-touchStart.y);
      if (dx < 5 || dx < dy) return;
      touchStart = null;
    }
    atPointer(event);
  });
  field.addEventListener("pointerup",event=>{
    if (event.isPrimary && touchStart && Math.hypot(event.clientX-touchStart.x,event.clientY-touchStart.y)<8) atPointer(event);
    touchStart = null;
    previous = null;
  });
  function release() {
    touchStart = null;
    previous = null;
    field.classList.remove("has-cursor");
  }
  for (const type of ["pointerleave","pointercancel","blur"]) field.addEventListener(type,release);
  field.addEventListener("keydown",event=>{
    const delta = { ArrowLeft:[-.045,0], ArrowRight:[.045,0], ArrowUp:[0,-.045], ArrowDown:[0,.045] }[event.key];
    if (!delta) return;
    event.preventDefault();
    field.classList.add("has-cursor");
    brushAt(Math.max(.02,Math.min(.98,keyPoint.x+delta[0])),Math.max(.02,Math.min(.98,keyPoint.y+delta[1])));
  });

  document.querySelector("#clear-scene").addEventListener("click",()=>{
    brush.clearRect(0,0,width,height);
    marked = false;
    grains.length = 0;
    release();
    if (ready) composeRecord();
    status.textContent = "흔적을 비웠습니다.";
  });
  document.querySelectorAll(".principle-list details").forEach(item=>{
    item.addEventListener("toggle",()=>{
      const open = document.querySelector(".principle-list details[open]");
      view = open?.dataset.view || "original";
      renderProof();
    });
  });
  split.addEventListener("input",renderProof);
  new ResizeObserver(() => { if (view === "compare") renderProof(); }).observe(proof);
  document.addEventListener("bookturn", () => {
    release();
    grains.length = 0;
    if (ready) copy(scene,record);
  });
  function setMotion(value) {
    paused = value;
    if (paused) grains.length = 0;
    motion.textContent = paused ? "움직임 이어가기" : "움직임 멈추기";
    motion.setAttribute("aria-pressed",String(paused));
    document.documentElement.classList.toggle("photo-still",paused);
  }
  motion.addEventListener("click",()=>setMotion(!paused));
  reduced.addEventListener("change",event=>setMotion(event.matches));
  window.addEventListener("resize",release);
  setMotion(paused);
  source.decode().then(expose).catch(()=>{
    controls.querySelectorAll("button").forEach(button=>{ button.disabled=true; });
    status.textContent = "사진을 불러올 수 없습니다.";
  });
})();
