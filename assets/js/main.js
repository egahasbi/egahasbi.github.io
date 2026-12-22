// Portfolio interactions: navigation, scroll progress, lightbox
document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navbar = document.querySelector('.navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const footer = document.querySelector('footer');
  const contactNavBtn = document.querySelector('.nav-cta a[href="#contact"]');

  // Mobile navigation drawer
  const closeMenu = (restoreFocus = false) => {
    if (!navLinks || !navToggle) return;
    if (!navLinks.classList.contains('open')) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) navToggle.focus();
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('click', (event) => {
      if (navbar && event.target instanceof Node && !navbar.contains(event.target)) {
        closeMenu(false);
      }
    });
  }

  // Scrollspy, reading progress bar, and back-to-top button
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links = Array.from(document.querySelectorAll('.nav-links a'));

  const setActive = (sectionId) => {
    links.forEach((link) => {
      const matches = Boolean(sectionId) && link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (contactNavBtn) {
      const isContact = sectionId === 'contact';
      contactNavBtn.classList.toggle('active', isContact);
      if (isContact) {
        contactNavBtn.setAttribute('aria-current', 'location');
      } else {
        contactNavBtn.removeAttribute('aria-current');
      }
    }
  };

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }

    if (backToTop) {
      const footerRect = footer ? footer.getBoundingClientRect() : null;
      const footerInView = Boolean(footerRect && footerRect.top < window.innerHeight - 8);
      const showTop = scrollY > 480 && !footerInView;
      backToTop.classList.toggle('visible', showTop);
      backToTop.setAttribute('aria-hidden', String(!showTop));
      backToTop.setAttribute('tabindex', showTop ? '0' : '-1');
    }

    if (!sections.length) return;

    if (scrollY < 80) {
      setActive(null);
      return;
    }

    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
      setActive('contact');
      return;
    }

    for (const current of sections) {
      const sectionTop = current.offsetTop - 120;
      const sectionBottom = sectionTop + current.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        setActive(current.id);
        break;
      }
    }
  };

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        updateScrollUI();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0 });
    });
  }

  // Project screenshot lightbox modal with focus trap & inert background
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const backgroundRegions = Array.from(document.querySelectorAll('.skip-link, header.navbar, main, footer, #backToTop'));
  let lastTrigger = null;

  const setBackgroundInert = (isInert) => {
    backgroundRegions.forEach((el) => {
      if (isInert) {
        el.setAttribute('inert', '');
      } else {
        el.removeAttribute('inert');
      }
    });
  };

  const closeLightbox = () => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setBackgroundInert(false);
    if (lightboxImg) {
      lightboxImg.removeAttribute('src');
      lightboxImg.removeAttribute('width');
      lightboxImg.removeAttribute('height');
      lightboxImg.alt = '';
    }
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll('.project-preview').forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (!img) return;
        lastTrigger = btn;
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        const w = img.naturalWidth || img.getAttribute('width');
        const h = img.naturalHeight || img.getAttribute('height');
        if (w && h) {
          lightboxImg.setAttribute('width', String(w));
          lightboxImg.setAttribute('height', String(h));
        }
        lightboxCaption.textContent = img.alt;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        setBackgroundInert(true);
        if (lightboxClose) lightboxClose.focus();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.hasAttribute('data-lightbox-close')) {
        closeLightbox();
      }
    });

    lightbox.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !lightbox.classList.contains('open')) return;
      const focusables = Array.from(
        lightbox.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  // Global Escape handler for drawer and modal
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
      return;
    }
    closeMenu(true);
  });

  // Print/PDF: expand collapsed details so no content is hidden on paper
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('details:not([open])').forEach((details) => {
      details.dataset.printOpened = 'true';
      details.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('details[data-print-opened]').forEach((details) => {
      details.open = false;
      delete details.dataset.printOpened;
    });
  });
});
