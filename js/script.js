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
      if (window.innerWidth <= 640) {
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

/* ---------- Non-functional demo forms ---------- */
document.querySelectorAll('.form-block form, .subscribe-form').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = form.parentElement.querySelector('.form-success');
    if (note) {
      note.style.display = 'block';
    } else {
      alert('This is a demo form — connect it to a real service (Formspree, Netlify Forms, Google Forms, etc.) to accept real submissions.');
    }
  });
});


/* ---------- Interactive particle-network background ----------
   A fixed, low-cost canvas behind all content. Nodes drift and link to
   nearby nodes (the "network" of the cybercrime economy). Moving the mouse
   lights up and wires in nearby nodes; clicking anywhere sends a ripple that
   excites every node it passes — similar in spirit to the molecule effect on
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
  if (!canvas) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const COLS = 96, ROWS = 52;
  let W = 0, H = 0, dpr = 1, t = 0, strands = [];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || (canvas.parentNode && canvas.parentNode.clientWidth) || window.innerWidth;
    const ch = canvas.clientHeight || 300;
    W = canvas.width = Math.max(1, Math.round(cw * dpr));
    H = canvas.height = Math.max(1, Math.round(ch * dpr));
  }
  function makeStrands() {
    strands = [];
    const n = Math.max(12, Math.round((W / dpr) / 46));
    for (let i = 0; i < n; i++) {
      const p = Math.random();
      strands.push({
        x: Math.random(),
        h: 0.3 + Math.random() * 0.55,
        ph: Math.random() * 6.28,
        col: p < 0.12 ? '168,85,247' : (p < 0.4 ? '150,210,255' : '34,211,216'),
      });
    }
  }
  // smooth rolling-hills height field (mostly a function of x, so contours stay parallel)
  function heightAt(cx, r) {
    const wx = cx - 0.5;
    return Math.sin(wx * 6.5 + t * 0.9) * 0.6
         + Math.sin(wx * 12.0 - t * 0.6) * 0.2
         + Math.sin(wx * 2.3 + r * 0.08 + t * 0.5) * 0.3;
  }
  function pt(c, r) {
    const cx = c / COLS, tt = r / (ROWS - 1);
    const hy = H * 0.16;
    const rowY = hy + (H - hy) * Math.pow(tt, 2.0);
    const spread = 0.08 + 1.15 * tt;
    const amp = H * 0.12 * (0.22 + tt);
    const sx = W * 0.5 + (cx - 0.5) * W * spread;
    const sy = rowY - heightAt(cx, r) * amp;
    return [sx, sy, tt];
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (let r = 0; r < ROWS; r++) {
      ctx.beginPath();
      let tt = 0;
      for (let c = 0; c <= COLS; c++) {
        const p = pt(c, r); tt = p[2];
        if (c === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = 'rgba(96,180,228,' + (0.05 + 0.46 * tt) + ')';
      ctx.lineWidth = dpr * (0.5 + 0.6 * tt);
      ctx.stroke();
    }
    for (let c = 0; c <= COLS; c += 4) {
      ctx.beginPath();
      for (let r = 0; r < ROWS; r++) {
        const p = pt(c, r);
        if (r === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = 'rgba(70,150,200,0.09)';
      ctx.lineWidth = dpr * 0.5;
      ctx.stroke();
    }
    const hy = H * 0.16, baseR = 0.8;
    const baseY = hy + (H - hy) * Math.pow(baseR, 2.0);
    strands.forEach((s) => {
      const sx = s.x * W;
      const topY = baseY - s.h * H * 0.62;
      const fl = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + s.ph));
      ctx.strokeStyle = 'rgba(' + s.col + ',' + (fl * 0.7) + ')';
      ctx.lineWidth = dpr;
      ctx.beginPath(); ctx.moveTo(sx, baseY); ctx.lineTo(sx, topY); ctx.stroke();
      ctx.fillStyle = 'rgba(' + s.col + ',' + fl + ')';
      ctx.beginPath(); ctx.arc(sx, topY, dpr * 1.7, 0, Math.PI * 2); ctx.fill();
    });
    t += 0.012;
    if (!reduced) requestAnimationFrame(frame);
  }

  size(); makeStrands(); frame();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); makeStrands(); }, 150); });
  addEventListener('load', () => { size(); makeStrands(); });
  if (window.ResizeObserver) { try { new ResizeObserver(() => { size(); makeStrands(); }).observe(canvas); } catch (e) {} }
})();
