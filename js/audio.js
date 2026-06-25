/* ============================================================
   Audio — pressure ambience
   Uses Web Audio API to synthesize a low arena rumble + crowd
   swell + heartbeat, so NO audio file is required to demo.
   If you place files in /assets/audio/ and set USE_FILES = true,
   those will be used instead.
   ============================================================ */

const AudioEngine = (() => {
  let ctx = null;
  let master = null;
  let nodes = [];
  let enabled = true;
  let running = false;

  // ---- optional: swap to real files ----
  const USE_FILES = false;
  const FILES = {
    ambience: "assets/audio/arena-ambience.mp3",
    heartbeat: "assets/audio/heartbeat.mp3"
  };
  let fileEls = {};

  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.0;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }

    if (USE_FILES) {
      for (const k in FILES) {
        const a = new Audio(FILES[k]);
        a.loop = true; a.preload = "auto"; a.volume = 0;
        fileEls[k] = a;
      }
    }
  }

  // low rumble: two detuned oscillators through a lowpass
  function buildRumble() {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "sine"; o2.type = "sine";
    o1.frequency.value = 48; o2.frequency.value = 50.5;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 120;
    const g = ctx.createGain(); g.gain.value = 0.5;
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
    o1.start(); o2.start();
    nodes.push(o1, o2);
  }

  // crowd swell: filtered noise with slow LFO on gain
  function buildCrowd() {
    const bufSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer; noise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 600; bp.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0.04;
    // slow LFO to make it breathe like a crowd
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    noise.connect(bp); bp.connect(g); g.connect(master);
    noise.start(); lfo.start();
    nodes.push(noise, lfo);
  }

  // heartbeat: periodic low thump, tempo nudges up under pressure
  let heartTimer = null;
  let heartRate = 1000; // ms between beats
  function heartThump() {
    if (!ctx || !running) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine"; o.frequency.value = 60;
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + 0.3);
    // double-thump (lub-dub)
    setTimeout(() => {
      if (!ctx || !running) return;
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = "sine"; o2.frequency.value = 52;
      const t = ctx.currentTime;
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.2, t + 0.04);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o2.connect(g2); g2.connect(master);
      o2.start(t); o2.stop(t + 0.24);
    }, 180);
    heartTimer = setTimeout(heartThump, heartRate);
  }

  function start() {
    if (!enabled) return;
    init();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    if (running) return;
    running = true;

    if (USE_FILES) {
      for (const k in fileEls) { fileEls[k].volume = k === "heartbeat" ? 0.5 : 0.35; fileEls[k].play().catch(()=>{}); }
    } else {
      buildRumble();
      buildCrowd();
      heartThump();
    }
    // fade in
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.2);
  }

  // raise tension (e.g., during countdown) — heart speeds, master swells
  function intensify(level) {
    if (!ctx || !running) return;
    heartRate = Math.max(420, 1000 - level * 120);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(Math.min(0.85, 0.55 + level * 0.06), ctx.currentTime + 0.6);
  }

  // calm — recovery screen: heart slows, gentle
  function calm() {
    if (!ctx || !running) return;
    heartRate = 1100;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.5);
  }

  function stop() {
    running = false;
    if (heartTimer) clearTimeout(heartTimer);
    if (USE_FILES) { for (const k in fileEls) fileEls[k].pause(); }
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    }
    nodes.forEach(n => { try { n.stop && n.stop(); } catch(e){} });
    nodes = [];
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) stop();
    return enabled;
  }

  function isEnabled() { return enabled; }

  return { start, stop, intensify, calm, toggle, isEnabled };
})();
