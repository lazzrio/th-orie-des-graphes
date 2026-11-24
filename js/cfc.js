/* Atelier forte connexité : Desc(x), Asc(x) (BFS sur le transposé), CFC(x) = Desc ∩ Asc, toutes les CFC, graphe réduit, sources et puits. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var GRAPHES = {
    cfc10: { nom: "Exercice 10 : graphe A…H", x: "A" },
    cfc11: { nom: "Exercice 11 : graphe 0…9", x: "0" },
    fcg1: { nom: "G1 (fortement connexe)", x: "0" },
    fcg2: { nom: "G2 (fortement connexe)", x: "0" },
    fcg3: { nom: "G3 (connexe, pas fortement connexe)", x: "0" },
    fcg4: { nom: "G4 (connexe, pas fortement connexe)", x: "0" }
  };
  var spec, ids, succ, pred, transposeOn = false;

  function ordre(a, b) { var x = parseInt(a, 10), y = parseInt(b, 10); return isNaN(x) || isNaN(y) ? (a < b ? -1 : a > b ? 1 : 0) : x - y; }

  function charger() {
    var g = $("cf-graph").value;
    spec = GV.data[g];
    ids = Object.keys(spec.nodes).sort(ordre);
    succ = {}; pred = {};
    ids.forEach(function (n) { succ[n] = []; pred[n] = []; });
    spec.edges.forEach(function (e) { succ[e[0]].push(e[1]); pred[e[1]].push(e[0]); });
    var sel = $("cf-x");
    sel.innerHTML = "";
    ids.forEach(function (n) { var o = document.createElement("option"); o.value = n; o.textContent = n; sel.appendChild(o); });
    sel.value = GRAPHES[g].x;
    effacer();
  }

  function dessiner(opts) {
    var s = spec;
    if (transposeOn) s = Object.assign({}, spec, { edges: spec.edges.map(function (e) { return [e[1], e[0]]; }) });
    GV.render($("cf-svg"), s, opts || {});
  }

  function bfs(adj, s) {
    var vu = {}, ordreVu = [s], file = [s];
    vu[s] = true;
    while (file.length) {
      var u = file.shift();
      adj[u].forEach(function (v) { if (!vu[v]) { vu[v] = true; ordreVu.push(v); file.push(v); } });
    }
    return ordreVu;
  }
  function ens(a) { return "{" + a.slice().sort(ordre).join(", ") + "}"; }

  function effacer() {
    transposeOn = false;
    $("cf-verdict").textContent = "";
    $("cf-log").innerHTML = "<p>Choisis une action.</p>";
    $("cf-red").innerHTML = "";
    dessiner({});
  }

  function toutesCfc() {
    var classe = {}, res = [];
    ids.forEach(function (x) {
      if (classe[x]) return;
      var d = bfs(succ, x), a = bfs(pred, x), inter = d.filter(function (y) { return a.indexOf(y) >= 0; });
      inter.forEach(function (y) { classe[y] = true; });
      res.push(inter);
    });
    return res;
  }

  function actionDesc() {
    var x = $("cf-x").value; transposeOn = false;
    var d = bfs(succ, x);
    $("cf-verdict").textContent = "Desc(" + x + ") = " + ens(d);
    $("cf-log").innerHTML = "<p>BFS sur <b>G</b> depuis " + x + " : sommets découverts, dans l'ordre : <b>" + d.join(" → ") + "</b>.</p><p>Ce sont les sommets <b>accessibles</b> depuis " + x + ". Coût : O(n + m).</p>";
    dessiner({ hln: d });
  }
  function actionAsc() {
    var x = $("cf-x").value; transposeOn = true;
    var a = bfs(pred, x);
    $("cf-verdict").textContent = "Asc(" + x + ") = " + ens(a);
    $("cf-log").innerHTML = "<p>Le graphe affiché est le <b>transposé <sup>t</sup>G</b> (tous les arcs inversés). BFS sur <sup>t</sup>G depuis " + x + " : <b>" + a.join(" → ") + "</b>.</p><p>y est un descendant de " + x + " dans <sup>t</sup>G ⇔ y est un <b>ascendant</b> de " + x + " dans G.</p>";
    dessiner({ hln: a });
  }
  function actionCfc() {
    var x = $("cf-x").value; transposeOn = false;
    var d = bfs(succ, x), a = bfs(pred, x), inter = d.filter(function (y) { return a.indexOf(y) >= 0; });
    $("cf-verdict").textContent = "CFC(" + x + ") = " + ens(inter);
    $("cf-log").innerHTML = "<p>Desc(" + x + ") = " + ens(d) + "</p><p>Asc(" + x + ") = " + ens(a) + "</p><p><b>CFC(" + x + ") = Desc ∩ Asc = " + ens(inter) + "</b> : " + (inter.length === 1 ? x + " est seul dans sa composante (aucun circuit ne passe par lui)." : "les sommets qui se rejoignent mutuellement.") + "</p>";
    dessiner({ hln: inter });
  }
  function actionAll() {
    transposeOn = false;
    var cfc = toutesCfc(), colors = {}, num = {};
    cfc.forEach(function (c, i) { c.forEach(function (y) { colors[y] = i; num[y] = i; }); });
    $("cf-verdict").textContent = cfc.length === 1 ? "Une seule CFC : le graphe est fortement connexe." : cfc.length + " composantes fortement connexes.";
    $("cf-log").innerHTML = "<p>Une couleur par CFC (C1, C2, … dans l'ordre de découverte).</p><ul>" + cfc.map(function (c, i) { return "<li><b>C" + (i + 1) + "</b> = " + ens(c) + "</li>"; }).join("") + "</ul>";
    var arcs = {}, ent = {}, sor = {};
    cfc.forEach(function (c, i) { ent[i] = 0; sor[i] = 0; });
    spec.edges.forEach(function (e) {
      var a = num[e[0]], b = num[e[1]];
      if (a !== b && !arcs[a + ">" + b]) { arcs[a + ">" + b] = [a, b]; sor[a]++; ent[b]++; }
    });
    var h = "<p>Ordre du graphe réduit = <b>" + cfc.length + "</b> (nombre de CFC).</p>";
    var l = Object.keys(arcs).map(function (k) { return "C" + (arcs[k][0] + 1) + " → C" + (arcs[k][1] + 1); });
    h += "<p>Arcs : " + (l.length ? l.join(" ; ") : "aucun") + "</p>";
    var src = [], pui = [];
    cfc.forEach(function (c, i) { if (!ent[i]) src.push("C" + (i + 1) + " " + ens(c)); if (!sor[i]) pui.push("C" + (i + 1) + " " + ens(c)); });
    h += "<p>CFC <b>sources</b> : " + src.join(", ") + "</p><p>CFC <b>puits</b> : " + pui.join(", ") + "</p><p style='color:var(--muted)'>Le graphe réduit est sans circuit : il a toujours au moins une source et un puits.</p>";
    $("cf-red").innerHTML = h;
    dessiner({ colors: colors });
  }
  function actionTest() {
    var x = ids[0]; transposeOn = false;
    var d = bfs(succ, x), a = bfs(pred, x), n = ids.length;
    var ok1 = d.length === n, ok2 = a.length === n;
    var v = ok1 && ok2;
    $("cf-verdict").textContent = v ? "Fortement connexe." : "Non fortement connexe.";
    $("cf-log").innerHTML = "<p>On part du sommet <b>" + x + "</b> (n'importe lequel convient).</p>" +
      "<p>1. BFS sur G : " + d.length + " sommet(s) sur " + n + " découvert(s) : " + ens(d) + (ok1 ? "." : " → <b>pas tous</b> : on s'arrête, G n'est pas fortement connexe.") + "</p>" +
      (ok1 ? "<p>2. BFS sur <sup>t</sup>G : " + a.length + " sur " + n + " : " + ens(a) + (ok2 ? "." : " → <b>pas tous</b> : G n'est pas fortement connexe.") + "</p>" : "") +
      (v ? "<p>Les deux BFS atteignent tous les sommets : pour tous x, y, chemin x → s (dans G, par le transposé) puis s → y : <b>fortement connexe</b>. Coût total O(n + m).</p>" : "");
    dessiner({ hln: ok1 ? a : d });
  }
  function actionT() { transposeOn = !transposeOn; $("cf-log").innerHTML = "<p>" + (transposeOn ? "Affichage du <b>transposé <sup>t</sup>G</b> : tous les arcs sont inversés." : "Retour au graphe G.") + "</p>"; dessiner({}); }

  function init() {
    if (!$("cf-graph")) return;
    Object.keys(GRAPHES).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = GRAPHES[k].nom; $("cf-graph").appendChild(o); });
    $("cf-graph").addEventListener("change", charger);
    $("cf-desc").addEventListener("click", actionDesc);
    $("cf-asc").addEventListener("click", actionAsc);
    $("cf-cfc").addEventListener("click", actionCfc);
    $("cf-all").addEventListener("click", actionAll);
    $("cf-test").addEventListener("click", actionTest);
    $("cf-t").addEventListener("click", actionT);
    $("cf-reset").addEventListener("click", effacer);
    charger();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
