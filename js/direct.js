/* Vizille en direct : prix des carburants (données officielles prix-carburants.gouv.fr) et prochains bus (Mobilités M). */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$;
  VZ.horloge = VZ.horloge || function () { return new Date(); };
  var ICI = { 38220001: ['Carrefour Market', 'RN91'], 38220002: ['TotalEnergies', 'Muzet'], 38220003: ['Intermarché', 'rue Ambroise Croizat'], 38130004: ['E.Leclerc', 'Comboire'], 38130005: ['E.Leclerc', 'Échirolles'] };
  var GRANDS = [['gazole', 'Gazole'], ['e10', 'SP95-E10'], ['sp98', 'SP98']], AUTRES = [['sp95', 'SP95'], ['e85', 'E85'], ['gplc', 'GPLc']];
  var API = 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records';
  function euro(p) { return (+p).toFixed(3).replace('.', ','); }
  function ville(v) { return String(v || '').toLowerCase().replace(/(^|[\s'-])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function court(d) { var j = new Date(d); return isNaN(j) ? '' : j.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er '); }
  function station(f, mini, ailleurs) {
    var n = ICI[f.id] || [ville(f.ville), String(f.adresse || '').toLowerCase()], dernier = ''; GRANDS.concat(AUTRES).forEach(function (c) { if (f[c[0] + '_prix'] && (f[c[0] + '_maj'] || '') > dernier) dernier = f[c[0] + '_maj']; });
    var plus = AUTRES.filter(function (c) { return f[c[0] + '_prix']; }).map(function (c) { return c[1] + ' ' + euro(f[c[0] + '_prix']); }).join(', ');
    return '<div class="station"><h3>' + VZ.esc(n[0]) + '<small>' + VZ.esc(n[1]) + (ailleurs && ICI[f.id] ? ', ' + VZ.esc(ville(f.ville)) : '') + (dernier ? ', prix du ' + court(dernier) : '') + (plus ? '<br>' + plus : '') + '</small></h3>'
      + GRANDS.map(function (c) { var p = f[c[0] + '_prix'], bas = p && mini[c[0]] === +p; return '<div class="prix' + (bas ? ' mini' : '') + (p ? '' : ' sans') + '"><span>' + c[1] + (bas ? '<i class="cache"> (prix le plus bas)</i>' : '') + '</span><b>' + (p ? euro(p) : (f[c[0] + '_rupture_type'] === 'temporaire' ? 'Rupture' : 'Absent')) + '</b></div>'; }).join('') + '</div>';
  }
  VZ.carburants = function (boite) {
    if (!boite) return; var ou = "geom'POINT(5.766 45.084)'";
    return fetch(API + '?where=' + encodeURIComponent('within_distance(geom,' + ou + ',5km)') + '&limit=30&order_by=' + encodeURIComponent('distance(geom,' + ou + ')')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var L = (d.results || []).filter(function (f) { return GRANDS.concat(AUTRES).some(function (c) { return f[c[0] + '_prix']; }); }); if (!L.length) throw 0;
      var viz = L.filter(function (f) { return f.cp === '38220'; }), alt = L.filter(function (f) { return f.cp !== '38220'; }).slice(0, 6);
      if (!viz.length) { viz = alt; alt = []; }
      var mini = {}; GRANDS.forEach(function (c) { var v = viz.map(function (f) { return +f[c[0] + '_prix'] || 99; }); mini[c[0]] = Math.min.apply(null, v); });
      viz.sort(function (a, b) { return (+a.gazole_prix || 99) - (+b.gazole_prix || 99); });
      boite.innerHTML = '<div class="stations">' + viz.map(function (f) { return station(f, mini); }).join('') + '</div>'
        + (alt.length ? '<details class="plus-loin"><summary>Voir les stations à proximité</summary><div class="stations">' + alt.map(function (f) { return station(f, {}, true); }).join('') + '</div></details>' : '')
        + '<p class="source">Prix au litre, en euros. En couleur, le prix le plus bas pour chaque carburant. Source officielle : <a href="https://www.prix-carburants.gouv.fr/">prix-carburants.gouv.fr</a>.<span class="pays"></span></p>';
      pays($('.pays', boite));
    }).catch(function () { boite.innerHTML = '<p class="source">Les prix ne sont pas disponibles pour le moment. Ils restent consultables sur <a href="https://www.prix-carburants.gouv.fr/">prix-carburants.gouv.fr</a>.</p>'; });
  };
  function total(q) { return fetch(API + '?limit=0' + (q ? '&where=' + encodeURIComponent(q) : '')).then(function (r) { return r.json(); }).then(function (d) { return d.total_count || 0; }); }
  function pays(e) {
    Promise.all([total(''), total('carburants_disponibles is null'), total('gazole_rupture_type="temporaire"')]).then(function (t) {
      if (!t[0]) return; var p = function (n) { return (n / t[0] * 100).toFixed(1).replace('.', ',') + '\u00a0%'; };
      e.textContent = ' En France, ' + p(t[1]) + ' des stations sont à sec et ' + p(t[2]) + ' manquent de gazole.';
    }).catch(function () {});
  }

  /* ---------- prochains bus ---------- */
  var BUS = 'https://data.mobilites-m.fr/api/routers/default/index/clusters/';
  VZ.ARRETS = [['SEM:GENCHANT', 'Chantefeuille'], ['SEM:GENCHTE', 'Place du Château'], ['SEM:GENALI', 'L’Alliance'], ['SEM:GENLTE', 'Lycée'], ['SEM:GENMAT', 'Collège les Mattons'], ['SEM:GENFOR', 'Les Forges'], ['SEM:GENVZVEN', 'Vénaria'], ['SEM:GENVZVOH', 'Parc Vöhringen'], ['SEM:GENVZGRI', 'Le Grimpillon'], ['SEM:GENECOLJC', 'Écoles Joliot-Curie'], ['SEM:GENVZALL', 'Les Allas'], ['SEM:GENLCOR', 'Les Corniers'], ['SEM:GENPTM', 'Le Pont du Mas']];
  function vers(n) { var p = String(n || '').split(', '); if (p.length < 2) return n || ''; var v = p[0], r = p.slice(1).join(', '); if (VZ.plat(r).indexOf(VZ.plat(v) + ' ') === 0) r = r.slice(v.length + 1); return v + ', ' + r; }
  function heure(d) { return d.getHours() + '\u00a0h\u00a0' + String(d.getMinutes()).padStart(2, '0'); }
  VZ.bus = function (boite, choix) {
    if (!boite) return; var minuteur = null;
    function lit() {
      var id = choix.value, nom = choix.options[choix.selectedIndex].text;
      fetch(BUS + id + '/stoptimes').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        var m = VZ.horloge() / 1000, L = [], vus = {};
        (d || []).forEach(function (x) {
          var ligne = String((x.pattern || {}).id || '').split(':')[1] || '', bout = vers((x.pattern || {}).lastStopName || (x.pattern || {}).desc);
          (x.times || []).forEach(function (t) { var q = t.serviceDay + (t.realtimeDeparture || t.scheduledDeparture), cle = ligne + q + bout; if (q < m - 30 || q > m + 86400 || vus[cle] || VZ.plat(bout).indexOf(VZ.plat(nom)) > -1) return; vus[cle] = 1; L.push({ q: q, ligne: ligne, bout: bout, vrai: t.realtime }); });
        });
        L.sort(function (a, b) { return a.q - b.q; }); L = L.slice(0, 6);
        boite.innerHTML = L.length ? L.map(function (b) { var dans = Math.max(0, Math.round((b.q - m) / 60)); return '<li><b class="ligne-bus">' + VZ.esc(b.ligne) + '</b><span class="vers">' + VZ.texte(b.bout) + '</span><span class="quand"><b>' + heure(new Date(b.q * 1000)) + '</b>' + (dans < 60 ? '<small>' + (dans < 1 ? 'à l’approche' : 'dans ' + dans + '\u00a0min') + '</small>' : '') + '</span></li>'; }).join('') : '<li class="aucun">Aucun départ prévu à cet arrêt dans les prochaines heures.</li>';
      }).catch(function () { boite.innerHTML = '<li class="aucun">Les horaires ne sont pas disponibles pour le moment. <a href="https://www.mobilites-m.fr/">Consulter mobilites-m.fr</a></li>'; });
    }
    choix.innerHTML = VZ.ARRETS.map(function (a) { return '<option value="' + a[0] + '">' + a[1] + '</option>'; }).join('');
    try { var s = localStorage.getItem('vz-arret'); if (s && VZ.ARRETS.some(function (a) { return a[0] === s; })) choix.value = s; } catch (e) {}
    choix.addEventListener('change', function () { try { localStorage.setItem('vz-arret', choix.value); } catch (e) {} lit(); });
    lit(); minuteur = setInterval(function () { if (!document.hidden) lit(); }, 60000); return minuteur;
  };

  /* ---------- carte de la circulation : chargée seulement à la demande ---------- */
  VZ.circulation = function () {
    if (VZ.sansCirculation) return VZ.sansCirculation();
    var d = document.createElement('dialog'); d.className = 'visionneuse trafic'; d.setAttribute('aria-label', 'Circulation entre Vizille et Grenoble');
    d.innerHTML = '<iframe title="Carte du trafic en direct entre Vizille et Grenoble" src="https://embed.waze.com/iframe?zoom=12&lat=45.105&lon=5.755&ct=livemap" allowfullscreen></iframe><button class="fermer" type="button">Fermer</button><div class="pied-vue"><p>Circulation en direct entre Vizille et Grenoble, par Waze.</p><a class="bouton clair" href="https://www.waze.com/fr/live-map/?zoom=12&lat=45.105&lon=5.755">Ouvrir dans Waze</a></div>';
    $('.vz').appendChild(d); $('.fermer', d).addEventListener('click', function () { d.close(); }); d.addEventListener('close', function () { d.remove(); document.documentElement.style.overflow = ''; }); d.showModal(); document.documentElement.style.overflow = 'hidden';
  };
})();
