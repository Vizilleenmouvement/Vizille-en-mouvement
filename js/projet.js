/* Le projet 2026-2032 : sept entrées, recherche et fiches. Données : projets.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, P = [], ordre = [], zone = $('#engagements'), B = $$('#portes .bande'), choisie = null;
  var ALIAS = { solidarite: 'action sociale', environnement: 'transition ecologique', enfance: 'enfance/jeunesse', jeunesse: 'enfance/jeunesse', concertation: 'concertation citoyenne', 'plan climat': 'transition ecologique', tranquillite: 'tranquillite publique' };
  var CHAMPS = ['titre', 'theme', 'resume', 'description', 'slogan', 'enjeux', 'axes_action', 'actions', 'tags', 'details', 'benefices', 'vision', 'idee_force', 'soustitre'];
  function nature(p) {
    var t = VZ.titre(p.titre), m = /^(Objectif|Axe|Engagement)\s*(\d+)?\s*[-—–:]\s*(.+)$/i.exec(t); if (m) return { n: m[1] + (m[2] ? ' ' + m[2] : ''), num: m[2] || '', t: m[3].charAt(0).toUpperCase() + m[3].slice(1) };
    return { n: p.type === 'objectif' ? 'Objectif' : 'Engagement', num: '', t: t };
  }
  function carte(p, theme, cap) {
    var t = nature(p), r = p.resume || VZ.court(p.description, 150);
    return '<button class="pacte' + (cap ? ' cap' : '') + (t.num ? ' numerote' : '') + '" type="button" data-id="' + VZ.esc(p.id) + '">' + (t.num ? '<span class="chiffre-carte" aria-hidden="true">' + t.num + '</span>' : '') + '<span class="nature">' + VZ.texte(theme ? p.theme.replace('/', ', ') : t.n) + (p.annee ? '<i>' + VZ.esc(p.annee) + '</i>' : '') + '</span><b>' + VZ.texte(t.t) + '</b>' + (r ? '<span class="res">' + VZ.texte(r) + '</span>' : '') + VZ.fleche('Voir la fiche') + '</button>';
  }
  function grille(L, theme) { return VZ.justifie(L.map(function (p) { return carte(p, theme); })); }
  function bloc(nom, L, seul) {
    var cap = L[0] && L.length > 1 && nature(L[0]).n === 'Objectif' ? L[0] : null, reste = cap ? L.slice(1) : L; ordre = ordre.concat(L.map(function (p) { return p.id; }));
    return '<section class="theme" data-theme="' + VZ.esc(VZ.plat(nom)) + '">' + (seul ? '' : '<h3 class="nom-theme">' + VZ.texte(nom.replace('/', ', ')) + '<small>' + L.length + '</small></h3>') + (cap ? carte(cap, false, true) : '') + grille(reste) + '</section>';
  }
  function themes(b) { return b.dataset.themes.split('|'); }
  function de(b) { var T = themes(b).map(VZ.plat); return P.filter(function (p) { return T.indexOf(VZ.plat(p.theme)) >= 0; }); }
  function montre(b) { B.forEach(function (x) { var o = x === b; x.classList.toggle('ouverte', o); $('button', x).setAttribute('aria-expanded', o); }); }
  function choisit(b, theme, defile) {
    choisie = b; montre(b); $('#cherche').value = ''; ordre = []; var T = themes(b), L = de(b), vus = T.map(VZ.plat); zone.style.setProperty('--c', b.dataset.couleur);
    zone.innerHTML = '<div class="entete"><h2>' + $('h3', b).innerHTML + '</h2><p><strong>' + VZ.pluriel(L.length, 'engagement') + '</strong> pour le mandat</p></div>' + T.map(function (t) { var l = L.filter(function (p) { return VZ.plat(p.theme) === VZ.plat(t); }); return l.length ? bloc(l[0].theme, l, T.length === 1) : ''; }).join('');
    if (defile) { var s = theme && vus.indexOf(theme) > 0 ? $('.theme[data-theme="' + theme + '"]', zone) : zone; VZ.versElement(s, 110); }
  }
  function cherche(q) {
    if (!q.trim()) return choisit(choisie || B[0]); montre(null); var L = VZ.filtreMots(P, q, CHAMPS); ordre = L.map(function (p) { return p.id; }); zone.style.setProperty('--c', '#cc0c5c');
    zone.innerHTML = '<div class="entete"><h2>' + (L.length ? VZ.pluriel(L.length, 'engagement') : 'Aucun engagement') + '</h2><p>' + (L.length ? 'pour ' : 'ne correspond à ') + '« ' + VZ.esc(q.trim()) + ' »</p></div>' + (L.length ? grille(L, true) : '<p class="vide">Essayez un mot plus court, ou choisissez une entrée ci-dessus.</p>');
  }
  function ouvre(id) {
    var p = P.filter(function (x) { return String(x.id) === String(id); })[0]; if (!p) return; var t = nature(p), porte = B.filter(function (b) { return themes(b).map(VZ.plat).indexOf(VZ.plat(p.theme)) >= 0; })[0];
    var O = ordre.map(String).indexOf(String(p.id)) >= 0 ? ordre.map(String) : P.map(function (x) { return String(x.id); }), i = O.indexOf(String(p.id)), n = O.length, r = String(p.resume || '').trim(), d = String(p.description || '').trim();
    var corps = VZ.reperes([['Horizon', p.annee], ['Avancement', p.statut], ['Budget', VZ.euros(p.budget)], ['Périmètre', p.perimetre], ['Partenaires', p.partenaires]])
      + (p.soustitre || r ? '<p class="fort">' + VZ.texte(p.soustitre && VZ.plat(p.soustitre) !== VZ.plat(r) ? p.soustitre + (r ? '. ' + r : '') : r) + '</p>' : '') + (d && VZ.plat(d) !== VZ.plat(r) ? VZ.riche(d) : '') + VZ.mesures(p.chiffres)
      + (p.idee_force ? '<blockquote>' + VZ.texte(p.idee_force) + '</blockquote>' : '') + VZ.partie('Les enjeux', p.enjeux) + VZ.partie('Les axes d’action', p.axes_action) + VZ.partie('Les actions', p.actions) + VZ.partie('Les étapes', p.phases) + VZ.partie('En détail', p.details) + VZ.partie('Les bénéfices attendus', p.benefices) + VZ.partie('Les indicateurs de suivi', p.indicateurs)
      + (p.vision ? '<blockquote>' + VZ.texte(p.vision) + '</blockquote>' : '') + (p.slogan && p.slogan !== p.vision ? '<p class="devise">' + VZ.texte(p.slogan) + '</p>' : '') + VZ.vignettes([{ src: p.image, titre: t.t }]);
    var f = VZ.fiche({ couleur: 'nuit', surtitre: p.theme.replace('/', ', ') + ', ' + t.n.charAt(0).toLowerCase() + t.n.slice(1), titre: t.t, corps: (corps.replace(/<[^>]+>/g, '').length > 30 ? corps : corps + '<p>Le texte détaillé de cette fiche sera complété prochainement.</p>') + VZ.questionne(t.t), precedent: n > 1 ? function () { ouvre(O[(i - 1 + n) % n]); } : null, suivant: n > 1 ? function () { ouvre(O[(i + 1) % n]); } : null });
    if (porte) f.style.setProperty('--c', porte.dataset.couleur);
  }
  function adresse(defile) {
    var h = location.hash.slice(1), m; try { h = decodeURIComponent(h.replace(/\+/g, ' ')); } catch (e) {} if (!h) return false;
    if ((m = /^fiche=(.+)$/.exec(h))) { var p = P.filter(function (x) { return String(x.id) === m[1]; })[0]; if (p) { B.some(function (b) { if (themes(b).map(VZ.plat).indexOf(VZ.plat(p.theme)) >= 0) { choisit(b); return true; } }); ouvre(p.id); return true; } return false; }
    m = /^(?:theme|pour)=(.+)$/.exec(h); if (!m) return false; var t = VZ.plat(m[1]); t = ALIAS[t] || t;
    return B.some(function (b) { if (b.dataset.porte === t || themes(b).map(VZ.plat).indexOf(t) >= 0) { choisit(b, t, defile); return true; } });
  }
  B.forEach(function (b) {
    $('button', b).addEventListener('click', function () { choisit(b, null, true); history.replaceState(null, '', '#pour=' + b.dataset.porte); });
    if (window.matchMedia('(hover:hover)').matches) { b.addEventListener('mouseenter', function () { montre(b); }); b.parentNode.addEventListener('mouseleave', function () { montre($('#cherche').value ? null : choisie); }); }
  });
  zone.addEventListener('click', function (e) { var c = e.target.closest('.pacte'); if (c) ouvre(c.dataset.id); });
  var m; $('#cherche').addEventListener('input', function () { var q = this.value; clearTimeout(m); m = setTimeout(function () { cherche(q); }, 180); });
  $('#hasard').addEventListener('click', function () { if (P.length) ouvre(P[Math.floor(Math.random() * P.length)].id); });
  window.addEventListener('hashchange', function () { adresse(true); });
  VZ.charge('projets.json').then(function (d) {
    P = (Array.isArray(d) ? d : d.projets || []).filter(function (p) { return p.titre && p.theme && p.statut !== 'En veille'; });
    var T = {}; P.forEach(function (p) { T[p.theme] = 1; }); VZ.compte($('#n-engagements'), P.length); $('#n-themes').textContent = Object.keys(T).length;
    var connus = [].concat.apply([], B.map(themes)).map(VZ.plat), autres = Object.keys(T).filter(function (t) { return connus.indexOf(VZ.plat(t)) < 0; }); if (autres.length) B[1].dataset.themes += '|' + autres.join('|'); // un thème ajouté dans l'administration reste visible
    B.forEach(function (b) { $('.num', b).textContent = de(b).length; }); if (!adresse(true)) choisit(B[0]);
  }).catch(function () { zone.innerHTML = '<p class="vide">Les engagements ne sont pas disponibles pour le moment. Rechargez la page dans un instant.</p>'; });
})();
