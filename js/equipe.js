/* L'équipe : portraits animés au survol et fiche de chaque élu. Données : candidats.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, E = [], COUL = ['framboise', 'abricot', 'pre', 'ciel'], survol = window.matchMedia && window.matchMedia('(hover:hover)').matches && !VZ.calme;
  function tuile(c, i, grand) {
    var f = VZ.fonction(c);
    return '<button class="elu c-' + COUL[i % 4] + (grand ? ' grand' : '') + '" type="button" data-i="' + i + '">' + VZ.portrait(c, i > 4 ? true : false) + '<span><b>' + VZ.texte(VZ.nomElu(c)) + '</b>' + (f ? '<small>' + VZ.texte(f) + '</small>' : '') + '</span></button>';
  }
  function partie(t, x) { x = String(x || '').trim(); return x ? '<h3>' + t + '</h3>' + x.split(/\n+/).map(function (l) { return '<p>' + VZ.texte(VZ.lettres(l.trim())) + '</p>'; }).join('') : ''; }
  function ouvre(i) {
    var n = E.length; i = (i + n) % n; var c = E[i], f = VZ.fonction(c), s = [];
    if (c.linkedin) s.push(['LinkedIn', c.linkedin]); if (c.facebook) s.push(['Facebook', c.facebook]); if (c.email) s.push([c.email, 'mailto:' + c.email]);
    var corps = '<div class="portrait-fiche">' + (c.video && !VZ.calme ? '<video src="' + VZ.esc(c.video) + '" poster="' + VZ.esc(c.photo || '') + '" autoplay muted loop playsinline></video>' : c.photo ? '<img src="' + VZ.esc(c.photo) + '" alt="' + VZ.esc(VZ.nomElu(c)) + '"' + (c.photoPosition ? ' style="object-position:' + VZ.esc(c.photoPosition) + '"' : '') + '>' : '') + '</div><div class="paroles">'
      + (c.citation ? '<blockquote>' + VZ.texte(String(c.citation).trim().replace(/^[«"“]\s*([^«»"“”]+?)\s*[»"”]$/, '$1')) + '</blockquote>' : '') + (partie('Présentation', c.bio) + partie('Parcours', c.pedigree) + partie('Objectifs', c.objectifs) || '<p>La présentation de cette fiche sera complétée prochainement.</p>')
      + (s.length ? '<p class="liens">' + s.map(function (x) { return '<a href="' + VZ.esc(x[1]) + '">' + VZ.esc(x[0]) + '</a>'; }).join('') + '</p>' : '') + '</div>';
    VZ.fiche({ couleur: COUL[i % 4], surtitre: f || 'Conseil municipal 2026-2032', titre: VZ.nomElu(c), corps: corps, precedent: function () { ouvre(i - 1); }, suivant: function () { ouvre(i + 1); } }).classList.add('fiche-elu');
  }
  function anime(b) {
    var c = E[+b.dataset.i]; if (!c || !c.video) return; var v;
    b.addEventListener('mouseenter', function () { if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = c.video; if (c.videoPosition) v.style.objectPosition = c.videoPosition; v.addEventListener('playing', function () { v.classList.add('joue'); }); b.insertBefore(v, b.children[1]); } var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    b.addEventListener('mouseleave', function () { if (v) { v.pause(); v.classList.remove('joue'); } });
  }
  VZ.charge('candidats.json').then(function (L) {
    L = L.filter(function (c) { return c.actif !== false; }).sort(function (a, b) { return (a.ordre == null ? 999 : a.ordre) - (b.ordre == null ? 999 : b.ordre) || VZ.nomElu(a).localeCompare(VZ.nomElu(b), 'fr'); });
    var elus = L.filter(function (c) { return c.elu === true; }), amis = L.filter(function (c) { return c.elu !== true; }), n = elus.length + 3; E = elus.concat(amis); $('#combien').textContent = elus.length;
    function reste(k) { return k - n % k; }
    $('#trombi').innerHTML = elus.map(function (c, i) { return tuile(c, i, !i); }).join('') + '<a class="elu rejoindre" href="participation.html" style="--r5:' + reste(5) + ';--r3:' + reste(3) + ';--r2:' + reste(2) + '"><span><b>Rejoignez-nous</b><small>Vous souhaitez vous engager pour Vizille ?</small>' + VZ.fleche('Nous contacter') + '</span></a>';
    if (amis.length) { $('#soutiens').hidden = false; $('#soutiens .trombi').innerHTML = amis.map(function (c, i) { return tuile(c, elus.length + i); }).join(''); }
    $$('button.elu').forEach(function (b) { b.addEventListener('click', function () { ouvre(+b.dataset.i); }); if (survol) anime(b); });
    var d = decodeURIComponent(location.hash.slice(1)); if (d) E.some(function (c, i) { if (VZ.plat(VZ.nomElu(c)).replace(/[^a-z]+/g, '-') === VZ.plat(d).replace(/[^a-z]+/g, '-')) { ouvre(i); return true; } });
  }).catch(function () { $('#trombi').innerHTML = '<p class="vide">Les portraits ne sont pas disponibles pour le moment.</p>'; });
})();
