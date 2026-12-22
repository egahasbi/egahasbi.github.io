// Exia-style motion: boot dial, GN particles, beam slash, Trans-Am.
// theme.js sets data-motion / data-boot from <head>; CSS alone handles the hero docking and HUD brackets.
(() => {
  const root = document.documentElement;
  const motionOn = () => root.hasAttribute('data-motion');

  // Boot dial. The percentage follows time, it is not a download meter.
  const ring = document.getElementById('bootRing');
  const percent = document.getElementById('bootPercent');

  if (ring && percent && root.dataset.boot === 'on') {
    const DURATION = 1200;
    const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    let frame = 0;
    let start = null;

    const finish = () => {
      if (root.dataset.boot !== 'on') return;
      window.cancelAnimationFrame(frame);
      SKIP_EVENTS.forEach((type) => window.removeEventListener(type, finish));
      root.dataset.boot = 'done';
      window.setTimeout(() => delete root.dataset.boot, 300);
    };

    const step = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / DURATION);
      const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      const value = Math.round(eased * 100);
      percent.textContent = `${String(value).padStart(3, '0')}%`;
      ring.style.strokeDashoffset = String(100 - value);
      if (t < 1) frame = window.requestAnimationFrame(step);
      else window.setTimeout(finish, 120);
    };

    // A slow load already made the visitor wait, so do not add to it.
    if (window.performance.now() > 1800) {
      finish();
    } else {
      SKIP_EVENTS.forEach((type) => window.addEventListener(type, finish, { passive: true }));
      frame = window.requestAnimationFrame(step);
    }
  }

  if (!('IntersectionObserver' in window)) return;

  // Beam slash: each section rule is cut once, the first time it is seen.
  const slash = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        slash.unobserve(entry.target);
        entry.target.classList.add('is-slashed');
      });
    },
    { threshold: 0.9, rootMargin: '0px 0px -12% 0px' }
  );
  document.querySelectorAll('.section-head').forEach((head) => slash.observe(head));

  // GN particles drift up behind the whole page. While the engineer card is on
  // screen, a third of them leave from it instead.
  let burst = () => {};
  const content = document.querySelector('.hero-content');
  const card = document.querySelector('.hero-card');
  const lightbox = document.getElementById('lightbox');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (ctx && 'ResizeObserver' in window) {
    canvas.className = 'gn-particles';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    let width = 0;
    let height = 0;
    let color = '';
    let particles = [];
    let frame = 0;
    let last = 0;

    const between = (min, max) => min + Math.random() * (max - min);

    const cardOnScreen = () => {
      const box = card?.getBoundingClientRect();
      return box && box.bottom > 0 && box.top < height ? box : null;
    };

    const make = (fromCard) => {
      const box = fromCard ? cardOnScreen() : null;
      const shared = { fromCard, size: between(1, 2.4), age: 0 };
      if (!box) {
        return {
          ...shared,
          x: between(0, width),
          y: between(0, height),
          vx: between(-8, 8),
          vy: between(-28, -8),
          life: between(5, 11),
        };
      }
      // Side by side: off the card's left edge. Stacked (phones): off its top edge.
      const stacked = content && box.top >= content.getBoundingClientRect().bottom - 4;
      const angle = (stacked ? -Math.PI / 2 : Math.PI) + between(-0.9, 0.9);
      const speed = between(14, 48);
      return {
        ...shared,
        x: box.left + (stacked ? between(0, box.width) : 0),
        y: box.top + (stacked ? 0 : between(0, box.height)),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: between(4, 9),
      };
    };

    // Resizing keeps the particles in place, so a phone's address bar does not make them jump.
    const layout = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = width < 768 ? 18 : 50;
      while (particles.length < count) {
        // Start mid-flight so the screen is not empty at first.
        const p = make(particles.length % 3 === 0);
        p.age = Math.random() * p.life;
        if (p.fromCard) {
          p.x += p.vx * p.age;
          p.y += p.vy * p.age;
        }
        particles.push(p);
      }
      particles.length = count;
    };

    const tick = (now) => {
      const delta = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      particles = particles.filter((p) => !p.once || p.age < p.life);
      particles.forEach((p) => {
        p.age += delta;
        if (p.age >= p.life) {
          if (p.once) return;
          Object.assign(p, make(p.fromCard));
        }
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        ctx.globalAlpha = (p.once ? 0.6 : 0.4) * Math.sin((Math.PI * p.age) / p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      frame = window.requestAnimationFrame(tick);
    };

    // Runs only while motion is allowed, the tab is visible, and no preview is open.
    const sync = () => {
      color = window.getComputedStyle(root).getPropertyValue('--gn').trim();
      const run = motionOn() && document.visibilityState === 'visible' && !lightbox?.classList.contains('open');
      if (run && !frame) {
        last = window.performance.now();
        frame = window.requestAnimationFrame(tick);
      } else if (!run && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    burst = () => {
      const box = cardOnScreen();
      for (let i = 0; i < 70; i += 1) {
        const angle = between(0, Math.PI * 2);
        const speed = between(70, 240);
        particles.push({
          x: box ? box.left + (box.width / 2) * (1 + Math.cos(angle)) : width / 2,
          y: box ? box.top + (box.height / 2) * (1 + Math.sin(angle)) : height / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: between(1.2, 3),
          life: between(0.9, 2.4),
          age: 0,
          once: true,
        });
      }
    };

    new ResizeObserver(layout).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(root, {
      attributeFilter: ['data-theme', 'data-motion', 'data-trans-am'],
    });
    if (lightbox) new MutationObserver(sync).observe(lightbox, { attributeFilter: ['class'] });
    sync();
  }

  // Trans-Am: click the "EHR" mark three times quickly.
  const brand = document.querySelector('.nav-brand');
  let clicks = [];

  const fadeColors = () => {
    root.setAttribute('data-shift', '');
    window.setTimeout(() => root.removeAttribute('data-shift'), 450);
  };

  brand?.addEventListener('click', () => {
    if (!motionOn() || root.hasAttribute('data-trans-am')) return;
    const now = window.performance.now();
    clicks = clicks.filter((time) => now - time < 1500).concat(now);
    if (clicks.length < 3) return;
    clicks = [];
    fadeColors();
    root.setAttribute('data-trans-am', '');
    burst();
    window.setTimeout(() => {
      fadeColors();
      root.removeAttribute('data-trans-am');
    }, 5000);
  });
})();
