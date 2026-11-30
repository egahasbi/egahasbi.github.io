// Mobile navigation toggle and active section highlight
document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const closeMenu = () => {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }

  // Smooth scroll active link spy
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links = Array.from(document.querySelectorAll('.nav-links a'));

  function setActive(sectionId) {
    links.forEach(link => {
      const matches = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', matches);
    });
  }

  function updateActiveLink() {
    if (!sections.length) return;
    const scrollY = window.scrollY || window.pageYOffset;

    if (scrollY < 80) {
      setActive(sections[0].getAttribute('id'));
      return;
    }

    const nearBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;
    if (nearBottom) {
      setActive(sections[sections.length - 1].getAttribute('id'));
      return;
    }

    for (const current of sections) {
      const sectionTop = current.offsetTop - 120;
      const sectionBottom = sectionTop + current.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        setActive(current.getAttribute('id'));
        break;
      }
    }
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
});
