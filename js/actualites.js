/* Actualités : la liste classée par mois et la lecture d'un article (blog.html?article=…). Données : articles.json. */
(function () {
  'use strict';
  var W = window, D = document, VZ = W.VZ, $ = VZ.$, $$ = VZ.$$, SITE = 'https://vizilleenmouvement.fr';
  var L = [], rubrique = '', liste = $('#vue-liste'), lecture = $('#vue-article'), titrePage = D.title, position = 0;
  var enteteListe = $('.tete', liste);

  /* ---------- la liste ---------- */
  function rubriques() {
    var n = {}; L.forEach(function (a) { if (a.categorie) n[a.categorie] = (n[a.categorie] || 0) + 1; });
    var R = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; });
    $('#rubriques').innerHTML = ['<button class="puce" type="button" data-r="" aria-pressed="' + (!rubrique) + '">Toutes <small>' + L.length + '</small></button>'].concat(R.map(function (r) { return '<button class="puce" type="button" data-r="' + VZ.esc(r) + '" aria-pressed="' + (rubrique === r) + '">' + VZ.esc(r) + ' <small>' + n[r] + '</small></button>'; })).join('');
  }
  function affiche() {
    var q = VZ.plat($('#cherche').value).trim(), mots = q ? q.split(/\s+/) : [];
    var S = L.filter(function (a) { if (rubrique && a.categorie !== rubrique) return false; if (!mots.length) return true; var f = a._foin || (a._foin = VZ.plat(a.titre + ' ' + VZ.texteSeul(a.extrait) + ' ' + VZ.texteSeul(a.contenu))); return mots.every(function (m) { return f.indexOf(m) >= 0; }); });
    var m = $('#manchette'), une = !rubrique && !mots.length ? S[0] : null;
    m.innerHTML = une ? manchette(une) : ''; if (une) S = S.slice(1);
    var G = [], par = {}; S.forEach(function (a) { var j = VZ.jour(a.date) || new Date(0), c = j.getFullYear() * 100 + j.getMonth(); if (!par[c]) { par[c] = { j: j, A: [] }; G.push(par[c]); } par[c].A.push(a); });
    $('#mois').innerHTML = G.length ? G.map(function (g) { var t = g.j.toLocaleDateString('fr-FR', { month: 'long' }); return '<section class="mois"><h2>' + t.charAt(0).toUpperCase() + t.slice(1) + '<small>' + g.j.getFullYear() + '</small></h2>' + VZ.justifie(g.A.map(VZ.carteArticle)) + '</section>'; }).join('') : '<p class="vide">Aucune actualité ne correspond. Essayez un autre mot ou une autre rubrique.</p>';
    $$('.actu img, .manchette img', liste).forEach(VZ.juge);
  }
  function manchette(a) {
    var im = VZ.imageArticle(a), e = VZ.texteSeul(a.extrait);
    return '<a class="manchette c-' + VZ.couleurArticle(a) + '" href="' + VZ.lienArticle(a) + '" data-article="' + VZ.esc(a.id) + '">' + (im ? '<div class="vue"><img src="' + VZ.esc(im) + '" alt=""></div>' : '') + '<div class="texte"><h2>' + VZ.texte(VZ.titre(a.titre)) + '</h2><p>' + VZ.texte(e) + '</p><div class="bas"><time datetime="' + VZ.esc(String(a.date).slice(0, 10)) + '">' + VZ.dateArticle(a) + '</time>' + VZ.fleche('Lire l’article') + '</div></div></a>';
  }

  /* ---------- le texte d'un article ---------- */
  var CARB = '[prix-carburants]';
  // Les textes sont saisis dans l'administration : lignes simples, balises courantes ou blocs complets (tableau, vidéo, image)
  function paragraphes(t) {
    var re = /<(iframe|embed|video|blockquote|div|figure|table|ul|ol|h2|h3|h4|p)\b[^>]*>[\s\S]*?<\/\1>|<(?:embed|img|hr)[^>]*\/?>/gi, out = '', i = 0, m;
    function lignes(x) {
      var r = '', puces = [];
      function vide() { if (puces.length) { r += '<ul>' + puces.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; puces = []; } }
      var T = x.split('\n').map(function (l) { return VZ.lettres(l).trim(); }).filter(Boolean);
      T.forEach(function (l, i) {
         var p = /^(?:[•▪️◾▫️➡️👉✅✔️🔹🔸➜→·-]|\*)\uFE0F?\s+(.*)$/u.exec(l);
        if (p && p[1]) return puces.push(p[1]); vide();
        var s = /^(?:<strong>|<b>)([^<]{3,90})(?:<\/strong>|<\/b>)\s*:?$/i.exec(l); var inter = !s && i && l.length < 84 && /^[A-ZÀ-Ý«]/.test(l) && !/[.!?…,;»]$/.test(l) && !/[<@]|https?:/.test(l) && (T[i + 1] || '').length > 130;
        r += s ? '<h2>' + s[1].replace(/\s*:$/, '') + '</h2>' : inter ? '<h3>' + l.replace(/\s*:$/, '') + '</h3>' : '<p>' + l + '</p>';
      }); vide(); return r;
    }
    while ((m = re.exec(t)) !== null) { out += lignes(t.slice(i, m.index)); out += /^<iframe/i.test(m[0]) ? '<div class="cadre-video">' + m[0] + '</div>' : /^<table/i.test(m[0]) ? '<div class="tableau">' + m[0] + '</div>' : m[0]; i = m.index + m[0].length; }
    return out + lignes(t.slice(i));
  }
  // Répartition sur toute la largeur : un seul bloc pour un texte court, un bloc par partie pour un texte long
  function repartit(h, premier) {
    var d = new DOMParser().parseFromString('<body>' + h, 'text/html').body, total = d.textContent.length, court = total < 3200, out = [], cur = null, n = 0;
    function large(e) { return /^(TABLE|IFRAME|DIV|FIGURE|VIDEO|IMG|EMBED)$/.test(e.tagName); }
    VZ.$$('img', d).forEach(function (i) { i.loading = 'lazy'; i.removeAttribute('width'); i.removeAttribute('height'); }); VZ.$$('script', d).forEach(function (x) { x.remove(); });
    Array.prototype.slice.call(d.children).forEach(function (e, i) {
      if (large(e)) { out.push('<div class="bloc entier">' + e.outerHTML + '</div>'); cur = null; return; }
      var tt = e.tagName === 'H2'; if (!cur || (!court && (tt || n > 2200))) { cur = { t: '', h: '', l: 0 }; out.push(cur); n = 0; if (tt && !court) { cur.t = e.outerHTML; return; } }
      if (premier && !i && e.tagName === 'P' && e.textContent.length > 60 && e.textContent.length < 430) e.className = 'debut'; n += e.textContent.length; cur.l += e.textContent.length; cur.h += e.outerHTML;
    });
    return out.map(function (b) { return typeof b === 'string' ? b : '<div class="bloc' + (b.l > 420 ? ' deux' : '') + '">' + b.t + '<div class="cols">' + b.h + '</div></div>'; }).join('');
  }
  function typoHtml(h) { return VZ.tirets(h).replace(/(^|>)([^<]+)/g, function (m, a, t) { return a + VZ.typo(t); }); }
  // « Infos pratiques » : les lignes qui suivent ce titre deviennent un encadré
  function decoupe(t) {
    t = String(t || ''); var m = /(^|\n)\s*(?:<strong>|<b>)?\s*Infos? pratiques?\s*:?\s*(?:<\/strong>|<\/b>)?\s*:?\s*\n/i.exec(t); if (!m) return { avant: t, infos: [], apres: '' };
    var r = t.slice(m.index + m[0].length).split('\n'), infos = [], k = 0; for (; k < r.length; k++) { var l = r[k].trim(); if (!l) { if (infos.length) break; continue; } infos.push(l); }
    return { avant: t.slice(0, m.index), infos: infos, apres: r.slice(k).join('\n') };
  }
  var ETIQ = { '📅': 'Date', '🗓': 'Date', '🕐': 'Horaire', '⏰': 'Horaire', '🕒': 'Horaire', '📍': 'Lieu', '👥': 'Public', 'ℹ': 'À savoir', '✉': 'Contact', '📧': 'Contact', '📞': 'Téléphone', '☎': 'Téléphone', '💶': 'Tarif', '💰': 'Tarif', '🎟': 'Entrée', '⏳': 'Durée', '🔗': 'Lien', '👉': 'À faire', '🚗': 'Accès', '🚌': 'Accès', '♿': 'Accessibilité' };
  function encadre(a, I) {
    if (!I.length) return ''; var bouton = null, cases = [];
    I.forEach(function (l) {
      var li = /<a\s[^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(l); if (li && !bouton) { bouton = { u: li[1], t: VZ.texteSeul(li[2]) || 'En savoir plus' }; if (!VZ.texteSeul(l.replace(li[0], '')).replace(/[^\p{L}\p{N}]+/gu, '')) return; }
      var e = /^\s*((?:\p{Extended_Pictographic})\uFE0F?)\s*/u.exec(l), c = e ? l.slice(e[0].length) : l.replace(/^[•·-]\s*/, ''), n = e ? ETIQ[e[1].replace(/\uFE0F/g, '')] || '' : '', d = /^([^:<]{2,28})\s:\s*([\s\S]+)$/.exec(c); if (d) { n = d[1]; c = d[2].charAt(0).toUpperCase() + d[2].slice(1); }
      cases.push('<div>' + (n ? '<b>' + VZ.texte(n) + '</b>' : '') + '<span>' + typoHtml(c) + '</span></div>');
    });
    var f = VZ.dateLimite(a), reste = '', j = f ? Math.ceil((f - new Date()) / 86400000) : null; if (j != null) reste = j < 1 ? 'La date limite est passée.' : j === 1 ? 'Dernier jour aujourd’hui.' : 'Encore ' + (j - 1) + ' jour' + (j > 2 ? 's' : '') + '.';
    return '<section class="pratique"><h2>Infos pratiques</h2><div class="cases">' + cases.join('') + '</div>' + (bouton || reste ? '<p class="ligne-pratique">' + (bouton ? '<a class="bouton" href="' + VZ.esc(bouton.u) + '">' + VZ.texte(bouton.t) + '</a>' : '') + (reste ? '<strong>' + reste + '</strong>' : '') + '</p>' : '') + '</section>';
  }
  function video(u) { var m = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : ''; }

  /* ---------- la page d'un article ---------- */
  function lire(a, sansHistorique) {
    var t = VZ.titre(a.titre), im = VZ.imageArticle(a), c = VZ.couleurArticle(a), clair = c === 'abricot' || c === 'pre' || c === 'ciel', P = decoupe(a.contenu), ext = VZ.texteSeul(a.extrait), debut = VZ.texteSeul(a.contenu).slice(0, 50), photos = (a.images && a.images.length ? a.images : im ? [im] : []);
    var chapeau = ext && ext.slice(0, 50) !== debut ? VZ.lettres(ext).replace(/\s*(\.\.\.|…)$/, '…') : '', url = a.slug ? SITE + '/articles/' + a.slug + '.html' : SITE + '/blog.html?article=' + a.id;
    var k = P.avant.indexOf(CARB), texte = k < 0 ? paragraphes(P.avant) : paragraphes(P.avant.slice(0, k)) + '<div class="direct dans-article"><h2>Prix des carburants à Vizille, en direct</h2><div id="carburants-article"><p class="source">Chargement des prix…</p></div></div>' + paragraphes(P.avant.slice(k + CARB.length).split(CARB).join('')), suite = P.apres.trim() ? paragraphes(P.apres) : '';
    var v = video(a.youtube);
    var autres = VZ.tri(L.filter(function (x) { return x !== a && x.titre; })).sort(function (x, y) { return (y.categorie === a.categorie ? 1 : 0) - (x.categorie === a.categorie ? 1 : 0); }).slice(0, 3), e = encodeURIComponent;
    lecture.innerHTML = '<section class="a-une c-' + c + (im ? '' : ' seule') + '"><div class="titre"><p class="fil">' + (a.categorie ? '<span>' + VZ.esc(a.categorie) + '</span>' : '') + '<time datetime="' + VZ.esc(String(a.date || '').slice(0, 10)) + '">' + VZ.dateArticle(a) + '</time></p><h1>' + VZ.texte(t) + '</h1>' + (chapeau ? '<p class="chapeau">' + VZ.texte(chapeau) + '</p>' : '') + (a.auteur || a.source ? '<p class="signature">' + VZ.texte([a.auteur ? 'Par ' + a.auteur : '', a.source ? 'Source : ' + a.source : ''].filter(Boolean).join(', ')) + '</p>' : '') + '</div>' + (im ? '<button class="image" type="button" aria-label="Agrandir l’image"><img class="flou" src="' + VZ.esc(im) + '" alt=""><img class="nette" src="' + VZ.esc(im) + '" alt="">' + (VZ.mention(im) ? '<span class="ia">' + VZ.mention(im) + '</span>' : '') + '</button>' : '') + '</section>'
      + '<main class="a-corps">' + $('.profil', liste).outerHTML + '<div class="large">' + (texte.trim() ? '<div class="prose">' + typoHtml(repartit(texte, true)) + '</div>' : '') + encadre(a, P.infos) + (suite ? '<div class="prose">' + typoHtml(repartit(suite)) + '</div>' : '')
      + (v ? '<p class="video-lien"><a class="bouton" href="https://www.youtube.com/watch?v=' + v + '">Regarder la vidéo sur YouTube</a></p>' : '')
      + (photos.length > 1 ? '<section class="galerie"><h2>En images</h2><div class="defile">' + photos.map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-label="Agrandir la photo ' + (i + 1) + '"><img loading="lazy" src="' + VZ.esc(s) + '" alt=""></button>'; }).join('') + '</div></section>' : '')
      + '<div class="partage"><div class="suite"><p>Faites circuler cet article</p><p class="suivre">Une question sur ce sujet ? <a href="participation.html">Écrivez à l’équipe municipale</a>.</p></div><a class="bouton fb" href="https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '">Facebook</a><a class="bouton" href="https://wa.me/?text=' + e(t + ' ' + url) + '">WhatsApp</a><a class="bouton" href="mailto:?subject=' + e(t) + '&body=' + e(t + '\n\n' + url) + '">Par courriel</a><button class="bouton copie" type="button">Copier le lien</button></div></div></main>'
      + '<section class="aussi"><div class="large"><div class="entete"><h2>À lire aussi</h2><a class="fleche retour" href="blog.html">Toutes les actualités ' + VZ.FL + '</a></div><div class="grille">' + autres.map(VZ.carteArticle).join('') + '</div></div></section>';
    var tete = enteteListe; tete.classList.add('blanche'); lecture.insertBefore(tete, lecture.firstChild);
    if (liste.hidden === false) position = W.scrollY; liste.hidden = true; lecture.hidden = false; D.title = t + ' | Vizille en mouvement';
    if (!sansHistorique) history.pushState({ article: a.id }, '', 'blog.html?article=' + encodeURIComponent(a.id));
    W.scrollTo({ top: 0, behavior: 'instant' });
    var P2 = photos.map(function (s) { return { src: s, titre: t }; }), gi = $('.a-une .image', lecture); if (gi) gi.addEventListener('click', function () { VZ.photos(P2, Math.max(0, photos.indexOf(im))); });
    $$('.galerie button', lecture).forEach(function (x) { x.addEventListener('click', function () { VZ.photos(P2, +x.dataset.i); }); });
    $$('.a-une .nette, .actu img', lecture).forEach(VZ.juge);
    if ($('#carburants-article')) VZ.carburants($('#carburants-article'));
    var cp = $('.copie', lecture); cp.addEventListener('click', function () { var ok = function (m) { cp.textContent = m; setTimeout(function () { cp.textContent = 'Copier le lien'; }, 1800); }; try { navigator.clipboard.writeText(url).then(function () { ok('Lien copié'); }, function () { W.prompt ? ok(url) : 0; }); } catch (x) { ok(url); } });
  }
  function retour() { if (lecture.hidden) return; liste.hidden = false; lecture.hidden = true; enteteListe.classList.remove('blanche'); var f = $('.fronton', liste); f.insertBefore(enteteListe, f.firstChild); lecture.innerHTML = ''; D.title = titrePage; W.scrollTo({ top: position, behavior: 'instant' }); }
  function trouve(id) { return L.filter(function (a) { return String(a.id) === String(id); })[0]; }

  D.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; var l = e.target.closest('a[data-article]'); if (l) { var a = trouve(l.dataset.article); if (a) { e.preventDefault(); lire(a); } return; }
    if (e.target.closest('.retour')) { e.preventDefault(); history.pushState({}, '', 'blog.html'); retour(); }
  });
  W.addEventListener('popstate', function () { var id = new URLSearchParams(location.search).get('article'), a = id && trouve(id); if (a) lire(a, true); else retour(); });
  $('#rubriques').addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; rubrique = b.dataset.r; rubriques(); affiche(); });
  var mn; $('#cherche').addEventListener('input', function () { clearTimeout(mn); mn = setTimeout(affiche, 160); });

  VZ.charge('articles.json').then(function (d) {
    L = VZ.tri(Array.isArray(d) ? d : d.articles || []).filter(function (a) { return a.titre; }); rubriques(); affiche();
    var id = new URLSearchParams(location.search).get('article'), a = id && trouve(id); if (a) lire(a, true);
  }).catch(function () { $('#mois').innerHTML = '<p class="vide">Les actualités ne sont pas disponibles pour le moment. Rechargez la page dans un instant.</p>'; });
})();
