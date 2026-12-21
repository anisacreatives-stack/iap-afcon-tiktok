(function () {
  var films = window.FILMS || [];
  var stage = document.getElementById('reelStage');
  if (!stage || !films.length) return;
  var n = films.length, cur = 0, cards = [];
  var titleEl = document.getElementById('reelTitle'), subEl = document.getElementById('reelSub');
  var dots = document.getElementById('reelDots');
  var player = document.getElementById('player'), box = document.getElementById('playerBox'), frame = document.getElementById('playerFrame');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function thumb(f) { return f.thumb || (f.type === 'youtube' ? 'https://i.ytimg.com/vi/' + f.id + '/hqdefault.jpg' : ''); }
  function embed(f) {
    if (f.type === 'youtube') return 'https://www.youtube-nocookie.com/embed/' + f.id + '?rel=0&modestbranding=1&playsinline=1&autoplay=1';
    if (f.type === 'vimeo') return 'https://player.vimeo.com/video/' + f.id + '?' + (f.hash ? 'h=' + f.hash + '&' : '') + 'title=0&byline=0&portrait=0&autoplay=1';
    return f.src;
  }

  films.forEach(function (f, k) {
    var c = document.createElement('button');
    c.className = 'reel-card';
    c.type = 'button';
    c.setAttribute('aria-label', f.title);
    var im = document.createElement('span');
    im.className = 'reel-thumb';
    im.style.backgroundImage = 'url("' + thumb(f) + '")';
    var play = document.createElement('span');
    play.className = 'reel-play';
    var cap = document.createElement('span');
    cap.className = 'reel-cap';
    cap.textContent = f.title;
    c.appendChild(im); c.appendChild(play); c.appendChild(cap);
    c.addEventListener('click', function () { if (k === cur) open(); else set(k); });
    stage.appendChild(c);
    cards.push(c);
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Film ' + (k + 1));
    d.addEventListener('click', function () { set(k); });
    dots.appendChild(d);
  });

  function layout() {
    var w = stage.clientWidth;
    var cw = cards[0].offsetWidth;
    var R = Math.max(cw * 1.05, Math.min(w * 0.5, cw * 1.9));
    var step = 2 * Math.PI / Math.max(n, 5);
    cards.forEach(function (c, k) {
      var off = k - cur;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      var a = off * step;
      var x = Math.sin(a) * R, z = (Math.cos(a) - 1) * R;
      var front = Math.cos(a);
      var sc = 0.62 + 0.38 * Math.max(front, 0);
      c.style.transform = 'translate(-50%, -50%) translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + (a * -0.6).toFixed(3) + 'rad) scale(' + sc.toFixed(3) + ')';
      c.style.zIndex = String(100 + Math.round(front * 50));
      c.style.opacity = Math.max(0.18, 0.25 + 0.75 * front).toFixed(2);
      c.style.filter = off === 0 ? 'none' : 'brightness(.6) saturate(.8)';
      c.classList.toggle('front', off === 0);
      c.tabIndex = off === 0 ? 0 : -1;
    });
    Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
    titleEl.textContent = films[cur].title;
    subEl.textContent = films[cur].sub || '';
  }
  function set(k) { cur = (k + n) % n; layout(); }

  // the big player
  var isOpen = false;
  function load() {
    var f = films[cur];
    frame.innerHTML = '';
    var el;
    if (f.type === 'mp4') {
      el = document.createElement('video');
      el.src = f.src; el.controls = true; el.autoplay = true; el.playsInline = true;
      if (f.thumb) el.poster = f.thumb;
    } else {
      el = document.createElement('iframe');
      el.src = embed(f);
      el.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      el.allowFullscreen = true;
      el.referrerPolicy = 'strict-origin-when-cross-origin';
      el.title = f.title;
    }
    frame.appendChild(el);
    document.getElementById('playTitle').textContent = f.title;
    document.getElementById('playSub').textContent = f.sub || '';
    document.getElementById('playPrev').hidden = document.getElementById('playNext').hidden = n < 2;
  }
  function open() {
    var r = cards[cur].getBoundingClientRect();
    player.hidden = false;
    isOpen = true;
    window.REEL_OPEN = true;
    load();
    if (!reduce) {
      var b = box.getBoundingClientRect();
      var sx = r.width / b.width, sy = r.height / b.height;
      var dx = (r.left + r.width / 2) - (b.left + b.width / 2), dy = (r.top + r.height / 2) - (b.top + b.height / 2);
      box.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 0.4 },
        { transform: 'none', opacity: 1 }
      ], { duration: 520, easing: 'cubic-bezier(.2,.7,.1,1)' });
      player.animate([{ backgroundColor: 'rgba(8,20,30,0)' }, { backgroundColor: 'rgba(8,20,30,.92)' }], { duration: 400, fill: 'none' });
    }
    document.getElementById('playerClose').focus();
  }
  function close() {
    if (!isOpen) return;
    frame.innerHTML = '';
    player.hidden = true;
    isOpen = false;
    window.REEL_OPEN = false;
    cards[cur].focus();
  }
  function step(d) { set(cur + d); if (isOpen) load(); }

  document.getElementById('reelPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('reelNext').addEventListener('click', function () { step(1); });
  document.getElementById('playPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('playNext').addEventListener('click', function () { step(1); });
  document.getElementById('playerClose').addEventListener('click', close);
  player.addEventListener('click', function (e) { if (e.target === player) close(); });
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); step(-1); }
  }, true);
  // swipe on the reel turns the reel, not the slide
  var sx = null;
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; e.stopPropagation(); }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    e.stopPropagation();
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    sx = null;
  }, { passive: true });
  // stop a film if the deck moves on
  window.addEventListener('deckchange', close);
  window.addEventListener('resize', layout);
  if (n < 2) document.querySelector('.reel-bar').classList.add('single');
  layout();
  setTimeout(layout, 300);
})();
