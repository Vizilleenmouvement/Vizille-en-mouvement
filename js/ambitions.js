/* Nos ambitions : pour chaque thème, le bilan face au projet. Données : actions.json et projets.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, A = [], P = [], choix = $('#choix'), ici = 0;
  var T = [
    { b: ['Culture'], p: ['Culture', 'Animations de proximité'], n: 'Culture et animations' },
    { b: ['Environnement', 'Plan Climat'], p: ['Transition écologique'], n: 'Transition écologique' },
    { b: ['Mobilités'], p: ['Mobilités'], n: 'Mobilités' },
    { b: ['Tranquillité publique'], p: ['Tranquillité publique'], n: 'Tranquillité publique' },
    { b: ['Enfance'], p: ['Enfance/Jeunesse'], n: 'Enfance et jeunesse' },
    { b: ['Solidarité'], p: ['Solidarités', 'Action sociale'], n: 'Solidarités et action sociale' },
    { b: ['Santé'], p: ['Santé'], n: 'Santé' },
    { b: ['Travaux'], p: ['Travaux'], n: 'Travaux et infrastructures' },
    { b: ['Urbanisme'], p: ['Urbanisme'], n: 'Urbanisme et revitalisation' },
    { b: ['Patrimoine'], p: ['Patrimoine'], n: 'Patrimoine' },
    { b: ['Économie'], p: ['Économie'], n: 'Économie et commerce' },
    { b: ['Concertation Citoyenne'], p: ['Concertation citoyenne', 'Gouvernance'], n: 'Concertation citoyenne' },
    { b: ['Sport'], p: [], n: 'Sport', c: 'Soutien constant aux clubs, conventions associatives reconduites. Maintien des équipements (piscine, gymnases, stades). Poursuite des événements sportifs emblématiques : Semi-marathon, Cyclosportive Claveyrolat, La Viziclette.' },
    { b: ['Intercommunalité'], p: ['Métropole'], n: 'Métropole et intercommunalité', c: 'Un rapport du Sénat (sept. 2025) pointe un sentiment de dépossession des maires face aux intercommunalités. Vizille défend une Métropole partenaire, pas tutrice. Les décisions de proximité restent à Vizille : commerces, écoles, sécurité, cadre de vie.' },
    { b: ['Finance'], p: [], n: 'Finances communales', c: 'Poursuite de la renégociation DEXIA et désensibilisation de l’emprunt structuré. Maintien d’une capacité d’autofinancement permettant d’investir sans alourdir la dette.' },
    { b: ['Administration'], p: [], n: 'Administration et services', c: 'Modernisation continue : dématérialisation des procédures, accessibilité numérique, suivi des commissions municipales. Gestion des ressources humaines et des marchés publics.' },
    { b: ['Jumelages'], p: ['Jumelages'], n: 'Jumelages' }
  ];
  function sansRang(t) { t = VZ.titre(t).replace(/^(?:Objectif|Axe|Engagement)\s*\d*\s*[-—–:]\s*/i, ''); return t.charAt(0).toUpperCase() + t.slice(1); }
  function de(L, N) { N = N.map(VZ.plat); return L.filter(function (x) { return N.indexOf(VZ.plat(x.theme)) >= 0; }); }
  function quatre(L) { return L.filter(function (a) { return !/^(Vœu|Voeu|Motion)/i.test(a.titre); }).sort(function (a, b) { return (b.importance || 0) - (a.importance || 0); }).slice(0, 5); }
  function volet(e, annees, titre, L, page, unite, theme, texte) {
    var n = L.length; e.hidden = !n && !texte;
    e.innerHTML = '<p class="annees">' + annees + '</p><h2>' + titre + '</h2>' + (n ? '<p class="compte"><b>' + n + '</b><span>' + unite + (n > 1 ? 's' : '') + '</span></p><ul>' + quatre(L).map(function (x) { return '<li><a href="' + page + '#fiche=' + encodeURIComponent(x.id) + '"><span>' + VZ.texte(sansRang(x.titre)) + '</span>' + VZ.FL + '</a></li>'; }).join('') + '</ul><a class="fleche tout" href="' + page + '#theme=' + encodeURIComponent(theme) + '">' + (n > 5 ? 'Voir les ' + n + ' ' + unite + 's' : 'Ouvrir le thème') + ' ' + VZ.FL + '</a>' : '<p class="orientation">' + VZ.texte(texte) + '</p>');
    var b = $('.compte b', e); if (b && !VZ.calme) { var t0 = performance.now(); (function pas(t) { var k = Math.min(1, (t - t0) / 600); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1 && b.isConnected) requestAnimationFrame(pas); })(t0); }
  }
  function montre(i, focus) {
    ici = (i + T.length) % T.length; var t = T[ici], a = de(A, t.b), p = de(P, t.p);
    volet($('#fait'), '2020-2026', 'Ce que nous avons fait', a, 'bilan.html', 'action', (a[0] || {}).theme || t.b[0]); volet($('#ferons'), '2026-2032', 'Ce que nous ferons', p, 'projet.html', 'engagement', t.p[0] || '', t.c || '');
    var c = $('#contexte'); c.hidden = !(p.length && t.c); c.textContent = VZ.typo(t.c || ''); $('#face').classList.toggle('un', $('#fait').hidden || $('#ferons').hidden);
    $$('button', choix).forEach(function (b, k) { var o = k === ici; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; if (o) { if (focus) b.focus(); if (choix.scrollWidth > choix.clientWidth + 4) choix.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); } });
  }
  choix.addEventListener('keydown', function (e) { var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); montre(ici + d, true); } });
  choix.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { montre(+b.dataset.i); history.replaceState(null, '', '#theme=' + encodeURIComponent(T[ici].n)); } });
  Promise.all([VZ.charge('actions.json'), VZ.charge('projets.json')]).then(function (d) {
    A = d[0].filter(function (a) { return !a.suspendu; }); P = d[1].filter(function (p) { return p.statut !== 'En veille'; }); $('#n-actions').textContent = A.length; $('#n-projets').textContent = P.length;
    T = T.filter(function (t) { return de(A, t.b).length || de(P, t.p).length || t.c; });
    choix.innerHTML = T.map(function (t, i) { return '<button type="button" role="tab" data-i="' + i + '">' + VZ.texte(t.n) + '</button>'; }).join('');
    var m = /^#theme=(.+)$/.exec(decodeURIComponent(location.hash || '')), k = 0; if (m) T.some(function (t, i) { if (VZ.plat(t.n) === VZ.plat(m[1]) || t.b.concat(t.p).some(function (x) { return VZ.plat(x) === VZ.plat(m[1]); })) { k = i; return true; } }); montre(k);
  }).catch(function () { $('#fait').innerHTML = '<p>Les données ne sont pas disponibles pour le moment.</p>'; });
})();
