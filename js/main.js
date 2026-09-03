/* =========================================================
   BERSERK GENERATION — SHARED SITE SCRIPT
   Handles: mobile nav toggle, active-link highlighting,
   scroll-reveal animations, achievements ticker duplication.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links  = document.querySelector('.nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close mobile menu after a nav link is tapped
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.classList.remove('open');
      });
    });
      /* ---------- Hide navbar on scroll down, reveal on scroll up ---------- */
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    var lastScrollY = window.scrollY;
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var currentY = window.scrollY;
        var navLinksEl = document.querySelector('.nav-links');
        var menuIsOpen = navLinksEl && navLinksEl.classList.contains('open');

        if (currentY < 80 || menuIsOpen) {
          navbar.classList.remove('nav-hidden');       // always show near the top / while menu is open
        } else if (currentY > lastScrollY) {
          navbar.classList.add('nav-hidden');           // scrolling down → hide
        } else {
          navbar.classList.remove('nav-hidden');        // scrolling up → show
        }

        lastScrollY = currentY;
        ticking = false;
      });
    }, { passive: true });
  }
  }

  /* ---------- Active link highlighting ---------- */
  var current = (window.location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a[data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === current) {
      a.classList.add('active');
    }
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
  // Safety net: guarantee content is never left invisible if the observer
  // is unavailable or a browser quirk prevents it from firing.
  setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }, 2500);

  /* ---------- Count-up animation for stat numbers ---------- */
  /* Add data-countup="20000" data-prefix="$" data-suffix="+" to any .stat-num element */
  var countEls = document.querySelectorAll('[data-countup]');
  if (countEls.length) {
    var animateCount = function (el) {
      var target = parseFloat(el.getAttribute('data-countup')) || 0;
      var prefix = el.getAttribute('data-prefix') || '';
      var suffix = el.getAttribute('data-suffix') || '';
      var decimals = el.getAttribute('data-decimals') ? parseInt(el.getAttribute('data-decimals'), 10) : 0;
      var duration = 1600;
      var start = null;

      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        var value = target * eased;
        el.textContent = prefix + value.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = prefix + target.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) + suffix;
        }
      }
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      var countIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      countEls.forEach(function (el) { countIo.observe(el); });
    } else {
      countEls.forEach(animateCount);
    }
  }

  /* ---------- Duplicate ticker content for seamless loop ---------- */
  document.querySelectorAll('.ticker-track').forEach(function (track) {
    if (track.dataset.duplicated) return;
    track.innerHTML += track.innerHTML;
    track.dataset.duplicated = 'true';
  });

  /* ---------- Simple lightbox (used on gallery.html) ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbBody  = lightbox.querySelector('.lightbox-body');
    var lbTitle = lightbox.querySelector('.lightbox-title');
    var lbCap   = lightbox.querySelector('.lightbox-caption');
    var lbClose = lightbox.querySelector('.lightbox-close');

    document.querySelectorAll('[data-lightbox-item]').forEach(function (item) {
  item.addEventListener('click', function () {
    var title = item.getAttribute('data-title') || '';
    var cap   = item.getAttribute('data-caption') || '';
    lbTitle.textContent = title;
    lbCap.textContent = cap;

    // Sync the lightbox photo with whatever is actually inside the
    // clicked tile — a real <img> if one has been added, otherwise
    // fall back to that tile's placeholder art style so the lightbox
    // never shows a mismatched/generic image.
    var mediaEl = lbBody.querySelector('.lightbox-media');
    var realImg = item.querySelector('img');
    if (realImg) {
      mediaEl.className = 'lightbox-media';
      mediaEl.innerHTML = '<img src="' + realImg.getAttribute('src') + '" alt="' + (realImg.getAttribute('alt') || title).replace(/"/g, '&quot;') + '">';
    } else {
      var sourcePh = item.querySelector('.ph');
      var artClass = 'art-1';
      if (sourcePh) {
        sourcePh.classList.forEach(function (c) {
          if (c.indexOf('art-') === 0) artClass = c;
        });
      }
      mediaEl.className = 'lightbox-media ph ' + artClass;
      mediaEl.innerHTML = '<div class="ph-label"><span class="ph-icon">🖼</span>' + title + '</div>';
    }

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

    function closeLb() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLb();
    });
  }

});
