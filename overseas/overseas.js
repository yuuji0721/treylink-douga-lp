(function () {
  'use strict';
  var $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var id = function (x) { return document.getElementById(x); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 料金の計算（①〜③をすべて選ぶと「まるごと」98,000円）
  var items = $$('.it'), abroad = id('abroad'), SET = 98000;
  function calc() {
    var on = items.filter(function (e) { return e.checked; });
    var sum = on.reduce(function (a, e) { return a + Number(e.value); }, 0), all = on.length === items.length;
    var total = all ? SET : sum, note = on.length > 1 ? '選んだ内容の合計です。' : 'まず1つから、選べます。';
    if (all) note = '3つまとめると「まるごと」価格。別々に頼むより' + (sum - SET).toLocaleString('ja-JP') + '円お得です。';
    else if (!on.length) note = '①〜③から、頼みたいことを選んでください。';
    if (abroad.checked && on.length) { total += Number(abroad.value); note += '海外在住の追加30,000円を含みます。'; }
    id('total').textContent = total.toLocaleString('ja-JP');
    id('note').textContent = note;
  }
  items.concat(abroad).forEach(function (e) { e.addEventListener('change', calc); });
  calc();

  var nav = id('nav'), links = $$('[data-nav]'), now = null;
  function onScroll() {
    var line = window.innerHeight * 0.4, cur = '';
    links.forEach(function (a) {
      var r = id(a.getAttribute('data-nav')).getBoundingClientRect();
      if (r.top <= line && r.bottom > line) cur = a.getAttribute('data-nav');
    });
    if (cur === now) return;
    now = cur;
    links.forEach(function (a) {
      var on = a.getAttribute('data-nav') === cur;
      a.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 16, behavior: still.matches ? 'auto' : 'smooth' });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window && !still.matches) {
    // 画面に入る前に隠しておき、入ったら1回だけ出す（見えてから消えると点滅に見えるため）
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.remove('pre');
        if (e.target.animate) e.target.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
          { duration: 500, delay: (Number(e.target.getAttribute('data-r')) || 0) * 90, easing: 'ease-out', fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('[data-r]').forEach(function (e) { e.classList.add('pre'); io.observe(e); });
  }
})();
