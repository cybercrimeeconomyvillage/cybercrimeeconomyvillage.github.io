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
