(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // hero entrance
  window.addEventListener('load', function () { document.querySelector('.hero').classList.add('ready'); });
  setTimeout(function () { document.querySelector('.hero').classList.add('ready'); }, 600);

  // nav + progress
  var nav = document.querySelector('.topnav');
  var bar = document.querySelector('.progress span');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('solid', y > 80);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // count-ups
  function format(n, el) {
    var dec = parseInt(el.dataset.decimals || '0', 10);
    var s = n.toFixed(dec);
    if (el.dataset.sep) s = Number(s).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
  }
  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = format(target, el); return; }
    var start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * e, el);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // reveals
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 0.07 + 's';
    io.observe(el);
  });

  // films load only when played
  document.querySelectorAll('.film-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = btn.dataset.src;
      f.title = btn.getAttribute('aria-label').replace('Play: ', '');
      f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.replaceWith(f);
    });
  });

  // hero parallax
  var bg = document.querySelector('.hero-bg');
  if (!reduce && bg) {
    window.addEventListener('scroll', function () {
      var y = Math.min(window.scrollY, window.innerHeight);
      bg.style.transform = 'scale(1.08) translateY(' + y * 0.18 + 'px)';
    }, { passive: true });
  }
})();
