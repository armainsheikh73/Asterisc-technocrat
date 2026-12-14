 // Asterics Technocart — script.js

const NAV_MAP = {
  'what-we-do':    'ni-do',
  'what-we-think': 'ni-think',
  'about':         'ni-about',
  'career':        'ni-career',
  'internship':    'ni-career',
  'contact':       'ni-contact',
};

function showPage(name) {
  const target = document.getElementById('page-' + name);
  if (!target) return;

  const current = document.querySelector('.page.active');

  if (current && current !== target) {
    current.classList.remove('active');
    current.classList.add('fade-out');

    setTimeout(() => {
      current.classList.remove('fade-out');
    }, 400); // matches CSS transition duration
  }

  // slide-in entrance for the incoming page
  target.classList.add('page-enter');
  requestAnimationFrame(() => {
    target.classList.add('active');
    requestAnimationFrame(() => target.classList.remove('page-enter'));
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  setActiveNav(name);
  closeNavs();
  revealPageTitle(target);
}

function setActiveNav(pageName) {
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('nav-active'));
  if (pageName === 'home') return;
  const navItemId = NAV_MAP[pageName];
  if (navItemId) {
    const navItem = document.getElementById(navItemId);
    if (navItem) {
      const navLink = navItem.querySelector('.nav-link');
      if (navLink) navLink.classList.add('nav-active');
    }
  }
}

/* ============================================================
   PAGE TITLE — text-reveal transition
   Splits the page's <h2 class="page-title"> into per-word spans
   (once) and replays a slide-up + fade stagger every time that
   page is shown.
   ============================================================ */
function revealPageTitle(pageEl) {
  const title = pageEl.querySelector('.page-title');
  if (!title) return;

  if (!title.dataset.split) {
    const words = title.textContent.trim().split(' ');
    title.innerHTML = words
      .map(w => `<span class="ptw"><span class="ptw-inner">${w}</span></span>`)
      .join(' ');
    title.dataset.split = '1';
  }

  const spans = title.querySelectorAll('.ptw-inner');
  spans.forEach((s, i) => {
    s.style.transition = 'none';
    s.style.transform = 'translateY(110%)';
    s.style.opacity = '0';
    void s.offsetWidth; // force reflow so the reset applies before re-animating
    s.style.transition = `transform .55s cubic-bezier(.22,1,.36,1) ${i * 0.05}s, opacity .4s ease ${i * 0.05}s`;
    s.style.transform = 'translateY(0)';
    s.style.opacity = '1';
  });
}

function toggleAcc(trigger) {
  const isOpen = trigger.getAttribute('aria-expanded') === 'true';
  const body = trigger.nextElementSibling;
  if (!isOpen) {
    trigger.setAttribute('aria-expanded', 'true');
    body.classList.add('open');
  } else {
    trigger.setAttribute('aria-expanded', 'false');
    body.classList.remove('open');
  }
}

// 👇 YAHAN ADD KARO 👇
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  const body = item.querySelector('.faq-body');
  const isOpen = item.classList.contains('open');

  // close all other FAQs
  document.querySelectorAll('.faq-item.open').forEach(openItem => {
    if (openItem !== item) {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-body').classList.remove('open');
    }
  });

  item.classList.toggle('open', !isOpen);
  body.classList.toggle('open', !isOpen);
}
// 👆 YAHAN TAK 👆

function toggleNav(id) {
  const item = document.getElementById(id);
  const isOpen = item.classList.contains('open');
  closeNavs();
  if (!isOpen) item.classList.add('open');
}

function closeNavs() {
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('open'));
}

document.addEventListener('click', function (e) {
  if (!e.target.closest('.nav-item')) closeNavs();
});

function openModal(type) {
  document.getElementById('modal-overlay').classList.add('open');
  switchTab(type || 'login');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
}

function switchTab(type) {
  document.getElementById('modal-login').style.display  = type === 'login'  ? 'block' : 'none';
  document.getElementById('modal-signup').style.display = type === 'signup' ? 'block' : 'none';
  document.getElementById('tab-login').classList.toggle('active',  type === 'login');
  document.getElementById('tab-signup').classList.toggle('active', type === 'signup');
}

 const CONTACT_FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbw8yilq4TDueE5DqQmUqHBjj6_3bjFotymWn4SyIk4bHEgpeHLjP_BAQpKTRcYJlghm/exec";

function handleSubmit() {
  const firstName = document.getElementById('cf-first-name').value.trim();
  const lastName  = document.getElementById('cf-last-name').value.trim();
  const email     = document.getElementById('contact-email').value.trim();
  const phone     = document.getElementById('cf-phone').value.trim();
  const subject   = document.getElementById('cf-subject').value;
  const message   = document.getElementById('cf-message').value.trim();
  const btn       = document.getElementById('cf-submit-btn');

  if (!firstName || !email || !message) {
    alert('Please fill in your name, email, and message.');
    return;
  }

  btn.disabled = true;
  const originalText = btn.innerHTML;
  btn.innerHTML = 'Sending...';

  fetch(CONTACT_FORM_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ firstName, lastName, email, phone, subject, message }),
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }
  })
    .then(() => {
      alert("Thank you! We've received your message and sent you a confirmation email.");
      document.getElementById('cf-first-name').value = '';
      document.getElementById('cf-last-name').value = '';
      document.getElementById('contact-email').value = '';
      document.getElementById('cf-phone').value = '';
      document.getElementById('cf-message').value = '';
    })
    .catch(() => {
      alert("Something went wrong. Please try again or email us directly at hello@asterisc.in.");
    })
    .finally(() => {
      btn.disabled = false;
      btn.innerHTML = originalText;
    });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ============================================================
   GALLERY LIGHTBOX
   ============================================================ */
function handleLightboxTilt(e) {
  const frame = document.querySelector('.lightbox-frame');
  const lightboxImg = document.getElementById('lightbox-img');
  if (!frame || !lightboxImg) return;
  const rect = frame.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  lightboxImg.style.transform = `perspective(1000px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) scale(1.04)`;
  lightboxImg.style.boxShadow = `${-x * 40}px ${-y * 40 + 25}px 70px rgba(0,0,0,0.55)`;
}

function resetLightboxTilt() {
  const lightboxImg = document.getElementById('lightbox-img');
  if (!lightboxImg) return;
  lightboxImg.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1)';
  lightboxImg.style.boxShadow = '';
}

function openGalleryLightbox(slotEl) {
  const img = slotEl.querySelector('img');
  if (!img) return; // placeholder slot — nothing to preview yet
  const overlay = document.getElementById('lightbox-overlay');
  const lightboxImg = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const frame = document.querySelector('.lightbox-frame');
  if (!overlay || !lightboxImg) return;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt || '';
  if (caption) caption.textContent = img.alt || '';
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (frame && !isTouch) {
    frame.addEventListener('mousemove', handleLightboxTilt);
    frame.addEventListener('mouseleave', resetLightboxTilt);
  }
}

function closeLightbox(e) {
  if (e && e.target && e.target.closest && e.target.closest('.lightbox-frame') && !e.target.closest('.lightbox-close')) return;
  const overlay = document.getElementById('lightbox-overlay');
  const frame = document.querySelector('.lightbox-frame');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  if (frame) {
    frame.removeEventListener('mousemove', handleLightboxTilt);
    frame.removeEventListener('mouseleave', resetLightboxTilt);
  }
  resetLightboxTilt();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

/* ============================================================
   LOGO POPUP
   ============================================================ */
function openLogoPopup() {
  const overlay = document.getElementById('logo-popup-overlay');
  if (!overlay) return;
  const img = overlay.querySelector('.logo-popup-img');
  if (img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLogoPopup(e) {
  if (e && e.target && e.target.closest && e.target.closest('.logo-popup-frame') && !e.target.closest('.logo-popup-close')) return;
  const overlay = document.getElementById('logo-popup-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLogoPopup(); });

/* ============================================================
   HERO — "Ask me anything" search card + mic button
   ============================================================ */
function toggleHeroMic() {
  const btn = document.getElementById('hero-mic-btn');
  const input = document.getElementById('hero-ask-input');
  if (!btn) return;
  const isListening = btn.classList.toggle('listening');
  if (isListening && input) {
    input.placeholder = 'Listening…';
    input.focus();
    setTimeout(() => {
      btn.classList.remove('listening');
      if (input) input.placeholder = 'Ask me anything';
    }, 2200);
  } else if (input) {
    input.placeholder = 'Ask me anything';
  }
}

function handleHeroAsk() {
  const input = document.getElementById('hero-ask-input');
  const query = input ? input.value.trim() : '';
  if (!query) {
    if (input) input.focus();
    return;
  }
  alert('Searching for: "' + query + '"');
}

/* ============================================================
   HERO HEADING LOOP
   ============================================================ */
const HERO_INTRO_SENTENCES = [
  "Asterics Technocrat",
  "Websites Built To Work For You",
  "Mobile Apps, Designed To Delight",
  "E-Commerce That Turns Browsers Into Buyers",
  "Digital Marketing That Reaches The Right Audience",
  "Software Built To Scale With Your Business",
  "ISO 9001:2015 Certified. Trusted Worldwide",
  "Where Ideas Become Digital Reality"
];

const HERO_INTRO_HOLD_MS = 1600;
const HERO_INTRO_FADE_MS = 350;

function startHeroIntroLoop() {
  const textEl = document.getElementById('hero-heading-text');
  const revealGroup = document.getElementById('hero-reveal-group');
  const micWrap = document.getElementById('hero-mic-wrap');
  if (!textEl) return;

  let index = 0;
  let revealed = false;

    
   function showSentence() {
    const words = HERO_INTRO_SENTENCES[index].split(' ');
    textEl.innerHTML = words
      .map((w, i) => {
        const side = i % 2 === 0 ? 'from-left' : 'from-right';
        return `<span class="hw ${side}" style="transition-delay:${(i * 0.03).toFixed(3)}s">${w}</span>`;
      })
      .join(' ');

    textEl.classList.remove('fade-out');
    void textEl.offsetWidth;
    textEl.classList.add('fade-in');

    setTimeout(() => {
      textEl.classList.remove('fade-in');
      textEl.classList.add('fade-out');

      setTimeout(() => {
        index = (index + 1) % HERO_INTRO_SENTENCES.length;

        if (index === 0 && !revealed) {
          revealed = true;
          if (revealGroup) revealGroup.classList.add('revealed');
          if (micWrap) micWrap.classList.add('mic-revealed');
          animateStatCounters();
        }

        showSentence();
      }, HERO_INTRO_FADE_MS);
    }, HERO_INTRO_HOLD_MS);
  }      

  showSentence();
}

function animateStatCounters() {
  const counters = document.querySelectorAll('.stat-num[data-count]');
  counters.forEach(el => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1800;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 2);
      const current = Math.floor(eased * target);
      el.textContent = current + '+';
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target + '+';
      }
    }
    requestAnimationFrame(tick);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startHeroIntroLoop);
} else {
  startHeroIntroLoop();
}

function toggleMobileMenu() {
  const btn = document.getElementById('hamburger-btn');
  const overlay = document.getElementById('mobile-menu-overlay');
  const isOpen = overlay.classList.contains('open');
  if (isOpen) { closeMobileMenu(); } else {
    overlay.classList.add('open');
    btn.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileMenu() {
  document.getElementById('mobile-menu-overlay').classList.remove('open');
  document.getElementById('hamburger-btn').classList.remove('open');
  document.body.style.overflow = '';
}

function closeMobileMenuOutside(e) {
  if (e.target === document.getElementById('mobile-menu-overlay')) closeMobileMenu();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });

// Close mobile menu automatically if the viewport is resized back to desktop width
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMobileMenu();
});
function initGalleryReveal() {
  const slots = document.querySelectorAll('.work-gallery .gallery-slot');
  if (!slots.length) return;
  if (!('IntersectionObserver' in window)) {
    slots.forEach(s => s.classList.add('in-view'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = Array.from(slots).indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('in-view'), idx * 90);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  slots.forEach(s => observer.observe(s));
}

document.addEventListener('DOMContentLoaded', initGalleryReveal);

/* ============================================================
   GALLERY AUTO-SCROLL
   Fixed: the rAF loop now only runs while the gallery track is
   actually visible in the viewport (IntersectionObserver), instead
   of running forever on every page. This removes the constant
   layout reads/writes that were hurting mobile Performance score.
   ============================================================ */
function initGalleryAutoScroll() {
  const track = document.getElementById('work-gallery-track');
  if (!track) return;
  let paused = false;
  let rafId = null;

  track.addEventListener('mouseenter', () => { paused = true; });
  track.addEventListener('mouseleave', () => { paused = false; });

  function step() {
    if (!paused) {
      track.scrollLeft += 1;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 1) {
        track.scrollLeft = 0;
      }
    }
    rafId = requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && rafId === null) {
          rafId = requestAnimationFrame(step);
        } else if (!entry.isIntersecting && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    }, { threshold: 0.1 });
    observer.observe(track);
  } else {
    rafId = requestAnimationFrame(step);
  }
}

document.addEventListener('DOMContentLoaded', initGalleryAutoScroll);
/* ============================================================
   WHAT WE THINK — Category filter
   ============================================================ */
function filterThink(category, btnEl) {
  document.querySelectorAll('.think-filter').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');

  const featured = document.querySelector('.think-featured');
  const cards = document.querySelectorAll('.think-bento-card[data-category]');

  if (featured) {
    const match = category === 'all' || featured.dataset.category === category;
    featured.classList.toggle('think-hidden', !match);
  }

  cards.forEach(card => {
    const match = category === 'all' || card.dataset.category === category;
    card.classList.toggle('think-hidden', !match);
  });
}
function handleThinkSubscribe(e) {
  e.preventDefault();
  const input = e.target.querySelector('.think-newsletter-input');
  const email = input ? input.value.trim() : '';
  if (!email) return;
  alert("Thanks for subscribing! We'll be in touch with our next update.");
  if (input) input.value = '';
}
function initBeforeAfterSlider() {
  const slider = document.getElementById('ba-slider');
  if (!slider) return;
  const afterImg = slider.querySelector('.ba-after');
  const handle = document.getElementById('ba-handle');
  let dragging = false;

  function setPosition(x) {
    const rect = slider.getBoundingClientRect();
    let pct = ((x - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    afterImg.style.clipPath = `inset(0 0 0 ${pct}%)`;
    handle.style.left = pct + '%';
  }

  slider.addEventListener('mousedown', e => { dragging = true; setPosition(e.clientX); });
  window.addEventListener('mousemove', e => { if (dragging) setPosition(e.clientX); });
  window.addEventListener('mouseup', () => { dragging = false; });

  slider.addEventListener('touchstart', e => { dragging = true; setPosition(e.touches[0].clientX); });
  slider.addEventListener('touchmove', e => { if (dragging) setPosition(e.touches[0].clientX); });
  slider.addEventListener('touchend', () => { dragging = false; });
}
/* ===== OPEN POSITIONS ===== */
const JR_JOBS = [
  {
    title: "Frontend Developer", dept: "Engineering", location: "Nagpur", type: "Full-time", exp: "0–2 years",
    desc: "Build fast, responsive interfaces for real client projects.",
    skills: ["HTML5, CSS3, JavaScript", "React", "Responsive design", "Git basics"],
    resp: ["Convert designs into clean code", "Integrate backend APIs", "Fix bugs and improve performance"]
  },
  {
    title: "Java Backend Developer", dept: "Engineering", location: "Nagpur", type: "Full-time", exp: "1–3 years",
    desc: "Design and build secure, scalable APIs and server-side logic.",
    skills: ["Core Java, Spring Boot", "MySQL / MongoDB", "REST API design", "Git"],
    resp: ["Develop and maintain APIs", "Optimise database queries", "Write clean, tested code"]
  },
  {
    title: "Android Developer", dept: "Engineering", location: "Nagpur", type: "Full-time", exp: "0–2 years",
    desc: "Build native Android apps using Java and Kotlin.",
    skills: ["Java / Kotlin", "Android Studio", "REST APIs, Firebase", "Material UI"],
    resp: ["Develop new app features", "Integrate APIs", "Publish and maintain apps"]
  },
  {
    title: "Digital Marketing Executive", dept: "Marketing", location: "Nagpur", type: "Full-time", exp: "0–2 years",
    desc: "Grow brands online through SEO, social media and ad campaigns.",
    skills: ["SEO basics", "Social media marketing", "Google / Meta Ads", "Analytics & reporting"],
    resp: ["Plan and run campaigns", "Track and report results", "Create content calendars"]
  },
  {
    title: "UI / Graphic Designer", dept: "Design", location: "Remote", type: "Full-time", exp: "0–2 years",
    desc: "Create logos, social creatives and clean UI designs for clients.",
    skills: ["Figma", "Photoshop / Illustrator", "Branding basics", "Portfolio required"],
    resp: ["Design brand and marketing assets", "Create wireframes and UI screens", "Work with developers"]
  },
  {
    title: "HR / Talent Associate", dept: "HR", location: "Nagpur", type: "Full-time", exp: "0–2 years",
    desc: "Handle recruitment, onboarding and employee engagement.",
    skills: ["Communication skills", "Candidate sourcing", "Interview coordination", "MS Excel / Sheets"],
    resp: ["Screen candidates", "Schedule interviews", "Support onboarding"]
  }
];

const JOBS_API_URL = "https://script.google.com/macros/s/AKfycbyC7Gfhs41aQ73Y6uvmIihtvyMPaweQzW3rOEwwt_SE-tNHuD7YB-SnStaUbXiBFrXK/exec";

(function () {
  const grid = document.getElementById('jr-grid');
  if (!grid) return;

  const chips = document.getElementById('jr-filters');
  const countEl = document.getElementById('jr-count');
  const searchInput = document.getElementById('jr-search-input');
  const locSelect = document.getElementById('jr-location-select');
  const searchBtn = document.getElementById('jr-search-btn');
  const CACHE_KEY = 'asterisc_jobs_cache';

  let jobs = [];
  let activeDept = 'all';
  let hasRendered = false;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function buildFilters() {
    const depts = [...new Set(jobs.map(j => j.dept).filter(Boolean))];
    if (activeDept !== 'all' && !depts.includes(activeDept)) activeDept = 'all';

    chips.innerHTML = ['all', ...depts].map(d =>
      `<button class="jr-chip${d === activeDept ? ' active' : ''}" data-dept="${esc(d)}">${d === 'all' ? 'All roles' : esc(d)}</button>`
    ).join('');

    if (locSelect) {
      const current = locSelect.value;
      const locs = [...new Set(jobs.map(j => j.location).filter(Boolean))];
      locSelect.innerHTML = '<option>Location</option>' + locs.map(l => `<option>${esc(l)}</option>`).join('');
      if (locs.includes(current)) locSelect.value = current;
    }
  }

  function renderJobs() {
    hasRendered = true;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const loc = locSelect ? locSelect.value : 'Location';

    const items = jobs.filter(j =>
      (activeDept === 'all' || j.dept === activeDept) &&
      (loc === 'Location' || j.location === loc) &&
      (!q || (j.title + ' ' + j.desc + ' ' + j.skills.join(' ')).toLowerCase().includes(q))
    );

    countEl.textContent = items.length + ' open role' + (items.length === 1 ? '' : 's');

    if (!jobs.length) {
      grid.innerHTML = '<p class="jr-empty">No open positions right now. Send your resume to hello@asterisc.in and we\'ll keep it on file.</p>';
      return;
    }
    if (!items.length) {
      grid.innerHTML = '<p class="jr-empty">No roles match your search. Try a different filter.</p>';
      return;
    }

    grid.innerHTML = items.map((j, i) => `
      <article class="jr-card">
        <h3>${esc(j.title)}</h3>
        <div class="jr-tags">
          ${[j.dept, j.location, j.type, j.exp].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}
        </div>
        <p class="jr-desc">${esc(j.desc)}</p>
        <div class="jr-details" id="jr-det-${i}">
          ${j.skills.length ? `<h4>Skills required</h4><ul>${j.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
          ${j.resp.length ? `<h4>Responsibilities</h4><ul>${j.resp.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
        </div>
        <div class="jr-actions">
          <button class="jr-apply" data-role="${esc(j.title)}">Apply now</button>
          <button class="jr-toggle" data-target="jr-det-${i}">View details</button>
        </div>
      </article>
    `).join('');
  }

  function setJobs(list) {
    jobs = list;
    buildFilters();
    renderJobs();
  }

  // department chips
  chips.addEventListener('click', e => {
    if (!e.target.classList.contains('jr-chip')) return;
    chips.querySelectorAll('.jr-chip').forEach(c => c.classList.remove('active'));
    e.target.classList.add('active');
    activeDept = e.target.dataset.dept;
    renderJobs();
  });

  // card buttons
  grid.addEventListener('click', e => {
    if (e.target.classList.contains('jr-toggle')) {
      const box = document.getElementById(e.target.dataset.target);
      const open = box.classList.toggle('open');
      e.target.textContent = open ? 'Hide details' : 'View details';
    }
    if (e.target.classList.contains('jr-apply')) {
      const role = e.target.dataset.role;
      showPage('contact');
      setTimeout(() => {
        const subject = document.getElementById('cf-subject');
        const msg = document.getElementById('cf-message');
        if (subject) subject.value = 'Career opportunity';
        if (msg) msg.value = 'Hello Asterisc team,\n\nI would like to apply for the ' + role +
          ' position.\n\nExperience:\nResume link:\n';
      }, 50);
    }
  });

  if (searchInput) searchInput.addEventListener('input', renderJobs);
  if (locSelect) locSelect.addEventListener('change', renderJobs);
  if (searchBtn) searchBtn.addEventListener('click', () => {
    renderJobs();
    const target = document.getElementById('open-positions');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---- load roles: cache first, then Google Sheet, backup if it fails ---- */
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (Array.isArray(cached)) setJobs(cached);
  } catch (e) {}

  if (!hasRendered) {
    countEl.textContent = 'Loading open roles…';
    grid.innerHTML = '';
  }

  if (JOBS_API_URL && !JOBS_API_URL.startsWith('PASTE')) {
    fetch(JOBS_API_URL)
      .then(r => r.json())
      .then(list => {
        if (!Array.isArray(list)) throw new Error('Bad data');
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch (e) {}
        setJobs(list);
      })
      .catch(() => { if (!hasRendered) setJobs(typeof JR_JOBS !== 'undefined' ? JR_JOBS : []); });
  } else {
    setJobs(typeof JR_JOBS !== 'undefined' ? JR_JOBS : []);
  }
})();