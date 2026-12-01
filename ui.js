// ============================================================
//  화면 조립: 보스 프로필, 해금 카드, 이력서 패널, 30초 요약, 저장
// ============================================================
(() => {
  const P = window.PORTFOLIO;
  const C = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const PHASES = P.phases;
  const N = PHASES.length;

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
  const linkAttrs = (href) => href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"';
  const iconHtml = (it, size) => it.icon
    ? `<img class="icon" src="https://cdn.simpleicons.org/${esc(it.icon)}" alt="" width="${size}" height="${size}" data-name="${esc(it.name)}">`
    : `<span class="icon-text" style="--s:${size}px">${esc(it.name.slice(0, 2))}</span>`;
  const HINT = (what) => `<span class="hint"><span class="only-desk"><b>SPACE</b> · 클릭으로 ${what}</span><span class="only-mobile"><b>탭</b>해서 ${what}</span></span>`;
  // [작성 예정 …] 자리표시는 눈에 띄게
  const fillText = (s) => esc(s).replace(/\[작성 예정[^\]]*\]/g, (m) => `<span class="todo">${m}</span>`);

  // 보스 그림: CONFIG.BOSS_IMAGE가 있으면 이미지, 없으면 자리표시
  const avatarHtml = () => C.BOSS_IMAGE
    ? `<img class="avatar-img" src="${esc(C.BOSS_IMAGE)}" alt="보스(지원자) 이미지">`
    : `<span class="avatar-ph" aria-hidden="true">BOSS</span>`;

  // ---------- 저장 ----------
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(C.STORAGE_KEY));
      if (s && Array.isArray(s.unlocked)) {
        // 순서대로만 해금되므로 앞에서부터 이어진 것만 인정
        const ids = PHASES.map((p) => p.id);
        const ok = [];
        for (const id of ids) { if (s.unlocked.includes(id)) ok.push(id); else break; }
        return { unlocked: ok };
      }
    } catch (e) { /* 저장소를 못 쓰면 새로 시작 */ }
    return { unlocked: [] };
  }
  function save() {
    try { localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 무시 */ }
  }
  let state = load();
  const current = () => state.unlocked.length;        // 지금 싸우는 페이즈 번호(0부터)
  const isDone = () => state.unlocked.length >= N;
  const unlock = (i) => { if (!state.unlocked.includes(PHASES[i].id)) state.unlocked.push(PHASES[i].id); save(); };

  // ---------- 보스 프로필 카드 ----------
  function renderBossCard() {
    const pr = P.profile;
    $("#boss-card").innerHTML = `
      <div class="boss-avatar" id="boss-avatar">${avatarHtml()}</div>
      <div class="boss-info">
        <p class="boss-tag">BOSS · 지원자</p>
        <h1 class="boss-name">${esc(pr.name)}</h1>
        <p class="boss-role">${esc(pr.role)}</p>
        <p class="boss-sum">${esc(pr.summary)}</p>
        <p class="boss-contact">${P.contact.map((c) => `<a href="${esc(c.href)}"${linkAttrs(c.href)}>${esc(c.label)}</a>`).join("")}</p>
      </div>`;
  }
  // 피격 시 프로필 카드의 보스 그림도 같이 반응
  let hitTimer;
  function bossCardHit(sec) {
    const box = $("#boss-avatar");
    if (!box) return;
    const img = box.querySelector("img");
    box.classList.add("hit");
    if (img && C.BOSS_HIT_IMAGE) img.src = C.BOSS_HIT_IMAGE;
    clearTimeout(hitTimer);
    hitTimer = setTimeout(() => {
      box.classList.remove("hit");
      if (img && C.BOSS_HIT_IMAGE) img.src = C.BOSS_IMAGE;
    }, sec * 1000);
  }

  // ---------- 페이즈 카드 (해금 카드 / 이력서 / 요약 공용) ----------
  function stackHtml(size) {
    return `<div class="stack-row">${P.stack.main.map((s) => `<span class="stack-item">${iconHtml(s, size)}<span>${esc(s.name)}</span></span>`).join("")}</div>
      <p class="learning"><span class="k">Learning</span>${P.stack.learning.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p>`;
  }
  function phaseBody(i, iconSize) {
    const ph = PHASES[i];
    let h = "";
    if (ph.type === "stack") h += stackHtml(iconSize);
    h += `<dl class="lines">${ph.lines.map((l) => `<div><dt>${esc(l.k)}</dt><dd>${fillText(l.v)}</dd></div>`).join("")}</dl>`;
    return h;
  }
  function phaseHead(i) {
    const ph = PHASES[i];
    return `<p class="ph-tag">PHASE ${i + 1} · ${esc(ph.tag)}</p><p class="ph-title">${esc(ph.title)}</p>`;
  }

  // ---------- 모달 ----------
  const modal = $("#modal");
  let modalOnClose = null;
  function openCard(i, kind, onClose) {
    const last = i === N - 1;
    $("#modal-title").textContent = kind === "unlock" ? `PHASE ${i + 1} 해금!` : `PHASE ${i + 1}`;
    $("#modal-body").innerHTML = phaseHead(i) + phaseBody(i, 40);
    $("#modal-close").textContent = kind === "unlock" ? (last ? "결과 보기 ▶" : "계속 파헤치기 ▶") : "닫기";
    modal.classList.toggle("unlock", kind === "unlock");
    modalOnClose = onClose || null;
    modal.hidden = false;
    game.setPaused(true);
    $("#modal-close").focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.activeElement?.blur?.();
    if (fullView.hidden) game.setPaused(false);
    const fn = modalOnClose;
    modalOnClose = null;
    fn?.();
  }
  $("#modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  window.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeModal(); }
  });

  // 버튼을 누른 뒤 포커스를 놓아서 SPACE가 버튼을 다시 누르지 않게
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button, summary");
    if (b && !b.closest("#modal")) b.blur();
  });

  // ---------- 이력서 패널 ----------
  const resumeEl = $("#resume");
  function renderPanel(flashIdx) {
    let h = "";
    PHASES.forEach((ph, i) => {
      if (i < current()) {
        h += `<button type="button" class="phase-item${i === flashIdx ? " flash" : ""}" data-i="${i}">
          ${phaseHead(i)}<span class="more">자세히 ▸</span></button>`;
      } else {
        h += `<div class="phase-item locked"><p class="ph-tag">PHASE ${i + 1}</p><p class="ph-title">??? 잠김</p></div>`;
      }
    });
    resumeEl.innerHTML = h;
    $("#paper-count").textContent = isDone() ? `해금 ${N}/${N} 완성!` : `해금 ${current()}/${N}`;
    $("#hud-phase").textContent = isDone() ? "CLEAR" : `${current() + 1}/${N}`;
    $("#btn-skip").disabled = isDone();
  }
  resumeEl.addEventListener("click", (e) => {
    const b = e.target.closest(".phase-item[data-i]");
    if (b) openCard(+b.dataset.i, "view");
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

  // ---------- 진행 ----------
  const timeline = []; // 측정용: 페이즈별 플레이 시간

  function afterUnlock(i) {
    if (i + 1 < N) game.startPhase(i + 1);
    else complete();
  }
  function onUnlocked(i) {
    unlock(i);
    renderPanel(i);
    openCard(i, "unlock", () => afterUnlock(i));
  }
  function complete() {
    renderPanel();
    game.finish(
      `<b class="big">파헤치기 완료!</b><span>지원자의 핵심 ${N}가지를 모두 해금했어요</span><button type="button" class="px-btn primary" id="btn-see-all">30초 요약 보기</button>`,
      () => openFull()
    );
    $("#btn-see-all").addEventListener("click", () => openFull());
  }

  const game = new window.BossGame($("#game"), $("#game-msg"), C, {
    inputBlocked: () => !modal.hidden || !fullView.hidden,
    onLives(n) { $("#hud-lives").textContent = "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, C.LIVES - n)); },
    onBossHit: bossCardHit,
    onPhaseClear(i, time) {
      if (i !== current()) return; // 연출 중에 건너뛰기·리셋을 눌렀으면 무시
      timeline.push({ phase: i + 1, seconds: +time.toFixed(2) });
      onUnlocked(i);
    },
    onLivesOut() {
      game.halt(
        `<b class="big">GAME OVER</b><span>해금한 카드는 그대로예요</span>${HINT("이 페이즈 다시")}`,
        () => game.startPhase(current())
      );
    },
  });

  // ---------- 버튼 ----------
  $("#btn-skip").addEventListener("click", () => {
    if (isDone() || !modal.hidden) return;
    const i = current();
    game.halt(null);
    onUnlocked(i);
  });

  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("처음부터 다시 할까요? 해금한 카드가 모두 잠겨요.")) return;
    state = { unlocked: [] };
    save();
    timeline.length = 0;
    closeFull();
    renderPanel();
    game.startPhase(0);
  });

  // ---------- 30초 요약 보기 ----------
  const fullView = $("#full-view");
  const btnFull = $("#btn-full");
  function renderFull() {
    const pr = P.profile;
    let h = isDone() ? `<p class="full-banner">★ 파헤치기 완료 — 30초 요약 ★</p>` : "";
    h += `<header class="sum-head">
        <div class="boss-avatar big">${avatarHtml()}</div>
        <div>
          <h1 class="sum-name">${esc(pr.name)}</h1>
          <p class="sum-role">${esc(pr.role)}</p>
          <p class="sum-sum">${esc(pr.summary)}</p>
          <ul class="sum-contact">${P.contact.map((c) => `<li><span class="k">${esc(c.label)}</span><a href="${esc(c.href)}"${linkAttrs(c.href)}>${esc(c.text)}</a></li>`).join("")}</ul>
        </div>
      </header>`;
    h += `<h2 class="sec">핵심 ${N}가지</h2><div class="sum-phases">`;
    PHASES.forEach((ph, i) => { h += `<article class="sum-card">${phaseHead(i)}${phaseBody(i, 28)}</article>`; });
    h += `</div>`;
    h += `<h2 class="sec">${esc(P.campus.title)} <small class="nowrap">${esc(P.campus.period)}</small></h2><ul class="sum-campus">`;
    h += P.campus.items.map((c) => `<li><span class="t">${esc(c.title)}</span><span class="d">${esc(c.desc)}</span></li>`).join("");
    h += `</ul>`;
    $("#full-inner").innerHTML = h;
  }
  function openFull() {
    closeModal();
    renderFull();
    fullView.hidden = false;
    document.body.classList.add("full-open");
    btnFull.textContent = "게임으로";
    btnFull.setAttribute("aria-pressed", "true");
    game.setPaused(true);
    window.scrollTo(0, 0);
  }
  function closeFull() {
    if (fullView.hidden) return;
    fullView.hidden = true;
    document.body.classList.remove("full-open");
    btnFull.textContent = "30초 요약 보기";
    btnFull.setAttribute("aria-pressed", "false");
    if (modal.hidden) game.setPaused(false);
  }
  btnFull.addEventListener("click", () => (fullView.hidden ? openFull() : closeFull()));

  // ---------- 시작 ----------
  renderBossCard();
  renderPanel();
  if (isDone()) { game.startPhase(N - 1); complete(); }
  else game.startPhase(current());

  // 측정·테스트용 (주소 뒤에 ?debug 를 붙였을 때만)
  if (new URLSearchParams(location.search).has("debug")) {
    window.__boss = { game, timeline, state: () => state };
  }
})();
