/* Celebration confetti: colourful papers fall from the top and vanish at random heights.
   Never blocks taps. Off for visitors who prefer reduced motion.
   On the menu page it falls behind the text: <script src="/confetti/confetti.js" data-behind>
   To remove it, delete that script tag from index.html and menu/index.html. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var COLORS = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA', '#EC407A', '#00ACC1'];
  var behind = document.currentScript && document.currentScript.hasAttribute('data-behind');
  var cv = document.createElement('canvas'), cx = cv.getContext('2d');
  cv.id = 'confetti';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:' + (behind ? -1 : 10);
  document.body.appendChild(cv);

  var W, H, papers = [], last = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // Each paper gets its own random height at which it fades away.
  function reset(p, spread) {
    p.w = rnd(6, 11); p.h = rnd(9, 16);
    p.shape = Math.random() < 0.65 ? 'paper' : Math.random() < 0.5 ? 'dot' : 'streamer';
    p.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    p.x = rnd(0, W);
    p.end = rnd(0.25, 1.05) * H;
    p.y = spread ? rnd(-H * 0.6, p.end - 60) : rnd(-160, -20);
    p.speed = rnd(55, 120); p.sway = rnd(12, 34); p.phase = rnd(0, 6.28); p.swing = rnd(1, 2.2);
    p.angle = rnd(0, 6.28); p.spin = rnd(-2.2, 2.2); p.flip = rnd(0, 6.28); p.flipSpeed = rnd(2.5, 6);
    return p;
  }

  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * d; cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.max(26, Math.min(80, Math.round(W / 14)));
    while (papers.length < n) papers.push(reset({}, true));
    papers.length = n;
  }

  function draw(p) {
    var fade = Math.min(1, (p.end - p.y) / 70);
    if (fade <= 0) return;
    cx.save();
    cx.globalAlpha = fade * (behind ? 0.3 : 0.45);
    cx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
    cx.rotate(p.angle);
    cx.fillStyle = cx.strokeStyle = p.color;
    if (p.shape === 'streamer') {
      cx.lineWidth = 2.5; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(-10, 0);
      cx.quadraticCurveTo(-5, -8, 0, 0); cx.quadraticCurveTo(5, 8, 10, 0);
      cx.stroke();
    } else {
      cx.scale(1, Math.cos(p.flip)); // paper turning over in the air
      if (p.shape === 'dot') { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 6.29); cx.fill(); }
      else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    cx.restore();
  }

  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    cx.clearRect(0, 0, W, H);
    papers.forEach(function (p) {
      p.y += p.speed * dt; p.phase += p.swing * dt; p.angle += p.spin * dt; p.flip += p.flipSpeed * dt;
      if (p.y >= p.end) reset(p);
      draw(p);
    });
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', size);
  size();
  requestAnimationFrame(frame);
})();
