/* Accueil : plongée dans le paysage, à la une, priorités, chiffres et équipe. */
(function () {
  'use strict';
  var W = window, D = document, VZ = W.VZ, $ = VZ.$, $$ = VZ.$$, R = D.getElementById('vz');

  /* ---------- la plongée : le défilement conduit la vue, des crêtes à la place du Château ---------- */
  var calme = VZ.calme, vivant = false, bel = $('.belvedere'), sc = $('.scene'), tete = $('.tete'), nom = $('.nom'), bru = $('.brume'), acc = $('.accroche'), ombre = $('.ombre'), voile = $('.voile-ciel'), arr = $('.arrivee'), arrI = $('.arrivee img'), arrP = $('.arrivee p'), coeur = $('.coeur'), cg = $('.coeur g'), aut = $('.autrefois'), autI = $('.autrefois>img'), eq = $('.equipe'), rub = $$('.ruban'), pl = {};
  $$('[data-plan]').forEach(function (e) { pl[e.dataset.plan] = e; });
  var b = function (v, a, z) { return v < a ? a : v > z ? z : v; }, seg = function (p, a, z) { return b((p - a) / (z - a), 0, 1); }, dx = function (t) { return t * t * (3 - 2 * t); }, att = 0;
  function etat() { var v = !calme && W.innerHeight > 320 && W.innerHeight < 2200; if (v !== vivant) { vivant = v; R.classList.toggle('vivant', v); } }
  function chemin(x, y, s) { var f = function (a, c) { return (x + a * s).toFixed(1) + ' ' + (y + c * s).toFixed(1); }; return 'path("M' + f(0, 1.05) + 'C' + f(-.55, .62) + ' ' + f(-1.05, .22) + ' ' + f(-1.05, -.32) + 'C' + f(-1.05, -.74) + ' ' + f(-.74, -.95) + ' ' + f(-.5, -.95) + 'C' + f(-.22, -.95) + ' ' + f(-.06, -.78) + ' ' + f(0, -.58) + 'C' + f(.06, -.78) + ' ' + f(.22, -.95) + ' ' + f(.5, -.95) + 'C' + f(.74, -.95) + ' ' + f(1.05, -.74) + ' ' + f(1.05, -.32) + 'C' + f(1.05, .22) + ' ' + f(.55, .62) + ' ' + f(0, 1.05) + 'Z")'; }
  function dessine() {
    att = 0; var H = W.innerHeight, r = bel.getBoundingClientRect(), L = sc.clientWidth, h = sc.clientHeight;
    tete.classList.toggle('collee', vivant ? -r.top > r.height - h - h * .08 : -r.top > r.height - 90);
    if (!vivant) return;
    var p = b(b(-r.top, 0, r.height - h) / (r.height - h - h * .62), 0, 1);
    if (r.bottom > -50) {
      var ph = Math.max(L * .608, h * .8), x0 = L / 2 - ph * .85545 + ph * 1.7109 * .3275, y0 = h * .335 - ph * .15 + ph * .656, z = Math.pow(seg(p, 0, .88), 1.85), tx = (L * .5 - x0) * Math.pow(seg(p, 0, .6), 1.5), ty = (h * .5 - y0) * z;
      var T = function (e, x, v, s) { e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + v.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')'; };
      T(pl.ciel, tx * .15, ty * .1, 1 + z * .1); T(pl.loin, tx * .45, ty * .62, 1 + z * .42); T(pl.crete, tx * .45, ty * .62, 1 + z * .42); T(pl.vallee, tx, ty, 1 + z * 2.5); T(pl.arbres, tx * 1.1, h * .75 * z, 1 + z * 2.7);
      nom.style.transform = bru.style.transform = 'translate3d(0,' + (h * .2 * dx(seg(p, .04, .5))).toFixed(1) + 'px,0) scale(' + (1 + z * .16).toFixed(4) + ')'; bru.style.opacity = (.4 * (1 - seg(p, .06, .34))).toFixed(3);
      var t = seg(p, .02, .2); acc.style.opacity = 1 - t; acc.style.transform = 'translateY(' + (-40 * t) + 'px)'; acc.style.visibility = t >= 1 ? 'hidden' : ''; ombre.style.opacity = 1 - seg(p, 0, .3); pl.arbres.style.opacity = 1 - seg(p, .34, .52);
      var c = seg(p, .4, .94);
      if (c > 0) { var s = Math.max(L, h) * (.02 + 2.5 * Math.pow(c, 2.3)), cx = x0 + tx, cy = y0 + ty - s * .02, cp = c >= 1 ? 'none' : chemin(cx, cy, s); arr.style.visibility = 'visible'; arr.style.clipPath = cp; arr.style.webkitClipPath = cp; arrI.style.transform = 'scale(' + (1.34 - .34 * c).toFixed(4) + ')'; coeur.style.visibility = c >= 1 ? 'hidden' : 'visible'; cg.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(' + s.toFixed(2) + ')'); }
      else { arr.style.visibility = 'hidden'; coeur.style.visibility = 'hidden'; }
      var q = seg(p, .86, 1); arrP.style.opacity = q; arrP.style.transform = 'translateY(' + (26 * (1 - q)).toFixed(1) + 'px)';
    }
    var e = eq.getBoundingClientRect(); if (e.bottom > 0 && e.top < H) { var v = b((H - e.top) / (H + e.height), 0, 1); rub.forEach(function (u, i) { var m = Math.max(0, u.scrollWidth - L + 36), d = i ? -(1 - v) : -v; u.style.marginLeft = '18px'; u.style.transform = 'translate3d(' + (m * d).toFixed(1) + 'px,0,0)'; }); }
    var a = aut.getBoundingClientRect(); if (a.bottom > 0 && a.top < H) autI.style.transform = 'translate3d(0,' + ((seg(H - a.top, 0, H + a.height) - .5) * a.height * .16).toFixed(1) + 'px,0)';
  }
  function demande() { if (!att) att = W.requestAnimationFrame(dessine); }
  W.addEventListener('scroll', demande, { passive: true }); W.addEventListener('resize', function () { etat(); demande(); }); etat(); demande();

  /* ---------- les sept priorités ---------- */
  var B = $$('.bande'); function ouvre(x) { B.forEach(function (e) { var o = e === x; e.classList.toggle('ouverte', o); $('button', e).setAttribute('aria-expanded', o); }); }
  B.forEach(function (e) { $('button', e).addEventListener('click', function () { ouvre(e); }); e.addEventListener('pointerenter', function (v) { if (v.pointerType === 'mouse' && W.innerWidth > 860) ouvre(e); }); });

  /* ---------- à la une : la dernière actualité, celle que l'administration met en avant, puis la suivante ---------- */
  VZ.charge('articles.json').then(function (L) {
    L = VZ.tri(Array.isArray(L) ? L : L.articles || []).filter(function (a) { return a.titre && !VZ.perime(a); }); if (!L.length) return;
    var une = L[0], avant = L.filter(function (a) { return a.a_la_une && a !== une; })[0], suite = L.filter(function (a) { return a !== une && a !== avant; }); var S = [une].concat(avant ? [avant] : [], suite).slice(0, 3);
    var im = VZ.imageArticle(une), bas = function (a) { return '<div class="pied-carte"><time datetime="' + VZ.esc(String(a.date || '').slice(0, 10)) + '">' + VZ.dateArticle(a) + '</time>' + VZ.fleche('Lire l’article') + '</div>'; };
    var h = '<a class="carte noel" href="' + VZ.lienArticle(une) + '">' + (im ? '<div class="photo"><img src="' + VZ.esc(im) + '" alt=""></div>' : '') + '<div class="texte"><h3>' + VZ.texte(VZ.titre(une.titre)) + '</h3><p>' + VZ.texte(VZ.texteSeul(une.extrait)) + '</p>' + bas(une) + '</div></a>';
    S.slice(1).forEach(function (a, i) {
      var t = VZ.titre(a.titre), g = VZ.grandChiffre(t), reste = t; if (g) { reste = t.replace(new RegExp('\\s*(?:de\\s+)?' + g.replace(/[\u00a0\u202f ]/g, '\\s?').replace(/([%€])/, '$1')), ' ').replace(/\s+/g, ' '); }
      h += '<a class="carte ' + (g ? 'cent' : 'mutuelle') + (i ? ' seconde' : '') + '" href="' + VZ.lienArticle(a) + '">' + (g ? '<b>' + g + '</b>' : '') + '<h3>' + VZ.texte(reste) + '</h3>' + bas(a) + '</a>';
    });
    $('#kiosque').innerHTML = h;
  }).catch(function () { $('#kiosque').innerHTML = '<p class="vide">Les actualités ne sont pas disponibles pour le moment.</p>'; });

  /* ---------- chiffres du bilan et du projet, tirés des données ---------- */
  Promise.all([VZ.charge('actions.json'), VZ.charge('projets.json')]).then(function (d) {
    var a = d[0].filter(function (x) { return !x.suspendu; }), p = d[1].filter(function (x) { return x.statut !== 'En veille'; });
    VZ.compte($('#n-actions'), a.length); VZ.compte($('#n-projets'), p.length); $('#n-faites').textContent = a.filter(function (x) { return x.statut === 'Réalisé'; }).length;
    var th = {}; p.forEach(function (x) { th[x.theme] = 1; }); $('#n-themes').textContent = Object.keys(th).length;
  }).catch(function () {});

  /* ---------- l'équipe, en deux rubans ---------- */
  VZ.charge('candidats.json').then(function (L) {
    L = L.filter(function (c) { return c.elu === true && c.actif !== false; }).sort(function (a, b) { return (a.ordre || 99) - (b.ordre || 99); }); if (!L.length) return;
    $('#n-elus').textContent = L.length; var m = Math.ceil(L.length / 2);
    rub.forEach(function (u, r) { u.innerHTML = L.slice(r * m, r * m + m).map(function (c) { return '<li>' + VZ.portrait(c) + '<span>' + VZ.esc(VZ.nomElu(c)) + '</span></li>'; }).join(''); }); demande();
  }).catch(function () {});

  VZ.carburants($('#carburants')); VZ.bus($('#bus'), $('#arret')); $('#circulation').addEventListener('click', VZ.circulation);
  setTimeout(demande, 600); setTimeout(demande, 1800);

  /* ---------- arrivée par un lien direct (#section-carburants…) : la rubrique visée reste en place pendant que les textes se chargent ---------- */
  (function () {
    var c = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), fin = Date.now() + 5000, libre = false; if (!c) return;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { window.addEventListener(e, function () { libre = true; }, { passive: true, once: true }); });
    (function pas() { if (libre || Date.now() > fin) return; var y = c.getBoundingClientRect().top; if (Math.abs(y - 72) > 3) window.scrollTo({ top: y + window.scrollY - 72, behavior: 'instant' }); setTimeout(pas, 120); })();
  })();
})();
