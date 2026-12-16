/* Participer : envoi du message, questions déjà posées et coordonnées. Données : faq.json et config.json. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, f = $('#question-form'), r = $('#retour'), b = $('button[type=submit]', f), P = new URLSearchParams(location.search);
  function choisit(v) { $$('input[name=subject]', f).forEach(function (i) { if (i.value === v) i.checked = true; }); }
  if (P.get('sujet')) { f.elements.message.value = 'À propos de « ' + P.get('sujet') + ' » : '; } if (P.get('nature')) choisit(P.get('nature'));
  function dit(t, ok) { r.textContent = t; r.className = ok ? 'ok' : 'non'; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (VZ.sansEnvoi) return dit(VZ.sansEnvoi, true); b.disabled = true; dit('Envoi en cours…', true);
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (x) { if (!x.ok) throw 0; f.reset(); dit('Votre message a bien été envoyé. Nous vous répondrons prochainement.', true); }).catch(function () { r.className = 'non'; r.innerHTML = 'L’envoi n’a pas abouti. Votre message est conservé : réessayez, ou écrivez à <a href="mailto:contact@vizilleenmouvement.fr">contact@vizilleenmouvement.fr</a>.'; }).then(function () { b.disabled = false; });
  });
  VZ.charge('faq.json').then(function (L) {
    L = L.filter(function (q) { return q.question; }).sort(function (a, c) { return String(c.date || '').localeCompare(String(a.date || '')); }); if (!L.length) return; var R = L.filter(function (q) { return String(q.reponse || '').trim(); }), S = L.filter(function (q) { return R.indexOf(q) < 0; });
    function qui(q) { return [q.pseudo, q.categorie, VZ.date(q.date)].filter(Boolean).map(function (x) { return VZ.texte(x); }).join(', '); }
    $('#faq').innerHTML = R.map(function (q, i) { return '<details class="echange"' + (i ? '' : ' open') + '><summary><span>' + VZ.texte(VZ.titre(String(q.question).split('\n')[0])) + '<small>' + qui(q) + '</small></span></summary><div class="replique"><div>' + (String(q.question).split('\n').length > 1 ? VZ.riche(String(q.question).split('\n').slice(1).join('\n')) : '') + '</div><div class="reponse">' + VZ.riche(q.reponse) + '</div></div></details>'; }).join('') + (S.length ? '<h3 class="nom-theme">Paroles de Vizillois</h3><div class="grille j">' + S.map(function (q) { return '<blockquote class="mot"><p>' + VZ.texte(q.question) + '</p><footer>' + (qui(q) || 'Un habitant de Vizille') + '</footer></blockquote>'; }).join('') + '</div>' : ''); $('#echanges').hidden = false;
  }).catch(function () {});
  VZ.charge('config.json').then(function (c) { if (c.email) { $('#courriel').textContent = c.email; $('#courriel').href = 'mailto:' + c.email; } if (c.permanences) $('#permanences').textContent = VZ.typo(c.permanences); if (c.telephone) $('#adresse').textContent += ', ' + c.telephone; }).catch(function () {});
})();
