/*
 * Cvetland: поведение двух блоков (без библиотек, ~1 КБ).
 * 1) Индикатор прокрутки под лентами (.cvl-scroll + .cvl-progress).
 * 2) Появление при прокрутке: бирки один раз качаются, плитки категорий выходят волной.
 * Если у пользователя отключены анимации, ничего не анимируется.
 */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. индикатор прокрутки
  document.querySelectorAll('.cvl-scroll').forEach(function (row) {
    var bar = row.parentElement.querySelector('.cvl-progress');
    if (!bar) return;
    var update = function () {
      var max = row.scrollWidth - row.clientWidth;
      bar.hidden = max <= 2;
      var thumb = Math.max(row.clientWidth / row.scrollWidth, 0.2);
      bar.style.setProperty('--cvl-thumb', thumb * 100 + '%');
      var p = max > 0 ? row.scrollLeft / max : 0;
      bar.style.setProperty('--cvl-pos', (p * (1 - thumb) / thumb) * 100 + '%');
    };
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  if (reduce || !('IntersectionObserver' in window)) return;

  // 2. появление
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('cvl-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });

  document.querySelectorAll('.cvl-tag').forEach(function (tag, i) {
    tag.style.setProperty('--i', i % 4);
    io.observe(tag);
  });

  // плитки категорий: весь блок проявляется волной, когда доходит до экрана
  var catIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.cvl-cat').forEach(function (cat) { cat.classList.add('cvl-in'); });
      catIo.unobserve(e.target);
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('.cvl-cats').forEach(function (block) {
    var desktop = window.matchMedia('(min-width: 992px)').matches;
    block.querySelectorAll('.cvl-cat').forEach(function (cat, i) {
      // на телефоне сетка идёт столбцами по 2, на ПК строками по 7; задержку ограничиваем
      var col = desktop ? i % 7 : Math.floor(i / 2);
      cat.style.setProperty('--col', Math.min(col, 6));
    });
    block.classList.add('cvl-ready');
    catIo.observe(block);
  });
})();
