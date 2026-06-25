/* ============================================================
   App — flow controller
   intro → scenario → choices → feedback → recovery → summary
   ============================================================ */

const App = (() => {
  let scenarioIndex = 0;
  let currentScenario = null;
  let chosenKey = null;
  let cdTimer = null;
  let recTimer = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function show(screenId) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    const el = document.getElementById(screenId);
    el.classList.add("active");
    el.scrollTop = 0;
  }

  /* ---------- INTRO ---------- */
  function renderIntro() {
    show("s-intro");
  }

  function begin() {
    AudioEngine.start();
    scenarioIndex = 0;
    loadScenario(0);
  }

  /* ---------- SCENARIO ---------- */
  function loadScenario(i) {
    clearTimeout(cdTimer);
    currentScenario = SCENARIOS[i];
    chosenKey = null;
    const s = currentScenario;

    // progress dots
    renderDots("scn-dots", i);

    // media
    const media = $("#scn-media");
    media.style.backgroundImage = `url('${s.media}')`;
    media.classList.add("placeholder"); // stays as placeholder until real img loads
    const probe = new Image();
    probe.onload = () => { media.classList.remove("placeholder"); media.style.backgroundImage = `url('${s.media}')`; };
    probe.onerror = () => { media.classList.add("placeholder"); media.style.backgroundImage = "none"; };
    probe.src = s.media;

    // scoreboard
    $("#sb-you-name").textContent = s.you.name;
    $("#sb-you-flag").textContent = s.you.flag;
    $("#sb-opp-name").textContent = s.opp.name;
    $("#sb-opp-flag").textContent = s.opp.flag;
    $("#sb-you-score").textContent = s.you.score;
    $("#sb-opp-score").textContent = s.opp.score;
    $("#sb-period").textContent = s.phase;

    // cue + pressure (word reveal)
    $("#scn-cue").textContent = s.cue;
    revealWords($("#scn-pressure"), s.pressure);
    const sub = $("#scn-sub");
    sub.innerHTML = s.sub;
    sub.style.animationDelay = (s.pressure.split(" ").length * 0.05 + 0.2) + "s";

    show("s-scenario");
    $("#s-scenario .stage").classList.add("live");

    // flash the score that just changed
    setTimeout(() => {
      const flashEl = s.flashScore === "you" ? $("#sb-you-score") : $("#sb-opp-score");
      flashEl.classList.add("flash");
      setTimeout(() => flashEl.classList.remove("flash"), 600);
    }, 400);

    // countdown
    startCountdown(s.countdown);
  }

  function revealWords(el, text) {
    el.innerHTML = "";
    text.split(" ").forEach((w, idx) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = w + "\u00A0";
      span.style.animationDelay = (idx * 0.05) + "s";
      el.appendChild(span);
    });
  }

  /* ---------- COUNTDOWN ---------- */
  function startCountdown(cd) {
    const ring = $("#cd-prog");
    const numEl = $("#cd-num");
    const labelEl = $("#cd-label");
    labelEl.innerHTML = cd.label;
    const C = 2 * Math.PI * 24; // r=24
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = 0;

    let remaining = cd.from;
    numEl.textContent = remaining;
    let intensity = 1;

    clearInterval(cdTimer);
    cdTimer = setInterval(() => {
      remaining--;
      intensity++;
      AudioEngine.intensify(intensity);
      if (remaining <= 0) {
        numEl.textContent = 0;
        ring.style.strokeDashoffset = C;
        ring.style.stroke = "var(--alert)";
        clearInterval(cdTimer);
        // auto-advance to choices when timer expires
        setTimeout(() => { if (currentScenario && !chosenKey) goToChoices(); }, 500);
        return;
      }
      numEl.textContent = remaining;
      const frac = remaining / cd.from;
      ring.style.strokeDashoffset = C * (1 - frac);
    }, 1000);
  }

  function goToChoices() {
    clearInterval(cdTimer);
    const s = currentScenario;
    $("#choices-prompt").textContent = s.prompt;
    $("#choices-cue").textContent = s.cue;

    const list = $("#choices-list");
    list.innerHTML = "";
    s.choices.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = "choice";
      btn.style.animationDelay = (idx * 0.08 + 0.1) + "s";
      btn.innerHTML = `<span class="key">${c.key}</span><span class="ctxt">${c.text}</span>`;
      btn.onclick = () => selectChoice(c.key);
      list.appendChild(btn);
    });
    show("s-choices");
  }

  /* ---------- FEEDBACK ---------- */
  function selectChoice(key) {
    chosenKey = key;
    const s = currentScenario;
    const fb = s.feedback[key];

    const head = $("#fb-head");
    head.dataset.tier = fb.tier;
    const badge = $("#fb-badge");
    badge.dataset.tier = fb.tier;

    const tierMeta = {
      steady: { label: "안정적 선택", ico: "✓" },
      warn:   { label: "주의 필요",   ico: "!" },
      alert:  { label: "무너짐 경로",  ico: "✕" }
    }[fb.tier];

    badge.innerHTML = `<span class="ico">${tierMeta.ico}</span>${tierMeta.label}`;
    $("#fb-title").textContent = fb.title;
    $("#fb-what").innerHTML = fb.what;

    // consequence block
    const cons = $("#fb-consequence");
    cons.dataset.tier = fb.tier;
    const consIco = { steady: "→", warn: "≈", alert: "↓" }[fb.tier];
    $("#fb-cons-ico").textContent = consIco;
    $("#fb-cons-lbl").textContent = fb.nextLbl;
    $("#fb-cons-text").innerHTML = `<b>${fb.next}</b>`;

    // recovery CTA label adapts to tier
    const recBtn = $("#fb-to-recovery");
    recBtn.textContent = fb.tier === "steady" ? "복귀 루틴으로 굳히기" : "복귀 루틴으로 리셋";

    show("s-feedback");
  }

  /* ---------- RECOVERY ROUTINE ---------- */
  function startRecovery() {
    AudioEngine.calm();
    show("s-recovery");
    runRecoverySequence();
  }

  function runRecoverySequence() {
    clearTimeout(recTimer);
    const stepEls = $$(".rec-step");
    const cueEl = $("#rec-cue");
    const orb = $("#rec-orb");
    const orbPhase = $("#orb-phase-txt");
    const orbCount = $("#orb-phase-num");

    let step = 0;

    function activateStep(idx) {
      stepEls.forEach((el, i) => el.classList.toggle("active", i === idx));
      cueEl.innerHTML = RECOVERY.cues[idx];
    }

    // Step 0: breathing (one full box-breath cycle, ~14s)
    function doBreath() {
      activateStep(0);
      const phases = RECOVERY.steps[0].phase;
      const timings = RECOVERY.steps[0].timing;
      let p = 0;

      function phaseStep() {
        if (p >= phases.length) { recTimer = setTimeout(doGaze, 400); return; }
        const dur = timings[p];
        orbPhase.textContent = phases[p];
        // animate orb scale
        if (phases[p] === "들이쉬기") {
          orb.style.transition = `transform ${dur}s ease-in-out`;
          orb.style.transform = "scale(1.55)";
        } else if (phases[p] === "내쉬기") {
          orb.style.transition = `transform ${dur}s ease-in-out`;
          orb.style.transform = "scale(1)";
        }
        // count down within phase
        let c = dur;
        orbCount.textContent = c;
        const ci = setInterval(() => { c--; orbCount.textContent = c > 0 ? c : ""; if (c <= 0) clearInterval(ci); }, 1000);
        p++;
        recTimer = setTimeout(phaseStep, dur * 1000);
      }
      phaseStep();
    }

    // Step 1: gaze (~4s)
    function doGaze() {
      activateStep(1);
      orb.style.transition = "transform 0.6s ease";
      orb.style.transform = "scale(1.1)";
      orbPhase.textContent = "한 점";
      orbCount.textContent = "";
      recTimer = setTimeout(doFirstMove, 4000);
    }

    // Step 2: first move (~4s)
    function doFirstMove() {
      activateStep(2);
      orbPhase.textContent = "준비";
      orbCount.textContent = "";
      recTimer = setTimeout(finishRecovery, 4200);
    }

    function finishRecovery() {
      $("#rec-foot").classList.remove("hidden");
      cueEl.innerHTML = "준비됐다. <b>피스트로 돌아간다.</b>";
    }

    $("#rec-foot").classList.add("hidden");
    doBreath();
  }

  function skipRecovery() {
    clearTimeout(recTimer);
    finishToNext();
  }

  function finishToNext() {
    clearTimeout(recTimer);
    scenarioIndex++;
    if (scenarioIndex < SCENARIOS.length) {
      loadScenario(scenarioIndex);
    } else {
      renderSummary();
    }
  }

  /* ---------- SUMMARY ---------- */
  function renderSummary() {
    AudioEngine.stop();
    renderDots("sum-dots", SCENARIOS.length); // all done
    show("s-summary");
  }

  function restart() {
    scenarioIndex = 0;
    AudioEngine.start();
    loadScenario(0);
  }

  /* ---------- helpers ---------- */
  function renderDots(containerId, activeIdx) {
    const c = document.getElementById(containerId);
    if (!c) return;
    c.innerHTML = "";
    for (let i = 0; i < SCENARIOS.length; i++) {
      const d = document.createElement("i");
      if (i < activeIdx) d.classList.add("done");
      if (i === activeIdx) d.classList.add("on");
      c.appendChild(d);
    }
  }

  /* ---------- wire up ---------- */
  function init() {
    $("#btn-begin").onclick = begin;
    $("#scn-respond").onclick = goToChoices;
    $("#fb-to-recovery").onclick = startRecovery;
    $("#rec-continue").onclick = finishToNext;
    $("#rec-skip").onclick = skipRecovery;
    $("#sum-restart").onclick = restart;

    // audio toggle
    const at = $("#audio-toggle");
    at.onclick = () => {
      const on = AudioEngine.toggle();
      at.innerHTML = on ? ICON_SOUND_ON : ICON_SOUND_OFF;
    };

    renderIntro();
  }

  const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
  const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

  return { init };
})();

document.addEventListener("DOMContentLoaded", App.init);
