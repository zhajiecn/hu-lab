/* ============================================================
   Hu Lab — shared site behaviour
   - injects unified header (with active state) & footer
   - mobile nav toggle
   - header shadow on scroll
   - scroll-reveal (IntersectionObserver, staggered)
   - back-to-top button
   - Home hero carousel (dots / arrows / keys / swipe / autoplay
     with pause control + prefers-reduced-motion support)
   - Gallery lightbox (FLIP zoom, prev/next, swipe, keyboard,
     focus management, spinner)
   ============================================================ */
(function () {
  'use strict';

  var PAGE = document.body.getAttribute('data-page') || '';
  var REDUCE_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NAV_ITEMS = [
    { href: 'index.html', label: 'Home', id: 'home' },
    { href: 'Research.html', label: 'Research', id: 'research' },
    { href: 'Team.html', label: 'Team', id: 'team' },
    { href: 'Publications.html', label: 'Publications', id: 'publications' },
    { href: 'Gallery.html', label: 'Gallery', id: 'gallery' },
    { href: 'News.html', label: 'News', id: 'news' },
    { href: 'Contact.html', label: 'Contact', id: 'contact' }
  ];

  /* ---------- header ---------- */
  function buildHeader() {
    var links = NAV_ITEMS.map(function (item) {
      var current = item.id === PAGE ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '"' + current + '>' + item.label + '</a></li>';
    }).join('');

    var header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML =
      '<div class="nav-inner">' +
        '<a class="brand" href="index.html" aria-label="Hu Lab home">' +
          '<img src="images/logo-mark.png" alt="">' +
          '<span class="brand-text">' +
            '<span class="brand-name">Hu Lab</span>' +
            '<span class="brand-sub">Innate Immunity &amp; RNA Science</span>' +
          '</span>' +
        '</a>' +
        '<button class="nav-toggle" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">' +
          '<span></span><span></span><span></span>' +
        '</button>' +
        '<nav class="site-nav" id="site-nav" aria-label="Main navigation"><ul>' + links + '</ul></nav>' +
      '</div>';

    // keep the skip link as the very first tab stop
    var skip = document.body.querySelector('.skip-link');
    if (skip && skip.parentNode === document.body) {
      document.body.insertBefore(header, skip.nextSibling);
    } else {
      document.body.insertBefore(header, document.body.firstChild);
    }

    var toggle = header.querySelector('.nav-toggle');
    var nav = header.querySelector('.site-nav');
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // subtle shadow once the page is scrolled
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- footer ---------- */
  function buildFooter() {
    var cols = NAV_ITEMS.map(function (item) {
      return '<li><a href="' + item.href + '">' + item.label + '</a></li>';
    }).join('');

    var footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="footer-inner">' +
        '<div>' +
          '<img class="footer-logo" src="images/logo-full.png" alt="Hu Lab — Innate Immunity & RNA Science">' +
          '<p class="footer-blurb">We study how cells distinguish self from non-self RNA — the regulation of endogenous dsRNA and its immune responses in health and disease.</p>' +
        '</div>' +
        '<div>' +
          '<h4 class="footer-title">Explore</h4>' +
          '<ul>' + cols + '</ul>' +
        '</div>' +
        '<div>' +
          '<h4 class="footer-title">Contact</h4>' +
          '<ul>' +
            '<li>Principal Investigator: Shibin Hu, Ph.D.</li>' +
            '<li class="footer-contact"><a href="mailto:hushibin@smart.org.cn">hushibin@smart.org.cn</a></li>' +
            '<li><a href="Contact.html">Join the lab &rarr;</a></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">&copy; <span id="footer-year"></span> Hu Lab. All rights reserved.</div>';
    document.body.appendChild(footer);
    footer.querySelector('#footer-year').textContent = new Date().getFullYear();
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    // auto-stagger children of [data-stagger]
    document.querySelectorAll('[data-stagger]').forEach(function (wrap) {
      Array.prototype.forEach.call(wrap.children, function (child, i) {
        child.classList.add('reveal');
        child.style.setProperty('--d', (i * 90) + 'ms');
      });
    });

    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || !els.length || REDUCE_MOTION) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- back to top ---------- */
  function initToTop() {
    var btn = document.createElement('button');
    btn.className = 'to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '&uarr;';
    document.body.appendChild(btn);
    var onScroll = function () {
      btn.classList.toggle('show', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
    });
  }

  /* ---------- home hero carousel ---------- */
  function initHero() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var track = hero.querySelector('.hero-slides');
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dotsWrap = hero.querySelector('.hero-dots');
    var pauseBtn = hero.querySelector('.hero-pause');
    var n = slides.length;
    var i = 0;
    var timer = null;
    var paused = false;

    slides.forEach(function (_, k) {
      var dot = document.createElement('button');
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', 'Go to slide ' + (k + 1));
      dot.addEventListener('click', function () { go(k, true); });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);

    function render() {
      track.style.transform = 'translateX(-' + (i * 100) + '%)';
      slides.forEach(function (s, k) {
        var active = k === i;
        s.classList.toggle('active', active);
        // keep hidden captions out of the tab order
        var cap = s.querySelector('.hero-caption');
        if (cap) {
          if (active) { cap.removeAttribute('tabindex'); }
          else { cap.setAttribute('tabindex', '-1'); }
        }
      });
      dots.forEach(function (d, k) {
        d.classList.toggle('active', k === i);
        if (k === i) { d.setAttribute('aria-current', 'true'); }
        else { d.removeAttribute('aria-current'); }
      });
    }
    function go(k, user) {
      i = ((k % n) + n) % n;
      render();
      if (user) restart();
    }
    function start() {
      if (paused || REDUCE_MOTION) return;
      stop();
      timer = setInterval(function () { go(i + 1, false); }, 5200);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    function restart() { start(); }

    /* pause / play control (WCAG 2.2.2) */
    function setPaused(p) {
      paused = p;
      pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
      pauseBtn.querySelector('.icon-pause').hidden = p;
      pauseBtn.querySelector('.icon-play').hidden = !p;
      pauseBtn.querySelector('.pause-text').textContent = p ? 'Play' : 'Pause';
      if (p) { stop(); } else { start(); }
    }
    if (pauseBtn) {
      if (REDUCE_MOTION) {
        // nothing auto-plays, so there is nothing to pause
        pauseBtn.hidden = true;
      } else {
        pauseBtn.addEventListener('click', function () { setPaused(!paused); });
      }
    }

    hero.querySelector('.hero-prev').addEventListener('click', function () { go(i - 1, true); });
    hero.querySelector('.hero-next').addEventListener('click', function () { go(i + 1, true); });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    hero.tabIndex = 0;
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(i - 1, true); }
      if (e.key === 'ArrowRight') { go(i + 1, true); }
    });

    var touchX = null;
    hero.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      touchX = e.clientX;
    });
    hero.addEventListener('pointerup', function (e) {
      if (touchX === null) return;
      var dx = e.clientX - touchX;
      if (Math.abs(dx) > 48) { go(dx < 0 ? i + 1 : i - 1, true); }
      touchX = null;
    });
    hero.addEventListener('pointercancel', function () { touchX = null; });

    render();
    start();
  }

  /* ---------- gallery lightbox (FLIP + navigation) ---------- */
  function initLightbox() {
    var grid = document.querySelector('[data-lightbox]');
    if (!grid) return;

    var items = Array.prototype.slice.call(grid.querySelectorAll('.album-item'));
    var data = items.map(function (item) {
      var thumb = item.querySelector('img');
      var titleEl = item.querySelector('h3');
      return {
        item: item,
        thumb: thumb,
        full: item.getAttribute('data-full') || thumb.src,
        alt: thumb.alt || '',
        title: titleEl ? titleEl.textContent : ''
      };
    });

    var PAD = 36;
    var overlay = null, imgEl = null, spinner = null, counter = null;
    var idx = -1;
    var prevOverflow = '';
    var isOpen = false;
    var lastFocused = null;

    function fitRect(natW, natH) {
      var vw = window.innerWidth - PAD * 2;
      var vh = window.innerHeight - PAD * 2;
      var scale = Math.min(vw / natW, vh / natH, 1);
      var w = natW * scale;
      var h = natH * scale;
      return {
        top: (window.innerHeight - h) / 2,
        left: (window.innerWidth - w) / 2,
        width: w,
        height: h
      };
    }

    function placeAt(rect, withTransition) {
      imgEl.style.transition = withTransition
        ? 'opacity .25s ease, top .45s cubic-bezier(.2,.8,.2,1), left .45s cubic-bezier(.2,.8,.2,1), width .45s cubic-bezier(.2,.8,.2,1), height .45s cubic-bezier(.2,.8,.2,1)'
        : 'none';
      imgEl.style.top = rect.top + 'px';
      imgEl.style.left = rect.left + 'px';
      imgEl.style.width = rect.width + 'px';
      imgEl.style.height = rect.height + 'px';
    }

    function updateChrome() {
      counter.textContent = (idx + 1) + ' / ' + data.length + (data[idx].title ? '  ·  ' + data[idx].title : '');
    }

    function openAt(k) {
      if (isOpen) return;
      isOpen = true;
      idx = k;
      var d = data[idx];
      var originRect = d.thumb.getBoundingClientRect();
      lastFocused = document.activeElement;

      overlay = document.createElement('div');
      overlay.className = 'lb-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Image viewer');

      imgEl = new Image();
      imgEl.className = 'lb-image';
      imgEl.alt = d.alt;
      imgEl.draggable = false;
      imgEl.style.opacity = '0';

      spinner = document.createElement('div');
      spinner.className = 'lb-spinner';

      counter = document.createElement('div');
      counter.className = 'lb-counter';

      var btnPrev = document.createElement('button');
      btnPrev.className = 'lb-btn lb-prev';
      btnPrev.setAttribute('aria-label', 'Previous image');
      btnPrev.innerHTML = '&#8249;';
      var btnNext = document.createElement('button');
      btnNext.className = 'lb-btn lb-next';
      btnNext.setAttribute('aria-label', 'Next image');
      btnNext.innerHTML = '&#8250;';
      var btnClose = document.createElement('button');
      btnClose.className = 'lb-btn lb-close';
      btnClose.setAttribute('aria-label', 'Close');
      btnClose.innerHTML = '&times;';

      document.body.appendChild(overlay);
      document.body.appendChild(imgEl);
      document.body.appendChild(spinner);
      document.body.appendChild(counter);
      document.body.appendChild(btnPrev);
      document.body.appendChild(btnNext);
      document.body.appendChild(btnClose);

      overlay._btnPrev = btnPrev; overlay._btnNext = btnNext; overlay._btnClose = btnClose;

      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      placeAt(originRect, false);
      updateChrome();

      var shown = false;
      imgEl.onload = function () {
        spinner.hidden = true;
        if (shown) return;
        shown = true;
        var target = fitRect(imgEl.naturalWidth || originRect.width, imgEl.naturalHeight || originRect.height);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            placeAt(target, true);
            imgEl.style.opacity = '1';
            overlay.classList.add('on');
            d.thumb.style.visibility = 'hidden';
          });
        });
      };
      imgEl.onerror = function () {
        spinner.hidden = true;
        overlay.classList.add('on');
      };
      imgEl.src = d.full;
      if (imgEl.complete && imgEl.naturalWidth > 0) { imgEl.onload(); }

      btnPrev.addEventListener('click', function (e) { e.stopPropagation(); nav(-1); });
      btnNext.addEventListener('click', function (e) { e.stopPropagation(); nav(1); });
      btnClose.addEventListener('click', function () { close(); });
      overlay.addEventListener('click', function () { close(); });

      /* swipe to navigate on touch devices */
      var swipeX = null;
      imgEl.addEventListener('pointerdown', function (e) {
        swipeX = e.clientX;
        if (imgEl.setPointerCapture) {
          try { imgEl.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
        }
      });
      imgEl.addEventListener('pointerup', function (e) {
        if (swipeX === null) return;
        var dx = e.clientX - swipeX;
        if (Math.abs(dx) > 48) { nav(dx < 0 ? 1 : -1); }
        swipeX = null;
      });
      imgEl.addEventListener('pointercancel', function () { swipeX = null; });

      document.addEventListener('keydown', onKey);

      // move focus into the dialog
      btnClose.focus();
    }

    function nav(dir) {
      idx = ((idx + dir) % data.length + data.length) % data.length;
      var d = data[idx];
      data.forEach(function (other, k) {
        other.thumb.style.visibility = k === idx ? 'hidden' : '';
      });
      spinner.hidden = false;
      imgEl.style.transition = 'opacity .2s ease';
      imgEl.style.opacity = '0';
      updateChrome();

      var next = new Image();
      next.onload = function () {
        spinner.hidden = true;
        var target = fitRect(next.naturalWidth, next.naturalHeight);
        imgEl.src = d.full;
        imgEl.alt = d.alt;
        requestAnimationFrame(function () {
          placeAt(target, true);
          imgEl.style.opacity = '1';
        });
      };
      next.onerror = function () { spinner.hidden = true; };
      next.src = d.full;
      if (next.complete && next.naturalWidth > 0) { next.onload(); }
    }

    function close() {
      if (!isOpen) return;
      var d = data[idx];
      var originRect = d.thumb.getBoundingClientRect();
      imgEl.style.transition =
        'top .35s cubic-bezier(.4,0,.6,1), left .35s cubic-bezier(.4,0,.6,1), width .35s cubic-bezier(.4,0,.6,1), height .35s cubic-bezier(.4,0,.6,1), opacity .25s ease-in';
      placeAt(originRect, false);
      imgEl.style.opacity = '0';
      overlay.classList.remove('on');
      d.thumb.style.visibility = '';

      var cleaned = false;
      var onEnd = function () {
        if (cleaned) return;
        cleaned = true;
        [overlay, imgEl, spinner, counter, overlay._btnPrev, overlay._btnNext, overlay._btnClose].forEach(function (el) {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        });
        document.body.style.overflow = prevOverflow;
        document.removeEventListener('keydown', onKey);
        isOpen = false;
        // restore focus to the thumbnail that opened the viewer
        if (lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus();
        }
        lastFocused = null;
      };
      imgEl.addEventListener('transitionend', onEnd, { once: true });
      setTimeout(onEnd, 700);
    }

    function onKey(e) {
      if (e.key === 'Escape') { close(); }
      if (e.key === 'ArrowLeft') { nav(-1); }
      if (e.key === 'ArrowRight') { nav(1); }
    }

    data.forEach(function (d, k) {
      d.thumb.addEventListener('click', function (e) {
        e.preventDefault();
        openAt(k);
      });
    });
  }

  /* ---------- boot ---------- */
  function init() {
    // isolate failures: one broken module must not blank the page
    [buildHeader, buildFooter, initReveal, initToTop, initHero, initLightbox].forEach(function (fn) {
      try { fn(); } catch (err) { console.error('[Hu Lab]', fn.name, err); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
