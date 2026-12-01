// ============================================================
//  보스전 블럭 깨기 엔진 — 내용은 모르고, 이벤트만 hooks로 알린다.
//  화면 좌표는 320x240 고정(픽셀 아트), CSS로 확대한다.
// ============================================================
(() => {
  const W = 320, H = 240;
  const PADDLE_H = 6, PADDLE_Y = H - 18, BALL = 4;
  const KEY_SPEED = 240;

  // 보스 몸통 (공을 튕겨내기만 한다)
  const BOSS = { x: 140, y: 56, w: 40, h: 30 };

  // 방패 블럭 격자: 9칸 x 7줄, 한 칸 20x10. 보스는 가운데(3~5열, 2~4줄)에 있다.
  const GRID_X = 70, GRID_Y = 36, CELL_W = 20, CELL_H = 10;
  const SHIELD_COLORS = ["#ff004d", "#ffa300", "#00e436", "#29adff", "#ff77a8"];
  // 페이즈별 방패 모양: "#" = 블럭. 3~5열 2~4줄은 보스 자리라 비워 둔다.
  const LAYOUTS = [
    [ // 1: 보스 바로 아래 3개 — 쉬움
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "...###...",
      ".........",
    ],
    [ // 2: 위 1개 + 양옆
      ".........",
      "....#....",
      ".........",
      "..#...#..",
      ".........",
      ".........",
      ".........",
    ],
    [ // 3: 위 두 귀퉁이 + 아래 가운데
      ".#.....#.",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "....#....",
    ],
    [ // 4: 위 둘 + 아래 하나
      ".........",
      "...#.#...",
      ".........",
      ".........",
      ".........",
      "....#....",
      ".........",
    ],
    [ // 5: 마지막 — 양옆 엇갈림
      ".........",
      ".........",
      "..#......",
      ".........",
      "......#..",
      ".........",
      ".........",
    ],
  ];

  const loadImg = (src) => {
    if (!src) return null;
    const img = new Image();
    img.src = src;
    return img;
  };
  const ready = (img) => img && img.complete && img.naturalWidth > 0;

  class BossGame {
    constructor(canvas, msgEl, config, hooks) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      canvas.width = W;
      canvas.height = H;
      this.msgEl = msgEl;
      this.cfg = config;
      this.hooks = hooks;
      this.phaseCount = LAYOUTS.length;
      this.phase = 0;
      this.mode = "ready"; // ready | play | halt | done
      this.paused = false;
      this.keys = { left: false, right: false };
      this.particles = [];
      this.bricks = [];
      this.brickTotal = 0;
      this.ball = null;
      this.speedMult = 1;
      this.shake = 0; this.shakePower = 0;
      this.flash = 0;
      this.bossHit = 0;
      this.phaseTime = 0; // 이 페이즈에서 공이 움직인 시간 (측정용)
      this.onContinue = null;
      this.imgBoss = loadImg(config.BOSS_IMAGE);
      this.imgHit = loadImg(config.BOSS_HIT_IMAGE);
      this.paddle = { x: (W - config.PADDLE_WIDTH) / 2, w: config.PADDLE_WIDTH };
      this.bindInput();
      this.last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    // ---------- 페이즈 ----------
    startPhase(i) {
      this.phase = i;
      this.bricks = [];
      LAYOUTS[i].forEach((row, r) => {
        [...row].forEach((ch, c) => {
          if (ch !== "#") return;
          this.bricks.push({ x: GRID_X + c * CELL_W, y: GRID_Y + r * CELL_H, alive: true });
        });
      });
      this.brickTotal = this.bricks.length;
      this.color = SHIELD_COLORS[i % SHIELD_COLORS.length];
      this.lives = this.cfg.LIVES;
      this.speedMult = 1;
      this.phaseTime = 0;
      this.particles = [];
      this.onContinue = null;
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

    speed() { return this.cfg.BALL_SPEED * this.speedMult; }

    // ang: 수직 기준 라디안(위로). 최소각보다 작으면 최소각으로 올린다.
    setAngle(ang) {
      const min = (this.cfg.MIN_ANGLE_DEG * Math.PI) / 180;
      if (Math.abs(ang) < min) ang = (ang < 0 ? -1 : ang > 0 ? 1 : (Math.random() < 0.5 ? -1 : 1)) * min;
      const s = this.speed();
      this.ball.vx = s * Math.sin(ang);
      this.ball.vy = -s * Math.cos(ang);
    }

    launch() {
      const deg = 15 + Math.random() * 15;
      this.setAngle(((Math.random() < 0.5 ? -1 : 1) * deg * Math.PI) / 180);
      this.mode = "play";
      this.hideMsg();
    }

    halt(html, onContinue) {
      this.mode = "halt";
      this.onContinue = onContinue || null;
      if (html) this.showMsg(html); else this.hideMsg();
    }

    // 다 파헤친 상태: 공과 블럭을 치우고 보스를 흐리게
    finish(html, onContinue) {
      this.bricks = [];
      this.ball = null;
      this.mode = "done";
      this.onContinue = onContinue || null;
      this.showMsg(html);
    }

    setPaused(p) {
      this.paused = p;
      if (p) this.keys.left = this.keys.right = false;
    }

    action() {
      if (this.paused) return;
      if (this.mode === "ready") this.launch();
      else if ((this.mode === "halt" || this.mode === "done") && this.onContinue) {
        const fn = this.onContinue;
        if (this.mode === "halt") this.onContinue = null;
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

      // 팝업·요약 화면이 없으면 SPACE와 방향키는 항상 게임 입력 (포커스와 무관)
      const blocked = () => this.paused || this.hooks.inputBlocked?.();
      window.addEventListener("keydown", (e) => {
        const isLeft = e.key === "ArrowLeft", isRight = e.key === "ArrowRight", isSpace = e.code === "Space";
        if (!(isLeft || isRight || isSpace) || blocked()) return;
        e.preventDefault();
        if (isLeft) this.keys.left = true;
        else if (isRight) this.keys.right = true;
        else if (!e.repeat) this.action();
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
      const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      if (dir) this.paddle.x = Math.max(0, Math.min(W - this.paddle.w, this.paddle.x + dir * KEY_SPEED * dt));

      this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
      for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; }
      this.shake = Math.max(0, this.shake - dt);
      this.flash = Math.max(0, this.flash - dt);
      this.bossHit = Math.max(0, this.bossHit - dt);

      if (this.mode === "ready") { this.stickBall(); return; }
      if (this.mode !== "play") return;

      this.phaseTime += dt;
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
      let hit = this.hitTest();
      if (hit) { b.x -= b.vx * dt; b.vx = -b.vx; this.onHit(hit); if (this.mode !== "play") return; }

      // y 이동
      b.y += b.vy * dt;
      if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
      hit = this.hitTest();
      if (hit) { b.y -= b.vy * dt; b.vy = -b.vy; this.onHit(hit); if (this.mode !== "play") return; }

      // 패들: 맞을 때마다 가속, 반사각은 맞은 위치로 (최소각 보장)
      const p = this.paddle;
      if (b.vy > 0 && b.y + BALL >= PADDLE_Y && b.y + BALL <= PADDLE_Y + PADDLE_H + 2 &&
          b.x + BALL >= p.x && b.x <= p.x + p.w) {
        const rel = Math.max(-1, Math.min(1, (b.x + BALL / 2 - (p.x + p.w / 2)) / (p.w / 2)));
        this.speedMult = Math.min(this.cfg.BALL_MAX_MULT, this.speedMult * (1 + this.cfg.BALL_ACCEL));
        this.setAngle(rel * (Math.PI / 3));
        b.y = PADDLE_Y - BALL;
        this.hooks.onPaddle?.();
      }

      // 바닥
      if (b.y > H) {
        this.lives -= 1;
        this.speedMult = 1;
        this.hooks.onLives?.(this.lives);
        if (this.lives > 0) this.resetBall();
        else { this.mode = "halt"; this.ball = null; this.hooks.onLivesOut?.(); }
      }
    }

    hitTest() {
      const b = this.ball;
      const over = (x, y, w, h) => b.x < x + w && b.x + BALL > x && b.y < y + h && b.y + BALL > y;
      for (const k of this.bricks) if (k.alive && over(k.x, k.y, CELL_W, CELL_H)) return k;
      if (over(BOSS.x, BOSS.y, BOSS.w, BOSS.h)) return "boss";
      return null;
    }

    onHit(target) {
      if (target === "boss") { this.bossHit = Math.max(this.bossHit, 0.06); return; }
      const k = target;
      k.alive = false;
      this.burst(k.x + CELL_W / 2, k.y + CELL_H / 2, this.color, 8, 90);
      this.bossHit = this.cfg.HIT_FLASH_SEC;
      this.hooks.onBossHit?.(this.cfg.HIT_FLASH_SEC);
      this.shake = 0.12; this.shakePower = 1.5;
      const left = this.bricks.filter((x) => x.alive).length;
      this.hooks.onBrick?.(left, this.brickTotal);
      if (left === 0) this.phaseBreak();
    }

    phaseBreak() {
      this.mode = "halt";
      this.ball = null;
      this.hideMsg();
      const cx = BOSS.x + BOSS.w / 2, cy = BOSS.y + BOSS.h / 2;
      this.burst(cx, cy, this.color, 40, 220);
      this.burst(cx, cy, "#fff1e8", 20, 160);
      this.shake = 0.5; this.shakePower = 4;
      this.flash = 0.3;
      this.bossHit = 0.5;
      this.hooks.onBossHit?.(0.5);
      const phase = this.phase, time = this.phaseTime;
      setTimeout(() => this.hooks.onPhaseClear?.(phase, time), 800);
    }

    burst(x, y, color, n, power) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = power * (0.3 + Math.random() * 0.7);
        this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.4 + Math.random() * 0.5, color });
      }
    }

    // ---------- 그리기 ----------
    draw() {
      const c = this.ctx;
      c.save();
      c.fillStyle = "#0b0b12";
      c.fillRect(0, 0, W, H);
      if (this.shake > 0) {
        c.translate(Math.round((Math.random() - 0.5) * 2 * this.shakePower), Math.round((Math.random() - 0.5) * 2 * this.shakePower));
      }

      c.fillStyle = "rgba(255,255,255,0.03)";
      for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);

      this.drawHp(c);
      this.drawBoss(c);

      for (const k of this.bricks) {
        if (!k.alive) continue;
        c.fillStyle = this.color;
        c.fillRect(k.x + 1, k.y + 1, CELL_W - 2, CELL_H - 2);
        c.fillStyle = "rgba(255,255,255,0.4)";
        c.fillRect(k.x + 1, k.y + 1, CELL_W - 2, 1);
        c.fillStyle = "rgba(0,0,0,0.3)";
        c.fillRect(k.x + 1, k.y + CELL_H - 2, CELL_W - 2, 1);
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
      c.restore();

      if (this.flash > 0) {
        c.fillStyle = `rgba(255,255,255,${(this.flash / 0.3) * 0.7})`;
        c.fillRect(0, 0, W, H);
      }
    }

    drawHp(c) {
      const n = this.phaseCount, segW = 30, gap = 3;
      const total = n * segW + (n - 1) * gap;
      const x0 = Math.round((W - total) / 2) + 10, y0 = 10;
      c.fillStyle = "#fff1e8";
      c.font = "bold 10px Galmuri11, monospace";
      c.textBaseline = "middle";
      c.textAlign = "right";
      c.fillText("HP", x0 - 6, y0 + 3);
      const cur = this.mode === "done" ? n : this.phase;
      const left = this.bricks.filter((k) => k.alive).length;
      for (let i = 0; i < n; i++) {
        const x = x0 + i * (segW + gap);
        c.fillStyle = "#2c2648";
        c.fillRect(x, y0, segW, 6);
        // 앞 페이즈는 이미 깎임, 뒤 페이즈는 가득, 현재 페이즈는 남은 블럭 비율
        const ratio = i < cur ? 0 : i > cur ? 1 : (this.brickTotal ? left / this.brickTotal : 0);
        if (ratio > 0) {
          c.fillStyle = i === cur ? "#ff004d" : "#b0002f";
          c.fillRect(x, y0, Math.ceil(segW * ratio), 6);
        }
      }
    }

    drawBoss(c) {
      let { x, y } = BOSS;
      const { w, h } = BOSS;
      if (this.bossHit > 0) { x += Math.round((Math.random() - 0.5) * 4); y += Math.round((Math.random() - 0.5) * 2); }
      const hit = this.bossHit > 0;
      const img = hit && ready(this.imgHit) ? this.imgHit : ready(this.imgBoss) ? this.imgBoss : null;
      c.save();
      if (this.mode === "done") c.globalAlpha = 0.35;
      if (img) {
        const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
        c.drawImage(img, Math.round(x + (w - dw) / 2), Math.round(y + (h - dh) / 2), Math.round(dw), Math.round(dh));
        if (hit && !ready(this.imgHit)) { c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(x, y, w, h); }
      } else {
        // 자리표시: 네모 + BOSS
        c.fillStyle = hit ? "#fff1e8" : "#3a3357";
        c.fillRect(x, y, w, h);
        c.fillStyle = hit ? "#ff004d" : "#c2c3c7";
        c.fillRect(x, y, w, 1); c.fillRect(x, y + h - 1, w, 1); c.fillRect(x, y, 1, h); c.fillRect(x + w - 1, y, 1, h);
        c.fillStyle = hit ? "#0b0b12" : "#fff1e8";
        c.font = "bold 10px Galmuri11, monospace";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("BOSS", x + w / 2, y + h / 2 + 1);
      }
      c.restore();
    }
  }

  window.BossGame = BossGame;
})();
