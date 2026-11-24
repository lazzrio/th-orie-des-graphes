/* Atelier itinéraires cyclables (activité 10) : grille d'altitudes, deux itinéraires entre deux cases :
   le plus court en nombre de cases (BFS) et celui de dénivelé positif cumulé minimum (Dijkstra). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var N = 8;
  var RELIEFS = {
    colline: { nom: "Colline au centre (activité 10)", alt: [
      [10, 12, 15, 20, 25, 22, 18, 14], [11, 16, 25, 35, 40, 33, 24, 16], [13, 22, 38, 50, 55, 45, 30, 18], [15, 28, 45, 58, 60, 52, 35, 20],
      [14, 26, 42, 55, 57, 48, 32, 19], [12, 20, 33, 44, 46, 38, 26, 15], [11, 15, 22, 28, 30, 25, 18, 13], [10, 12, 14, 16, 18, 16, 14, 12]] },
    crete: { nom: "Crête avec un col", alt: [
      [10, 12, 14, 60, 62, 20, 15, 12], [11, 13, 16, 62, 64, 24, 18, 14], [12, 15, 18, 64, 66, 26, 20, 16], [13, 16, 22, 40, 66, 28, 22, 18],
      [14, 18, 26, 30, 32, 30, 24, 20], [15, 20, 30, 62, 70, 32, 26, 22], [16, 22, 34, 64, 72, 34, 28, 24], [17, 24, 38, 66, 74, 36, 30, 26]] },
    pente: { nom: "Versant régulier", alt: [
      [10, 14, 18, 22, 26, 30, 34, 38], [12, 16, 20, 24, 28, 32, 36, 40], [14, 18, 22, 26, 30, 34, 38, 42], [16, 20, 24, 28, 32, 36, 40, 44],
      [18, 22, 26, 30, 34, 38, 42, 46], [20, 24, 28, 32, 36, 40, 44, 48], [22, 26, 30, 34, 38, 42, 46, 50], [24, 28, 32, 36, 40, 44, 48, 52]] }
  };
  var A = null, dep = null, arr = null;

  function voisins(l, c) {
    var r = [];
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
      var a = l + d[0], b = c + d[1];
      if (a >= 0 && a < N && b >= 0 && b < N) r.push([a, b]);
    });
    return r;
  }
  function id(p) { return p[0] * N + p[1]; }

  /* Dijkstra sur n = 64 cases : poids = montée (denivele = true) ou 1 (cases). */
  function chemin(s, t, denivele) {
    var dp = [], par = [], vu = [], i;
    for (i = 0; i < N * N; i++) { dp.push(Infinity); par.push(-1); vu.push(false); }
    dp[id(s)] = 0;
    for (;;) {
      var u = -1;
      for (i = 0; i < N * N; i++) if (!vu[i] && dp[i] < Infinity && (u < 0 || dp[i] < dp[u])) u = i;
      if (u < 0) break;
      vu[u] = true;
      if (u === id(t)) break;
      var ul = Math.floor(u / N), uc = u % N;
      voisins(ul, uc).forEach(function (v) {
        var j = id(v), w = denivele ? Math.max(0, A[v[0]][v[1]] - A[ul][uc]) : 1;
        if (!vu[j] && dp[u] + w < dp[j]) { dp[j] = dp[u] + w; par[j] = u; }
      });
    }
    var ch = [], x = id(t);
    while (x !== -1) { ch.unshift(x); x = par[x]; }
    return { chemin: ch, dp: dp };
  }

  function stats(ch) {
    var d = 0;
    for (var i = 0; i + 1 < ch.length; i++) {
      d += Math.max(0, A[Math.floor(ch[i + 1] / N)][ch[i + 1] % N] - A[Math.floor(ch[i] / N)][ch[i] % N]);
    }
    return { cases: ch.length - 1, deniv: d };
  }

  function dessiner(r1, r2) {
    var s1 = {}, s2 = {}, lo = 1e9, hi = -1e9, l, c;
    if (r1) r1.chemin.forEach(function (x) { s1[x] = true; });
    if (r2) r2.chemin.forEach(function (x) { s2[x] = true; });
    for (l = 0; l < N; l++) for (c = 0; c < N; c++) { lo = Math.min(lo, A[l][c]); hi = Math.max(hi, A[l][c]); }
    var showDp = $("vl-dp").checked && r2;
    var h = '<div class="tw" style="margin:0"><table class="grid5 click">';
    for (l = 0; l < N; l++) {
      h += "<tr>";
      for (c = 0; c < N; c++) {
        var k = l * N + c, t = (A[l][c] - lo) / Math.max(1, hi - lo);
        var cls = (s1[k] ? " p1" : "") + (s2[k] ? " p2" : "");
        var mark = dep && dep[0] === l && dep[1] === c ? "<sup>D</sup>" : arr && arr[0] === l && arr[1] === c ? "<sup>A</sup>" : "";
        var txt = A[l][c] + mark;
        if (showDp) txt += '<br><small class="dpv">' + (r2.dp[k] < Infinity ? r2.dp[k] : "∞") + "</small>";
        h += '<td class="' + cls + '" data-l="' + l + '" data-c="' + c + '" style="background:rgba(176,120,40,' + (0.08 + 0.55 * t).toFixed(2) + ')" tabindex="0">' + txt + "</td>";
      }
      h += "</tr>";
    }
    $("vl-grid").innerHTML = h + "</table></div>";
  }

  function calculer() {
    if (!dep || !arr) { $("vl-res").innerHTML = "<p>Choisis un <b>départ</b> puis une <b>arrivée</b> en cliquant sur la grille.</p>"; dessiner(null, null); return; }
    var r1 = chemin(dep, arr, false), r2 = chemin(dep, arr, true);
    var a = stats(r1.chemin), b = stats(r2.chemin);
    var net = A[arr[0]][arr[1]] - A[dep[0]][dep[1]];
    $("vl-res").innerHTML =
      '<div class="tw"><table><tr><th></th><th>Cases</th><th>D⁺ (m)</th></tr>' +
      '<tr><td><span class="lg p1">&nbsp;&nbsp;</span> Plus court en cases (un parmi les plus courts)</td><td>' + a.cases + "</td><td>" + a.deniv + "</td></tr>" +
      '<tr><td><span class="lg p2">&nbsp;&nbsp;</span> Dénivelé minimum (Dijkstra)</td><td>' + b.cases + "</td><td><b>" + b.deniv + "</b></td></tr></table></div>" +
      "<p>Différence d'altitude arrivée − départ : <b>" + (net >= 0 ? "+" : "") + net + " m</b>. " +
      (b.deniv < a.deniv ? "Dijkstra économise <b>" + (a.deniv - b.deniv) + " m</b> de montée" + (b.cases > a.cases ? " en rallongeant de <b>" + (b.cases - a.cases) + " cases</b>." : " sans rallonger le trajet.")
        : "Ici le plus court est déjà un des plus plats.") + "</p>";
    dessiner(r1, r2);
  }

  function charger() {
    A = RELIEFS[$("vl-grille").value].alt;
    dep = arr = null;
    $("vl-res").innerHTML = "<p>Choisis un <b>départ</b> puis une <b>arrivée</b> en cliquant sur la grille.</p>";
    dessiner(null, null);
  }

  function init() {
    if (!$("vl-grille")) return;
    var sel = $("vl-grille");
    Object.keys(RELIEFS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = RELIEFS[k].nom; sel.appendChild(o); });
    sel.addEventListener("change", charger);
    $("vl-reset").addEventListener("click", charger);
    $("vl-dp").addEventListener("change", calculer);
    $("vl-grid").addEventListener("click", function (e) {
      var td = e.target.closest("td[data-l]"); if (!td) return;
      var p = [parseInt(td.dataset.l, 10), parseInt(td.dataset.c, 10)];
      if (!dep || (dep && arr)) { dep = p; arr = null; } else arr = p;
      calculer();
    });
    charger();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
