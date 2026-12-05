(() => {
  const art = document.querySelector(".brand-art");
  const canvas = art.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Sample the favicon's letter and point once. The visible pieces remain distinct
  // after they settle, so the mark comes from their accumulation.
  const letter = new Path2D("M19 13v35m0-12a12 12 0 1 1 12 12H19");
  const point = new Path2D("M46 46h8v8h-8z");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 2380;
  const fragments = [];
  const projection = [.98, -.21, .14, .97];
  const origin = 32;
  let width = 0;
  let height = 0;
  let frame = 0;
  let progress = reduced.matches ? 1 : 0;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 8.1;

  function addRun(start, end, y, lime) {
    const count = Math.max(1, Math.round((end - start) / (lime ? 8 : 4.7)));
    const length = (end - start) / count;
    for (let index = 0; index < count; index += 1) {
      const x = start + index * length;
      const variation = Math.sin((fragments.length + 1) * 17.83) * 2151.7;
      const seed = variation - Math.floor(variation);
      const gap = count > 1 ? .24 + seed * .28 : 0;
      fragments.push({
        x: x + gap / 2,
        end: x + length - gap / 2,
        y,
        lime,
        seed,
        shiftX: Math.sin(seed * Math.PI * 4) * 13.4,
        shiftY: Math.cos(seed * Math.PI * 6) * 11.5,
        start: lime ? .43 + seed * .16 : .44 * seed + .13 * (y - 9) / 45,
      });
    }
  }

  for (let row = 0; row < 52; row += 1) {
    const y = 9 + row * .88;
    let start = null;
    for (let x = 13; x <= 56; x += .105) {
      if (ctx.isPointInStroke(letter, x, y)) {
        if (start === null) start = x;
      } else if (start !== null) {
        if (x - start >= .36) addRun(start, x, y, false);
        start = null;
      }
    }
    if (ctx.isPointInPath(point, 50, y)) addRun(46, 54, y, true);
  }

  const bounds = measureArtwork();

  function measureArtwork() {
    const [xx, xy, yx, yy] = projection;
    const horizontal = [];
    const vertical = [];
    for (const piece of fragments) {
      // Each stroke travels along a straight segment, even while easing.
      for (const scattered of [0, 1]) {
        const y = piece.y + piece.shiftY * scattered - origin;
        for (const endpoint of [piece.x, piece.end]) {
          const x = endpoint + piece.shiftX * scattered - origin;
          horizontal.push(xx * x + yx * y);
          vertical.push(xy * x + yy * y);
        }
      }
    }
    const strokeAndShadow = 3;
    return {
      left: Math.min(...horizontal) - strokeAndShadow,
      right: Math.max(...horizontal) + strokeAndShadow,
      top: Math.min(...vertical) - strokeAndShadow,
      bottom: Math.max(...vertical) + strokeAndShadow,
    };
  }

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function paint() {
    if (!width || !height) return;
    const centerX = width * .53;
    const centerY = height * .52;
    const margin = Math.min(12, width * .025, height * .04);
    const scale = Math.min(width / 80, height / 70,
      (centerX - margin) / -bounds.left,
      (width - centerX - margin) / bounds.right,
      (centerY - margin) / -bounds.top,
      (height - centerY - margin) / bounds.bottom);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);
    ctx.transform(...projection, 0, 0);
    ctx.translate(-origin, -origin);
    ctx.lineCap = "round";

    const cobalt = ctx.createLinearGradient(14, 10, 42, 55);
    cobalt.addColorStop(0, "#e0eaff");
    cobalt.addColorStop(.21, "#6085f7");
    cobalt.addColorStop(.42, "#bfd1ff");
    cobalt.addColorStop(.6, "#557aea");
    cobalt.addColorStop(.85, "#9eb9ff");
    cobalt.addColorStop(1, "#3d63dc");
    const lime = ctx.createLinearGradient(46, 46, 54, 54);
    lime.addColorStop(0, "#e8ffae");
    lime.addColorStop(1, "#b7e350");

    for (const piece of fragments) {
      const age = progress - piece.start;
      const gathered = 1 - (1 - clamp(age / .40)) ** 3;
      const offsetX = piece.shiftX * (1 - gathered);
      const offsetY = piece.shiftY * (1 - gathered);
      const visible = .10 + .90 * clamp(age / .18);
      const x = piece.x + offsetX;
      const end = piece.end + offsetX;
      const y = piece.y + offsetY;

      ctx.beginPath();
      ctx.moveTo(x - 1.8, y + .82);
      ctx.lineTo(end - 1.8, y + .82);
      ctx.globalAlpha = visible * (.18 + gathered * .19);
      ctx.lineWidth = piece.lime ? 1.1 : 1.45;
      ctx.strokeStyle = piece.lime ? "#91aa42" : "#355bd7";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(end, y);
      ctx.globalAlpha = visible * (.70 + piece.seed * .29);
      ctx.lineWidth = piece.lime ? .68 : .47 + piece.seed * .22;
      ctx.strokeStyle = piece.lime ? lime : cobalt;
      ctx.stroke();
    }

    ctx.restore();
  }

  function resize() {
    const size = art.getBoundingClientRect();
    const resolution = Math.min(devicePixelRatio || 1, 2);
    width = size.width;
    height = size.height;
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    paint();
    art.classList.add("is-ready");
  }

  function finishMotion() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    progress = 1;
    paint();
  }

  art.classList.add("is-live");
  new ResizeObserver(resize).observe(art);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (reduced.matches || progress === 1) return;
    const start = performance.now();

    function draw(now) {
      frame = 0;
      progress = clamp((now - start) / duration);
      paint();
      if (progress < 1) frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
  });
  observer.observe(art);

  reduced.addEventListener("change", () => {
    if (reduced.matches) finishMotion();
  });
})();
