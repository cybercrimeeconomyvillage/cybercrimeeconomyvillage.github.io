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

/* ---------- Real infrastructure map (reads data/threat-feed.json) ----------
   This data is NOT generated in the browser. A scheduled server-side job
   (see .github/workflows/update-threat-feed.yml) pulls real, currently
   tracked botnet C2 servers from abuse.ch's Feodo Tracker and writes it to
   data/threat-feed.json. This script only reads and renders that file — if
   it can't be reached (e.g. you're opening index.html directly from disk
   instead of a deployed site, since fetch() of local files is blocked by
   browsers) or the feed hasn't synced yet, it shows an honest empty state
   rather than inventing data. */
(function infraMap() {
  const svg = document.getElementById('infraOverlay');
  if (!svg) return;

  const ticker = document.getElementById('infraTicker');
  const statServers = document.getElementById('statServers');
  const statCountries = document.getElementById('statCountries');
  const statTop = document.getElementById('statTop');
  const statSynced = document.getElementById('statSynced');
  const badge = document.getElementById('mapBadge');

  const MALWARE_COLORS = {
    Emotet: '#ef476f',
    Dridex: '#f2b632',
    TrickBot: '#a855f7',
    QakBot: '#22d3d8',
    BazarLoader: '#38bdf8',
  };
  function colorFor(malware) {
    return MALWARE_COLORS[malware] || '#22d3d8';
  }

  function latLonToXY(lat, lon) {
    return {
      x: ((lon + 180) / 360) * 1000,
      y: ((90 - lat) / 180) * 500,
    };
  }

  function showEmpty(message) {
    if (badge) { badge.textContent = 'NO DATA YET'; }
    if (statServers) statServers.textContent = '0';
    if (statCountries) statCountries.textContent = '0';
    if (statTop) statTop.textContent = '—';
    if (statSynced) statSynced.textContent = '—';
    if (ticker) {
      ticker.innerHTML = '';
      const li = document.createElement('li');
      li.innerHTML = `<span>${message}</span>`;
      ticker.appendChild(li);
    }
  }

  function render(feed) {
    const records = Array.isArray(feed.records) ? feed.records : [];

    if (records.length === 0) {
      showEmpty(feed.note || 'No real-time data yet. This populates after the first scheduled sync — see README.');
      return;
    }

    if (badge) { badge.textContent = 'REAL DATA'; }

    const countries = new Set();
    const malwareCounts = {};
    svg.innerHTML = '';

    records.forEach((rec, i) => {
      const { x, y } = latLonToXY(rec.lat, rec.lon);
      const color = colorFor(rec.malware);
      countries.add(rec.country);
      malwareCounts[rec.malware] = (malwareCounts[rec.malware] || 0) + 1;

      const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pulse.setAttribute('cx', x);
      pulse.setAttribute('cy', y);
      pulse.setAttribute('r', '2.5');
      pulse.setAttribute('fill', color);
      pulse.setAttribute('class', 'infra-marker');
      pulse.style.animationDelay = `${(i % 10) * 0.2}s`;
      svg.appendChild(pulse);
    });

    if (statServers) statServers.textContent = records.length.toLocaleString();
    if (statCountries) statCountries.textContent = countries.size;
    if (statTop) {
      const top = Object.entries(malwareCounts).sort((a, b) => b[1] - a[1])[0];
      statTop.textContent = top ? top[0] : '—';
    }
    if (statSynced && feed.generated_at) {
      const d = new Date(feed.generated_at);
      statSynced.textContent = isNaN(d) ? feed.generated_at : d.toLocaleString();
    }

    if (ticker) {
      ticker.innerHTML = '';
      records.slice(0, 12).forEach((rec) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${rec.first_seen || ''} — ${rec.ip} · ${rec.country}</span><span class="atype">${rec.malware}</span>`;
        ticker.appendChild(li);
      });
    }
  }

  fetch('data/threat-feed.json', { cache: 'no-store' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(render)
    .catch(() => {
      showEmpty('Feed not reachable from here — this view only works once deployed to a real host (GitHub Pages, Netlify, Cloudflare Pages), not when opening index.html directly from disk. See README.');
    });
})();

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
  let w, h, dpr, nodes = [], ripples = [];
  const mouse = { x: -9999, y: -9999 };

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(innerWidth * dpr);
    h = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }
  function makeNodes() {
    const count = Math.max(28, Math.min(90, Math.round(innerWidth * innerHeight / 19000)));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18 * dpr,
        vy: (Math.random() - 0.5) * 0.18 * dpr,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        r: (Math.random() * 1.5 + 1.1) * dpr,
        e: 0,
      });
    }
  }
  function update() {
    const mouseDist = 170 * dpr;
    ripples = ripples.filter((rp) => rp.r < rp.max);
    ripples.forEach((rp) => { rp.r += 6 * dpr; });
    nodes.forEach((n) => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      ripples.forEach((rp) => {
        if (Math.abs(Math.hypot(n.x - rp.x, n.y - rp.y) - rp.r) < 26 * dpr) n.e = Math.min(1, n.e + 0.6);
      });
      const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (dm < mouseDist) n.e = Math.min(1, n.e + (1 - dm / mouseDist) * 0.08);
      n.e *= 0.95;
    });
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    const linkDist = 132 * dpr, mouseDist = 170 * dpr;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < linkDist) {
          const a = Math.min((1 - d / linkDist) * 0.22 * (1 + n.e + m.e), 0.5);
          ctx.strokeStyle = 'rgba(125,145,175,' + a + ')';
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (dm < mouseDist) {
        ctx.strokeStyle = 'rgba(34,211,216,' + (1 - dm / mouseDist) * 0.5 + ')';
        ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    nodes.forEach((n) => {
      ctx.globalAlpha = Math.min(1, 0.32 + n.e * 0.68);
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
    { t: '$ ccev trace --wallet 0x9f3b…c2 --depth 4', c: 'cmd' },
    { t: '[+] ingested 1,284 transactions', c: 'ok' },
    { t: '[+] clustered into 37 addresses', c: 'ok' },
    { t: '[>] hop 1  mixer      tumbler pool      -12.0 ETH', c: 'hop' },
    { t: '[>] hop 2  bridge     ETH -> BTC        ~8.3 BTC', c: 'hop' },
    { t: '[>] hop 3  exchange   no-KYC swap       flagged', c: 'warn' },
    { t: '[>] hop 4  cash-out   prepaid cards     $214,800', c: 'money' },
    { t: '[!] laundering path reconstructed', c: 'alert' },
    { t: '[=] 4 hops · 3 chains · 1 off-ramp · sample data', c: 'dim' },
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
