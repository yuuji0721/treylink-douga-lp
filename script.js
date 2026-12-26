(function () {
  'use strict';
  var $ = function (q) { return document.querySelector(q); };
  var $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stage = $('#voice'), audio = $('#audio'), pan = $('#pan'), pan2 = $('#pan2'), bloom = pan2.parentElement;
  var progress = $('#progress'), nav = $('#nav'), cueEl = $('#cue');
  var EASE = ' cubic-bezier(.35,0,.2,1)';

  // ナレーションの字幕：a＝表示する秒、f＝写真のどこを見せるか（0〜1）
  // 声を差し替えるときは assets/narration.mp4 を入れ替え、a の秒数を合わせる
  var END = 28.4, LENGTH = 30;
  var cues = [
    { a: 2.0, f: 0.5, text: '朝、いちばんに\n光が入るのは、\nこの窓です。' },
    { a: 7.1, f: 0.17, text: 'お父さんは、ここで\nコーヒーを飲んで、' },
    { a: 11.5, f: 0.8, text: '子どもたちは、ここで\n宿題をしました。' },
    { a: 16.2, f: 0.56, text: '春になると、庭の緑が、\n部屋の中まで\n入ってきます。' },
    { a: 22.5, f: 0.4, text: 'この家は、\n次の朝を、\n待っています。' }
  ];

  function show(name, on) { $$('[data-if="' + name + '"]').forEach(function (e) { e.hidden = !on; }); }
  var place = 0.42;
  function focus(f) {
    place = f;
    var half = stage.offsetWidth / 2 / (pan.offsetWidth || 1);
    var x = Math.max(half, Math.min(1 - half, f));
    [pan, pan2].forEach(function (e) { e.style.transform = 'translateX(' + (-x * 100) + '%)'; });
  }
  function mode(m) {
    ['idle', 'playing', 'done'].forEach(function (k) { show(k, k === m); });
    if (m !== 'idle') {
      [pan, pan2].forEach(function (e) { e.style.transition = 'transform 4.5s' + EASE; });
      bloom.style.transition = 'clip-path 3.2s cubic-bezier(.45,0,.15,1)';
      bloom.style.clipPath = 'circle(150% at 50% 80%)';
    }
  }
  var raf = 0, cur = -1;
  function stop() { cancelAnimationFrame(raf); audio.pause(); }
  function start(sound) {
    stop();
    var t0 = performance.now();
    if (sound) {
      try { audio.currentTime = 0; } catch (e) {}
      var p = audio.play();
      if (p && p.catch) p.catch(function () { sound = false; t0 = performance.now(); });
    }
    cur = -1; cueEl.hidden = true; mode('playing'); focus(0.5);
    stage.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    (function tick() {
      var t = sound ? audio.currentTime : (performance.now() - t0) / 1000, c = -1;
      progress.style.transform = 'scaleX(' + Math.min(1, t / LENGTH) + ')';
      cues.forEach(function (q, i) { if (t >= q.a) c = i; });
      if (c !== cur) {
        cur = c;
        if (c >= 0) {
          cueEl.hidden = true; void cueEl.offsetWidth;
          cueEl.textContent = cues[c].text; cueEl.hidden = false; focus(cues[c].f);
        }
      }
      if (t >= END || (sound && audio.ended)) { mode('done'); return; }
      raf = requestAnimationFrame(tick);
    })();
  }
  $$('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-act');
      if (a === 'skip') { stop(); focus(0.4); mode('done'); } else start(a === 'play');
    });
  });

  // 撮影プランの切り替え
  var tabs = $$('[data-plan]'), colors = ['#FFD23F', '#F26B0F', '#1C66C4'];
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.style.background = on ? colors[k] : '#FFFFFF';
        t.style.color = on && k === 2 ? '#FFFFFF' : '#2A2521';
        show('p' + k, on);
      });
    });
  });

  // 掲載費の計算
  function num(e) { var x = parseFloat(e.value); return isNaN(x) || x < 0 ? 0 : x; }
  function calc() {
    var fee = num($('#fee')), leads = num($('#leads'));
    $('#per').textContent = leads > 0 ? Math.round(fee / leads).toLocaleString('ja-JP') : '―';
    $('#year').textContent = (fee * 12).toLocaleString('ja-JP');
  }
  $('#fee').addEventListener('input', calc); $('#leads').addEventListener('input', calc); calc();

  // スクロールに合わせた動き
  var links = $$('[data-nav]'), pars = $$('[data-par]'), now = null;
  function onScroll() {
    var h = window.innerHeight, line = h * 0.4, id = '';
    if (!still.matches) pars.forEach(function (e) {
      var r = e.parentElement.getBoundingClientRect();
      if (r.bottom > -200 && r.top < h + 200) e.style.translate = '0 ' + (r.top * Number(e.getAttribute('data-par'))).toFixed(1) + 'px';
    });
    links.forEach(function (a) {
      var r = document.getElementById(a.getAttribute('data-nav')).getBoundingClientRect();
      if (r.top <= line && r.bottom > line) id = a.getAttribute('data-nav');
    });
    if (id !== now) {
      now = id;
      links.forEach(function (a) {
        var on = a.getAttribute('data-nav') === id;
        a.setAttribute('aria-current', on ? 'true' : 'false');
        if (on && nav.scrollTo) nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 16, behavior: still.matches ? 'auto' : 'smooth' });
      });
    }
    show('bar', stage.getBoundingClientRect().bottom < 80);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { focus(place); onScroll(); });
  focus(place); onScroll();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (still.matches || !e.target.animate) return;
        var b = getComputedStyle(e.target).transform, has = b !== 'none';
        e.target.animate([{ opacity: 0, transform: (has ? b + ' ' : '') + 'translateY(60px) scale(0.92)' }, { opacity: 1, transform: has ? b : 'none' }],
          { duration: 900, delay: (Number(e.target.getAttribute('data-r')) || 0) * 260, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      });
    }, { threshold: 0.15 });
    $$('[data-r]').forEach(function (e) { io.observe(e); });
  }
})();
