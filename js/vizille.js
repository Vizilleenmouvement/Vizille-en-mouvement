/* Vizille en mouvement : outils communs à toutes les pages (décembre 2026).
   Les textes viennent des mêmes fichiers de données qu'avant : articles.json, projets.json, actions.json… */
(function () {
  'use strict';
  var W = window, D = document, VZ = W.VZ = {};
  VZ.$ = function (s, r) { return (r || D).querySelector(s); };
  VZ.$$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  VZ.FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"></path><path d="M13 5.5 19.5 12 13 18.5"></path></svg>';
  VZ.fleche = function (t) { return '<span class="fleche">' + t + ' ' + VZ.FL + '</span>'; };
  VZ.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // Pas de tiret long au milieu d'une phrase : deux-points devant un intitulé, rien devant « et », virgule ailleurs (les textes enregistrés ne changent pas)
  VZ.tirets = function (t) {
    return String(t == null ? '' : t).replace(/(^|\n|<(?:p|li|div|td|th|h\d|br)\b[^>]*>)\s*[—–]\s+/g, '$1')
      .replace(/([.!?…:;,])[ \u00A0\u202F]+—[ \u00A0\u202F]+/g, '$1 ')
      .replace(/[ \u00A0\u202F]+[—–][ \u00A0\u202F]+([^—–.!?:;()\n<>]{3,90}?)[ \u00A0\u202F]+[—–][ \u00A0\u202F]+(?=(?:et|ou|ni|mais)\b)/g, ' ($1) ').replace(/[ \u00A0\u202F]+[—–](?=,)/g, '')
      .replace(/(\d)[ \u00A0\u202F]+[—–][ \u00A0\u202F]+(?=\d)/g, '$1 à ')
      .replace(/[ \u00A0\u202F]+[—–][ \u00A0\u202F]+(?=(?:et|ou|ni|mais)\b)/g, ' ')
      .replace(/[ \u00A0\u202F]+[—–][ \u00A0\u202F]+(?=(?:<[^>]+>)*[A-ZÀ-Ý0-9«"“])/g, ' : ')
      .replace(/[ \u00A0\u202F]+[—–](?=[ \u00A0\u202F\n]|$)/g, ',');
  };
  // Espaces insécables de la typographie française
  VZ.typo = function (t) { return VZ.tirets(t).replace(/ ([:;?!»€%])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (?=\d{3}\b)/g, '$1 '); };
  // Textes repris de Facebook : les lettres « décorées » redeviennent de vraies lettres, les pictogrammes de tête disparaissent
  VZ.lettres = function (t) { return String(t || '').replace(/[\u{1D400}-\u{1D7FF}]/gu, function (c) { return c.normalize('NFKD'); }).normalize('NFC').replace(/￼/g, ''); };
  VZ.titre = function (t) { return VZ.lettres(t).replace(/(?:\p{Extended_Pictographic}|\u{FE0F}|\u{200D}|[\u{1F1E6}-\u{1F1FF}])+/gu, ' ').replace(/\s+/g, ' ').trim(); };
  VZ.texte = function (t) { return VZ.esc(VZ.typo(t)); };
  VZ.plat = function (s) { return VZ.lettres(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  VZ.jour = function (d) { if (!d) return null; var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d); return m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(d); };
  VZ.date = function (d) { var j = VZ.jour(d); if (!j || isNaN(j)) return ''; var t = j.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); return t.replace(/^1 /, '1er '); };
  VZ.charge = function (f) { return fetch(f + '?v=' + Math.floor(Date.now() / 60000)).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }); };
  VZ.pluriel = function (n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); };
  VZ.calme = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  VZ.versElement = function (e, marge) { if (e) W.scrollTo({ top: e.getBoundingClientRect().top + W.scrollY - (marge == null ? 92 : marge), behavior: VZ.calme ? 'auto' : 'smooth' }); };

  /* ---------- en-tête et menu ---------- */
  function entete() {
    var t = VZ.$('.tete'), m = VZ.$('.menu'); if (!t || !m) return;
    function ferme() { t.classList.remove('ouvert'); m.setAttribute('aria-expanded', 'false'); m.textContent = 'Menu'; D.documentElement.style.overflow = ''; }
    m.addEventListener('click', function () { var o = !t.classList.contains('ouvert'); if (!o) return ferme(); t.classList.add('ouvert'); m.setAttribute('aria-expanded', 'true'); m.textContent = 'Fermer'; D.documentElement.style.overflow = 'hidden'; });
    VZ.$$('.onglets a').forEach(function (a) { a.addEventListener('click', ferme); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && t.classList.contains('ouvert')) { ferme(); m.focus(); } });
    W.addEventListener('resize', function () { if (W.innerWidth > 1180) ferme(); });
    if (VZ.$('.belvedere')) return; // l'accueil gère lui-même son en-tête pendant la plongée
    var seuil = function () { t.classList.toggle('collee', W.scrollY > 40); }; W.addEventListener('scroll', seuil, { passive: true }); seuil();
  }

  /* ---------- bandeau d'information réglé dans l'administration ---------- */
  function bandeau() {
    var b = VZ.$('#bandeau'); if (!b) return;
    function pose(t, u) { t = VZ.titre(t); b.innerHTML = u ? '<a class="bandeau" href="' + VZ.esc(u) + '">' + VZ.texte(t) + '</a>' : '<p class="bandeau">' + VZ.texte(t) + '</p>'; }
    VZ.charge('page-sections.json').then(function (c) {
      var i = c && c.bandeau, e = c && c.evenement, S = (c && c.sections) || {}; if (i && i.visible && i.texte) pose(i.texte, i.lien); else annonce();
      [['actualites', '#une'], ['themes', '#priorites'], ['equipe_preview', '#equipe'], ['rejoindre', '#participer']].forEach(function (x) { if (S[x[0]] && S[x[0]].visible === false) { var s = VZ.$(x[1]); if (s) s.hidden = true; } });
      var z = VZ.$('#evenement'); if (z && e && e.visible && e.titre) { z.hidden = false; z.innerHTML = '<div class="large"><div class="manchette c-abricot' + (e.photo ? '' : ' seule') + '">' + (e.photo ? '<div class="vue"><img src="' + VZ.esc(e.photo) + '" alt=""></div>' : '') + '<div class="texte"><p class="sur">' + VZ.texte(e.surtitre || '') + '</p><h2>' + VZ.texte(VZ.titre(e.titre)) + '</h2><p>' + VZ.texte(e.texte || '') + '</p>' + (e.detail ? '<p>' + VZ.texte(e.detail) + '</p>' : '') + '<div class="bas">' + (e.lien_principal ? '<a class="bouton" href="' + VZ.esc(e.lien_principal) + '">' + VZ.texte(e.texte_lien_principal || 'En savoir plus') + '</a>' : '') + (e.lien_secondaire ? '<a class="fleche" href="' + VZ.esc(e.lien_secondaire) + '">' + VZ.texte(e.texte_lien_secondaire || 'Voir aussi') + ' ' + VZ.FL + '</a>' : '') + '</div></div></div></div>'; }
    }).catch(annonce);
    // Annonces datées de l'administration : la plus importante parmi celles du moment
    function annonce() { VZ.charge('news.json').then(function (L) { var j = new Date(), d = j.getFullYear() + '-' + ('0' + (j.getMonth() + 1)).slice(-2) + '-' + ('0' + j.getDate()).slice(-2); L = (L || []).filter(function (n) { return n.actif !== false && n.texte && (!n.dateDebut || n.dateDebut <= d) && (!n.dateFin || n.dateFin >= d); }).sort(function (x, y) { return (y.priorite ? 1 : 0) - (x.priorite ? 1 : 0) || String(y.dateDebut || '').localeCompare(String(x.dateDebut || '')); }); if (L[0]) pose(L[0].texte, L[0].lien); }).catch(function () {}); }
  }

  /* ---------- le geste « retour » du téléphone ferme d'abord la fiche ou la photo ouverte ---------- */
  var pile = [], muet = 0;
  VZ.empile = function (d) { if (pile.indexOf(d) >= 0) return; pile.push(d); try { history.pushState({ vz: pile.length }, ''); } catch (e) { pile.pop(); } };
  VZ.depile = function (d) { var i = pile.indexOf(d); if (i < 0) return; pile.splice(i, 1); if (d._parRetour) { d._parRetour = false; return; } muet++; history.back(); };
  W.addEventListener('popstate', function (e) { if (muet) { muet--; e.stopImmediatePropagation(); return; } var d = pile[pile.length - 1]; if (d) { d._parRetour = true; d.close(); e.stopImmediatePropagation(); } });

  /* ---------- fiche : panneau latéral commun (engagements, actions, élus) ---------- */
  var fiche = null;
  VZ.fiche = function (o) {
    var racine = VZ.$('.vz');
    if (!fiche) {
      fiche = D.createElement('dialog'); fiche.className = 'fiche'; racine.appendChild(fiche);
      fiche.addEventListener('click', function (e) { if (e.target === fiche) fiche.close(); });
      fiche.addEventListener('close', function () { D.documentElement.style.overflow = ''; VZ.depile(fiche); if (fiche._apres) { var f = fiche._apres; fiche._apres = null; f(); } });
      fiche.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' && fiche._suivant) fiche._suivant(); if (e.key === 'ArrowLeft' && fiche._precedent) fiche._precedent(); });
    }
    fiche.className = 'fiche c-' + (o.couleur || 'framboise'); fiche.setAttribute('aria-label', o.titre);
    fiche.innerHTML = '<button class="fermer" type="button">Fermer</button><header><p>' + VZ.texte(o.surtitre || '') + '</p><h2>' + VZ.texte(o.titre) + '</h2></header><div class="dedans">' + o.corps + '</div>' + (o.precedent || o.suivant ? '<nav><button class="bouton" type="button" data-v="p">Précédent</button><button class="bouton" type="button" data-v="s">Suivant</button></nav>' : '');
    fiche._suivant = o.suivant; fiche._precedent = o.precedent; fiche._apres = o.apres;
    VZ.$('.fermer', fiche).addEventListener('click', function () { fiche.close(); });
    VZ.$$('nav button', fiche).forEach(function (b) { b.addEventListener('click', b.dataset.v === 'p' ? o.precedent : o.suivant); });
    VZ.$$('.vignettes button', fiche).forEach(function (b, i) { b.addEventListener('click', function () { VZ.photos(VZ.$$('.vignettes img', fiche).map(function (x) { return { src: x.getAttribute('src'), titre: x.alt }; }), i); }); });
    if (!fiche.open) { fiche.showModal(); D.documentElement.style.overflow = 'hidden'; VZ.empile(fiche); }
    fiche.scrollTop = 0; return fiche;
  };
  VZ.fermeFiche = function () { if (fiche && fiche.open) { fiche._apres = null; fiche.close(); } };

  /* ---------- textes des fiches : gras, listes et intertitres saisis en texte simple ---------- */
  VZ.enLigne = function (t) { return VZ.texte(VZ.lettres(t)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '').replace(/(https?:\/\/[^\s<]+[^\s<.,;)])/g, '<a href="$1">$1</a>'); };
  VZ.riche = function (t) {
    var r = '', puces = []; function vide() { if (puces.length) { r += '<ul>' + puces.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; puces = []; } }
    VZ.tirets(String(t || '').replace(/\r/g, '')).split('\n').forEach(function (l) {
      l = l.trim(); if (!l || /^-{3,}$/.test(l)) return vide(); var p = /^(?:[•▪◦·*-]|→|➜|\d{1,2}[.)])\s+(.+)$/.exec(l); if (p) return puces.push(VZ.enLigne(p[1])); vide();
      var h = /^(?:#{1,4}\s*|\*\*)([^*]{3,110})(?:\*\*)?\s*:?$/.exec(l); r += h ? '<h4>' + VZ.texte(h[1].replace(/\s*:$/, '')) + '</h4>' : '<p>' + VZ.enLigne(l) + '</p>';
    }); vide(); return r;
  };
  VZ.partie = function (titre, x) {
    var h = ''; if (Array.isArray(x)) { x = x.filter(Boolean); if (x.length) h = '<ul>' + x.map(function (i) { return '<li>' + VZ.enLigne(String(i).replace(/^[•-]\s*/, '')) + '</li>'; }).join('') + '</ul>'; }
    else if (x) { var m = String(x).split(/\s+•\s+/); h = m.length > 2 && !/\n/.test(x) ? '<ul>' + m.map(function (i) { return '<li>' + VZ.enLigne(i.replace(/^•\s*/, '')) + '</li>'; }).join('') + '</ul>' : VZ.riche(x); }
    return h ? '<section><h3>' + titre + '</h3>' + h + '</section>' : '';
  };
  VZ.mesures = function (L) { L = (L || []).filter(function (c) { return c && c.valeur; }); return L.length ? '<ul class="mesures">' + L.map(function (c) { var v = String(c.valeur); return '<li><b' + (v.length > 9 ? ' class="long"' : '') + '>' + VZ.texte(v) + '</b><span>' + VZ.texte(c.label || '') + '</span></li>'; }).join('') + '</ul>' : ''; };
  VZ.dateCourte = function (d) { d = String(d || '').trim(); var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d), iso = m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; return iso ? VZ.date(iso) : VZ.typo(d); };

  /* ---------- visionneuse de photos ---------- */
  var vue = null;
  VZ.photos = function (liste, i) {
    if (!vue) { vue = D.createElement('dialog'); vue.className = 'visionneuse'; vue.setAttribute('aria-label', 'Photographies'); VZ.$('.vz').appendChild(vue); vue.addEventListener('close', function () { VZ.depile(vue); if (!(fiche && fiche.open)) D.documentElement.style.overflow = ''; }); }
    var n = liste.length;
    vue.innerHTML = '<img alt=""><button class="fermer" type="button">Fermer</button><div class="pied-vue"><p aria-live="polite"></p>' + (n > 1 ? '<button class="rond gauche" type="button" aria-label="Photo précédente">' + VZ.FL + '</button><button class="rond droite" type="button" aria-label="Photo suivante">' + VZ.FL + '</button>' : '') + '</div>';
    function montre(k) { i = (k + n) % n; var p = liste[i], g = VZ.$('img', vue); g.src = p.src; g.alt = p.titre || ''; VZ.$('p', vue).textContent = (p.titre || '') + (n > 1 ? (p.titre ? ' ' : '') + '(' + (i + 1) + ' sur ' + n + ')' : ''); }
    VZ.$('.fermer', vue).addEventListener('click', function () { vue.close(); });
    if (n > 1) { VZ.$('.gauche', vue).addEventListener('click', function () { montre(i - 1); }); VZ.$('.droite', vue).addEventListener('click', function () { montre(i + 1); }); }
    vue.onkeydown = function (e) { if (n > 1 && e.key === 'ArrowLeft') { e.stopPropagation(); montre(i - 1); } if (n > 1 && e.key === 'ArrowRight') { e.stopPropagation(); montre(i + 1); } };
    vue.onclick = function (e) { if (e.target === vue) vue.close(); };
    var x0 = null; vue.ontouchstart = function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }; vue.ontouchend = function (e) { if (x0 == null || n < 2) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) montre(i + (d < 0 ? 1 : -1)); x0 = null; };
    montre(i || 0); vue.showModal(); D.documentElement.style.overflow = 'hidden'; VZ.empile(vue);
  };

  /* ---------- actualités : couleur par rubrique, carte, grand chiffre tiré du titre ---------- */
  var COUL = { 'Info': 'framboise', 'Communiqué': 'nuit', 'Événement': 'abricot', 'Réunion de quartier': 'pre', 'Action': 'ciel', 'Projet': 'abricot', 'Bilan': 'pre', 'Presse': 'ciel' };
  VZ.couleurArticle = function (a) { return COUL[a.categorie] || 'framboise'; };
  VZ.lienArticle = function (a) { return 'blog.html?article=' + encodeURIComponent(a.id); };
  VZ.imageArticle = function (a) { return a.image || (a.images && a.images[0]) || ''; };
  VZ.dateArticle = function (a) { return a.a_preciser ? 'Date à préciser' : VZ.date(a.date); };
  VZ.grandChiffre = function (t) { var m = /(\d[\d\s  ]*)\s?(€|%)/.exec(t); return m ? VZ.typo(m[1].trim() + ' ' + m[2]) : ''; };
  VZ.texteSeul = function (h) { var d = new DOMParser().parseFromString(String(h || ''), 'text/html'); return (d.body.textContent || '').replace(/\[prix-carburants\]/g, '').replace(/\s+/g, ' ').trim(); };
  VZ.tri = function (L) { return L.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); }); };
  // Une information dont la date limite est passée, ou un rendez-vous déjà tenu, ne reste pas « à la une »
  var MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
  VZ.dateLimite = function (a) {
    var lignes = String(a.contenu || '').split('\n'), r = null;
    lignes.forEach(function (l) { var p = VZ.plat(VZ.texteSeul(l)); if (!/jusqu|avant le|date limite|limite|cloture/.test(p)) return; var m = /(\d{1,2})(?:er)?\s+(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?:\s+(\d{4}))?/.exec(p); if (m) { var an = m[3] ? +m[3] : (VZ.jour(a.date) || new Date()).getFullYear(), d = new Date(an, MOIS.indexOf(m[2]), +m[1], 23, 59); if (!r || d > r) r = d; } });
    return r;
  };
  VZ.perime = function (a) { var l = VZ.dateLimite(a), m = new Date(); if (l && l < m) return true; if (a.categorie === 'Événement' || a.categorie === 'Réunion de quartier') { var j = VZ.jour(a.date); return !!j && m - j > 86400000 * 1.5; } return false; };
  // Mention portée sur les images de synthèse : nom de fichier terminé par « -ia », ou image connue
  VZ.mention = function (src) { return /[-_]ia\.\w+$/i.test(src || '') || /cadeaux-commercants/.test(src || '') ? 'Image générée par IA' : ''; };
  // Rangées toujours pleines : largeur de chaque carte sur une grille de six colonnes
  VZ.rangs = function (n) { var r = [], i; if (n === 1) return [6]; if (n % 3 === 1) r = [3, 3, 3, 3]; else if (n % 3 === 2) r = [3, 3]; for (i = r.length; i < n; i++) r.push(2); return r; };
  VZ.justifie = function (cartes) { var r = VZ.rangs(cartes.length); return '<div class="grille j">' + cartes.map(function (c, i) { return c.replace(/^<(\w+) class="/, '<$1 style="--s:' + r[i] + '" class="' + (r[i] === 6 ? 'seul ' : '')); }).join('') + '</div>'; };
  VZ.carteArticle = function (a) {
    var t = VZ.titre(a.titre), im = VZ.imageArticle(a), c = VZ.couleurArticle(a), g = im ? '' : VZ.grandChiffre(t);
    return '<a class="actu c-' + c + (im ? '' : ' pleine') + '" href="' + VZ.lienArticle(a) + '" data-article="' + VZ.esc(a.id) + '">'
      + (im ? '<div class="vue"><img loading="lazy" src="' + VZ.esc(im) + '" alt=""></div>' : '')
      + '<div class="texte">' + (g ? '<b class="geant">' + g + '</b>' : '') + '<h3>' + VZ.texte(t) + '</h3><p class="bas">' + (a.categorie ? '<span class="cat">' + VZ.esc(a.categorie) + '</span>' : '') + '<time datetime="' + VZ.esc(String(a.date || '').slice(0, 10)) + '">' + VZ.dateArticle(a) + '</time></p></div></a>';
  };
  // Une photographie peut être recadrée ; un visuel composé (aplats, texte) doit rester entier : il est reconnu à ses surfaces unies
  VZ.juge = function (img) {
    function vu() {
      try {
        if (!img.naturalWidth) return; var n = 60, c = D.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; x.drawImage(img, img.naturalWidth * .04, img.naturalHeight * .04, img.naturalWidth * .92, img.naturalHeight * .92, 0, 0, n, n);
        var d = x.getImageData(0, 0, n, n).data, u = 0, t = 0; for (var i = 0; i < n * n; i++) { if (i % n === n - 1) continue; var k = i * 4; t++; if (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11 > 42 && Math.abs(d[k] - d[k + 4]) + Math.abs(d[k + 1] - d[k + 5]) + Math.abs(d[k + 2] - d[k + 6]) < 7) u++; }
        var b = img.parentElement.getBoundingClientRect(), r = (img.naturalWidth / img.naturalHeight) / (b.width / Math.max(1, b.height)); if (u / t > .5 && (r > 1.06 || r < .94)) img.parentElement.classList.add('visuel');
      } catch (e) {}
    }
    if (img.complete) vu(); else img.addEventListener('load', vu, { once: true });
  };
  VZ.compte = function (e, fin) {
    if (!e) return; if (VZ.calme || !('IntersectionObserver' in W)) { e.textContent = fin; return; }
    e.textContent = fin; var vu = false, o = new IntersectionObserver(function (x) { if (!x[0].isIntersecting || vu) return; vu = true; o.disconnect(); var t0 = performance.now(); (function pas(t) { var k = Math.min(1, (t - t0) / 1100); e.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); })(t0); }, { threshold: .4 }); o.observe(e);
  };
  /* ---------- élus : nom et portrait (vignette légère, photo d'origine en secours) ---------- */
  VZ.nomElu = function (c) { var n = String(c.nom || ''); if (n.length > 2 && n === n.toUpperCase()) n = n.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }); return ((c.prenom ? c.prenom + ' ' : '') + n).trim(); };
  VZ.fonction = function (c) {
    var r = String(c.role || '').replace(/\s+/g, ' ').trim(), d = String(c.delegation || '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim(); if (/^maire\b/i.test(d)) return d;
    r = r ? r.charAt(0).toUpperCase() + r.slice(1).toLowerCase() : ''; if (!r || !d) return r || d; return /^(à|au|aux|en charge|chargée?|pour)\b/i.test(d) || /^à /i.test(d) ? r + ' ' + d : r + ', ' + d.charAt(0).toLowerCase() + d.slice(1);
  };
  VZ.portrait = function (c, differe) {
    if (!c.photo) return ''; var f = String(c.photo).split('/').pop().replace(/\.[a-z]+$/i, '') + '.webp';
    return '<img ' + (differe === false ? '' : 'loading="lazy" ') + 'src="images/refonte/portraits/' + encodeURI(f) + '" alt="' + (differe === 'alt' ? VZ.esc(VZ.nomElu(c)) : '') + '" data-origine="' + VZ.esc(c.photo) + '" onerror="if(this.dataset.origine){this.src=this.dataset.origine;this.dataset.origine=\'\'}">';
  };
  // Une image introuvable laisse place à une carte de texte
  D.addEventListener('error', function (e) {
    var i = e.target; if (!i || i.tagName !== 'IMG' || i.dataset.origine) return; var c = i.closest('.actu,.manchette,.a-une,.fiche-image,.vignettes button'); if (!c) return;
    var v = i.closest('.vue,.image'); if (v) v.remove(); if (c.matches('.actu')) c.classList.add('pleine'); else if (c.matches('.manchette,.a-une')) c.classList.add('seule'); else c.remove();
  }, true);
  entete(); bandeau();
})();
