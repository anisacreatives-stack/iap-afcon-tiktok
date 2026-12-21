(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.deck > .slide'));
  var nav = document.querySelector('.topnav');
  var bar = document.querySelector('.progress span');
  var cur = document.getElementById('cur');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.navlinks a'));
  document.getElementById('tot').textContent = slides.length;
  var index = -1;

  // count-ups
  function format(n, el) {
    var dec = parseInt(el.dataset.decimals || '0', 10);
    var s = n.toFixed(dec);
    if (el.dataset.sep) s = Number(s).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
  }
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = format(target, el); return; }
    var start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = format(target * (1 - Math.pow(1 - p, 3)), el);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // films: load on click, stop when leaving the slide
  function wireFilm(btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = btn.dataset.src;
      f.title = btn.getAttribute('aria-label').replace('Play: ', '');
      f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f._btn = btn;
      btn.replaceWith(f);
    });
  }
  document.querySelectorAll('.film-play').forEach(wireFilm);
  function stopFilms(slide) {
    slide.querySelectorAll('.film-frame iframe').forEach(function (f) { f.replaceWith(f._btn); });
  }

  function go(i, fromHash) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === index) return;
    var old = slides[index];
    if (old) { stopFilms(old); }
    slides.forEach(function (s, k) {
      s.classList.toggle('active', k === i);
      s.classList.toggle('before', k < i);
      s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    var s = slides[i];
    s.scrollTop = 0;
    var r = s.querySelectorAll('.reveal');
    r.forEach(function (el, k) { el.style.transitionDelay = (0.12 + Math.min(k, 10) * 0.06) + 's'; });
    requestAnimationFrame(function () { r.forEach(function (el) { el.classList.add('in'); }); });
    s.querySelectorAll('.stat').forEach(function (el) { el.classList.add('in'); });
    setTimeout(function () { s.querySelectorAll('[data-count]').forEach(countUp); }, 250);
    if (i === 0) document.querySelector('.hero').classList.add('ready');
    index = i;
    try { window.dispatchEvent(new Event('deckchange')); } catch (e) {}
    cur.textContent = i + 1;
    bar.style.transform = 'scaleX(' + (slides.length > 1 ? i / (slides.length - 1) : 1) + ')';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;
    nav.classList.toggle('on-hero', i === 0);
    var id = s.id;
    var on = null;
    navLinks.forEach(function (a) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (t && slides.indexOf(t) <= i) on = a;
      a.classList.remove('on');
    });
    if (on && i > 0) on.classList.add('on');
    if (!fromHash && id) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
  }
  function byHash() {
    var h = location.hash.slice(1);
    var t = h && document.getElementById(h);
    var k = t ? slides.indexOf(t.closest('.slide')) : 0;
    go(k < 0 ? 0 : k, true);
  }

  prevBtn.addEventListener('click', function () { go(index - 1); });
  nextBtn.addEventListener('click', function () { go(index + 1); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    go(slides.indexOf(t.closest('.slide')));
  });
  document.addEventListener('keydown', function (e) {
    if (window.REEL_OPEN || e.target.closest('input, textarea, select, iframe')) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); go(index + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); go(index - 1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  });
  // swipe
  var sx = null, sy = null;
  document.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (sx === null || window.REEL_OPEN) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
    sx = sy = null;
  }, { passive: true });
  window.addEventListener('hashchange', byHash);
  byHash();
  setTimeout(function () { document.querySelector('.hero').classList.add('ready'); }, 300);
})();
