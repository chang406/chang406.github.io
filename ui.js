// ============================================================
//  화면 조립: 포트폴리오(기본 화면), 보스 프로필, 라운드 보상, 이력서 패널, 저장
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
  const iconSrc = (it) => it.iconUrl || (it.icon ? `https://cdn.simpleicons.org/${it.icon}` : null);
  const iconHtml = (it, size) => iconSrc(it)
    ? `<img class="icon" src="${esc(iconSrc(it))}" alt="" width="${size}" height="${size}" data-name="${esc(it.name)}">`
    : `<span class="icon-text" style="--s:${size}px">${esc(it.name.slice(0, 2))}</span>`;
  const HINT = (what) => `<span class="hint"><span class="only-desk"><b>SPACE</b> · 클릭으로 ${what}</span><span class="only-mobile"><b>탭</b>해서 ${what}</span></span>`;
  // [예시], [작성 예정 …] 자리표시는 눈에 띄게 (대괄호는 떼고 노란 칸으로)
  // 날짜(2026-11-30, 2026.11 등)는 줄 끝에서 나뉘지 않게
  const fillText = (s) => esc(s)
    .replace(/\[(예시|작성 예정)[^\]]*\]/g, (m) => `<span class="todo">${m.slice(1, -1)}</span>`)
    .replace(/\d{4}[.-]\d{1,2}(?:[.-]\d{1,2})?/g, (m) => `<span class="nowrap">${m}</span>`);
  const projectById = Object.fromEntries((P.projects || []).map((p) => [p.id, p]));

  // 보스 그림: CONFIG.BOSS_IMAGE가 있으면 이미지, 없으면 자리표시
  const avatarHtml = () => C.BOSS_IMAGE
    ? `<img class="avatar-img" src="${esc(C.BOSS_IMAGE)}" alt="보스(지원자) 이미지">`
    : `<span class="avatar-ph" aria-hidden="true">BOSS</span>`;

  // 라운드 이름: "TECH STACK", "EDUCATION", "PROJECT 1" …
  const projectNo = (i) => PHASES.slice(0, i + 1).filter((p) => p.project).length;
  const roundLabel = (i) => PHASES[i].project ? `${PHASES[i].round} ${projectNo(i)}` : PHASES[i].round;

  // ---------- 저장 ----------
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(C.STORAGE_KEY));
      if (s && Array.isArray(s.unlocked)) {
        // 순서대로만 해금되므로 앞에서부터 이어진 것만 인정
        const ok = [];
        for (const p of PHASES) { if (s.unlocked.includes(p.id)) ok.push(p.id); else break; }
        const skipped = Array.isArray(s.skipped) ? s.skipped.filter((id) => ok.includes(id)) : [];
        return { unlocked: ok, skipped };
      }
    } catch (e) { /* 저장소를 못 쓰면 새로 시작 */ }
    return { unlocked: [], skipped: [] };
  }
  function save() {
    try { localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 무시 */ }
  }
  let state = load();
  const current = () => state.unlocked.length;        // 지금 싸우는 라운드 번호(0부터)
  const isDone = () => state.unlocked.length >= N;
  // 보너스 카드: 5라운드를 모두 직접 깼을 때만 (건너뛰기를 한 번이라도 썼으면 잠김)
  const bonusOpen = () => isDone() && state.skipped.length === 0;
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

  // ---------- 섹션 내용 (보상 카드 / 포트폴리오 화면 공용) ----------
  const linesHtml = (lines) => lines?.length
    ? `<dl class="lines">${lines.map((l) => `<div><dt>${esc(l.k)}</dt><dd>${fillText(l.v)}${l.note ? `<small class="line-note">${esc(l.note)}</small>` : ""}</dd></div>`).join("")}</dl>` : "";

  function stackHtml(size) {
    return `<div class="stack-row">${P.stack.main.map((s) => `<span class="stack-item">${iconHtml(s, size)}<span>${esc(s.name)}</span></span>`).join("")}</div>
      <p class="learning"><span class="k">Learning</span>${P.stack.learning.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</p>
      ${P.stack.usage?.length ? `<ul class="usage">${P.stack.usage.map((u) => `<li><b>${esc(u.k)}</b>: ${fillText(u.v)}</li>`).join("")}</ul>` : ""}`;
  }
  function educationHtml() {
    return `<p class="edu-head"><b>${esc(P.campus.title)}</b> <span class="nowrap">${esc(P.campus.period)}</span></p>
      <ul class="sum-campus">${P.campus.items.map((c) => `<li><b>${esc(c.title)}</b>: ${fillText(c.desc)}</li>`).join("")}</ul>`;
  }
  // 섹션형 라운드(TECH STACK / EDUCATION)의 카드 본문
  function sectionHtml(i, iconSize) {
    const ph = PHASES[i];
    if (ph.type === "stack") return stackHtml(iconSize) + linesHtml(ph.lines);
    if (ph.type === "education") return educationHtml() + linesHtml(ph.lines);
    return linesHtml(ph.lines);
  }
  function phaseHead(i) {
    return `<p class="ph-tag">ROUND ${i + 1} · ${esc(roundLabel(i))}</p><p class="ph-title">${esc(PHASES[i].title)}</p>`;
  }

  // ---------- 프로젝트 상세 ----------
  function projectHtml(pid) {
    const pj = projectById[pid];
    let h = `<p class="ph-tag">PROJECT</p><p class="ph-title">${esc(pj.title)}: ${esc(pj.subtitle)}</p><dl class="lines detail">`;
    for (const sec of pj.sections) {
      const body = sec.items
        ? `<ul>${sec.items.map((t) => `<li>${fillText(t)}</li>`).join("")}</ul>`
        : fillText(sec.v);
      const note = sec.note ? `<small class="line-note">${esc(sec.note)}</small>` : "";
      h += `<div><dt>${esc(sec.k)}</dt><dd>${body}${note}</dd></div>`;
    }
    h += "</dl>";
    if (pj.gallery?.length) {
      // 이미지 또는 영상(GIF처럼 자동 반복·무음·컨트롤 없음). 둘 다 누르면 크게 보기
      h += `<div class="gallery">${pj.gallery.map((g) => {
        const media = g.video
          ? `<video src="${esc(g.video)}"${g.poster ? ` poster="${esc(g.poster)}"` : ""} autoplay muted loop playsinline preload="metadata" aria-label="${esc(g.alt)}"></video>`
          : `<img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy">`;
        const kind = g.video ? "video" : "img";
        return `
        <figure>
          <button type="button" class="zoom" data-zoom="${esc(g.video || g.src)}" data-kind="${kind}" data-poster="${esc(g.poster || "")}" data-alt="${esc(g.alt)}" aria-label="${esc(g.alt)} 크게 보기">
            ${media}
          </button>
          <figcaption>${fillText(g.caption)}</figcaption>
        </figure>`;
      }).join("")}</div>`;
    }
    if (pj.note) h += `<p class="pj-note">${fillText(pj.note)}</p>`;
    return h;
  }

  // ---------- 이미지·영상 크게 보기 ----------
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.hidden = true;
  lightbox.innerHTML = `<img alt=""><video muted loop playsinline></video><p class="lightbox-hint">눌러서 닫기 · Esc</p>`;
  document.body.appendChild(lightbox);
  const lbImg = lightbox.querySelector("img");
  const lbVideo = lightbox.querySelector("video");
  const openZoom = (src, alt, kind, poster) => {
    const isVideo = kind === "video";
    lbImg.hidden = isVideo;
    lbVideo.hidden = !isVideo;
    if (isVideo) {
      lbVideo.poster = poster || "";
      lbVideo.src = src;
      lbVideo.setAttribute("aria-label", alt || "");
      lbVideo.play().catch(() => {});
    } else {
      lbImg.src = src;
      lbImg.alt = alt || "";
    }
    lightbox.hidden = false;
  };
  const closeZoom = () => {
    lightbox.hidden = true;
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
  };
  lightbox.addEventListener("click", closeZoom);

  // ---------- 모달 ----------
  const modal = $("#modal");
  let modalOnClose = null;
  function openModal({ title, body, button, unlock = false, wide = false, onClose = null }) {
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = body;
    $("#modal-close").textContent = button;
    modal.classList.toggle("unlock", unlock);
    modal.classList.toggle("wide", wide);
    modalOnClose = onClose;
    modal.hidden = false;
    modal.querySelector(".window").scrollTop = 0;
    game.setPaused(true);
    $("#modal-close").focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    $("#modal-body").querySelectorAll("video").forEach((v) => v.pause()); // 닫힌 팝업의 영상은 멈춤
    document.activeElement?.blur?.();
    if (fullView.hidden) game.setPaused(false);
    const fn = modalOnClose;
    modalOnClose = null;
    fn?.();
  }
  $("#modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  $("#modal-body").addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (z) openZoom(z.dataset.zoom, z.dataset.alt, z.dataset.kind, z.dataset.poster);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!lightbox.hidden) { e.preventDefault(); closeZoom(); return; } // 크게 보기 먼저 닫기
    if (modal.hidden) return;
    e.preventDefault();
    closeModal();
  });

  // 라운드 보상 / 다시 보기: 프로젝트면 상세 팝업(이미지 포함), 아니면 섹션 카드
  // kind: "unlock"(라운드 클리어 보상) | "view"(다시 보기)
  function openRound(i, kind, onClose) {
    const unlocking = kind === "unlock";
    const pid = PHASES[i].project;
    const isProject = pid && projectById[pid];
    openModal({
      title: (unlocking ? `ROUND ${i + 1} 해금! — ` : "") + (isProject ? projectById[pid].title : PHASES[i].round),
      body: isProject ? projectHtml(pid) : phaseHead(i) + sectionHtml(i, 40),
      button: unlocking ? (i === N - 1 ? "결과 보기 ▶" : "다음 라운드 ▶") : "닫기",
      unlock: unlocking,
      wide: !!isProject,
      onClose: onClose || null,
    });
  }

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
        h += `<div class="phase-item locked"><p class="ph-tag">ROUND ${i + 1} · ${esc(roundLabel(i))}</p><p class="ph-title">??? 잠김</p></div>`;
      }
    });
    resumeEl.innerHTML = h;
    $("#paper-count").textContent = isDone() ? `해금 ${N}/${N} 완성!` : `해금 ${current()}/${N}`;
    $("#hud-phase").textContent = isDone() ? "CLEAR" : `${current() + 1}/${N}`;
    $("#btn-skip").disabled = isDone();
  }
  resumeEl.addEventListener("click", (e) => {
    const b = e.target.closest(".phase-item[data-i]");
    if (b) openRound(+b.dataset.i, "view");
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

  // ---------- 보너스 카드 ----------
  function bonusHtml() {
    const b = P.bonus;
    return `<p class="ph-tag">BONUS</p><p class="ph-title">${esc(b.title)}</p>
      <ol class="bonus-list">${b.items.map((t) => typeof t === "string" ? `<li>${fillText(t)}</li>` : `<li><p class="bonus-h">${esc(t.h)}</p><p class="bonus-body">${fillText(t.body)}</p></li>`).join("")}</ol>
      <p class="bonus-foot">${esc(b.footer)}</p>`;
  }
  function openBonus() {
    if (!P.bonus || !bonusOpen()) return;
    openModal({ title: "★ 보너스 카드 해금!", body: bonusHtml(), button: "닫기", unlock: true, wide: true });
  }

  // ---------- 진행 ----------
  const timeline = []; // 측정용: 라운드별 플레이 시간

  // 라운드 시작: 큰 배너를 띄우고 SPACE·클릭 전까지 공 대기
  function startRound(i) {
    const ph = PHASES[i];
    const banner = `<b class="round-no">ROUND ${i + 1} / ${N}</b>
      <b class="round-name">${esc(ph.round)}</b>
      <span class="round-mission">${esc(ph.mission || "")}</span>
      ${HINT("시작")}`;
    game.startPhase(i, banner, roundLabel(i));
  }
  function afterUnlock(i) {
    if (i + 1 < N) startRound(i + 1);
    else complete(true);
  }
  function onUnlocked(i) {
    unlock(i);
    renderPanel(i);
    openRound(i, "unlock", () => afterUnlock(i));
  }
  // fresh: 방금 클리어했을 때 true (새로고침 후 복원할 때는 false)
  function complete(fresh) {
    renderPanel();
    const sub = bonusOpen()
      ? "보너스 카드가 열렸어요"
      : "건너뛴 라운드가 있어 보너스 카드는 잠겨 있어요. 리셋 후 직접 깨 보세요";
    game.finish(
      `<b class="big">파헤치기 완료!</b><span>${sub}</span><button type="button" class="px-btn primary" id="btn-see-all">포트폴리오 보기</button>`,
      () => openFull()
    );
    $("#btn-see-all").addEventListener("click", () => openFull());
    if (fresh) openBonus();
  }

  const game = new window.BossGame($("#game"), $("#game-msg"), C, {
    bossSprite: $("#boss-sprite"),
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
        `<b class="big">GAME OVER</b><span>해금한 내용은 그대로예요</span>${HINT("이 라운드 다시")}`,
        () => startRound(current())
      );
    },
  });

  // ---------- 버튼 ----------
  $("#btn-skip").addEventListener("click", () => {
    if (isDone() || !modal.hidden) return;
    const i = current();
    if (!state.skipped.includes(PHASES[i].id)) state.skipped.push(PHASES[i].id);
    game.halt(null);
    onUnlocked(i);
  });

  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("처음부터 다시 할까요? 해금한 내용이 모두 잠겨요.")) return;
    state = { unlocked: [], skipped: [] };
    save();
    timeline.length = 0;
    renderPanel();
    startRound(0);
    if (!fullView.hidden) renderFull();
  });

  // ---------- 포트폴리오 화면 (기본 진입 화면) ----------
  const fullView = $("#full-view");
  const btnFull = $("#btn-full");
  const BTN_TO_GAME = "보스전 도전 ▶";
  const BTN_TO_SUMMARY = "포트폴리오 보기";

  // 보스전 강조 배너 (프로필 아래). 클리어 상태에 따라 문구·버튼이 바뀐다
  function bossBannerHtml() {
    let title = `BOSS: ${esc(P.profile.name)} · ${N} ROUNDS`;
    let text = "보스를 깨며 저를 파헤쳐 보세요. 처치하면 숨겨진 보너스 카드가 열립니다.";
    let btn = `<button type="button" class="px-btn primary banner-btn" data-go-game>보스전 도전 ▶</button>`;
    if (bonusOpen()) {
      title = "CLEARED ✓";
      text = "보스를 처치했습니다. 숨겨진 보너스 카드가 열렸어요.";
      btn = `<button type="button" class="px-btn primary banner-btn" data-bonus>보너스 카드 보기</button>`;
    } else if (isDone()) {
      title = "CLEARED (건너뛰기 포함)";
      text = "보너스 카드는 5라운드를 모두 직접 깨야 열립니다.";
      btn = `<button type="button" class="px-btn primary banner-btn" data-retry>처음부터 도전 ▶</button>`;
    }
    return `<section class="boss-banner${bonusOpen() ? " cleared" : ""}" aria-label="보스전">
        <div class="boss-avatar">${avatarHtml()}</div>
        <div class="banner-text"><p class="banner-title">${title}</p><p class="banner-desc">${text}</p></div>
        ${btn}
      </section>`;
  }

  function renderFull() {
    const pr = P.profile;
    let h = isDone() ? `<p class="full-banner">★ 보스전 클리어 — 끝까지 파헤쳐 주셔서 감사합니다 ★</p>` : "";
    h += `<header class="sum-head">
        <div class="boss-avatar big">${avatarHtml()}</div>
        <div>
          <h1 class="sum-name">${esc(pr.name)}</h1>
          <p class="sum-role">${esc(pr.role)}</p>
          <p class="sum-sum">${esc(pr.summary)}</p>
          ${pr.scope ? `<p class="sum-scope">${esc(pr.scope)}</p>` : ""}
          <ul class="sum-contact">${P.contact.map((c) => `<li><span class="k">${esc(c.label)}</span><a href="${esc(c.href)}"${linkAttrs(c.href)}>${esc(c.text)}</a></li>`).join("")}</ul>
        </div>
      </header>`;
    h += bossBannerHtml();
    const stackPh = PHASES.find((p) => p.type === "stack");
    h += `<h2 class="sec">TECH STACK</h2>${stackHtml(28)}${linesHtml(stackPh?.lines)}`;
    h += `<h2 class="sec">EDUCATION</h2>${educationHtml()}`;
    h += `<h2 class="sec">PROJECTS</h2><div class="sum-projects">`;
    PHASES.forEach((ph) => {
      if (!ph.project || !projectById[ph.project]) return;
      const pj = projectById[ph.project];
      h += `<div class="proj-card" data-project="${esc(pj.id)}" role="button" tabindex="0">
          <span class="t">${esc(pj.title)}</span><span class="d">${esc(pj.subtitle)}</span>
          ${linesHtml(ph.lines)}
          <span class="more">상세 보기 ▸</span>
        </div>`;
    });
    h += `</div>`;
    if (P.next?.length) {
      h += `<section class="next" aria-label="NEXT"><h2 class="next-title">NEXT</h2><ul class="next-list">${P.next.map((t) => `<li>${fillText(t)}</li>`).join("")}</ul></section>`;
    }
    if (P.bonus) {
      h += bonusOpen()
        ? `<div class="bonus-card open">${bonusHtml()}</div>`
        : `<div class="bonus-card locked"><span class="lock" aria-hidden="true">🔒</span><p class="ph-title">???</p><p>보스를 처치하면 열립니다</p></div>`;
    }
    $("#full-inner").innerHTML = h;
  }
  function openFull() {
    closeModal();
    renderFull();
    fullView.hidden = false;
    document.body.classList.add("full-open");
    btnFull.textContent = BTN_TO_GAME;
    btnFull.setAttribute("aria-pressed", "false");
    game.setPaused(true);
    window.scrollTo(0, 0);
  }
  function closeFull() {
    if (fullView.hidden) return;
    fullView.hidden = true;
    document.body.classList.remove("full-open");
    btnFull.textContent = BTN_TO_SUMMARY;
    btnFull.setAttribute("aria-pressed", "true");
    if (modal.hidden) game.setPaused(false);
    window.scrollTo(0, 0);
  }
  btnFull.addEventListener("click", () => (fullView.hidden ? openFull() : closeFull()));
  const fullClick = (target) => {
    if (target.closest("a")) return;
    if (target.closest("[data-go-game]")) return closeFull();
    if (target.closest("[data-bonus]")) return openBonus();
    if (target.closest("[data-retry]")) { $("#btn-reset").click(); if (!isDone()) closeFull(); return; }
    const pj = target.closest("[data-project]");
    if (pj) openModal({ title: projectById[pj.dataset.project].title, body: projectHtml(pj.dataset.project), button: "닫기", wide: true });
  };
  $("#full-inner").addEventListener("click", (e) => fullClick(e.target));
  $("#full-inner").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".proj-card")) { e.preventDefault(); fullClick(e.target); }
  });

  // ---------- 시작: 포트폴리오 화면이 기본 ----------
  renderBossCard();
  renderPanel();
  if (isDone()) { game.startPhase(N - 1, null, ""); complete(); }
  else startRound(current());
  openFull();

  // 측정·테스트용 (주소 뒤에 ?debug 를 붙였을 때만)
  if (new URLSearchParams(location.search).has("debug")) {
    window.__boss = { game, timeline, state: () => state, closeFull };
  }
})();
