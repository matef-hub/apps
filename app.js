(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    for (var i = 0; i < items.length; i++) items[i].classList.add('in');
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    for (var j = 0; j < items.length; j++) ro.observe(items[j]);
  }

  /* screen galleries: each app rotates its own screenshots */
  document.querySelectorAll('[data-gallery]').forEach(function (gal) {
    var shots = [].slice.call(gal.querySelectorAll('.screen'));
    var dots = [].slice.call(gal.querySelectorAll('.dot'));
    var cap = gal.querySelector('[data-caption]');
    var every = parseInt(gal.getAttribute('data-interval'), 10) || 4500;
    var index = 0, timer = null;

    function show(n) {
      index = (n + shots.length) % shots.length;
      shots.forEach(function (s, k) { s.classList.toggle('on', k === index); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === index); });
      if (cap) {
        cap.style.opacity = 0;
        setTimeout(function () {
          cap.textContent = shots[index].getAttribute('alt') || '';
          cap.style.opacity = 1;
        }, 180);
      }
    }
    function start() { if (!reduce && !timer) timer = setInterval(function () { show(index + 1); }, every); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { stop(); show(k); start(); });
    });
    gal.addEventListener('mouseenter', stop);
    gal.addEventListener('mouseleave', start);
    gal.addEventListener('focusin', stop);
    gal.addEventListener('focusout', start);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.isIntersecting ? start() : stop(); });
      }, { threshold: 0.25 }).observe(gal);
    } else { start(); }
  });

  /* reading progress under the bar */
  var bar = document.querySelector('.bar');
  if (bar) {
    var ticking = false;
    var paint = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      bar.style.setProperty('--progress', p.toFixed(3));
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    paint();
  }
})();
