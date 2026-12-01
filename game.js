// ============================================================
//  블럭 깨기 엔진 — 내용은 모르고, 이벤트만 hooks로 알린다.
//  화면 좌표는 320x240 고정(픽셀 아트), CSS로 확대한다.
// ============================================================
(() => {
  const W = 320, H = 240;
  const BRICK_W = 24, BRICK_H = 9, BRICK_TOP = 28, BRICK_LEFT = 16;
  const PADDLE_H = 6, PADDLE_Y = H - 18, BALL = 4;
  const KEY_SPEED = 230;
  const COLORS = ["#ff004d", "#ffa300", "#ffec27", "#00e436", "#29adff", "#83769c", "#ff77a8"];

  // 라운드별 블럭 배치: 숫자 = 색 번호(1~7), "." = 빈칸. 12칸 폭.
  const LAYOUTS = {
    1: [
      "111111111111",
      "222222222222",
      "333333333333",
      "444444444444",
    ],
    2: [
      ".....55.....",
      "....5555....",
      "...666666...",
      "..66666666..",
      "...777777...",
      "....7777....",
      ".....77.....",
    ],
    3: [
      "..11....11..",
      ".1111..1111.",
      "111111111111",
      ".1111111111.",
      "..11111111..",
      "...111111...",
      "....1111....",
      ".....11.....",
    ],
  };

  class BreakerGame {
    constructor(canvas, msgEl, config, hooks) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      canvas.width = W;
      canvas.height = H;
      this.msgEl = msgEl;
      this.cfg = config;
      this.hooks = hooks;
      this.mode = "ready"; // ready | play | halt
      this.paused = false;
      this.keys = { left: false, right: false };
      this.particles = [];
      this.onContinue = null;
      this.paddle = { x: (W - config.PADDLE_WIDTH) / 2, w: config.PADDLE_WIDTH };
      this.bindInput();
      this.last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    // ---------- 라운드 ----------
    loadRound(n) {
      const rows = LAYOUTS[n] || LAYOUTS[1];
      this.bricks = [];
      rows.forEach((row, r) => {
        [...row].forEach((ch, c) => {
          if (ch === ".") return;
          this.bricks.push({
            x: BRICK_LEFT + c * BRICK_W,
            y: BRICK_TOP + r * BRICK_H,
            color: COLORS[(+ch - 1) % COLORS.length],
            alive: true,
          });
        });
      });
      this.lives = this.cfg.LIVES;
      this.hooks.onLives?.(this.lives);
      this.resetBall();
    }

    resetBall() {
      this.mode = "ready";
      this.ball = { x: 0, y: 0, vx: 0, vy: 0 };
      this.stickBall();
      this.showMsg('<span class="only-desk"><b>SPACE</b> · 클릭으로 발사</span><span class="only-mobile"><b>탭</b>해서 발사</span>');
    }

    stickBall() {
      this.ball.x = this.paddle.x + this.paddle.w / 2 - BALL / 2;
      this.ball.y = PADDLE_Y - BALL - 1;
    }

    launch() {
      const s = this.cfg.BALL_SPEED;
      const a = (Math.random() * 0.6 - 0.3); // 약간 비스듬히
      this.ball.vx = s * Math.sin(a);
      this.ball.vy = -s * Math.cos(a);
      this.mode = "play";
      this.hideMsg();
    }

    // 외부(ui)에서 멈춤 화면을 띄울 때. 계속하기 입력이 오면 onContinue 호출.
    halt(html, onContinue) {
      this.mode = "halt";
      this.onContinue = onContinue || null;
      this.showMsg(html);
    }

    setPaused(p) { this.paused = p; }

    clearBricks() { this.bricks = []; }

    action() {
      if (this.paused) return;
      if (this.mode === "ready") this.launch();
      else if (this.mode === "halt" && this.onContinue) {
        const fn = this.onContinue;
        this.onContinue = null;
        fn();
      }
    }

    showMsg(html) { this.msgEl.innerHTML = html; this.msgEl.hidden = false; }
    hideMsg() { this.msgEl.hidden = true; }

    // ---------- 입력 ----------
    bindInput() {
      const toX = (clientX) => {
        const r = this.cv.getBoundingClientRect();
        return ((clientX - r.left) / r.width) * W;
      };
      const movePaddle = (x) => {
        if (this.paused) return;
        this.paddle.x = Math.max(0, Math.min(W - this.paddle.w, x - this.paddle.w / 2));
      };
      this.cv.addEventListener("pointermove", (e) => movePaddle(toX(e.clientX)));
      this.cv.addEventListener("pointerdown", (e) => {
        movePaddle(toX(e.clientX));
        this.action();
      });

      const isTyping = (t) => t && t.closest && t.closest("button, a, input, textarea, select, [role=dialog]");
      window.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") this.keys.left = true;
        else if (e.key === "ArrowRight") this.keys.right = true;
        else if (e.code === "Space") {
          if (isTyping(e.target) || this.paused) return;
          e.preventDefault();
          this.action();
          return;
        } else return;
        if (!this.paused && !isTyping(e.target)) e.preventDefault();
      });
      window.addEventListener("keyup", (e) => {
        if (e.key === "ArrowLeft") this.keys.left = false;
        if (e.key === "ArrowRight") this.keys.right = false;
      });
      window.addEventListener("blur", () => { this.keys.left = this.keys.right = false; });
    }

    // ---------- 루프 ----------
    loop(t) {
      const dt = Math.min((t - this.last) / 1000, 1 / 30);
      this.last = t;
      if (!this.paused) this.update(dt);
      this.draw();
      requestAnimationFrame((t2) => this.loop(t2));
    }

    update(dt) {
      // 패들
      const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      if (dir) this.paddle.x = Math.max(0, Math.min(W - this.paddle.w, this.paddle.x + dir * KEY_SPEED * dt));

      // 파티클
      this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
      for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; }

      if (this.mode === "ready") { this.stickBall(); return; }
      if (this.mode !== "play") return;

      this.hooks.onPlayTime?.(dt);

      // 공: 한 번에 2px 이하로 쪼개서 이동 (터널링 방지)
      const b = this.ball;
      const dist = Math.hypot(b.vx, b.vy) * dt;
      const steps = Math.max(1, Math.ceil(dist / 2));
      for (let i = 0; i < steps && this.mode === "play"; i++) this.step(dt / steps);
    }

    step(dt) {
      const b = this.ball;
      // x 이동
      b.x += b.vx * dt;
      if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }
      if (b.x + BALL > W) { b.x = W - BALL; b.vx = -Math.abs(b.vx); }
      const hx = this.hitBrick();
      if (hx) { b.x -= b.vx * dt; b.vx = -b.vx; this.breakBrick(hx); }

      // y 이동
      b.y += b.vy * dt;
      if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
      const hy = this.hitBrick();
      if (hy) { b.y -= b.vy * dt; b.vy = -b.vy; this.breakBrick(hy); }

      // 패들
      const p = this.paddle;
      if (b.vy > 0 && b.y + BALL >= PADDLE_Y && b.y + BALL <= PADDLE_Y + PADDLE_H &&
          b.x + BALL >= p.x && b.x <= p.x + p.w) {
        const hit = Math.max(-1, Math.min(1, (b.x + BALL / 2 - (p.x + p.w / 2)) / (p.w / 2)));
        const ang = hit * (Math.PI / 3); // 최대 60도
        const s = this.cfg.BALL_SPEED;
        b.vx = s * Math.sin(ang);
        b.vy = -s * Math.cos(ang);
        b.y = PADDLE_Y - BALL;
      }

      // 바닥
      if (b.y > H) {
        this.lives -= 1;
        this.hooks.onLives?.(this.lives);
        if (this.lives > 0) this.resetBall();
        else { this.mode = "halt"; this.hooks.onLivesOut?.(); }
      }
    }

    hitBrick() {
      const b = this.ball;
      for (const k of this.bricks) {
        if (k.alive && b.x < k.x + BRICK_W && b.x + BALL > k.x && b.y < k.y + BRICK_H && b.y + BALL > k.y) return k;
      }
      return null;
    }

    breakBrick(k) {
      k.alive = false;
      for (let i = 0; i < 6; i++) {
        this.particles.push({
          x: k.x + Math.random() * BRICK_W, y: k.y + Math.random() * BRICK_H,
          vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 60,
          life: 0.5 + Math.random() * 0.3, color: k.color,
        });
      }
      this.hooks.onBrick?.();
      if (this.bricks.every((x) => !x.alive)) {
        this.mode = "halt";
        this.hooks.onRoundClear?.();
      }
    }

    // ---------- 그리기 ----------
    draw() {
      const c = this.ctx;
      c.fillStyle = "#0b0b12";
      c.fillRect(0, 0, W, H);

      // 은은한 격자 (CRT 느낌)
      c.fillStyle = "rgba(255,255,255,0.03)";
      for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);

      for (const k of this.bricks || []) {
        if (!k.alive) continue;
        c.fillStyle = k.color;
        c.fillRect(k.x + 1, k.y + 1, BRICK_W - 2, BRICK_H - 2);
        c.fillStyle = "rgba(255,255,255,0.35)"; // 위쪽 하이라이트
        c.fillRect(k.x + 1, k.y + 1, BRICK_W - 2, 1);
        c.fillStyle = "rgba(0,0,0,0.3)";        // 아래쪽 그림자
        c.fillRect(k.x + 1, k.y + BRICK_H - 2, BRICK_W - 2, 1);
      }

      for (const p of this.particles) {
        c.fillStyle = p.color;
        c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }

      const p = this.paddle;
      c.fillStyle = "#c2c3c7";
      c.fillRect(Math.round(p.x), PADDLE_Y, p.w, PADDLE_H);
      c.fillStyle = "#fff1e8";
      c.fillRect(Math.round(p.x), PADDLE_Y, p.w, 1);

      if (this.ball) {
        c.fillStyle = "#fff1e8";
        c.fillRect(Math.round(this.ball.x), Math.round(this.ball.y), BALL, BALL);
      }
    }
  }

  window.BreakerGame = BreakerGame;
})();
