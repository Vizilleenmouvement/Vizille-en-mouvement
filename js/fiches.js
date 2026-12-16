/* Cartes et fiches communes au projet et au bilan. */
(function () {
  'use strict';
  var VZ = window.VZ, EUR = new Intl.NumberFormat('fr-FR');
  VZ.repere = function (n, v) { return v ? '<div class="repere"><b>' + VZ.texte(n) + '</b><span>' + VZ.texte(v) + '</span></div>' : ''; };
  VZ.reperes = function (L) { var h = L.map(function (x) { return VZ.repere(x[0], x[1]); }).join(''); return h ? '<div class="reperes">' + h + '</div>' : ''; };
  VZ.euros = function (n) { n = +n; if (!(n > 0)) return ''; return n >= 1e6 ? EUR.format(Math.round(n / 1e5) / 10) + ' million' + (n >= 2e6 ? 's' : '') + ' d’euros' : EUR.format(n) + ' €'; };
  VZ.vignettes = function (L) { var vus = {}; L = L.filter(function (x) { return x.src && !vus[x.src] && (vus[x.src] = 1); }); return L.length ? '<div class="vignettes">' + L.map(function (x) { return '<button type="button"><img loading="lazy" src="' + VZ.esc(x.src) + '" alt="' + VZ.esc(VZ.titre(x.titre || '')) + '"></button>'; }).join('') + '</div>' : ''; };
  VZ.dates = function (L) { L = (L || []).filter(function (x) { return x && x.evenement; }); return L.length ? '<section><h3>Chronologie</h3><ol class="dates">' + L.map(function (x) { return '<li><b>' + VZ.esc(VZ.dateCourte(x.date)) + '</b><span>' + VZ.enLigne(x.evenement) + '</span></li>'; }).join('') + '</ol></section>' : ''; };
  VZ.questionne = function (t) { return '<p class="demande"><a class="bouton" href="participation.html?sujet=' + encodeURIComponent(t) + '">Poser une question sur ce sujet</a></p>'; };
  VZ.foin = function (o, champs) { return o._f || (o._f = VZ.plat(champs.map(function (k) { var v = o[k]; return Array.isArray(v) ? v.map(function (x) { return typeof x === 'object' ? Object.values(x).join(' ') : x; }).join(' ') : v || ''; }).join(' '))); };
  VZ.filtreMots = function (L, q, champs) { var M = VZ.plat(q).trim().split(/\s+/).filter(Boolean); return M.length ? L.filter(function (o) { var f = VZ.foin(o, champs); return M.every(function (m) { return f.indexOf(m) >= 0; }); }) : L; };
  VZ.court = function (t, n) { t = VZ.texteSeul(String(t || '').replace(/\*\*/g, '').replace(/\n+/g, ' ')); if (t.length <= n) return t; t = t.slice(0, n); return t.slice(0, t.lastIndexOf(' ')).replace(/[\s,;:(]+$/, '') + '…'; };
})();
