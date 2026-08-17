/* ==========================================================================
   MUHAMMADQODIR MOYDINOV — PORTFOLIO
   script.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initNavbar();
  initRevealAnimations();
  initTypedRole();
  initHeroStats();
  initSkillBars();
  initProjects();
  initTimelineReveal();
  initGitHub();
  initContactForm();
});

/* ==========================================================================
   1. PRELOADER
   ========================================================================== */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const percentEl = document.getElementById('preload-percent');
  if (!preloader) return;

  let progress = 0;
  const target = 100;
  const step = () => {
    progress += Math.random() * 18 + 6;
    if (progress >= target) {
      progress = target;
      percentEl.textContent = String(progress).padStart(2, '0');
      setTimeout(() => preloader.classList.add('hidden'), 260);
      return;
    }
    percentEl.textContent = String(Math.floor(progress)).padStart(2, '0');
    setTimeout(step, 90 + Math.random() * 120);
  };
  step();

  // Safety net: never block the page for more than 2.5s
  setTimeout(() => preloader.classList.add('hidden'), 2500);
}

/* ==========================================================================
   2. NAVBAR — scroll state, mobile toggle, active link
   ========================================================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);

    let current = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 140;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle?.addEventListener('click', () => {
    navbar.classList.toggle('menu-open');
    navToggle.classList.toggle('open');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navbar.classList.remove('menu-open');
      navToggle?.classList.remove('open');
    });
  });
}

/* ==========================================================================
   3. SCROLL REVEAL
   ========================================================================== */
function initRevealAnimations() {
  const targets = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in-view'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  targets.forEach((t) => observer.observe(t));
}

/* ==========================================================================
   4. HERO — typed role text
   ========================================================================== */
function initTypedRole() {
  const el = document.getElementById('typedRole');
  if (!el) return;

  const roles = [
    'Robotics Developer',
    'Python Programmer',
    'ESP32 Developer',
    'AI Enthusiast',
    'Computer Vision Engineer',
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const current = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        return setTimeout(tick, 1600);
      }
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    setTimeout(tick, deleting ? 35 : 65);
  };
  tick();
}

/* ==========================================================================
   5. HERO STATS — count up
   ========================================================================== */
function initHeroStats() {
  const stats = document.querySelectorAll('.hstat-num');
  if (!stats.length || !('IntersectionObserver' in window)) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1200;
    const startTime = performance.now();
    const run = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(run);
      else el.textContent = target;
    };
    requestAnimationFrame(run);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  stats.forEach((s) => observer.observe(s));
}

/* ==========================================================================
   6. SKILL HEX BARS
   ========================================================================== */
function initSkillBars() {
  const hexes = document.querySelectorAll('.skill-hex');
  hexes.forEach((hex) => {
    const level = hex.dataset.level || 70;
    hex.querySelector('.hex-fill').style.setProperty('--lvl', `${level}%`);
  });

  if (!('IntersectionObserver' in window)) {
    hexes.forEach((h) => h.classList.add('in-view'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  hexes.forEach((h) => observer.observe(h));
}

/* ==========================================================================
   7. PROJECTS — load from projects.json, render cards, filter
   ========================================================================== */

// Small decorative SVG "circuit sketches" per project category — keeps the
// grid visually rich without pulling in external image assets.
const PROJECT_ART = {
  circuit: `<svg viewBox="0 0 300 170"><path d="M20,140 H90 L110,120 V70 L130,50 H220" stroke="var(--accent)" stroke-width="1.5" fill="none" opacity="0.7"/><circle cx="220" cy="50" r="4" fill="var(--accent)"/><rect x="130" y="80" width="50" height="50" rx="6" fill="none" stroke="var(--accent-2)" stroke-width="1.5" opacity="0.8"/><circle cx="155" cy="105" r="10" fill="none" stroke="var(--accent)" stroke-width="1.5"/></svg>`,
  vision: `<svg viewBox="0 0 300 170"><circle cx="150" cy="85" r="46" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity="0.8"/><circle cx="150" cy="85" r="20" fill="none" stroke="var(--accent-2)" stroke-width="1.5"/><circle cx="150" cy="85" r="5" fill="var(--accent)"/><path d="M60,85 H104M196,85 H240M150,20 V40M150,130 V150" stroke="var(--accent)" stroke-width="1.2" opacity="0.5"/></svg>`,
  sensor: `<svg viewBox="0 0 300 170"><rect x="110" y="60" width="80" height="50" rx="8" fill="none" stroke="var(--accent)" stroke-width="1.5"/><path d="M150,60 V30 M150,110 V140 M110,85 H70 M190,85 H230" stroke="var(--accent-2)" stroke-width="1.5" opacity="0.7"/><circle cx="150" cy="30" r="4" fill="var(--accent)"/><circle cx="150" cy="140" r="4" fill="var(--accent)"/><circle cx="70" cy="85" r="4" fill="var(--accent)"/><circle cx="230" cy="85" r="4" fill="var(--accent)"/></svg>`,
  ai: `<svg viewBox="0 0 300 170"><g fill="none" stroke="var(--accent)" stroke-width="1.3" opacity="0.8"><circle cx="90" cy="55" r="5"/><circle cx="90" cy="85" r="5"/><circle cx="90" cy="115" r="5"/><circle cx="150" cy="40" r="5"/><circle cx="150" cy="70" r="5"/><circle cx="150" cy="100" r="5"/><circle cx="150" cy="130" r="5"/><circle cx="210" cy="60" r="5"/><circle cx="210" cy="90" r="5"/><circle cx="210" cy="120" r="5"/></g><g stroke="var(--accent-2)" stroke-width="0.8" opacity="0.45"><path d="M90,55 150,40 M90,55 150,70 M90,85 150,40 M90,85 150,100 M90,115 150,100 M90,115 150,130"/><path d="M150,40 210,60 M150,70 210,60 M150,70 210,90 M150,100 210,90 M150,100 210,120 M150,130 210,120"/></g></svg>`,
  iot: `<svg viewBox="0 0 300 170"><circle cx="150" cy="90" r="6" fill="var(--accent)"/><circle cx="150" cy="90" r="24" fill="none" stroke="var(--accent)" stroke-width="1.2" opacity="0.6"/><circle cx="150" cy="90" r="44" fill="none" stroke="var(--accent)" stroke-width="1.2" opacity="0.35"/><circle cx="150" cy="90" r="64" fill="none" stroke="var(--accent-2)" stroke-width="1.2" opacity="0.2"/><circle cx="60" cy="40" r="4" fill="var(--accent-2)"/><circle cx="240" cy="50" r="4" fill="var(--accent-2)"/><circle cx="70" cy="140" r="4" fill="var(--accent-2)"/><circle cx="230" cy="135" r="4" fill="var(--accent-2)"/></svg>`,
  print: `<svg viewBox="0 0 300 170"><rect x="90" y="35" width="120" height="14" rx="2" fill="none" stroke="var(--accent)" stroke-width="1.5"/><path d="M150,49 V120" stroke="var(--accent)" stroke-width="1.5"/><rect x="120" y="120" width="60" height="26" fill="none" stroke="var(--accent-2)" stroke-width="1.5"/><path d="M90,35 V125 M210,35 V125" stroke="var(--accent)" stroke-width="1" opacity="0.4"/></svg>`,
};

async function initProjects() {
  const grid = document.getElementById('projectGrid');
  const filters = document.getElementById('projectFilters');
  if (!grid) return;

  let projects = [];
  try {
    const res = await fetch('projects.json');
    if (!res.ok) throw new Error('projects.json not found');
    projects = await res.json();
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--text-dim);font-family:var(--font-mono);font-size:13px;">
      Loyihalarni yuklab bo'lmadi. projects.json faylini index.html bilan bir papkada saqlang.
    </p>`;
    console.error(err);
    return;
  }

  grid.innerHTML = projects
    .map(
      (p) => `
    <article class="project-card" data-tech="${(p.tech || []).join(',')}">
      <div class="project-media">
        ${PROJECT_ART[p.image] || PROJECT_ART.circuit}
        <span class="project-status">${p.status || ''}</span>
      </div>
      <div class="project-body">
        <h3 class="project-title">${p.title}</h3>
        <p class="project-desc">${p.description}</p>
        <div class="project-tech">${(p.tech || []).map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="project-links">
          <a href="${p.github}" class="primary" target="_blank" rel="noopener">GitHub</a>
          <a href="${p.demo}" target="_blank" rel="noopener">View Demo</a>
        </div>
      </div>
    </article>`
    )
    .join('');

  // reveal-on-scroll for freshly injected cards
  const cards = grid.querySelectorAll('.project-card');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    cards.forEach((c) => observer.observe(c));
  } else {
    cards.forEach((c) => c.classList.add('in-view'));
  }

  // filtering
  filters?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    grid.querySelectorAll('.project-card').forEach((card) => {
      const tech = card.dataset.tech || '';
      const show = filter === 'all' || tech.includes(filter);
      card.classList.toggle('hidden-card', !show);
    });
  });
}

/* ==========================================================================
   8. TIMELINE reveal (uses same .reveal class, kept separate for clarity)
   ========================================================================== */
function initTimelineReveal() {
  // Handled by initRevealAnimations() via the shared .reveal class —
  // present as its own function so the timeline behaviour can be tuned
  // independently later without touching the generic reveal logic.
}

/* ==========================================================================
   9. GITHUB — live stats via GitHub REST API, with graceful fallback
   ========================================================================== */
async function initGitHub() {
  // 👉 Change this to your real GitHub username to go live.
  const GITHUB_USERNAME = 'your-github-username';

  const nameEl = document.getElementById('ghName');
  const userEl = document.getElementById('ghUsername');
  const linkEl = document.getElementById('ghProfileLink');
  const avatarWrap = document.getElementById('ghAvatarWrap');
  const reposEl = document.getElementById('ghRepos');
  const followersEl = document.getElementById('ghFollowers');
  const followingEl = document.getElementById('ghFollowing');
  const gistsEl = document.getElementById('ghGists');
  const repoListEl = document.getElementById('ghRepoList');

  userEl.textContent = `@${GITHUB_USERNAME}`;
  linkEl.href = `https://github.com/${GITHUB_USERNAME}`;

  const FALLBACK = {
    repos: 15,
    followers: 24,
    following: 18,
    gists: 3,
    repoList: [
      { name: 'esp32-robot', description: 'ESP32 asosidagi aqlli robot firmware', stars: 8 },
      { name: 'ball-tracking-robot', description: 'OpenCV bilan real-time ball tracking', stars: 12 },
      { name: 'ai-object-detection', description: 'Python computer vision loyihasi', stars: 6 },
    ],
  };

  const renderStats = (data) => {
    reposEl.textContent = data.repos;
    followersEl.textContent = data.followers;
    followingEl.textContent = data.following;
    gistsEl.textContent = data.gists;
  };

  const renderRepos = (repos) => {
    if (!repos.length) {
      repoListEl.innerHTML = `<div class="gh-repo-placeholder">Hozircha ochiq repozitoriyalar yo'q.</div>`;
      return;
    }
    repoListEl.innerHTML = repos
      .map(
        (r) => `
      <a class="gh-repo-item" href="${r.url || `https://github.com/${GITHUB_USERNAME}`}" target="_blank" rel="noopener">
        <div>
          <div class="gh-repo-name">${r.name}</div>
          <div class="gh-repo-desc">${r.description || 'No description'}</div>
        </div>
        <div class="gh-repo-meta">★ ${r.stars ?? 0}</div>
      </a>`
      )
      .join('');
  };

  // Placeholder username → skip the network call and show demo data,
  // so the section still looks complete before the real handle is set.
  if (GITHUB_USERNAME === 'your-github-username') {
    renderStats(FALLBACK);
    renderRepos(FALLBACK.repoList);
    return;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=5`),
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error('GitHub API request failed');

    const user = await userRes.json();
    const repos = await reposRes.json();

    nameEl.textContent = user.name || GITHUB_USERNAME;
    if (user.avatar_url) {
      avatarWrap.innerHTML = `<img src="${user.avatar_url}" alt="${GITHUB_USERNAME} avatar">`;
    }

    renderStats({
      repos: user.public_repos ?? 0,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      gists: user.public_gists ?? 0,
    });

    renderRepos(
      repos.map((r) => ({
        name: r.name,
        description: r.description,
        stars: r.stargazers_count,
        url: r.html_url,
      }))
    );
  } catch (err) {
    console.warn('GitHub API unavailable, showing fallback data.', err);
    renderStats(FALLBACK);
    renderRepos(FALLBACK.repoList);
  }
}

/* ==========================================================================
   10. CONTACT FORM — validation + pluggable send handler
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.email || !data.subject || !data.message) {
      status.textContent = 'Iltimos, barcha maydonlarni to\'ldiring.';
      status.style.color = '#f87171';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Sending...';
    status.textContent = '';

    try {
      // 👉 Connect a real backend or EmailJS here, e.g.:
      // await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', data, 'PUBLIC_KEY');
      await simulateSend(data);

      status.style.color = 'var(--accent)';
      status.textContent = "Xabaringiz yuborildi! Tez orada javob beraman.";
      form.reset();
    } catch (err) {
      status.style.color = '#f87171';
      status.textContent = "Xatolik yuz berdi. Qaytadan urinib ko'ring.";
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-text').textContent = 'Send Message';
    }
  });
}

// Placeholder network call — swap for a real EmailJS / API request.
function simulateSend(data) {
  return new Promise((resolve) => setTimeout(() => resolve(data), 900));
}
