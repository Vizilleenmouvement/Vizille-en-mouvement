/* Le bilan 2020-2026 : carreaux proportionnels au nombre d'actions, recherche et fiches. Données : actions.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, A = [], T = [], zone = $('#actions'), boite = $('#carreaux'), theme = null, etat = '', sous = '', ordre = [], R = 'images/refonte/';
  var LOOK = { 'Culture': ['culture', '#178ba0'], 'Environnement': ['cadre', '#6f9a12'], 'Sport': ['sport', '#1c83ab'], 'Travaux': ['travaux', '#b06d00'], 'Solidarité': ['solidarite', '#d9620f'], 'Enfance': ['', '#cc0c5c'], 'Tranquillité publique': ['tranquillite', '#2a7fcb'], 'Mobilités': ['mobilites', '#c40b74'], 'Plan Climat': ['', '#93c01f', 1], 'Concertation Citoyenne': ['decider', '#d81b42'], 'Patrimoine': ['patrimoine', '#8a6a3a'], 'Urbanisme': ['', '#0a1c2b'], 'Santé': ['sante', '#d81b42'], 'Finance': ['', '#f2a51f', 1], 'Intercommunalité': ['', '#36b4dc', 1], 'Administration': ['', '#0a1c2b'], 'Jumelages': ['jumelages', '#c40b74'], 'Personnel': ['', '#93c01f', 1], 'Économie': ['economie', '#1f9064'] };
  var CHAMPS = ['titre', 'theme', 'sous_categorie', 'resume', 'description', 'details', 'annee', 'chiffres'], ETATS = ['Réalisé', 'En cours', 'Décidé', 'Programmé', 'Objectif'], MOT = { 'Réalisé': 'Réalisées', 'En cours': 'En cours', 'Décidé': 'Décidées', 'Programmé': 'Programmées', 'Objectif': 'Objectifs' };
  function look(t) { return LOOK[t] || ['', '#0a1c2b']; }
  function encre(t) { return look(t)[2] ? '#0a1c2b' : look(t)[1]; } // couleur lisible sur fond clair

  /* ---------- carreaux : rangement par surfaces ---------- */
  function range(L, x, y, w, h, out) { // L trié du plus grand au plus petit
    var S = L.reduce(function (s, t) { return s + t.p; }, 0); if (!L.length) return; if (L.length === 1) { out.push({ t: L[0], x: x, y: y, w: w, h: h }); return; }
    var cote = Math.min(w, h), k = 1, pire = Infinity;
    for (; k <= L.length; k++) { var s = L.slice(0, k).reduce(function (a, t) { return a + t.p; }, 0), e = (s / S) * (w * h) / cote, m = 0; for (var i = 0; i < k; i++) { var l = (L[i].p / s) * cote, r = Math.max(l / e, e / l); if (r > m) m = r; } if (m > pire) { k--; break; } pire = m; } if (k > L.length) k = L.length;
    var tas = L.slice(0, k), som = tas.reduce(function (a, t) { return a + t.p; }, 0), ep = (som / S) * (w * h) / cote, pos = 0;
    tas.forEach(function (t) { var l = (t.p / som) * cote; out.push(w >= h ? { t: t, x: x, y: y + pos, w: ep, h: l } : { t: t, x: x + pos, y: y, w: l, h: ep }); pos += l; });
    if (w >= h) range(L.slice(k), x + ep, y, w - ep, h, out); else range(L.slice(k), x, y + ep, w, h - ep, out);
  }
  function dessine() {
    var w = boite.clientWidth, petit = w < 640, h = petit ? w * 2.5 : Math.min(760, w * .56), out = []; boite.style.height = h + 'px';
    range(T.map(function (t) { return { nom: t.nom, n: t.n, p: Math.pow(t.n + (petit ? 5 : 3), petit ? .8 : .92) }; }).sort(function (a, b) { return b.p - a.p; }), 0, 0, w, h, out);
    boite.innerHTML = out.map(function (o) { var l = look(o.t.nom); return '<button class="carreau' + (l[0] ? ' photo' : '') + (l[2] ? ' fonce' : '') + '" type="button" data-t="' + VZ.esc(o.t.nom) + '" aria-pressed="' + (theme === o.t.nom) + '" style="left:' + (o.x / w * 100) + '%;top:' + (o.y / h * 100) + '%;width:' + (o.w / w * 100) + '%;height:' + (o.h / h * 100) + '%"><span style="background:' + l[1] + '">' + (l[0] ? '<img src="' + R + l[0] + '-duo.webp" alt="">' : '') + '<b>' + o.t.n + '</b><em>' + VZ.texte(o.t.nom.charAt(0) + o.t.nom.slice(1).replace('Citoyenne', 'citoyenne').replace('Climat', 'climat')) + '</em></span></button>'; }).join('');
  }

  /* ---------- liste ---------- */
  function annee(a) { return /^\d{4}/.test(a.annee || '') ? String(a.annee).slice(0, 4) : ''; }
  function image(a) { var i = a.image || (a.images && a.images[0] && (a.images[0].url || a.images[0])) || ''; return i; }
  function carte(a, avecTheme) {
    var im = a._im, t = VZ.titre(a.titre), r = VZ.court(a.resume || a.description, 130);
    return '<button class="fait' + (im ? ' illustre' : '') + '" type="button" data-id="' + VZ.esc(a.id) + '"' + (avecTheme ? ' data-c="' + encre(a.theme) + '"' : '') + '>' + (im ? '<span class="vue"><img loading="lazy" src="' + VZ.esc(im) + '" alt=""' + (/veillee-belledonne/.test(im) ? ' style="object-position:50% 8%"' : '') + '></span>' : annee(a) ? '<span class="an" aria-hidden="true">' + annee(a) + '</span>' : '') + '<span class="corps-carte"><span class="nature">' + (avecTheme ? VZ.texte(a.theme) + ' ' : '') + (im && annee(a) ? annee(a) + ' ' : '') + (a.statut && a.statut !== 'Réalisé' ? '<i>' + VZ.esc(a.statut) + '</i>' : '') + '</span><b>' + VZ.texte(t) + '</b>' + (r && VZ.plat(r) !== VZ.plat(t) ? '<span class="res">' + VZ.texte(r) + '</span>' : '') + '</span></button>';
  }
  function liste() {
    var q = $('#cherche').value.trim(), base = q ? VZ.filtreMots(A, q, CHAMPS) : A.filter(function (a) { return a.theme === theme; });
    $('#etats').innerHTML = [['', 'Toutes', base.length]].concat(ETATS.map(function (e) { return [e, MOT[e], base.filter(function (a) { return a.statut === e; }).length]; })).filter(function (x) { return x[2]; }).map(function (x) { return '<button class="puce" type="button" data-e="' + x[0] + '" aria-pressed="' + (etat === x[0]) + '">' + x[1] + ' <small>' + x[2] + '</small></button>'; }).join('');
    var L = base.filter(function (a) { return !etat || a.statut === etat; }); zone.style.setProperty('--c', q ? '#cc0c5c' : encre(theme));
    $$('.carreau', boite).forEach(function (c) { c.setAttribute('aria-pressed', !q && c.dataset.t === theme); }); boite.classList.toggle('choisi', !q && !!theme);
    var G = [], par = {}; L.forEach(function (a) { var k = q ? '' : a.sous_categorie || 'Autres'; if (!par[k]) { par[k] = []; G.push(k); } par[k].push(a); });
    G.sort(function (a, b) { return (a === 'Autres' ? 1 : 0) - (b === 'Autres' ? 1 : 0) || (/^Axe/.test(a) ? a.localeCompare(b) : par[b].length - par[a].length); });
    var vues = {}; G.forEach(function (k) { par[k].forEach(function (a) { var i = image(a); a._im = i && !vues[i] && !/culture-vizille/.test(i) ? (vues[i] = 1, i) : ''; }); }); // une même photo n'illustre qu'une carte, l'affiche récapitulative reste dans les fiches
    G.forEach(function (k) { par[k].sort(function (a, b) { return (b._im ? 1 : 0) - (a._im ? 1 : 0) || (b.importance || 0) - (a.importance || 0) || String(annee(b)).localeCompare(annee(a)); }); }); ordre = [].concat.apply([], G.map(function (k) { return par[k].map(function (a) { return String(a.id); }); }));
    var n = base.length, f = base.filter(function (a) { return a.statut === 'Réalisé'; }).length, titre = q ? (n ? VZ.pluriel(n, 'action') : 'Aucune action') : VZ.texte(theme.replace('Citoyenne', 'citoyenne').replace('Climat', 'climat'));
    zone.innerHTML = '<div class="entete"><h2>' + titre + '</h2><p>' + (q ? (n ? 'pour ' : 'ne correspond à ') + '« ' + VZ.esc(q) + ' »' : '<strong>' + VZ.pluriel(n, 'action') + '</strong>' + (f === n ? ', ' + (n > 1 ? 'toutes réalisées' : 'réalisée') : ', dont ' + VZ.pluriel(f, 'réalisée'))) + '</p></div>'
      + (L.length ? G.map(function (k) { return '<section class="theme">' + (q || G.length < 2 ? '' : '<h3 class="nom-theme">' + VZ.texte(k === 'Autres' ? 'Autres actions' : k.replace(/^Axe (\d) - /, 'Axe $1 : ')) + '<small>' + par[k].length + '</small></h3>') + VZ.justifie(par[k].map(function (a) { return carte(a, !!q); })) + '</section>'; }).join('') : '<p class="vide">Essayez un mot plus court ou choisissez un thème ci-dessus.</p>');
    $$('.fait[data-c]', zone).forEach(function (b) { b.style.setProperty('--c', b.dataset.c); }); $$('.fait .vue img', zone).forEach(VZ.juge);
  }
  function choisit(t, defile) { theme = t; etat = ''; $('#cherche').value = ''; liste(); if (defile) VZ.versElement(zone, 190); }
  function periode(a) { var d = annee(a), f = String(a.annee_fin || ''); return !d ? '' : f && f !== d ? 'De ' + d + ' à ' + f : d; }
  function ouvre(id) {
    var a = A.filter(function (x) { return String(x.id) === String(id); })[0]; if (!a) return; var O = ordre.indexOf(String(id)) >= 0 ? ordre : A.map(function (x) { return String(x.id); }), i = O.indexOf(String(id)), n = O.length, r = String(a.resume || '').trim(), d = String(a.description || '').trim(), V = (a.images || []).map(function (x) { return typeof x === 'string' ? { src: x } : { src: x.url, titre: x.legende }; }); if (a.image) V.push({ src: a.image, titre: a.titre });
    var corps = VZ.vignettes(V) + VZ.reperes([['Période', periode(a)], ['Avancement', a.statut], ['Montant', VZ.euros(a.budget)]]) + (r ? '<p class="fort">' + VZ.enLigne(r) + '</p>' : '') + (d && VZ.plat(d) !== VZ.plat(r) ? VZ.riche(d) : '') + VZ.mesures(a.chiffres) + VZ.partie('En détail', a.details) + VZ.dates(a.chronologie);
    var S = (a.sources || []).map(function (s) { return [s.ref, s.desc].filter(Boolean).join(', '); }).filter(Boolean), K = (a.lien_source || []).filter(function (s) { return s && /^https?:|\.pdf$|^[\w/-]+\.\w+$/.test(s.url || ''); });
    if (S.length || K.length) corps += '<section class="sources"><h3>Sources</h3>' + (K.length ? '<p class="liens">' + K.map(function (s) { return '<a href="' + VZ.esc(s.url) + '">' + VZ.texte(s.label || s.type || 'Consulter') + '</a>'; }).join('') + '</p>' : '') + (S.length ? '<p class="refs">' + VZ.texte(S.join(' ; ')) + '</p>' : '') + '</section>';
    var f = VZ.fiche({ couleur: 'nuit', surtitre: a.theme.replace('Citoyenne', 'citoyenne').replace('Climat', 'climat') + (a.sous_categorie && a.sous_categorie !== 'Autres' ? ', ' + a.sous_categorie.replace(/^Axe (\d) - /, 'axe $1 : ') : ''), titre: VZ.titre(a.titre), corps: corps + VZ.questionne(VZ.titre(a.titre)), precedent: n > 1 ? function () { ouvre(O[(i - 1 + n) % n]); } : null, suivant: n > 1 ? function () { ouvre(O[(i + 1) % n]); } : null });
    f.style.setProperty('--c', encre(a.theme));
  }
  function adresse(defile) {
    var h = location.hash.slice(1), m; try { h = decodeURIComponent(h.replace(/\+/g, ' ')); } catch (e) {} if ((m = /^fiche=(.+)$/.exec(h))) { var a = A.filter(function (x) { return String(x.id) === m[1]; })[0]; if (a) { choisit(a.theme); ouvre(a.id); return true; } }
    if ((m = /^theme=(.+)$/.exec(h))) { var t = T.filter(function (x) { return VZ.plat(x.nom) === VZ.plat(m[1]); })[0]; if (t) { choisit(t.nom, defile); return true; } } return false;
  }
  boite.addEventListener('click', function (e) { var c = e.target.closest('.carreau'); if (c) { choisit(c.dataset.t, true); history.replaceState(null, '', '#theme=' + encodeURIComponent(c.dataset.t)); } });
  $('#etats').addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (b) { etat = b.dataset.e; liste(); } });
  zone.addEventListener('click', function (e) { var c = e.target.closest('.fait'); if (c) ouvre(c.dataset.id); });
  var m; $('#cherche').addEventListener('input', function () { clearTimeout(m); m = setTimeout(function () { etat = ''; liste(); }, 180); });
  window.addEventListener('hashchange', function () { adresse(true); }); var l0 = 0; window.addEventListener('resize', function () { if (A.length && Math.abs(boite.clientWidth - l0) > 8) { l0 = boite.clientWidth; dessine(); } });
  VZ.charge('actions.json').then(function (d) {
    A = (Array.isArray(d) ? d : d.actions || []).filter(function (a) { return a.titre && a.theme && !a.suspendu; }); var n = {}; A.forEach(function (a) { n[a.theme] = (n[a.theme] || 0) + 1; }); T = Object.keys(n).map(function (k) { return { nom: k, n: n[k] }; }).sort(function (a, b) { return b.n - a.n; });
    VZ.compte($('#n-total'), A.length); $('#n-realise').textContent = A.filter(function (a) { return a.statut === 'Réalisé'; }).length; $('#n-themes').textContent = T.length; l0 = boite.clientWidth; dessine(); if (!adresse(true)) choisit(T[0].nom);
  }).catch(function () { boite.innerHTML = '<p class="vide">Le bilan n’est pas disponible pour le moment. Rechargez la page dans un instant.</p>'; });
})();
