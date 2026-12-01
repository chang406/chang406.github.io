// 아이콘 로드 실패 시 텍스트 카드로 대체
document.querySelectorAll(".stack-card img").forEach((img) => {
  const toText = () => {
    const name = img.nextElementSibling ? img.nextElementSibling.textContent : "";
    const fb = document.createElement("span");
    fb.className = "stack-fallback";
    fb.textContent = name.slice(0, 2);
    img.replaceWith(fb);
  };
  if (img.complete && img.naturalWidth === 0) toText();
  else img.addEventListener("error", toText);
});

// 배경: 은은한 점·선 네트워크
(() => {
  const canvas = document.getElementById("bg-network");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINK_DIST = 140;
  let w, h, dpr, points = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, (w * h) / 16000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DIST) {
          ctx.strokeStyle = `rgba(96, 165, 250, ${0.12 * (1 - dist / LINK_DIST)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(148, 190, 255, 0.35)";
    for (const p of points) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    draw();
    if (document.hidden) running = false;
    else requestAnimationFrame(step);
  }
  let running = false;
  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(step);
  }

  resize();
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150);
  });

  if (reduceMotion) {
    draw();
  } else {
    start();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });
  }
})();
