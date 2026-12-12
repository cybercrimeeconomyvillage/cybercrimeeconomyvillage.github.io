/* ---------- Scroll-reveal: fades each block into place as you scroll ----------
   Applied generically (no per-page markup needed) to direct children of every
   .section .container, so every page gets the same lively entrance effect. */
(function scrollReveal() {
  const targets = document.querySelectorAll('.section .container > *');
  if (!targets.length) return;

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 5) * 0.06}s`;
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach((el) => io.observe(el));
})();

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // On mobile, tapping a dropdown parent toggles its submenu instead of navigating away.
  navLinks.querySelectorAll('.has-dropdown > a').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 1080) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });

  navLinks.querySelectorAll('.dropdown a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Simple tabs (used on events.html / contests.html) ---------- */
document.querySelectorAll('.tabs').forEach((tabGroup) => {
  const buttons = tabGroup.querySelectorAll('.tab-btn');
  const panelWrap = tabGroup.parentElement.querySelectorAll('.tab-panel');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      panelWrap.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });
});

/* ---------- Forms: show an inline confirmation on submit ----------
   Each form carries its confirmation text in data-confirm. There is no live
   backend wired yet, so submissions are not transmitted; the form is replaced
   by its confirmation message to give clear feedback. Connect the form action
   to a real intake endpoint (e.g. Formspree) to receive submissions. */
document.querySelectorAll('form[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const box = document.createElement('div');
    box.className = 'form-confirm';
    box.setAttribute('role', 'status');
    box.textContent = form.getAttribute('data-confirm');
    form.replaceWith(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});


/* ---------- Interactive particle-network background ----------
   A fixed, low-cost canvas behind all content. Nodes drift and link to
   nearby nodes (the "network" of the cybercrime economy). Moving the mouse
   lights up and wires in nearby nodes; clicking anywhere sends a ripple that
   excites every node it passes - similar in spirit to the molecule effect on
   Biohacking Village, re-themed here as infrastructure / money-flow nodes. */
(function bgNetwork() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.id = 'bgCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const COLORS = ['#22d3d8', '#a855f7', '#f2b632', '#ef476f'];
  let W = 0, H = 0, dpr = 1, nodes = [], ripples = [];
  const mouse = { x: -9999, y: -9999 };

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = Math.max(1, Math.floor(innerWidth * dpr));
    H = canvas.height = Math.max(1, Math.floor(innerHeight * dpr));
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }
  function makeNodes() {
    const count = Math.max(36, Math.min(120, Math.round((W * H) / (20000 * dpr))));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.18 * dpr,
        vy: (Math.random() - 0.5) * 0.18 * dpr,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        r: (Math.random() * 1.5 + 1.1) * dpr,
        e: 0,
      });
    }
  }
  function update() {
    const md = 170 * dpr;
    ripples = ripples.filter((rp) => rp.r < rp.max);
    ripples.forEach((rp) => { rp.r += 6 * dpr; });
    nodes.forEach((n) => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      ripples.forEach((rp) => {
        if (Math.abs(Math.hypot(n.x - rp.x, n.y - rp.y) - rp.r) < 26 * dpr) n.e = Math.min(1, n.e + 0.6);
      });
      const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (dm < md) n.e = Math.min(1, n.e + (1 - dm / md) * 0.08);
      n.e *= 0.95;
    });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const link = 132 * dpr, md = 170 * dpr;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < link) {
          const a = Math.min((1 - d / link) * 0.3 * (1 + n.e + m.e), 0.62);
          ctx.strokeStyle = 'rgba(125,145,175,' + a + ')';
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (dm < md) {
        ctx.strokeStyle = 'rgba(34,211,216,' + (1 - dm / md) * 0.5 + ')';
        ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    nodes.forEach((n) => {
      ctx.globalAlpha = Math.min(1, 0.5 + n.e * 0.5);
      ctx.fillStyle = n.c;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (1 + n.e * 0.9), 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  function loop() { update(); draw(); requestAnimationFrame(loop); }

  size(); makeNodes(); draw();
  if (!reduced) requestAnimationFrame(loop);

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); makeNodes(); }, 150); });
  addEventListener('mousemove', (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  addEventListener('mouseout', () => { mouse.x = -9999; mouse.y = -9999; });
  addEventListener('click', (e) => {
    ripples.push({ x: e.clientX * dpr, y: e.clientY * dpr, r: 0, max: Math.max(innerWidth, innerHeight) * dpr * 0.65 });
    if (reduced) { update(); draw(); }
  });
})();

/* ---------- Hero terminal: typed "follow-the-money" trace (illustrative) ---------- */
(function heroTerminal() {
  const el = document.getElementById('termBody');
  if (!el) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = [
    { t: '# trace laundered funds across a transaction graph', c: 'ok' },
    { t: 'from collections import deque', c: 'hop' },
    { t: '', c: 'cmd' },
    { t: 'def trace(graph, start, max_hops=4):', c: 'cmd' },
    { t: '    seen = {start}', c: 'cmd' },
    { t: '    queue = deque([(start, [start])])', c: 'cmd' },
    { t: '    while queue:', c: 'cmd' },
    { t: '        node, path = queue.popleft()', c: 'cmd' },
    { t: '        if len(path) > max_hops:', c: 'cmd' },
    { t: '            continue', c: 'cmd' },
    { t: '        for nxt in graph[node]:', c: 'cmd' },
    { t: '            if nxt not in seen:', c: 'cmd' },
    { t: '                seen.add(nxt)', c: 'cmd' },
    { t: '                queue.append((nxt, path + [nxt]))', c: 'cmd' },
    { t: '                yield path + [nxt]', c: 'money' },
  ];

  if (reduced) { el.textContent = lines.map((l) => l.t).join('\n'); return; }

  let li = 0, ci = 0;
  function tick() {
    if (li >= lines.length) { setTimeout(reset, 4200); return; }
    const line = lines[li];
    let span = el.querySelectorAll('.tl')[li];
    if (ci === 0) {
      span = document.createElement('span');
      span.className = 'tl ' + line.c;
      el.appendChild(span);
    }
    span.textContent = line.t.slice(0, ci);
    ci++;
    if (ci > line.t.length) {
      el.appendChild(document.createTextNode('\n'));
      li++; ci = 0;
      setTimeout(tick, 280);
    } else {
      setTimeout(tick, line.c === 'cmd' ? 24 : 8);
    }
  }
  function reset() { el.innerHTML = ''; li = 0; ci = 0; tick(); }
  tick();
})();

/* ---------- Start at the top on reload (ignore restored scroll position) ---------- */
if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
window.addEventListener('load', function () { if (!location.hash) window.scrollTo(0, 0); });

/* ---------- Footer: animated flowing wave-grid terrain + light strands ---------- */
(function footerWave() {
  const canvas = document.querySelector('canvas.footer-wave');
  if (!canvas || !window.THREE) return;
  const T = window.THREE;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x070d1c, 0.04);
  const camera = new T.PerspectiveCamera(58, 2, 0.1, 170);
  camera.position.set(0, 7, 8);
  camera.lookAt(0, -3, -30);

  const COLS = 140, ROWS = 130, SPANX = 56, SPANZ = 52;
  function waveY(x, z, t) {
    return Math.sin(x * 0.28 + t) * 1.05
         + Math.sin(z * 0.33 + t * 0.8) * 0.8
         + Math.sin((x * 0.55 + z * 0.38) - t * 0.5) * 0.6;
  }
  const ampR = function (rr) { return 1.25 - 0.75 * rr; };
  const zR = function (rr) { return 6 - rr * (SPANZ + 6); };

  const waveMat = new T.LineBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.6 });
  const lines = [];
  const grp = new T.Group();
  for (let r = 0; r < ROWS; r++) {
    const g = new T.BufferGeometry();
    const pos = new Float32Array((COLS + 1) * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    grp.add(new T.Line(g, waveMat));
    lines.push({ g: g, pos: pos, r: r });
  }
  scene.add(grp);

  // dotted contour rows inside the waves
  const DC_ROW = 5, DC_COL = 2;
  const dcRows = [];
  for (let r = 0; r < ROWS; r++) if (r % DC_ROW === 0) dcRows.push(r);
  const dcCols = Math.floor(COLS / DC_COL) + 1;
  const dcGeo = new T.BufferGeometry();
  const dcPos = new Float32Array(dcRows.length * dcCols * 3);
  dcGeo.setAttribute('position', new T.BufferAttribute(dcPos, 3));
  scene.add(new T.Points(dcGeo, new T.PointsMaterial({ color: 0x7cc0ff, size: 0.055, transparent: true, opacity: 0.6 })));

  // vertical strands: solid + tightly-dotted, dancing
  const SN = 150, DPP = 30;
  const strandData = [];
  for (let i = 0; i < SN; i++) {
    strandData.push({
      x: (Math.random() - 0.5) * SPANX * 0.95,
      z: 6 - Math.random() * (SPANZ * 0.9),
      h: 1.3 + Math.random() * 4.6,
      dotted: Math.random() < 0.45,
      ph: Math.random() * 6.28,
      sp: 0.6 + Math.random() * 0.9,
    });
  }
  const solid = strandData.filter(function (s) { return !s.dotted; });
  const dotted = strandData.filter(function (s) { return s.dotted; });
  const solidGeo = new T.BufferGeometry();
  const solidPos = new Float32Array(solid.length * 2 * 3);
  solidGeo.setAttribute('position', new T.BufferAttribute(solidPos, 3));
  scene.add(new T.LineSegments(solidGeo, new T.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.7 })));
  const dotGeo = new T.BufferGeometry();
  const dotPos = new Float32Array(dotted.length * DPP * 3);
  dotGeo.setAttribute('position', new T.BufferAttribute(dotPos, 3));
  scene.add(new T.Points(dotGeo, new T.PointsMaterial({ color: 0xcfe6ff, size: 0.06, transparent: true, opacity: 0.85 })));
  const tipGeo = new T.BufferGeometry();
  const tipPos = new Float32Array(SN * 3);
  tipGeo.setAttribute('position', new T.BufferAttribute(tipPos, 3));
  const tipMat = new T.PointsMaterial({ color: 0xeaf6ff, size: 0.18, transparent: true, opacity: 1 });
  scene.add(new T.Points(tipGeo, tipMat));

  function size() {
    const w = canvas.clientWidth || (canvas.parentNode && canvas.parentNode.clientWidth) || window.innerWidth;
    const h = canvas.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  let t = 0;
  function frame() {
    t += 0.018;
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i];
      const rr = L.r / (ROWS - 1), z = zR(rr), amp = ampR(rr);
      for (let c = 0; c <= COLS; c++) {
        const x = (c / COLS - 0.5) * SPANX;
        L.pos[c * 3] = x; L.pos[c * 3 + 1] = waveY(x, z, t) * amp; L.pos[c * 3 + 2] = z;
      }
      L.g.attributes.position.needsUpdate = true;
    }
    let p = 0;
    for (let ri = 0; ri < dcRows.length; ri++) {
      const rr = dcRows[ri] / (ROWS - 1), z = zR(rr), amp = ampR(rr);
      for (let c = 0; c <= COLS; c += DC_COL) {
        const x = (c / COLS - 0.5) * SPANX;
        dcPos[p++] = x; dcPos[p++] = waveY(x, z, t) * amp; dcPos[p++] = z;
      }
    }
    dcGeo.attributes.position.needsUpdate = true;
    let si = 0, di = 0;
    for (let i = 0; i < strandData.length; i++) {
      const s = strandData[i];
      const rr = (6 - s.z) / (SPANZ + 6);
      const by = waveY(s.x, s.z, t) * ampR(rr);
      const curH = s.h + Math.sin(t * s.sp + s.ph) * 1.1;
      const topY = by + curH;
      if (s.dotted) {
        for (let k = 0; k < DPP; k++) {
          const yy = by + curH * (k / (DPP - 1));
          const idx = (di * DPP + k) * 3;
          dotPos[idx] = s.x; dotPos[idx + 1] = yy; dotPos[idx + 2] = s.z;
        }
        di++;
      } else {
        solidPos[si * 6] = s.x; solidPos[si * 6 + 1] = by; solidPos[si * 6 + 2] = s.z;
        solidPos[si * 6 + 3] = s.x; solidPos[si * 6 + 4] = topY; solidPos[si * 6 + 5] = s.z;
        si++;
      }
      tipPos[i * 3] = s.x; tipPos[i * 3 + 1] = topY; tipPos[i * 3 + 2] = s.z;
    }
    solidGeo.attributes.position.needsUpdate = true;
    dotGeo.attributes.position.needsUpdate = true;
    tipGeo.attributes.position.needsUpdate = true;
    tipMat.opacity = 0.75 + 0.25 * Math.sin(t * 3);
    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(frame);
  }
  size(); frame();
  addEventListener('resize', size);
  addEventListener('load', size);
  if (window.ResizeObserver) { try { new ResizeObserver(size).observe(canvas); } catch (e) {} }
})();

/* ---------- Safety: clamp anything wider than the viewport (prevents a page rendering scaled) ---------- */
(function clampOverflow() {
  function fix() {
    const vw = document.documentElement.clientWidth;
    document.querySelectorAll('body *').forEach(function (e) {
      if (e.id === 'bgCanvas') return;
      const r = e.getBoundingClientRect();
      if (r.width > vw + 0.5) { e.style.maxWidth = vw + 'px'; e.style.overflowX = 'hidden'; }
    });
  }
  addEventListener('load', fix);
  addEventListener('resize', function () { setTimeout(fix, 120); });
  if (document.readyState !== 'loading') fix();
})();

/* ---------- Ambient audio: generated live via Web Audio API (copyright-free, no samples) ---------- */
(function ambientAudio() {
  var KEY = 'ccev-ambient';
  var ctx = null, master = null, wet = null, running = false, timer = null, step = 0;
  var arp = [220.00, 261.63, 329.63, 440.00, 329.63, 261.63]; // A minor arpeggio, up & down

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'audio-toggle';
  btn.setAttribute('aria-label', 'Play ambient music');
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = iconOff();
  btn.addEventListener('click', function () { running ? stop() : play(); });
  function mount() { if (document.body) document.body.appendChild(btn); }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  function iconOff() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>'; }
  function iconOn() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12"/></svg>'; }

  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.85;
    var filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2000; filt.Q.value = 0.5;
    master.connect(filt); filt.connect(ctx.destination);
    var delay = ctx.createDelay(); delay.delayTime.value = 0.33;
    var fb = ctx.createGain(); fb.gain.value = 0.30;
    wet = ctx.createGain(); wet.gain.value = 0.5;
    wet.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(master);
    return true;
  }

  function voice(freq, type, dur, peak, sendWet) {
    var now = ctx.currentTime;
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = (Math.random() * 5 - 2.5);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(master); if (sendWet) g.connect(wet);
    o.start(now); o.stop(now + dur + 0.1);
  }

  function tick() {
    var f = arp[step % arp.length];
    if (Math.random() < 0.12) f *= 2;
    voice(f, 'triangle', 0.5, 0.11, true);
    if (step % arp.length === 0) voice(110.0, 'sine', 0.9, 0.15, false); // soft bass pulse each cycle
    if (Math.random() < 0.15) voice(f * 2, 'sine', 0.9, 0.05, true);     // faint shimmer
    step++;
    return 300 + Math.random() * 70;
  }

  function loop() { if (!running) return; tick(); timer = setTimeout(loop, 300 + Math.random() * 70); }

  function play() {
    if (!ctx && !build()) return;
    if (ctx.state === 'suspended') ctx.resume();
    running = true;
    if (timer) { clearTimeout(timer); timer = null; }
    loop();
    btn.classList.add('on'); btn.innerHTML = iconOn();
    btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Mute ambient music');
    try { localStorage.setItem(KEY, 'on'); } catch (e) {}
  }

  function stop() {
    running = false;
    if (timer) { clearTimeout(timer); timer = null; }
    btn.classList.remove('on'); btn.innerHTML = iconOff();
    btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Play ambient music');
    try { localStorage.setItem(KEY, 'off'); } catch (e) {}
  }

  var wantOn = false;
  try { wantOn = localStorage.getItem(KEY) === 'on'; } catch (e) {}
  if (wantOn) {
    var resume = function (e) {
      if (e && btn.contains(e.target)) return;
      document.removeEventListener('pointerdown', resume);
      document.removeEventListener('keydown', resume);
      if (!running) play();
    };
    document.addEventListener('pointerdown', resume);
    document.addEventListener('keydown', resume);
  }
})();
