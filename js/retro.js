/* Rétrospective : pellicules à faire glisser et photos en grand. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$;
  $$('.bobine').forEach(function (b) {
    var p = $('.pellicule', b), g = $('.gauche', b), d = $('.droite', b), x0 = null, s0 = 0, bouge = false, B = $$('[data-photo]', p), L = B.map(function (x) { var i = $('img', x); return { src: i.getAttribute('src'), titre: $('figcaption', x.parentNode).textContent }; });
    function etat() { var m = p.scrollWidth - p.clientWidth; g.disabled = p.scrollLeft < 8; d.disabled = p.scrollLeft > m - 8; $('.commandes', b).hidden = m < 8; }
    function va(s) { p.scrollBy({ left: s * Math.max(280, p.clientWidth * .72), behavior: VZ.calme ? 'auto' : 'smooth' }); }
    g.addEventListener('click', function () { va(-1); }); d.addEventListener('click', function () { va(1); }); p.addEventListener('scroll', etat, { passive: true }); window.addEventListener('resize', etat); window.addEventListener('load', etat); etat();
    p.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = p.scrollLeft; bouge = false; });
    window.addEventListener('pointermove', function (e) { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 6) { bouge = true; p.classList.add('tire'); } if (bouge) p.scrollLeft = s0 - (e.clientX - x0); });
    window.addEventListener('pointerup', function () { if (x0 == null) return; x0 = null; setTimeout(function () { p.classList.remove('tire'); bouge = false; }, 0); });
    p.addEventListener('dragstart', function (e) { e.preventDefault(); });
    B.forEach(function (x, i) { x.addEventListener('click', function (e) { if (bouge) { e.preventDefault(); return; } VZ.photos(L, i); }); });
  });
})();
