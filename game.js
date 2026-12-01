// ============================================================
//  보스전 블럭 깨기 엔진 — 내용은 모르고, 이벤트만 hooks로 알린다.
//  화면 좌표는 320x240 고정(픽셀 아트), CSS로 확대한다.
// ============================================================
(() => {
  const W = 320, H = 240;
  const PADDLE_H = 6, PADDLE_Y = H - 18, BALL = 4;
  const KEY_SPEED = 240;

  // 보스 몸통 (맞으면 공이 튕기고 HP가 1 깎인다)
  // 원형 초상화를 쓰므로 정사각형. 방패 격자의 보스 자리(3~5열, 2~4줄) 안에 들어간다.
  // 기본 30x30, 중심 (160, 71). CONFIG.BOSS_SCALE 배율로 키운다 (생성자에서 정함).
  const BOSS_BASE = { cx: 160, cy: 71, size: 30 };
  let BOSS = { x: 145, y: 56, w: 30, h: 30 };
  const scaleBoss = (k) => {
    const s = Math.round(BOSS_BASE.size * (k || 1));
    return { x: BOSS_BASE.cx - s / 2, y: BOSS_BASE.cy - s / 2, w: s, h: s };
  };
  const PORTRAIT_FILL = 0.92; // 초상화 원이 이미지 폭에서 차지하는 비율 (가장자리 여백 잘라내기)

  // 방패 블럭 격자: 9칸 x 7줄, 한 칸 20x10. 보스는 가운데(3~5열, 1~5줄 근처)에 있다.
  const GRID_X = 70, GRID_Y = 36, CELL_W = 20, CELL_H = 10;
  const SHIELD_COLORS = ["#ff004d", "#ffa300", "#00e436", "#29adff", "#ff77a8"];
  // 페이즈별 방패 모양: "#" = 블럭. 3~5열 2~4줄은 보스 자리라 비워 둔다.
  const LAYOUTS = [
    [ // 1: 보스 아래 3개 — 쉬움
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "...###...",
    ],
    [ // 2: 위 1개 + 양옆
      "....#....",
      ".........",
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
      "...#.#...",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "....#....",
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
      BOSS = scaleBoss(config.BOSS_SCALE);
      this.setupSprite(hooks.bossSprite, config.BOSS_IMAGE);
      this.bindInput();
      this.last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    // ---------- 보스 이미지 (캔버스 위에 겹친 <img>) ----------
    // 저해상도 캔버스에 그리면 뭉개지므로, 같은 위치·크기에 HTML 이미지를 겹쳐 선명하게 보여준다.
    // 위치·크기는 캔버스 좌표의 비율(%)로 잡아서 캔버스 크기가 바뀌어도 자동으로 맞는다.
    // 충돌 판정은 그대로 BOSS 영역으로 한다.
    setupSprite(el, src) {
      this.sprite = null;
      if (!el || !src) return;
      const img = el.querySelector("img");
      el.style.left = (BOSS.x / W) * 100 + "%";
      el.style.top = (BOSS.y / H) * 100 + "%";
      el.style.width = (BOSS.w / W) * 100 + "%";
      el.style.height = (BOSS.h / H) * 100 + "%";
      img.onerror = () => { el.hidden = true; this.sprite = null; }; // 실패하면 캔버스 자리표시로
      img.src = src;
      el.hidden = false;
      this.sprite = el;
    }

    syncSprite() {
      const el = this.sprite;
      if (!el) return;
      el.classList.toggle("hit", this.bossHit > 0);
      el.classList.toggle("done", this.mode === "done");
    }

    // ---------- 페이즈 ----------
    // banner: 라운드 시작 안내 (공은 SPACE·클릭 전까지 대기), label: 게임판 상단 HP 옆 섹션 이름
    startPhase(i, banner, label) {
      this.label = label || "";
      this.phase = i;
      this.bricks = [];
      LAYOUTS[i].forEach((row, r) => {
        [...row].forEach((ch, c) => {
          if (ch !== "#") return;
          this.bricks.push({ x: GRID_X + c * CELL_W, y: GRID_Y + r * CELL_H, alive: true });
        });
      });
      this.brickTotal = this.bricks.length;
      this.hpMax = this.cfg.PHASE_HP;
      this.hp = this.hpMax;
      this.bodyCool = 0;
      this.color = SHIELD_COLORS[i % SHIELD_COLORS.length];
      this.lives = this.cfg.LIVES;
      this.speedMult = 1;
      this.phaseTime = 0;
      this.particles = [];
      this.onContinue = null;
      this.hooks.onLives?.(this.lives);
      this.resetBall(banner);
    }

    resetBall(banner) {
      this.mode = "ready";
      this.ball = { x: 0, y: 0, vx: 0, vy: 0 };
      this.stickBall();
      if (banner) this.showMsg(banner, "banner");
      else this.showMsg('<span class="only-desk"><b>SPACE</b> · 클릭으로 발사</span><span class="only-mobile"><b>탭</b>해서 발사</span>');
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

    showMsg(html, cls) {
      this.msgEl.className = "game-msg" + (cls ? " " + cls : "");
      this.msgEl.innerHTML = html;
      this.msgEl.hidden = false;
    }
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

      // 팝업·포트폴리오 화면이 없으면 SPACE와 방향키는 항상 게임 입력 (포커스와 무관)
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
      this.bodyCool = Math.max(0, (this.bodyCool || 0) - dt);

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

    // 블럭 1개 = HP 1, 몸통 타격 1번 = HP 1 (한 번 닿을 때 여러 번 깎이지 않게 짧은 쿨타임)
    onHit(target) {
      if (target === "boss") {
        if (this.bodyCool > 0) return;
        this.bodyCool = 0.15;
        this.burst(this.ball.x + BALL / 2, this.ball.y + BALL / 2, "#fff1e8", 6, 70);
      } else {
        target.alive = false;
        this.burst(target.x + CELL_W / 2, target.y + CELL_H / 2, this.color, 8, 90);
      }
      this.damage();
    }

    damage() {
      this.hp = Math.max(0, this.hp - 1);
      this.bossHit = this.cfg.HIT_FLASH_SEC;
      this.hooks.onBossHit?.(this.cfg.HIT_FLASH_SEC);
      this.shake = 0.12; this.shakePower = 1.5;
      if (this.hp === 0) this.phaseBreak();
    }

    phaseBreak() {
      this.mode = "halt";
      this.ball = null;
      this.hideMsg();
      const cx = BOSS.x + BOSS.w / 2, cy = BOSS.y + BOSS.h / 2;
      // 남은 방패 블럭도 함께 터진다
      for (const k of this.bricks) if (k.alive) { k.alive = false; this.burst(k.x + CELL_W / 2, k.y + CELL_H / 2, this.color, 6, 120); }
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
      if (this.sprite) this.syncSprite(); else this.drawBoss(c);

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
      const x0 = 30, y0 = 10;
      c.fillStyle = "#fff1e8";
      c.font = "bold 10px Galmuri11, monospace";
      c.textBaseline = "middle";
      c.textAlign = "right";
      c.fillText("HP", x0 - 6, y0 + 3);
      const cur = this.mode === "done" ? n : this.phase;
      for (let i = 0; i < n; i++) {
        const x = x0 + i * (segW + gap);
        c.fillStyle = "#2c2648";
        c.fillRect(x, y0, segW, 6);
        // 앞 페이즈는 이미 깎임, 뒤 페이즈는 가득, 현재 페이즈는 남은 HP 비율
        const ratio = i < cur ? 0 : i > cur ? 1 : (this.hpMax ? this.hp / this.hpMax : 0);
        if (ratio > 0) {
          c.fillStyle = i === cur ? "#ff004d" : "#b0002f";
          c.fillRect(x, y0, Math.ceil(segW * ratio), 6);
        }
      }
      // 현재 섹션 이름
      if (this.label) {
        c.fillStyle = "#ffec27";
        c.font = "bold 9px Galmuri11, monospace";
        c.textAlign = "left";
        c.fillText(this.label, x0 + total + 8, y0 + 3);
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
        // 원형 초상화: 원으로 잘라 그리고, 피격 중엔 빨갛게 번쩍 (피격 이미지가 따로 있으면 그것을 씀)
        const cx = x + w / 2, cy = y + h / 2, r = w / 2;
        const size = w / PORTRAIT_FILL;
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.clip();
        c.imageSmoothingQuality = "high";
        c.drawImage(img, cx - size / 2, cy - size / 2, size, size);
        if (hit && !ready(this.imgHit)) { c.fillStyle = "rgba(255,0,77,0.55)"; c.fillRect(x, y, w, h); }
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
