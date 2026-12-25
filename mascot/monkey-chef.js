/* Monkey Chef: a mascot who walks around the page and pulls a funny face when tapped.
   Keep the monkey-*.webp files in the same folder as this script. */
(function () {
  'use strict';
  var me = document.currentScript;
  function src(n) {
    return window.MONKEY_IMG ? window.MONKEY_IMG[n] : new URL('monkey-' + n + '.webp', me.src).href;
  }
  function img(n, cls) { return '<img class="' + cls + '" alt="" src="' + src(n) + '">'; }
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.textContent =
    '#mc{position:fixed;left:0;bottom:4px;width:104px;height:116px;padding:0;border:0;background:none;cursor:pointer;z-index:2147483000;transition:transform 3s linear;-webkit-tap-highlight-color:transparent}' +
    '#mc span{display:block;position:absolute;left:0;top:0;width:100%;height:100%}' +
    '#mc img{display:block;position:absolute;left:0;top:0;width:100%}' +
    '#mc .rig{transform-origin:50% 100%;filter:drop-shadow(0 4px 5px rgba(0,0,0,.28))}' +
    '#mc .front,#mc .face,#mc .br{visibility:hidden}' +
    '#mc.right .br{visibility:visible}' +
    '#mc.right .bl{visibility:hidden}' +
    '#mc.right .legs{transform:scaleX(-1)}' +
    '#mc.funny .side,#mc.funny .side img{visibility:hidden}' +
    '#mc.funny .front,#mc.funny .face.on{visibility:visible}' +
    '#mc .head{transform-origin:50% 50%}' +
    '#mc.nod .head{animation:mcn .5s ease-in-out infinite}' +
    '#mc.tilt .head{animation:mct .9s ease-in-out infinite}' +
    '#mc.shake .head{animation:mch .28s linear infinite}' +
    '#mc.spin .head{animation:mcw .8s linear infinite}' +
    '#mc.hop .rig{animation:mcj .5s ease-out infinite}' +
    '@keyframes mcn{50%{transform:translateY(2.2%) scale(1.03,.96)}}' +
    '@keyframes mct{25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}' +
    '@keyframes mch{25%{transform:translateX(-2.5%) rotate(-4deg)}75%{transform:translateX(2.5%) rotate(4deg)}}' +
    '@keyframes mcw{0%,100%{transform:translate(-3%,0) rotate(-8deg)}25%{transform:translate(0,-2%)}50%{transform:translate(3%,0) rotate(8deg)}75%{transform:translate(0,2%)}}' +
    /* side view: two legs swinging from the hips, half a step apart */
    '#mc .near{transform-origin:49.3% 71.9%;transform:rotate(16deg)}' +
    '#mc .far{transform-origin:55.6% 71.9%;transform:rotate(-16deg)}' +
    '#mc.walk .near{animation:mcs .9s infinite ease-in-out}' +
    '#mc.walk .far{animation:mcs .9s -.45s infinite ease-in-out}' +
    '#mc.walk .top{animation:mcb .45s infinite ease-in-out}' +
    '#mc.walk .fl{animation:mcf .7s infinite ease-in-out}' +
    '#mc.walk .fr{animation:mcf .7s -.35s infinite ease-in-out}' +
    
    '@keyframes mcs{0%,100%{transform:translateY(0) rotate(30deg)}50%{transform:translateY(0) rotate(-26deg)}75%{transform:translateY(-4%) rotate(4deg)}}' +
    '@keyframes mcb{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8%)}}' +
    '@keyframes mcf{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-4%)}}' +
    '@keyframes mcj{0%,100%{transform:translateY(0)}45%{transform:translateY(-14%) scale(1.06)}}' +
    /* phones: smaller, and he walks in his own strip along the bottom, so the menu never sits behind him */
    '#mc.lane{width:58px;height:64px;bottom:calc(4px + env(safe-area-inset-bottom))}' +
    '#mc-lane{display:none;position:fixed;left:0;right:0;bottom:0;height:calc(70px + env(safe-area-inset-bottom));background:rgba(244,237,224,.97);border-top:1px solid rgba(184,151,90,.5);z-index:2147482999;pointer-events:none}' +
    'body.mc-lane #mc-lane{display:block}' +
    'body.mc-lane{padding-bottom:calc(76px + env(safe-area-inset-bottom))}' +
    '@media print{#mc{display:none}}';
  document.head.appendChild(css);

  var faces = '';
  for (var i = 0; i <= 4; i++) faces += img('head-' + i, 'face head');
  var mc = document.createElement('button');
  mc.id = 'mc'; mc.type = 'button'; mc.setAttribute('aria-label', 'Śvaasa monkey');
  mc.innerHTML = '<span class="rig">' +
    '<span class="side"><span class="legs">' + img('leg-far', 'far') + img('leg-near', 'near') + '</span>' +
    '<span class="top">' + img('body-left', 'bl') + img('body-right', 'br') + '</span></span>' +
    '<span class="front">' + img('front-leg-left', 'fl') + img('front-leg-right', 'fr') + '<span class="top">' + img('front-body', 'fb') + faces + '</span></span>' +
    '</span>';
  var strip = document.createElement('div'); strip.id = 'mc-lane'; strip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(strip);
  document.body.appendChild(mc);

  var x = 8, y = 0;
  /* Where he may walk: in the empty margins beside the page content when they are wide
     enough for him (desktop), otherwise only along the bottom edge (phones). */
  var content = document.querySelector('main.wrap') || document.querySelector('.wrap') || document.querySelector('main');
  function room() {
    var W = document.documentElement.clientWidth, r = content ? content.getBoundingClientRect() : { left: 0, right: W };
    var big = 104 + 8, sides = [];
    if (r.left >= big) sides.push([4, r.left - big + 4]);
    if (W - r.right >= big) sides.push([r.right + 4, W - big]);
    var lane = !sides.length;
    mc.classList.toggle('lane', lane);
    document.body.classList.toggle('mc-lane', lane);
    return { lane: lane, sides: sides, W: W };
  }
  function walk() {
    var R = room(), nx, ny;
    var maxY = Math.max(0, window.innerHeight - mc.offsetHeight - 10);
    if (R.lane) {
      var maxX = Math.max(0, R.W - mc.offsetWidth);
      nx = x > maxX / 2 ? Math.random() * maxX * 0.25 : maxX * (0.75 + Math.random() * 0.25);
      ny = 0;
    } else {
      var side = R.sides[R.sides.length - 1]; /* one margin only, so he never crosses the content */
      nx = side[0] + Math.random() * Math.max(0, side[1] - side[0]);
      ny = -Math.random() * maxY;
    }
    var secs = Math.max(1.5, Math.sqrt((nx - x) * (nx - x) + (ny - y) * (ny - y)) / 65);
    mc.classList.toggle('right', nx > x);
    mc.style.transitionDuration = secs + 's';
    mc.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
    x = nx; y = ny;
    setTimeout(walk, secs * 1000);
  }

  /* ---------- reactions ---------- */
  var GRIN = 0, WOW = 1, WINK = 2, DIZZY = 3, LOVE = 4;
  var list = mc.querySelectorAll('.face'), timer, busy = 0;
  /* each step: [face, milliseconds, head or body movement] */
  var ACTS = {
    surprise: [[WOW, 700, 'hop'], [GRIN, 350, 'nod'], [WOW, 350, ''], [GRIN, 900, 'nod']],
    cheeky: [[GRIN, 350, 'tilt'], [WINK, 800, 'tilt'], [GRIN, 300, ''], [WINK, 800, 'shake']],
    love: [[WOW, 450, ''], [LOVE, 1400, 'tilt'], [LOVE, 700, 'hop']],
    laugh: [[GRIN, 250, 'nod'], [WOW, 150, 'nod'], [GRIN, 250, 'nod'], [WOW, 150, 'nod'], [GRIN, 700, 'hop']],
    dizzy: [[DIZZY, 2200, 'spin'], [WOW, 500, 'shake'], [GRIN, 600, '']]
  };
  function move(m) {
    mc.classList.remove('nod', 'tilt', 'shake', 'spin', 'hop');
    if (m && !still) mc.classList.add(m);
  }
  function act(name, priority) {
    if (busy > priority) return;
    busy = priority; clearTimeout(timer);
    var steps = ACTS[name], i = 0;
    (function next() {
      [].forEach.call(list, function (f) { f.classList.remove('on'); });
      if (i >= steps.length) { busy = 0; move(''); mc.classList.remove('funny'); return; }
      var s = steps[i++];
      list[s[0]].classList.add('on'); mc.classList.add('funny'); move(s[2]);
      timer = setTimeout(next, s[1]);
    })();
  }

  /* tapping him: a different reaction each time, dizzy if tapped again and again */
  var order = ['surprise', 'cheeky', 'love', 'laugh'], turn = 0, taps = [];
  mc.addEventListener('click', function () {
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 1800; }); taps.push(now);
    if (taps.length >= 3) { taps = []; busy = 0; act('dizzy', 3); return; }
    if (busy < 3) { busy = 0; act(order[turn++ % order.length], 2); }
  });
  /* he also reacts to what the customer does */
  document.addEventListener('click', function (e) {
    if (mc.contains(e.target)) return;
    act(e.target.closest && e.target.closest('.it') ? 'love' : 'cheeky', 1);
  });
  var lastY = window.scrollY, lastT = 0;
  window.addEventListener('scroll', function () {
    var now = Date.now(), d = Math.abs(window.scrollY - lastY);
    if (now - lastT > 120) {
      if (d > 250) act('surprise', 1);
      lastY = window.scrollY; lastT = now;
    }
  }, { passive: true });
  /* and on his own, every few seconds */
  (function idle() {
    setTimeout(function () {
      if (!document.hidden && !busy) act(order[Math.floor(Math.random() * order.length)], 1);
      idle();
    }, 4500 + Math.random() * 3000);
  })();

  var R0 = room();
  window.addEventListener('resize', room);
  if (!R0.lane) x = R0.sides[R0.sides.length - 1][0];
  /* place him without animating, so he does not walk across the page on load */
  mc.style.transition = 'none';
  mc.style.transform = 'translate(' + x + 'px,0)';
  void mc.offsetWidth;
  mc.style.transition = '';
  if (!still) { mc.classList.add('walk'); setTimeout(walk, 100); }
})();
