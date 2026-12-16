/* Médias : mur de photos par album, vidéos, presse et documents. Données : medias.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, M = {}, mur = $('#mur'), vues = [], O = $$('.grands-onglets button'), album = null;
  function onglet(id, garde) { O.forEach(function (b) { var o = b.getAttribute('aria-controls') === id; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !o; }); if (!garde) history.replaceState(null, '', '#' + id); if (id === 'photos') range(); }
  O.forEach(function (b, i) { b.addEventListener('click', function () { onglet(b.getAttribute('aria-controls')); }); b.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { var n = O[(i + d + O.length) % O.length]; n.focus(); n.click(); } }); });

  /* ---------- mur de photos : des rangées toujours pleines ---------- */
  function range() {
    var L = vues.filter(function (v) { return v.r; }), W = mur.clientWidth, n = L.length; if (!n || !W) return; var g = W < 700 ? 8 : 14, H = W < 700 ? 210 : 350, som = L.reduce(function (s, v) { return s + v.r; }, 0), k = Math.max(1, Math.min(n, Math.round(som * H / W)));
    // partage en k rangées de largeurs aussi proches que possible
    var P = [0], i, j, t; for (i = 0; i < n; i++) P.push(P[i] + L[i].r); var m = [], c = []; for (i = 0; i <= n; i++) { m.push([]); c.push([]); m[i][1] = P[i]; } for (j = 1; j <= k; j++) { m[0][j] = 0; m[1][j] = P[1]; }
    for (i = 2; i <= n; i++) for (j = 2; j <= k; j++) { m[i][j] = Infinity; for (t = 1; t < i; t++) { var v = Math.max(m[t][j - 1], P[i] - P[t]); if (v < m[i][j]) { m[i][j] = v; c[i][j] = t; } } }
    var R = [], fin = n; for (j = k; j > 1 && fin > 1; j--) { var d = c[fin][j] == null ? 0 : c[fin][j]; R.unshift(L.slice(d, fin)); fin = d; } if (fin > 0) R.unshift(L.slice(0, fin));
    R.forEach(function (l) { if (!l.length) return; var s = l.reduce(function (a, v) { return a + v.r; }, 0), lib = W - g * (l.length - 1), h = Math.min(lib / s, window.innerHeight * .78), reste = lib; l.forEach(function (v, x) { var w = x === l.length - 1 ? reste : Math.floor(lib * v.r / s); reste -= w; v.e.style.width = w + 'px'; v.e.style.height = Math.round(h) + 'px'; }); });
    mur.style.gap = g + 'px';
  }
  function montre(a) {
    album = a; $$('#albums .puce').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.a === String(a.id)); }); $('#legende').textContent = VZ.typo(a.description || '') + (a.description && !/[.!?…]$/.test(a.description) ? '.' : '');
    mur.innerHTML = ''; vues = a.liste.map(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<img alt="' + VZ.esc(VZ.typo(VZ.titre(p.titre))) + '"><span>' + VZ.texte(VZ.titre(p.titre)) + '</span>'; var v = { e: b, p: p, r: 0 }, i = $('img', b); b.style.width = '0px'; mur.appendChild(b);
      i.onload = function () { v.r = i.naturalWidth / i.naturalHeight; range(); }; i.onerror = function () { b.remove(); vues = vues.filter(function (x) { return x !== v; }); range(); }; i.src = p.src; return v;
    });
  }
  mur.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) VZ.photos(vues.map(function (v) { return { src: v.p.src, titre: VZ.typo(VZ.titre(v.p.titre)) }; }), vues.map(function (v) { return v.e; }).indexOf(b)); });
  $('#albums').addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (b) M.albums.some(function (a) { if (String(a.id) === b.dataset.a) { montre(a); return true; } }); });
  var l0 = 0; window.addEventListener('resize', function () { if (mur.clientWidth !== l0) { l0 = mur.clientWidth; range(); } });

  /* ---------- vidéos, presse, documents ---------- */
  function videos(L) {
    $('#videos').innerHTML = L.length ? '<div class="lecteurs n' + Math.min(3, L.length) + '">' + L.map(function (v, i) { var yt = v.type !== 'facebook'; return '<article class="lecteur c-' + ['framboise', 'abricot', 'ciel', 'pre'][i % 4] + '"><button type="button" data-v="' + VZ.esc(v.videoId || v.id) + '" data-t="' + (yt ? 'yt' : 'fb') + '" aria-label="Regarder : ' + VZ.esc(VZ.titre(v.titre)) + '">' + (v.thumbnail || yt ? '<img src="' + VZ.esc(v.thumbnail || 'https://i.ytimg.com/vi/' + v.videoId + '/hqdefault.jpg') + '" alt="" onerror="this.remove()">' : '') + '<i><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.9.9 0 0 0 1.4.75l10-6.8a.9.9 0 0 0 0-1.5l-10-6.8A.9.9 0 0 0 8 5.2z"></path></svg></i></button><h3>' + VZ.texte(VZ.titre(v.titre)) + '</h3><p>' + VZ.date(v.date) + '</p></article>'; }).join('') + '</div>' : '<p class="vide">Aucune vidéo pour le moment.</p>';
  }
  $('#videos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (VZ.sansVideo) return VZ.sansVideo(b); var id = encodeURIComponent(b.dataset.v), f = document.createElement('iframe'); f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label'); f.src = b.dataset.t === 'fb' ? 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent('https://www.facebook.com/watch/?v=' + b.dataset.v) : 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0'; b.replaceWith(f); });
  function presse(L) {
    $('#presse').innerHTML = L.length ? L.map(function (p) { return '<article class="coupure">' + (p.image ? '<div class="vue"><img src="' + VZ.esc(p.image) + '" alt=""></div>' : '') + '<div><p class="sur">' + VZ.texte(p.source) + ', ' + VZ.date(p.date) + '</p><h3>' + VZ.texte(VZ.titre(p.titre)) + '</h3><p>' + VZ.texte(p.extrait || '') + '</p>' + (p.lien ? '<a class="bouton" href="' + VZ.esc(p.lien) + '">Lire l’article</a>' : '') + '</div></article>'; }).join('') : '<p class="vide">Aucun article pour le moment.</p>';
  }
  var PAGES = { 'documents/lettre-candidature-2026.pdf': 2 }; // documents déjà convertis en images, lisibles partout sans téléchargement
  function documents(L) {
    $('#documents').innerHTML = L.length ? L.map(function (d) {
      var n = PAGES[d.fichier], nom = String(d.fichier).split('/').pop().replace(/\.\w+$/, ''), im = /\.(jpe?g|png|webp|gif)$/i.test(d.fichier), V = ''; if (n) for (var k = 1; k <= n; k++) V += '<button type="button" data-page="' + (k - 1) + '" aria-label="Agrandir la page ' + k + '"><img loading="lazy" src="images/refonte/docs/' + nom + '-' + k + '.webp" alt="' + VZ.esc(VZ.titre(d.titre)) + ', page ' + k + '"></button>'; else if (im) V = '<button type="button" data-page="0"><img loading="lazy" src="' + VZ.esc(d.fichier) + '" alt="' + VZ.esc(d.titre) + '"></button>'; else V = '<iframe src="' + VZ.esc(d.fichier) + '" title="' + VZ.esc(d.titre) + '" loading="lazy"></iframe>';
      return '<article class="dossier" id="doc-' + VZ.esc(d.id) + '"><div class="entete"><h3>' + VZ.texte(VZ.titre(d.titre)) + '</h3><p>' + VZ.texte(d.description || '') + (d.date ? ', ' + VZ.date(d.date) : '') + '. <a href="' + VZ.esc(d.fichier) + '">Ouvrir le fichier' + (d.taille ? ' (' + VZ.typo(d.taille) + ')' : '') + '</a></p></div><div class="feuilles">' + V + '</div></article>';
    }).join('') : '<p class="vide">Aucun document pour le moment.</p>';
    $$('.dossier').forEach(function (x) { var B = $$('[data-page]', x), V = B.map(function (b) { return { src: $('img', b).getAttribute('src'), titre: $('img', b).alt }; }); B.forEach(function (b, i) { b.addEventListener('click', function () { VZ.photos(V, i); }); }); });
  }
  VZ.charge('medias.json').then(function (d) {
    M = d; var P = {}; (d.photos || []).forEach(function (p) { P[String(p.id)] = p; }); M.albums = (d.albums || []).map(function (a) { a.liste = (a.photos || []).map(function (i) { return P[String(i)]; }).filter(function (p) { return p && p.src && !/</.test(p.src); }); return a; }).filter(function (a) { return a.liste.length; });
    var N = { photos: M.albums.reduce(function (s, a) { return s + a.liste.length; }, 0), videos: (d.videos || []).length, presse: (d.presse || []).length, documents: (d.documents || []).length }; O.forEach(function (b) { var n = N[b.getAttribute('aria-controls')]; $('small', b).textContent = n; b.hidden = !n; });
    M.albums.sort(function (a, b) { return b.liste.length - a.liste.length; }); $('#albums').innerHTML = M.albums.map(function (a) { return '<button class="puce" type="button" data-a="' + VZ.esc(a.id) + '">' + VZ.texte(a.titre) + '</button>'; }).join('');
    videos(d.videos || []); presse(d.presse || []); documents(d.documents || []); if (M.albums[0]) montre(M.albums[0]);
    var doc = new URLSearchParams(location.search).get('doc'), h = location.hash.slice(1); if (doc) { onglet('documents', true); var e = document.getElementById('doc-' + doc); if (e) VZ.versElement(e, 110); } else if (N[h]) onglet(h, true);
  }).catch(function () { mur.innerHTML = '<p class="vide">Les photographies ne sont pas disponibles pour le moment.</p>'; });
})();
