/* Subtle Christmas theme — active 24 Dec 2026 through 1 Jan 2027, then auto-expires. */
(function () {
  var now = new Date();
  var start = new Date(2026, 11, 24);        // 24 Dec 2026
  var end = new Date(2027, 0, 2);            // off from 2 Jan 2027 (through New Year's Day)
  if (now < start || now >= end) return;
  if (window.__christmasTheme) return;
  window.__christmasTheme = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var snowOn = !reduced;
  try {
    var saved = localStorage.getItem('christmas-snow');
    if (saved !== null) snowOn = saved === '1';
  } catch (e) {}

  var style = document.createElement('style');
  style.textContent = [
    '#xmas-lights{position:fixed;top:0;left:0;right:0;height:26px;z-index:9998;pointer-events:none;display:flex;justify-content:space-around}',
    '#xmas-lights i{width:7px;height:7px;border-radius:50%;margin-top:9px;position:relative;animation:xmas-twinkle 1.6s ease-in-out infinite alternate}',
    '#xmas-lights i::before{content:"";position:absolute;left:50%;top:-9px;width:1px;height:9px;background:rgba(253,246,236,.35)}',
    '@keyframes xmas-twinkle{from{opacity:.45;filter:brightness(.8)}to{opacity:1;filter:brightness(1.35)}}',
    '#xmas-snow{position:fixed;inset:0;z-index:9997;pointer-events:none}',
    '#xmas-greet{position:fixed;left:16px;bottom:64px;z-index:9999;font-family:Georgia,serif;font-size:14px;color:#fdf6ec;background:rgba(46,20,8,.72);border:1px solid rgba(255,217,168,.45);border-radius:999px;padding:8px 14px;backdrop-filter:blur(6px);cursor:pointer}',
    '#xmas-toggle{position:fixed;left:16px;bottom:16px;z-index:9999;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,217,168,.5);background:rgba(46,20,8,.72);color:#fdf6ec;font-size:18px;cursor:pointer;backdrop-filter:blur(6px)}',
    '#xmas-toggle[aria-pressed="false"]{opacity:.55}'
  ].join('');
  document.head.appendChild(style);

  // String lights
  var colors = ['#ffd9a8', '#e4572e', '#7ee2a8', '#fdf6ec', '#f2c14e'];
  var lights = document.createElement('div');
  lights.id = 'xmas-lights';
  lights.setAttribute('aria-hidden', 'true');
  var count = Math.max(14, Math.min(42, Math.floor(window.innerWidth / 44)));
  for (var i = 0; i < count; i++) {
    var bulb = document.createElement('i');
    bulb.style.background = colors[i % colors.length];
    bulb.style.boxShadow = '0 0 10px 2px ' + colors[i % colors.length];
    bulb.style.animationDelay = (i % 7) * 0.23 + 's';
    lights.appendChild(bulb);
  }
  document.body.appendChild(lights);

  // Greeting (click to dismiss)
  var greet = document.createElement('button');
  greet.id = 'xmas-greet';
  greet.type = 'button';
  greet.title = 'Dismiss';
  greet.textContent = now.getFullYear() === 2027 || (now.getMonth() === 11 && now.getDate() >= 31)
    ? '✨ Happy New Year!'
    : '🎄 Merry Christmas!';
  greet.addEventListener('click', function () { greet.remove(); });
  document.body.appendChild(greet);
  setTimeout(function () { if (greet.parentNode) greet.remove(); }, 12000);

  // Snow canvas
  var canvas = document.createElement('canvas');
  canvas.id = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var flakes = [], wind = 0, raf = null;
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  function seed() {
    flakes = [];
    var n = Math.min(80, Math.floor(window.innerWidth / 16));
    for (var j = 0; j < n; j++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 2.2,
        s: 0.35 + Math.random() * 0.85,
        drift: Math.random() * Math.PI * 2
      });
    }
  }
  function frame() {
    if (!snowOn) { ctx.clearRect(0, 0, canvas.width, canvas.height); raf = null; return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(253,246,236,.85)';
    flakes.forEach(function (f) {
      f.y += f.s;
      f.drift += 0.008;
      f.x += Math.sin(f.drift) * 0.35 + wind;
      if (f.y > canvas.height + 4) { f.y = -4; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width + 4) f.x = -4;
      if (f.x < -4) f.x = canvas.width + 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    raf = requestAnimationFrame(frame);
  }
  function startSnow() { if (!raf && snowOn) raf = requestAnimationFrame(frame); }
  resize(); seed(); startSnow();
  window.addEventListener('resize', function () { resize(); seed(); });
  window.addEventListener('pointermove', function (e) {
    wind = ((e.clientX / window.innerWidth) - 0.5) * 0.6; // gentle mouse wind
  }, { passive: true });

  // Snow toggle
  var toggle = document.createElement('button');
  toggle.id = 'xmas-toggle';
  toggle.type = 'button';
  toggle.textContent = '❄';
  toggle.title = 'Toggle snow';
  toggle.setAttribute('aria-label', 'Toggle snow');
  toggle.setAttribute('aria-pressed', snowOn ? 'true' : 'false');
  toggle.addEventListener('click', function () {
    snowOn = !snowOn;
    toggle.setAttribute('aria-pressed', snowOn ? 'true' : 'false');
    try { localStorage.setItem('christmas-snow', snowOn ? '1' : '0'); } catch (e) {}
    if (snowOn) startSnow();
  });
  document.body.appendChild(toggle);
})();
