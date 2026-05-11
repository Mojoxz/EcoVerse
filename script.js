/* ========================================
   ECOVERSE - Main JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- Navbar Scroll Behavior ---- */
  const navbar = document.getElementById('ecoNavbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  /* ---- Active Nav Link ---- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPage || href.endsWith(currentPage))) {
      link.classList.add('active');
    }
  });

  /* ---- Scroll Fade Animations ---- */
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right').forEach(el => {
    observer.observe(el);
  });

  /* ---- Animate Progress Bars ---- */
  const progressObserver = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const target = bar.getAttribute('data-width');
        if (target) {
          bar.style.width = target + '%';
        }
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.progress-bar[data-width]').forEach(bar => {
    bar.style.width = '0%';
    progressObserver.observe(bar);
  });

  /* ---- Counter Animation ---- */
  function animateCounter(el, target, duration = 2000) {
    const start = performance.now();
    const startVal = 0;
    function update(time) {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startVal + (target - startVal) * eased);
      el.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = 'true';
        const target = parseInt(entry.target.getAttribute('data-count'));
        animateCounter(entry.target, target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => {
    counterObserver.observe(el);
  });

  /* ---- Smooth Scroll ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        window.scrollTo({
          top: target.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ---- FAQ Accordion ---- */
  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', function () {
      const item = this.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(openItem => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-answer').style.maxHeight = '0';
      });

      // Open clicked
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---- Program Filter ---- */
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const filter = this.getAttribute('data-filter');
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        document.querySelectorAll('[data-category]').forEach(card => {
          const parent = card.closest('[data-aos]') || card.parentElement;
          if (filter === 'all' || card.getAttribute('data-category') === filter) {
            card.closest('.col-md-4, .col-lg-4, .col-md-6') &&
              (card.closest('.col-md-4, .col-lg-4, .col-md-6').style.display = '');
          } else {
            card.closest('.col-md-4, .col-lg-4, .col-md-6') &&
              (card.closest('.col-md-4, .col-lg-4, .col-md-6').style.display = 'none');
          }
        });
      });
    });
  }

  /* ---- Article Search ---- */
  const searchInput = document.getElementById('articleSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const query = this.value.toLowerCase().trim();
      const articles = document.querySelectorAll('[data-article]');
      let visibleCount = 0;

      articles.forEach(article => {
        const title = article.getAttribute('data-article').toLowerCase();
        const content = article.textContent.toLowerCase();
        const col = article.closest('.col-md-4, .col-lg-4, .col-md-6, .col-12');
        if (title.includes(query) || content.includes(query)) {
          col && (col.style.display = '');
          visibleCount++;
        } else {
          col && (col.style.display = 'none');
        }
      });

      const noResults = document.getElementById('noResults');
      if (noResults) {
        noResults.classList.toggle('show', visibleCount === 0 && query.length > 0);
      }
    });
  }

  /* ---- Contact Form Validation ---- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;

      const fields = [
        { id: 'contactName',    errorId: 'nameError',    min: 2,   msg: 'Please enter your full name (min 2 characters).' },
        { id: 'contactEmail',   errorId: 'emailError',   type: 'email', msg: 'Please enter a valid email address.' },
        { id: 'contactSubject', errorId: 'subjectError', min: 4,   msg: 'Please enter a subject (min 4 characters).' },
        { id: 'contactMessage', errorId: 'messageError', min: 20,  msg: 'Please write a message (min 20 characters).' }
      ];

      fields.forEach(field => {
        const input = document.getElementById(field.id);
        const error = document.getElementById(field.errorId);
        if (!input) return;
        input.classList.remove('is-invalid', 'is-valid');
        error && error.classList.remove('show');

        let fieldValid = true;
        if (field.type === 'email') {
          fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        } else if (field.min) {
          fieldValid = input.value.trim().length >= field.min;
        }

        if (!fieldValid) {
          input.classList.add('is-invalid');
          if (error) { error.textContent = field.msg; error.classList.add('show'); }
          valid = false;
        } else {
          input.classList.add('is-valid');
        }
      });

      if (valid) {
        const btn = contactForm.querySelector('[type="submit"]');
        if (btn) {
          btn.textContent = 'Message Sent Successfully';
          btn.disabled = true;
          btn.style.background = 'var(--green-mid)';
        }
        setTimeout(() => {
          contactForm.reset();
          contactForm.querySelectorAll('.form-control-eco').forEach(i => {
            i.classList.remove('is-valid', 'is-invalid');
          });
          if (btn) {
            btn.textContent = 'Send Message';
            btn.disabled = false;
            btn.style.background = '';
          }
        }, 3000);
      }
    });

    // Real-time validation clear
    contactForm.querySelectorAll('.form-control-eco').forEach(input => {
      input.addEventListener('input', function () {
        this.classList.remove('is-invalid', 'is-valid');
        const errorId = this.id.replace('contact', '').toLowerCase() + 'Error';
        const errMap = { name: 'nameError', email: 'emailError', subject: 'subjectError', message: 'messageError' };
        const key = this.id.replace('contact', '').toLowerCase();
        const err = document.getElementById(errMap[key]);
        if (err) err.classList.remove('show');
      });
    });
  }

  /* ---- Newsletter Form ---- */
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        input.style.borderColor = '#dc3545';
        return;
      }
      input.style.borderColor = '';
      const btn = form.querySelector('button');
      if (btn) {
        btn.textContent = 'Subscribed!';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = 'Subscribe';
          btn.disabled = false;
          input.value = '';
        }, 2500);
      }
    });
  });

  /* ---- Pagination (Articles) ---- */
  const pageBtns = document.querySelectorAll('.page-btn[data-page]');
  if (pageBtns.length > 0) {
    pageBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        if (this.classList.contains('active') || this.getAttribute('data-page') === 'prev' || this.getAttribute('data-page') === 'next') {
          // Simple visual feedback only for demo
          pageBtns.forEach(b => {
            if (!isNaN(parseInt(b.getAttribute('data-page')))) b.classList.remove('active');
          });
          if (!isNaN(parseInt(this.getAttribute('data-page')))) {
            this.classList.add('active');
          }
        }
      });
    });
  }

  /* ---- Navbar Mobile Toggle ---- */
  const toggler = document.getElementById('navbarToggler');
  const navMenu = document.getElementById('navMenu');
  if (toggler && navMenu) {
    toggler.addEventListener('click', function () {
      navMenu.classList.toggle('show');
    });
  }

});