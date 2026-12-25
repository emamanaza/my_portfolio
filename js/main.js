/* ==========================================================================
   Emama Jahan Naza — Portfolio Interactions
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Contact Form Endpoint Configuration
     Replace the access_key / Formspree URL below to activate instant delivery:
       Option A (Web3Forms): https://web3forms.com — paste your access_key
       Option B (Formspree): https://formspree.io — paste your endpoint URL
     ------------------------------------------------------------------------ */
  const FORM_CONFIG = {
    provider: 'formspree', // 'formspree' or 'web3forms'
    formspreeEndpoint: '', // e.g. 'https://formspree.io/f/yourFormId'
    web3formsKey: ''       // e.g. 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
  };

  /* ------------------------------------------------------------------------
     2. Sticky Navbar & Back-to-Top
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector('.navbar-editorial');
  const backToTop = document.getElementById('backToTop');

  function handleScrollChrome() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('show', y > 480);
  }
  window.addEventListener('scroll', handleScrollChrome, { passive: true });
  handleScrollChrome();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Auto-close mobile navbar when a link is clicked */
  const navCollapseEl = document.getElementById('mainNav');
  document.querySelectorAll('#mainNav .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (navCollapseEl && navCollapseEl.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(navCollapseEl);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Active Nav Dot Scroll Spy (home page only)
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('#mainNav .nav-link[href^="#"]');

  if (sections.length && navLinks.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Animated Skill Progress Bars
     ------------------------------------------------------------------------ */
  const skillBars = document.querySelectorAll('.skill-fill[data-progress]');
  if (skillBars.length && 'IntersectionObserver' in window) {
    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.style.width = `${target.dataset.progress}%`;
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.2 }
    );
    skillBars.forEach((bar) => skillObserver.observe(bar));
  } else {
    skillBars.forEach((bar) => {
      bar.style.width = `${bar.dataset.progress}%`;
    });
  }

  /* ------------------------------------------------------------------------
     6. Projects Filtering & Sorting
     ------------------------------------------------------------------------ */
  const projectGrid = document.getElementById('projectGrid');
  const categoryButtons = document.querySelectorAll('.category-btn[data-filter]');
  const sortSelect = document.getElementById('projectSort');
  const projectCountEl = document.getElementById('projectCount');

  if (projectGrid && categoryButtons.length) {
    const projectItems = Array.from(projectGrid.querySelectorAll('.project-grid-item'));

    function applyFilterAndSort() {
      const activeBtn = document.querySelector('.category-btn.active');
      const filter = activeBtn ? activeBtn.dataset.filter : 'all';
      const sortMode = sortSelect ? sortSelect.value : 'featured';

      // Sort
      const sorted = [...projectItems].sort((a, b) => {
        if (sortMode === 'name') {
          return a.dataset.title.localeCompare(b.dataset.title);
        }
        if (sortMode === 'latest') {
          return Number(b.dataset.year) - Number(a.dataset.year) || Number(a.dataset.order) - Number(b.dataset.order);
        }
        return Number(a.dataset.order) - Number(b.dataset.order);
      });

      let visibleCount = 0;
      sorted.forEach((item) => {
        const categories = (item.dataset.categories || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        item.style.display = match ? '' : 'none';
        if (match) visibleCount += 1;
        projectGrid.appendChild(item);
      });

      if (projectCountEl) {
        projectCountEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'}`;
      }
    }

    // Initialize counts accurately on load
    categoryButtons.forEach((btn) => {
      const filter = btn.dataset.filter;
      const countSpan = btn.querySelector('.category-count');
      if (!countSpan) return;
      if (filter === 'all') {
        countSpan.textContent = projectItems.length;
      } else {
        const n = projectItems.filter((item) =>
          (item.dataset.categories || '').split(' ').includes(filter)
        ).length;
        countSpan.textContent = n;
      }
    });

    categoryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        categoryButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilterAndSort();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilterAndSort);
    }

    applyFilterAndSort();
  }

  /* ------------------------------------------------------------------------
     7. Contact Form Validation & Real Submission Handler
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('contactSubmitBtn');

  function showStatus(type, htmlMessage) {
    if (!formStatus) return;
    formStatus.className = `form-status-msg ${type}`;
    formStatus.innerHTML = htmlMessage;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = contactForm.fullName.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (name.length < 2) {
        showStatus('error', 'Please enter your full name.');
        contactForm.fullName.focus();
        return;
      }
      if (!emailRegex.test(email)) {
        showStatus('error', 'Please enter a valid email address.');
        contactForm.email.focus();
        return;
      }
      if (subject.length < 2) {
        showStatus('error', 'Please enter a subject or select a topic.');
        contactForm.subject.focus();
        return;
      }
      if (message.length < 10) {
        showStatus('error', 'Please write a short message (at least 10 characters).');
        contactForm.message.focus();
        return;
      }

      const endpoint =
        contactForm.dataset.endpoint ||
        (FORM_CONFIG.provider === 'formspree' && FORM_CONFIG.formspreeEndpoint
          ? FORM_CONFIG.formspreeEndpoint
          : '');

      const web3Key =
        contactForm.dataset.web3formsKey ||
        (FORM_CONFIG.provider === 'web3forms' && FORM_CONFIG.web3formsKey
          ? FORM_CONFIG.web3formsKey
          : '');

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        if (web3Key) {
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: web3Key,
              from_name: name,
              email,
              subject,
              message
            })
          });
          const data = await res.json();
          if (data.success) {
            showStatus('success', 'Thank you! Your message has been sent. I will reply within 24 hours.');
            contactForm.reset();
          } else {
            throw new Error(data.message || 'Submission failed.');
          }
        } else if (endpoint) {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, email, subject, message })
          });
          if (res.ok) {
            showStatus('success', 'Thank you! Your message has been sent. I will reply within 24 hours.');
            contactForm.reset();
          } else {
            throw new Error('Could not reach the form service.');
          }
        } else {
          // FormSubmit.co fallback endpoint or ready-to-configure prompt
          const mailtoUrl = `mailto:emamanaza2006@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
          showStatus(
            'success',
            `Message validated! To enable automatic inbox delivery, add your Formspree URL or Web3Forms key in <code>js/main.js</code>. Meanwhile, you can <a href="${mailtoUrl}" class="text-decoration-underline fw-semibold">send this directly via email</a>.`
          );
          contactForm.reset();
        }
      } catch (err) {
        showStatus(
          'error',
          `Sorry, something went wrong (${err.message}). You can email directly at <a href="mailto:emamanaza2006@gmail.com" class="text-decoration-underline fw-semibold">emamanaza2006@gmail.com</a>.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send message';
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Current Year Footer Helper
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
