/* Vizille autrefois : deux vues aériennes à faire glisser, puis la carte complète de l'IGN chargée à la demande. */
(function () {
  'use strict';
  var VZ = window.VZ, $ = VZ.$, $$ = VZ.$$, C = $('#compare'), R = $('input', C), bouge = false;
  function pose(v) { v = Math.max(0, Math.min(100, v)); C.style.setProperty('--x', v + '%'); C.classList.toggle('gauche', v < 18); C.classList.toggle('droite', v > 82); }
  R.addEventListener('input', function () { bouge = true; pose(+R.value); });
  if (!VZ.calme && 'IntersectionObserver' in window) { // un léger balancement montre que le curseur se déplace
    var o = new IntersectionObserver(function (x) { if (!x[0].isIntersecting) return; o.disconnect(); var t0 = performance.now(); (function pas(t) { var k = (t - t0) / 2600; if (bouge || k >= 1) { if (!bouge) { pose(50); R.value = 50; } return; } var v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k * .35); pose(v); R.value = v; requestAnimationFrame(pas); })(t0); }, { threshold: .45 }); o.observe(C);
  }
  /* ---------- la carte complète ---------- */
  var carte = null, W = 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&STYLE=normal&TILEMATRIXSET=PM', EPOQUES = [['ORTHOIMAGERY.ORTHOPHOTOS2000-2005', 'image/jpeg', '2000-2005'], ['ORTHOIMAGERY.ORTHOPHOTOS2006-2010', 'image/jpeg', '2006-2010'], ['ORTHOIMAGERY.ORTHOPHOTOS2011-2015', 'image/jpeg', '2011-2015']];
  function charge(f, fini, rate) { var s = document.createElement('script'); s.src = f; s.onload = fini; s.onerror = rate; document.head.appendChild(s); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f.replace('.js', '.css'); document.head.appendChild(l); }
  function dessine() {
    var L = window.L, z = $('#carte-ign'), g = $('.glisse', z), filet = $('.filet', z), hier = null, U = W + '&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&LAYER=';
    carte = L.map('carte', { center: [45.0793, 5.7725], zoom: window.innerWidth < 700 ? 15 : 16, minZoom: 12, maxZoom: 19, scrollWheelZoom: false, attributionControl: false, dragging: !L.Browser.mobile || true, zoomControl: true });
    carte.on('focus click', function () { carte.scrollWheelZoom.enable(); }); carte.on('blur mouseout', function () { carte.scrollWheelZoom.disable(); });
    function epoque(c, f) { if (hier) carte.removeLayer(hier); hier = L.tileLayer(U + c + '&FORMAT=' + f, { maxZoom: 19, maxNativeZoom: 18 }).addTo(carte); hier.setZIndex(100); }
    epoque('ORTHOIMAGERY.ORTHOPHOTOS.1950-1965', 'image/png'); carte.createPane('ce-jour'); carte.getPane('ce-jour').style.zIndex = 250;
    var jour = L.tileLayer(U + 'ORTHOIMAGERY.ORTHOPHOTOS&FORMAT=image/jpeg', { maxZoom: 19, maxNativeZoom: 19, pane: 'ce-jour' }).addTo(carte);
    function coupe() { var e = jour.getContainer(); if (!e) return; var p = g.value / 100, a = carte.containerPointToLayerPoint([0, 0]), b = carte.containerPointToLayerPoint(carte.getSize()); e.style.clip = 'rect(' + a.y + 'px,' + b.x + 'px,' + b.y + 'px,' + (a.x + (b.x - a.x) * p) + 'px)'; filet.style.left = p * 100 + '%'; }
    g.addEventListener('input', coupe); carte.on('move zoom moveend zoomend resize', coupe); jour.on('load', coupe); coupe();
    EPOQUES.forEach(function (c) { var i = new Image(); i.onload = function () { var b = document.createElement('button'); b.className = 'puce'; b.type = 'button'; b.dataset.c = c[0] + '|' + c[1]; b.textContent = c[2]; b.setAttribute('aria-pressed', 'false'); $('#epoques').appendChild(b); $$('#epoques .puce').sort(function (x, y) { return x.textContent.localeCompare(y.textContent); }).forEach(function (x) { $('#epoques').appendChild(x); }); }; i.src = W + '&TILEMATRIX=16&TILEROW=23549&TILECOL=33818&LAYER=' + c[0] + '&FORMAT=' + c[1]; });
    $('#epoques').addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; $$('#epoques .puce').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var p = b.dataset.c.split('|'); epoque(p[0], p[1]); $('#epoque-carte').textContent = b.textContent; });
  }
  $('#ouvre-carte').addEventListener('click', function () {
    var b = this; if (carte) return VZ.versElement($('#carte-ign')); b.textContent = 'Chargement…'; function rate() { b.textContent = 'La carte ne répond pas, réessayer'; }
    if (VZ.sansCarte) return VZ.sansCarte(b);
    charge('js/leaflet/leaflet.js', function () { $('#carte-ign').hidden = false; b.hidden = true; try { dessine(); } catch (e) { rate(); b.hidden = false; } VZ.versElement($('#carte-ign'), 96); }, rate);
  });
})();
