(() => {
  const surface = document.querySelector('#strata-scene');
  const canvas = document.querySelector('#strata-canvas');
  const context = canvas.getContext('2d');
  const addButton = document.querySelector('#add-trace');
  const pauseButton = document.querySelector('#pause-scene');
  const clearButton = document.querySelector('#clear-scene');
  const status = document.querySelector('#scene-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const background = document.createElement('canvas');
  const backgroundContext = background.getContext('2d');
  const traces = [];
  let width = 1;
  let height = 1;
  let frame = 0;
  let paused = reducedMotion.matches;
  let visible = true;
  let lastFrame = 0;
  let lastInput = -Infinity;
  let elapsed = 0;
  let cursor = { x: .58, y: .57 };

  if (!context || !backgroundContext) {
    addButton.disabled = pauseButton.disabled = clearButton.disabled = true;
    status.textContent = '이 브라우저에서는 장면을 그릴 수 없습니다.';
    return;
  }

  function contour(x, layer) {
    const mobile = width < 700;
    const ridge = Math.exp(-Math.pow((x - .59) / .32, 2));
    const spread = mobile ? .24 : .34;
    return (mobile ? .77 : .80) - ridge * (mobile ? .12 : .23)
      + (layer - .5) * spread
      + Math.sin(x * 8.6 + layer * 5.2) * .025
      + Math.sin(x * 21 - layer * 8) * .005;
  }

  function paintBackground() {
    backgroundContext.clearRect(0, 0, width, height);
    backgroundContext.fillStyle = '#111719';
    backgroundContext.fillRect(0, 0, width, height);
    const layers = width < 700 ? 90 : 138;
    for (let index = 0; index < layers; index++) {
      const layer = index / layers;
      const warm = index > layers * .36 && index < layers * .67;
      backgroundContext.strokeStyle = warm ? '#d8916f' : '#899c9c';
      backgroundContext.lineWidth = warm && index % 4 === 0 ? 1 : .65;
      backgroundContext.globalAlpha = warm ? .47 : .25;
      backgroundContext.beginPath();
      for (let step = 0; step <= 220; step++) {
        const x = step / 220;
        const y = contour(x, layer) * height;
        if (!step) backgroundContext.moveTo(x * width, y);
        else backgroundContext.lineTo(x * width, y);
      }
      backgroundContext.stroke();
    }
    // 하단 안내 뒤에서는 선을 서서히 약하게 해 조작 문구의 판독을 유지한다.
    const veil = backgroundContext.createLinearGradient(0, height * .78, 0, height * .95);
    veil.addColorStop(0, 'rgba(17,23,25,0)');
    veil.addColorStop(1, '#111719');
    backgroundContext.globalAlpha = 1;
    backgroundContext.fillStyle = veil;
    backgroundContext.fillRect(0, height * .78, width, height * .22);
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    context.drawImage(background, 0, 0, width, height);
    let moving = false;
    for (const trace of traces) {
      const progress = Math.min(1, (elapsed - trace.started) / trace.duration);
      const t = reducedMotion.matches ? 1 : progress;
      const eased = 1 - Math.pow(1 - t, 3);
      const x = (trace.x + (trace.targetX - trace.x) * eased) * width;
      const y = (trace.y + (trace.targetY - trace.y) * eased) * height;
      if (t < 1) moving = true;
      context.beginPath();
      context.arc(x, y, trace.radius, 0, Math.PI * 2);
      context.fillStyle = trace.color;
      context.fill();
      if (t === 1) {
        context.strokeStyle = trace.color;
        context.globalAlpha = .45;
        context.lineWidth = .7;
        context.beginPath();
        context.moveTo(x - 7, y + 2);
        context.lineTo(x + 10, y - 2);
        context.stroke();
        context.globalAlpha = 1;
      }
    }
    return moving;
  }

  function animate(time) {
    frame = 0;
    if (paused || !visible || document.hidden) { lastFrame = 0; return; }
    if (lastFrame) elapsed += Math.min(time - lastFrame, 60);
    lastFrame = time;
    if (draw()) frame = requestAnimationFrame(animate);
    else lastFrame = 0;
  }

  function start() {
    if (!frame && !paused && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function addTrace(x, y, count = 8) {
    cursor = { x: Math.max(.02, Math.min(.98, x)), y: Math.max(.12, Math.min(.85, y)) };
    for (let index = 0; index < count; index++) {
      const targetX = Math.max(.02, Math.min(.98, cursor.x + (Math.random() - .5) * .14));
      const layer = .27 + Math.random() * .42;
      const duration = 1100 + Math.random() * 900;
      traces.push({
        x: cursor.x + (Math.random() - .5) * .025,
        y: cursor.y + (Math.random() - .5) * .025,
        targetX,
        targetY: contour(targetX, layer),
        layer,
        started: paused || reducedMotion.matches ? elapsed - duration : elapsed,
        duration,
        radius: .9 + Math.random() * 1.3,
        color: index % 3 ? '#eea17d' : '#e7e9df'
      });
    }
    if (traces.length > 240) traces.splice(0, traces.length - 240);
    // 정지 중 새 입력은 즉시 남기고, 이전에 멈춘 흔적의 위치는 유지한다.
    draw();
    start();
    status.textContent = '흔적이 장면에 더해졌습니다.';
  }

  function resize() {
    width = surface.clientWidth;
    height = surface.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const target of [canvas, background]) {
      target.width = Math.round(width * ratio);
      target.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    backgroundContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    // 폭이 달라져도 이미 남긴 흔적은 같은 가로 위치의 지층에 연결한다.
    for (const trace of traces) trace.targetY = contour(trace.targetX, trace.layer);
    paintBackground();
    draw();
  }

  surface.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const rect = surface.getBoundingClientRect();
    addTrace((event.clientX - rect.left) / width, (event.clientY - rect.top) / height, 12);
  });
  surface.addEventListener('pointermove', event => {
    if (event.timeStamp - lastInput < 90) return;
    lastInput = event.timeStamp;
    const rect = surface.getBoundingClientRect();
    addTrace((event.clientX - rect.left) / width, (event.clientY - rect.top) / height, 3);
  });
  surface.addEventListener('keydown', event => {
    const directions = { ArrowUp: [0, -.04], ArrowDown: [0, .04], ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], Enter: [0, 0] };
    if (!directions[event.key]) return;
    event.preventDefault();
    addTrace(cursor.x + directions[event.key][0], cursor.y + directions[event.key][1]);
  });
  addButton.addEventListener('click', () => addTrace(.3 + Math.random() * .4, width < 700 ? .55 : .48, 18));
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.innerHTML = paused ? '움직임 이어가기 <span aria-hidden="true">▷</span>' : '움직임 멈추기 <span aria-hidden="true">Ⅱ</span>';
    status.textContent = paused ? '움직임을 멈췄습니다.' : '움직임을 이어갑니다.';
    if (paused) { cancelAnimationFrame(frame); frame = 0; lastFrame = 0; }
    else start();
  });
  clearButton.addEventListener('click', () => {
    traces.length = 0;
    cancelAnimationFrame(frame); frame = 0; lastFrame = 0;
    draw();
    status.textContent = '새로 남긴 흔적을 비웠습니다.';
  });
  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    paused = true;
    pauseButton.setAttribute('aria-pressed', 'true');
    pauseButton.innerHTML = '움직임 이어가기 <span aria-hidden="true">▷</span>';
    for (const trace of traces) trace.started = elapsed - trace.duration;
    cancelAnimationFrame(frame); frame = 0; lastFrame = 0;
    draw();
    status.textContent = '움직임을 줄인 상태로 표시합니다.';
  });
  new ResizeObserver(resize).observe(surface);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else { cancelAnimationFrame(frame); frame = 0; lastFrame = 0; }
  }).observe(surface);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastFrame = 0; }
    else start();
  });
  if (paused) {
    pauseButton.setAttribute('aria-pressed', 'true');
    pauseButton.innerHTML = '움직임 이어가기 <span aria-hidden="true">▷</span>';
  }
  resize();
})();
