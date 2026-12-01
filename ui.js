// ============================================================
//  화면 조립: 파츠 목록, 조립 중인 이력서, 팝업, 전체 보기, 저장
// ============================================================
(() => {
  const P = window.PORTFOLIO;
  const C = window.CONFIG;
  const $ = (s) => document.querySelector(s);

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
  const iconHtml = (it, size) => it.icon
    ? `<img class="icon" src="https://cdn.simpleicons.org/${esc(it.icon)}" alt="" width="${size}" height="${size}" data-name="${esc(it.name)}">`
    : `<span class="icon-text" style="--s:${size}px">${esc(it.name.slice(0, 2))}</span>`;
  const linkAttrs = (href) => href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"';

  // ---------- 파츠 (획득 순서 = 배열 순서) ----------
  const parts = [];
  parts.push({ id: "profile", round: 1, label: "이름 · 한 줄 소개" });
  P.contact.forEach((c) => parts.push({ id: "contact-" + c.id, round: 1, label: c.label, data: c }));
  P.stack.main.forEach((s) => parts.push({ id: "stack-" + s.id, round: 1, label: s.name, data: s }));
  parts.push({ id: "learning", round: 1, label: "Learning" });
  P.campus.items.forEach((c) => parts.push({ id: "campus-" + c.id, round: 2, label: c.title, data: c }));
  P.projects.forEach((p) => parts.push({ id: "project-" + p.id, round: 3, label: p.title, data: p }));
  const partById = Object.fromEntries(parts.map((p) => [p.id, p]));
  const ROUNDS = 3;
  const HINT = (what) => `<span class="hint"><span class="only-desk"><b>SPACE</b> · 클릭으로 ${what}</span><span class="only-mobile"><b>탭</b>해서 ${what}</span></span>`;
  const ROUND_NAMES = { 1: "Contact · Tech Stack", 2: "NVIDIA AI Campus", 3: "Projects" };

  // ---------- 저장 ----------
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(C.STORAGE_KEY));
      if (s && s.round >= 1 && s.round <= ROUNDS && Array.isArray(s.acquired)) {
        return { round: s.round, done: !!s.done, acquired: s.acquired.filter((id) => partById[id]) };
      }
    } catch (e) { /* 저장소를 못 쓰면 새로 시작 */ }
    return { round: 1, done: false, acquired: [] };
  }
  function save() {
    try { localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 무시 */ }
  }
  let state = load();
  const has = (id) => state.acquired.includes(id);

  // ---------- 이력서 렌더링 (게임 패널 / 전체 보기 공용) ----------
  // mode: "compact" = 게임 옆 조립 중 이력서, "full" = 전체 보기
  function slot(id, got, mode, inner, ph) {
    if (!got) return `<div class="slot empty" data-id="${id}" aria-label="아직 획득하지 않은 칸">${ph}</div>`;
    if (mode === "compact") return `<button type="button" class="slot filled" data-id="${id}">${inner}</button>`;
    return `<div class="slot filled" data-id="${id}">${inner}</div>`;
  }
  const bar = (w) => `<span class="ph" style="width:${w}%"></span>`;

  function renderResume(el, isGot, mode) {
    const full = mode === "full";
    const pr = P.profile;
    const anyCampus = P.campus.items.some((c) => isGot("campus-" + c.id));

    let h = `<div class="resume ${mode}">`;
    h += slot("profile", isGot("profile"), mode,
      `<span class="r-name">${esc(pr.name)}</span><span class="r-role">${esc(pr.role)}</span><span class="r-sum">${esc(pr.summary)}</span>`,
      `<span class="ph ph-big" style="width:40%"></span>${bar(70)}${bar(85)}`);

    h += `<h3 class="r-sec">CONTACT</h3><div class="r-contact">`;
    for (const c of P.contact) {
      const inner = full
        ? `<span class="k">${esc(c.label)}</span><a href="${esc(c.href)}"${linkAttrs(c.href)}>${esc(c.text)}</a>`
        : `<span class="k">${esc(c.label)}</span><span class="v">${esc(c.text)}</span>`;
      h += slot("contact-" + c.id, isGot("contact-" + c.id), mode, inner, `${bar(18)}${bar(60)}`);
    }
    h += `</div>`;

    h += `<h3 class="r-sec">TECH STACK</h3><div class="r-stack">`;
    for (const s of P.stack.main) {
      h += slot("stack-" + s.id, isGot("stack-" + s.id), mode,
        `${iconHtml(s, full ? 36 : 22)}<span class="nm">${esc(s.name)}</span>`,
        `<span class="ph ph-sq"></span>${bar(80)}`);
    }
    h += `</div>`;
    h += slot("learning", isGot("learning"), mode,
      `<span class="k">Learning</span><span class="tags">${P.stack.learning.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</span>`,
      `${bar(18)}${bar(16)}${bar(16)}${bar(16)}`);

    h += `<h3 class="r-sec">${esc(P.campus.title.toUpperCase())}${anyCampus ? ` <small class="nowrap">${esc(P.campus.period)}</small>` : ""}</h3><div class="r-campus">`;
    for (const c of P.campus.items) {
      const inner = full
        ? `<span class="t">${esc(c.title)}</span><span class="d">${esc(c.desc)}</span>`
        : `<span class="t">${esc(c.title)}</span>`;
      h += slot("campus-" + c.id, isGot("campus-" + c.id), mode, inner, `${bar(55)}${full ? bar(90) : ""}`);
    }
    h += `</div>`;

    h += `<h3 class="r-sec">PROJECTS</h3><div class="r-projects">`;
    for (const p of P.projects) {
      const more = full
        ? (p.href ? `<a class="more" href="${esc(p.href)}">자세히 →</a>` : `<span class="more soon">자세히 (준비 중)</span>`)
        : "";
      h += slot("project-" + p.id, isGot("project-" + p.id), mode,
        `<span class="t">${esc(p.title)}</span><span class="d">${esc(p.summary)}</span>${more}`,
        `${bar(45)}${bar(75)}`);
    }
    h += `</div></div>`;
    el.innerHTML = h;
  }

  // ---------- 상세 카드 (팝업) ----------
  function detailHtml(id) {
    const part = partById[id];
    const d = part.data;
    if (id === "profile") {
      const pr = P.profile;
      return `<p class="dt-name">${esc(pr.name)}</p><p class="dt-role">${esc(pr.role)}</p><p>${esc(pr.summary)}</p>`;
    }
    if (id.startsWith("contact-")) {
      return `<p class="dt-k">${esc(d.label)}</p><p><a href="${esc(d.href)}"${linkAttrs(d.href)}>${esc(d.text)}</a></p>`;
    }
    if (id.startsWith("stack-")) {
      return `<div class="dt-icon">${iconHtml(d, 64)}</div><p class="dt-center">${esc(d.name)}</p><p class="dt-note">메인 기술 스택</p>`;
    }
    if (id === "learning") {
      return `<p class="dt-k">Learning — 공부 중인 기술</p><p class="tags">${P.stack.learning.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p>`;
    }
    if (id.startsWith("campus-")) {
      return `<p class="dt-k">${esc(P.campus.title)} · <span class="nowrap">${esc(P.campus.period)}</span></p><p class="dt-title">${esc(d.title)}</p><p>${esc(d.desc)}</p>`;
    }
    if (id.startsWith("project-")) {
      const more = d.href ? `<a href="${esc(d.href)}">자세히 →</a>` : `<span class="dt-note">상세 페이지 준비 중</span>`;
      return `<p class="dt-k">Project</p><p class="dt-title">${esc(d.title)}</p><p>${esc(d.summary)}</p><p>${more}</p>`;
    }
    return "";
  }

  const modal = $("#modal");
  let modalReturnFocus = null;
  let pausedByModal = false;
  function openModal(id) {
    const part = partById[id];
    $("#modal-title").textContent = part.label;
    $("#modal-body").innerHTML = detailHtml(id);
    modalReturnFocus = document.activeElement;
    modal.hidden = false;
    pausedByModal = !game.paused;
    game.setPaused(true);
    $("#modal-close").focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    if (pausedByModal && fullView.hidden) game.setPaused(false);
    pausedByModal = false;
    modalReturnFocus?.focus?.();
  }
  $("#modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  // ---------- 조립 중인 이력서 패널 ----------
  const resumeEl = $("#resume");
  function renderPanel(flashId) {
    renderResume(resumeEl, has, "compact");
    if (flashId) {
      const s = resumeEl.querySelector(`[data-id="${flashId}"]`);
      if (s) s.classList.add("flash");
    }
    $("#hud-parts").textContent = `${state.acquired.length}/${parts.length}`;
    $("#hud-round").textContent = state.done ? "CLEAR" : `R${state.round}/${ROUNDS}`;
    $("#hud-round-name").textContent = state.done ? "모든 라운드 완료" : ROUND_NAMES[state.round];
    $("#btn-skip").disabled = state.done;
    $("#paper-status").textContent = state.done ? "완성!" : "조립 중…";
  }
  resumeEl.addEventListener("click", (e) => {
    const b = e.target.closest(".slot.filled");
    if (b) openModal(b.dataset.id);
  });

  // 아이콘 로드 실패 → 텍스트 카드
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.classList.contains("icon")) return;
    const span = document.createElement("span");
    span.className = "icon-text";
    span.style.setProperty("--s", img.width + "px");
    span.textContent = (img.dataset.name || "?").slice(0, 2);
    img.replaceWith(span);
  }, true);

  // ---------- 알림 ----------
  const toast = $("#toast");
  let toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.remove("show");
    void toast.offsetWidth; // 애니메이션 재시작
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toast.classList.remove("show");
  }

  // ---------- 파츠 획득 ----------
  let sinceBlocks = 0, sinceTime = 0;
  const remainingInRound = (r) => parts.filter((p) => p.round === r && !has(p.id));

  function acquireNext() {
    const next = remainingInRound(state.round)[0];
    sinceBlocks = 0; sinceTime = 0;
    if (!next) return;
    state.acquired.push(next.id);
    save();
    renderPanel(next.id);
    showToast(`+ ${next.label} 획득!`);
  }
  function acquireRestOfRound() {
    const rest = remainingInRound(state.round);
    rest.forEach((p) => state.acquired.push(p.id));
    sinceBlocks = 0; sinceTime = 0;
    return rest.length;
  }
  function checkAcquire() {
    if (sinceBlocks >= C.BLOCKS_PER_PART || sinceTime >= C.SECONDS_PER_PART) acquireNext();
  }

  function advanceRound(msgPrefix) {
    if (state.round >= ROUNDS) return finish();
    state.round += 1;
    save();
    renderPanel();
    game.loadRound(state.round);
    if (msgPrefix) showToast(msgPrefix);
  }

  function finish() {
    hideToast();
    state.done = true;
    save();
    renderPanel();
    game.clearBricks();
    game.halt(
      `<b class="big">ALL CLEAR!</b><span>이력서가 완성됐어요</span><button type="button" class="px-btn" id="btn-see-all">완성된 포트폴리오 보기</button>`,
      () => openFull(true)
    );
    $("#btn-see-all").addEventListener("click", () => openFull(true));
  }

  // ---------- 게임 연결 ----------
  const game = new window.BreakerGame($("#game"), $("#game-msg"), C, {
    onBrick() { sinceBlocks += 1; checkAcquire(); },
    onPlayTime(dt) { sinceTime += dt; checkAcquire(); },
    onLives(n) { $("#hud-lives").textContent = "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, C.LIVES - n)); },
    onRoundClear() {
      const r = state.round;
      const n = acquireRestOfRound();
      save();
      renderPanel();
      if (n) showToast(`라운드 보너스: 파츠 ${n}개 자동 획득`);
      if (r >= ROUNDS) return finish();
      game.halt(
        `<b class="big">ROUND ${r} CLEAR</b><span>다음: ${esc(ROUND_NAMES[r + 1])}</span>${HINT("계속")}`,
        () => advanceRound()
      );
    },
    onLivesOut() {
      game.halt(
        `<b class="big">GAME OVER</b><span>모은 파츠는 그대로예요</span>${HINT("라운드 다시")}`,
        () => game.loadRound(state.round)
      );
    },
  });

  // ---------- 버튼 ----------
  $("#btn-skip").addEventListener("click", () => {
    if (state.done) return;
    const r = state.round;
    acquireRestOfRound();
    save();
    renderPanel();
    if (r >= ROUNDS) finish();
    else advanceRound(`ROUND ${r} 건너뜀 — 파츠 모두 획득`);
  });

  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("처음부터 다시 할까요? 모은 파츠가 모두 사라져요.")) return;
    state = { round: 1, done: false, acquired: [] };
    sinceBlocks = 0; sinceTime = 0;
    save();
    closeFull();
    renderPanel();
    game.loadRound(1);
  });

  // ---------- 전체 보기 ----------
  const fullView = $("#full-view");
  const btnFull = $("#btn-full");
  function openFull(cleared) {
    closeModal();
    renderResume($("#full-resume"), () => true, "full");
    $("#full-banner").hidden = !(cleared || state.done);
    fullView.hidden = false;
    document.body.classList.add("full-open");
    btnFull.textContent = "게임으로";
    btnFull.setAttribute("aria-pressed", "true");
    game.setPaused(true);
    fullView.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  function closeFull() {
    if (fullView.hidden) return;
    fullView.hidden = true;
    document.body.classList.remove("full-open");
    btnFull.textContent = "이력서 바로 보기";
    btnFull.setAttribute("aria-pressed", "false");
    game.setPaused(false);
  }
  btnFull.addEventListener("click", () => (fullView.hidden ? openFull(false) : closeFull()));

  // ---------- 시작 ----------
  $("#mini-profile").innerHTML = `<b>${esc(P.profile.name)}</b> · ${esc(P.profile.role)}`;
  renderPanel();
  if (state.done) {
    game.loadRound(ROUNDS);
    finish();
  } else {
    game.loadRound(state.round);
  }
})();
