(function () {
  'use strict';
  // スマホ：下へ動かしている間はメニューと下のボタンを隠し、上へ戻すと出す
  var head = document.querySelector('.hd'), btn = document.getElementById('burger'), nav = document.getElementById('nav');
  var bar = document.querySelector('.cta'), last = Math.max(0, window.scrollY);
  function hide(off) { head.classList.toggle('off', off); if (bar) bar.classList.toggle('off', off); }
  function open(on) { head.classList.toggle('mopen', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'メニューを閉じる' : 'メニュー'); }
  function isOpen() { return head.classList.contains('mopen'); }
  btn.addEventListener('click', function () { open(!isOpen()); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('click', function (e) { if (isOpen() && !head.contains(e.target)) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { open(false); btn.focus(); } });
  head.addEventListener('focusin', function () { hide(false); });
  window.addEventListener('scroll', function () {
    var y = Math.max(0, window.scrollY), end = document.documentElement.scrollHeight - window.innerHeight;
    if (isOpen() || y > end || Math.abs(y - last) < 6) return;
    hide(y > last && y > 80);
    last = y;
  }, { passive: true });
})();
