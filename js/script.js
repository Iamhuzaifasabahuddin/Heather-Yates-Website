(function () {
  'use strict';

  /* ---- DOM refs ---- */
  var nav = document.querySelector('nav');
  var backToTop = document.getElementById('backToTop');
  var navToggle = document.querySelector('.nav-toggle');
  var navLinksEl = document.querySelector('.nav-links');
  var links = document.querySelectorAll('.nav-links a');
  var sections = document.querySelectorAll('section[id]');
  var progressBar = document.getElementById('progressBar');
  var heroPhoto = document.querySelector('.hero-photo');
  var orbs = document.querySelectorAll('.orb');
  var heroTitle = document.querySelector('.hero-title');
  var themeToggle = document.getElementById('themeToggle');
  var statNumbers = document.querySelectorAll('.stat-number');
  var customCursor = document.getElementById('customCursor');
  var hoverTargets = 'a, button, .btn, .testimonial-card, .blog-card, .service-card, .book-feature, .hero-book-card, .faq-question';
  var tiltTargets = document.querySelectorAll('.tilt-inner');
  var magneticBtns = document.querySelectorAll('.magnetic-wrap .btn');

  /* ---- Mobile nav toggle ---- */
  navToggle.addEventListener('click', function () {
    navLinksEl.classList.toggle('open');
    navToggle.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', navLinksEl.classList.contains('open'));
  });

  links.forEach(function (link) {
    link.addEventListener('click', function () {
      navLinksEl.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---- Scroll effects ---- */
  function onScroll() {
    var scrollY = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    /* nav shadow + compact */
    nav.classList.toggle('scrolled', scrollY > 50);
    nav.classList.toggle('compact', scrollY > 80);

    /* back to top */
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 400);

    /* progress bar */
    if (progressBar) {
      var pct = Math.min((scrollY / docHeight) * 100, 100);
      progressBar.style.width = pct + '%';
    }

    /* active nav link */
    var current = '';
    sections.forEach(function (section) {
      var top = section.offsetTop - 120;
      var bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        current = section.getAttribute('id');
      }
    });
    links.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    /* parallax: hero photo & orbs */
    if (heroPhoto) {
      var speed = 0.12;
      var y = scrollY * speed;
      heroPhoto.style.transform = 'translateY(' + y + 'px)';
    }
    orbs.forEach(function (orb, i) {
      var speeds = [0.06, 0.04, 0.08];
      var s = speeds[i] || 0.05;
      var y = scrollY * s;
      orb.style.transform = 'translateY(' + y + 'px)';
    });

  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- Back to top ---- */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---- Scroll reveal via IntersectionObserver ---- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        /* star pulse on testimonial cards */
        var stars = entry.target.querySelector('.testimonial-stars');
        if (stars) {
          setTimeout(function () { stars.classList.add('pulse'); }, 200);
        }
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---- FAQ accordion ---- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      faqItems.forEach(function (i) { i.classList.remove('open'); });
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ---- Custom cursor ---- */
  if (customCursor && window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var cursorX = 0, cursorY = 0, mouseX = 0, mouseY = 0;
    var cursorEl = customCursor;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      /* hover detection */
      var target = e.target.closest(hoverTargets);
      cursorEl.classList.toggle('hovering', !!target);
    });

    function updateCursor() {
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      cursorEl.style.left = cursorX + 'px';
      cursorEl.style.top = cursorY + 'px';
      requestAnimationFrame(updateCursor);
    }
    updateCursor();

    document.documentElement.classList.add('cursor-hidden');
  }

  /* ---- Animated counters ---- */
  var counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-target'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var duration = 1500;
        var start = 0;
        var startTime = null;

        function countUp(ts) {
          if (!startTime) startTime = ts;
          var elapsed = ts - startTime;
          var progress = Math.min(elapsed / duration, 1);
          var ease = 1 - Math.pow(1 - progress, 3);
          var val = Math.round(ease * target);
          el.textContent = val + suffix;
          if (progress < 1) requestAnimationFrame(countUp);
          else el.textContent = target + suffix;
        }
        requestAnimationFrame(countUp);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(function (el) { counterObserver.observe(el); });

  /* ---- SVG line-draw on service icons ---- */
  var iconObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('draw');
        iconObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.service-icon-frame').forEach(function (frame) {
    iconObserver.observe(frame);
  });

  /* ---- 3D tilt on book covers ---- */
  tiltTargets.forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var rect = el.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotateX = ((y - centerY) / centerY) * -8;
      var rotateY = ((x - centerX) / centerX) * 8;
      el.style.transform = 'perspective(1200px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
    });
    el.addEventListener('mouseleave', function () {
      el.style.transform = 'perspective(1200px) rotateX(0) rotateY(0)';
    });
  });

  /* ---- Magnetic buttons ---- */
  magneticBtns.forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var rect = btn.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var dx = (x - centerX) * 0.15;
      var dy = (y - centerY) * 0.15;
      btn.style.transform = 'translate3d(' + dx + 'px, ' + dy + 'px, 0)';
    });
    btn.addEventListener('mouseleave', function () {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  /* ---- Skeleton loading: remove skeleton once image loads ---- */
  document.querySelectorAll('.skeleton img').forEach(function (img) {
    if (img.complete) {
      img.closest('.skeleton').classList.add('loaded');
    } else {
      img.addEventListener('load', function () {
        img.closest('.skeleton').classList.add('loaded');
      });
      img.addEventListener('error', function () {
        img.closest('.skeleton').classList.add('loaded');
      });
    }
  });

})();
