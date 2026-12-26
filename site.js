window.start = function () {
  var d = document, root = d.documentElement;
  var $ = function (s, x) { return (x || d).querySelector(s); }, all = function (s, x) { return [].slice.call((x || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = matchMedia('(max-width:63.99rem)');
  root.classList.add('js');
  addEventListener('load', function () { setTimeout(function () { root.classList.add('smooth'); }, 600); });
  var test = /[?&]date=(\d{4}-\d\d-\d\d)/.exec(location.search), now = test ? Date.parse(test[1] + 'T12:00:00Z') : Date.now();
  var state = now < Date.UTC(2027,0,3,23,0,0) ? 'open' : now < Date.UTC(2027,0,10,23,0,0) ? 'novisa' : now < Date.UTC(2027,1,7,23,0,0) ? 'closed' : 'over';
  all('[data-when]').forEach(function (x) { x.hidden = x.dataset.when.split(' ').indexOf(state) < 0; });
  if (state !== 'open') {
    all(state === 'novisa' ? '.if-yes a.form-link' : 'a.form-link').forEach(function (a) { a.replaceWith(a.textContent); });
    if ($('#visa-no')) $('#visa-no').checked = true;
  }
  var offer = $('.offer'), texts = $('#offers');
  if (offer && texts && !/[?&]date=/.test(location.search)) {
    var have = JSON.parse(texts.textContent), first = (navigator.languages && navigator.languages[0] || navigator.language || 'en').toLowerCase().split('-')[0];
    if (have[first] && first !== root.lang.split('-')[0]) {
      var a = $('a', offer);
      a.textContent = have[first][0]; a.href = have[first][1]; a.lang = first; a.hreflang = first;
      offer.dir = first === 'ar' ? 'rtl' : 'ltr';
      offer.hidden = false;
      $('button', offer).onclick = function () { offer.hidden = true; };
    }
  }
  addEventListener('beforeprint', function () { all('.faq details').forEach(function (x) { if (!x.open) { x.open = true; x.dataset.paper = 1; } }); });
  addEventListener('afterprint', function () { all('[data-paper]').forEach(function (x) { x.open = false; x.removeAttribute('data-paper'); }); });
  var menus = all('.lang,.menu');
  d.addEventListener('click', function (e) { menus.forEach(function (m) { if (m.open && (!m.contains(e.target) || e.target.closest('a'))) m.open = false; }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') menus.forEach(function (m) { if (m.open) { m.open = false; $('summary', m).focus(); } }); });
  all('.lang a').forEach(function (a) {
    a.addEventListener('click', function () {
      var here = all('main section[id]').filter(function (s) { return s.getBoundingClientRect().top < innerHeight / 3; }).pop();
      if (here && a.href.indexOf('#') < 0) a.href += '#' + here.id;
    });
  });
  var box = $('.skies'), sky = all('.sky'), tab = all('.tabs button'), lead = $('.tell>.lead'), say = $('.say'), open = -1, over = -1, rtl = root.dir === 'rtl';
  function draw() {
    var i, x = 0, thin = small.matches ? 4.3 : 5.2;
    for (i = 0; i < 7; i++) {
      x += open > -1 ? (i === open ? 100 - 7 * thin : thin) : over > -1 ? (i === over ? 19 : 81 / 7) : 12.5;
      box.style.setProperty('--x' + (i + 1), x.toFixed(2) + '%');
    }
  }
  function load(i, then) {
    var s = sky[i], img = $('img', s), wide = $('source', s);
    if (s.dataset.asked) return;
    s.dataset.asked = 1;
    img.addEventListener('load', function () {
      (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () { s.classList.add('ready'); s.classList.remove('early'); if (then) then(); });
    }, { once: true });
    wide.srcset = wide.dataset.srcset; img.src = img.dataset.src;
  }
  function show(i, quiet) {
    open = i === open ? -1 : i;
    if (open > -1 && !sky[open].classList.contains('ready')) { sky[open].classList.add('early'); load(open); }
    if (open > -1) [open - 1, open + 1].forEach(function (k) { if (sky[k]) load(k); });
    tab.forEach(function (t, k) { t.setAttribute('aria-expanded', k === open); });
    lead.hidden = open > -1; say.hidden = open < 0; $('.choose').hidden = open > -1;
    if (open > -1) { $('h2', say).textContent = tab[open].dataset.date; $('.lead', say).textContent = tab[open].dataset.text; $('.hint', say).hidden = open < 1 || open > 6; }
    draw();
    if (!quiet && open > -1 && small.matches) {
      var r = say.getBoundingClientRect(), low = innerHeight - 84;
      if (r.bottom > low) scrollBy({ top: Math.min(r.bottom - low + 8, box.getBoundingClientRect().top - 4), behavior: calm ? 'auto' : 'smooth' });
    }
  }
  if (box) {
    box.addEventListener('click', function (e) { var s = e.target.closest('.sky'); if (s && !swiped) show(+s.dataset.d); });
    tab.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        if (k && tab[i + k]) { tab[i + k].focus(); if (open > -1) show(i + k); e.preventDefault(); }
      });
      t.addEventListener('mouseenter', function () { hover(i); });
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open > -1) show(open); });
    $('button', say).addEventListener('click', function () { var i = open; show(i); tab[i].focus({ preventScroll: true }); });
    var fine = matchMedia('(hover:hover) and (pointer:fine)').matches, ready = false;
    var hover = function (i) { if (fine && ready && open < 0) { over = i; draw(); } };
    box.addEventListener('mousemove', function (e) { var s = e.target.closest('.sky'); if (s && +s.dataset.d !== over) hover(+s.dataset.d); });
    $('.week').addEventListener('mouseleave', function () { over = -1; draw(); });
    var x0 = null, swiped = false;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; swiped = false; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      var k = e.changedTouches[0].clientX - x0;
      if (open > -1 && Math.abs(k) > 45) { swiped = true; k = (k < 0 ? 1 : -1) * (rtl ? -1 : 1); if (sky[open + k]) show(open + k); setTimeout(function () { swiped = false; }, 350); }
    });
    var save = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
    var later = window.requestIdleCallback || function (f) { return setTimeout(f, 700); };
    var wave = function () {
      ready = true;
      if (calm || open > -1 || over > -1 || scrollY > 200) return;
      sky.forEach(function (s, i) { setTimeout(function () { if (open < 0) { over = i; draw(); } }, 250 + i * 95); });
      setTimeout(function () { if (open < 0) { over = -1; draw(); } }, 250 + 8 * 95);
    };
    var go = function () { var left = 8; if (!save) later(function () { sky.forEach(function (s, i) { load(i, function () { if (!--left) wave(); }); }); }); };
    if (d.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    var day = /^#day-(\d)$/.exec(location.hash);
    if (day && tab[day[1]]) show(+day[1], true);
  }
  var game = $('.table');
  if (game) {
    var boxes = all('input', game), people = all('.window li', game), score = $('.score', game), won = $('.won', game), voice = $('.voice', game), start = $('.start', game);
    var V = boxes.map(function (b) { return b.dataset.v.split(',').map(Number); }), SHORT = +game.dataset.shortest, SOLUTION = game.dataset.solution.split(','), before = null, busy = [];
    var speak = function (i) { voice.innerHTML = '<b>' + $('b', people[i]).textContent + '</b><br>'; voice.appendChild(d.createTextNode($(people[i].classList.contains('yes') ? '.y' : '.n', people[i]).textContent)); };
    var count = function () {
      var sum = [0, 0, 0, 0, 0, 0, 0, 0], n = 0, yes = 0, most = 2, best = 0;
      boxes.forEach(function (b, k) { if (b.checked) { n++; V[k].forEach(function (v, i) { sum[i] += v; }); } });
      people.forEach(function (p, i) {
        var y = sum[i] > 0;
        yes += y;
        p.classList.toggle('yes', y);
        $('.n', p).hidden = y; $('.y', p).hidden = !y;
        if (before) { var w = ((before[i] > 0) !== y ? 10 : 0) + Math.abs(before[i] - sum[i]); if (w > best) { best = w; most = i; } }
      });
      before = sum;
      var all8 = yes === 8;
      score.textContent = all8 ? won.dataset.title : score.dataset.text.replace('{n}', yes);
      won.hidden = !all8; start.hidden = all8;
      $('.won-text', won).textContent = won.dataset.text.replace('{n}', n) + (n === SHORT ? ' ' + won.dataset.shortest : '');
      $('.chosen', won).textContent = boxes.filter(function (b) { return b.checked; }).map(function (b) { return $('b', b.parentNode).textContent; }).join($('.chosen', won).dataset.and);
      game.classList.toggle('full', all8);
      speak(most);
    };
    var set = function (list, slowly) {
      busy.forEach(clearTimeout); busy = [];
      boxes.forEach(function (b) { b.checked = b.disabled; });
      count();
      list.forEach(function (key, i) { busy.push(setTimeout(function () { boxes.forEach(function (b) { if (b.value === key) b.checked = true; }); count(); }, slowly && !calm ? 500 + i * 650 : 0)); });
    };
    boxes.forEach(function (b) { b.addEventListener('change', function () { busy.forEach(clearTimeout); count(); }); });
    people.forEach(function (p, i) { p.addEventListener('click', function () { speak(i); }); });
    all('.solve', game).forEach(function (b) { b.addEventListener('click', function () { set(SOLUTION, true); }); });
    all('.reset', game).forEach(function (b) { b.addEventListener('click', function () { set([]); }); });
    $('.share', game).addEventListener('click', function () {
      var b = this, url = (window.HOME || location.href).split('#')[0] + '#agreement=' + boxes.filter(function (x) { return x.checked && !x.disabled; }).map(function (x) { return x.value; }).join('+');
      var copy = function () {
        var done = function () { var old = b.textContent; b.textContent = b.dataset.done; setTimeout(function () { b.textContent = old; }, 2500); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('', url); }); else prompt('', url);
      };
      if (navigator.share && small.matches) navigator.share({ title: d.title, text: b.dataset.text, url: url }).catch(function (e) { if (e.name !== 'AbortError') copy(); }); else copy();
    });
    var from = /^#agreement=([a-z+]*)$/.exec(location.hash);
    count();
    if (from) { set(from[1].split('+')); var jump = function () { $('#agreement').scrollIntoView({ behavior: 'instant' }); }; setTimeout(jump, 60); addEventListener('load', jump, { once: true }); }
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.start); else window.start();
