/* ==========================================================================
   REXTERDY MEDIA — Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     Sticky navbar shadow on scroll
     --------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const toggleNavbarState = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  toggleNavbarState();
  window.addEventListener('scroll', toggleNavbarState, { passive: true });

  /* ---------------------------------------------------------------------
     Mobile hamburger menu
     --------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const primaryNav = document.getElementById('primaryNav');

  const closeMenu = () => {
    hamburger.classList.remove('is-active');
    primaryNav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    hamburger.classList.toggle('is-active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu after choosing a link
  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!primaryNav.classList.contains('is-open')) return;
    if (!primaryNav.contains(e.target) && !hamburger.contains(e.target)) closeMenu();
  });

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------------------------------------------------------------------
     Smooth scroll for in-page anchor links (native CSS handles most of this,
     this adds the nav-height offset correction for older browsers / edge cases)
     --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------------------------
     Scroll-triggered fade-in animations
     --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.fade-in-up');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------------------
     Animated counters (stats strip + hero pulse card)
     --------------------------------------------------------------------- */
  // Auto-condenses large raw numbers, e.g. 482300 -> "482K", 6100000 -> "6.1M"
  const condenseNumber = (value) => {
    if (value >= 1000000) return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (value >= 1000) return (value / 1000).toFixed(0) + 'K';
    return String(Math.round(value));
  };

  // Animates a small integer stat (e.g. "38", "94") with a literal suffix (e.g. "%", "M+")
  const animateSimpleCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1500;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  };

  // Animates a large raw counter (e.g. 482300) and condenses it as it counts up
  const animateCondensedCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const duration = 1800;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = condenseNumber(target * eased);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = condenseNumber(target);
    };
    requestAnimationFrame(step);
  };

  const counterEls = document.querySelectorAll('[data-count]');
  const pulseValueEls = document.querySelectorAll('.pulse-row__value');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (entry.target.classList.contains('pulse-row__value')) {
        animateCondensedCounter(entry.target);
      } else {
        animateSimpleCounter(entry.target);
      }
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counterEls.forEach((el) => counterObserver.observe(el));
  pulseValueEls.forEach((el) => counterObserver.observe(el));

  /* ---------------------------------------------------------------------
     FAQ accordion
     --------------------------------------------------------------------- */
  const accordionItems = document.querySelectorAll('.accordion__item');

  accordionItems.forEach((item) => {
    const trigger = item.querySelector('.accordion__trigger');
    const panel = item.querySelector('.accordion__panel');

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all other items (single-open accordion behavior)
      accordionItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          other.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
          other.querySelector('.accordion__panel').style.maxHeight = null;
        }
      });

      if (isOpen) {
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        panel.style.maxHeight = null;
      } else {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------------------------------------------------------------------
     Contact form validation
     --------------------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  const fieldValidators = {
    name: (value) => value.trim().length >= 2 || 'Please enter your full name.',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || 'Please enter a valid email address.',
    message: (value) => value.trim().length >= 10 || 'Message should be at least 10 characters.'
  };

  const showError = (fieldName, message) => {
    const field = form.elements[fieldName];
    const errorEl = document.getElementById(fieldName + 'Error');
    field.closest('.form-field').classList.add('has-error');
    if (errorEl) errorEl.textContent = message;
  };

  const clearError = (fieldName) => {
    const field = form.elements[fieldName];
    const errorEl = document.getElementById(fieldName + 'Error');
    field.closest('.form-field').classList.remove('has-error');
    if (errorEl) errorEl.textContent = '';
  };

  const validateField = (fieldName) => {
    const field = form.elements[fieldName];
    const validator = fieldValidators[fieldName];
    if (!validator) return true;
    const result = validator(field.value);
    if (result === true) {
      clearError(fieldName);
      return true;
    }
    showError(fieldName, result);
    return false;
  };

  // Live validation on blur
  Object.keys(fieldValidators).forEach((fieldName) => {
    const field = form.elements[fieldName];
    if (!field) return;
    field.addEventListener('blur', () => validateField(fieldName));
    field.addEventListener('input', () => {
      if (field.closest('.form-field').classList.contains('has-error')) {
        validateField(fieldName);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successMsg.classList.remove('is-visible');

    const fieldsValid = Object.keys(fieldValidators)
      .map((fieldName) => validateField(fieldName))
      .every(Boolean);

    if (!fieldsValid) {
      const firstError = form.querySelector('.has-error input, .has-error textarea');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate a successful submission (no backend wired up in this template)
    const submitBtn = form.querySelector('.contact-form__submit');
    const labelEl = submitBtn.querySelector('.btn__label');
    const originalLabel = labelEl.textContent;

    submitBtn.disabled = true;
    labelEl.textContent = 'Sending...';

    setTimeout(() => {
      successMsg.classList.add('is-visible');
      form.reset();
      submitBtn.disabled = false;
      labelEl.textContent = originalLabel;
    }, 900);
  });

  /* ---------------------------------------------------------------------
     Back to top button
     --------------------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');

  const toggleBackToTop = () => {
    backToTop.classList.toggle('is-visible', window.scrollY > 480);
  };
  toggleBackToTop();
  window.addEventListener('scroll', toggleBackToTop, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

});
