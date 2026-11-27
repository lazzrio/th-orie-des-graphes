/* Page « Exercices » : tableaux à remplir (matrices, listes, parcours, Dijkstra, forte connexité).
   Les réponses attendues sont calculées ici à partir des graphes (pas de corrigé tapé à la main). */
(function () {
  "use strict";
  if (!window.GV) return;
  var D = window.GV.data;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- graphes des exercices ---------- */
  D.xo1 = { w: 420, h: 200, r: 17, directed: true, alt: "Graphe orienté de l'exercice 1 : 5 sommets, 7 arcs",
    nodes: { A: [55, 55], B: [205, 35], C: [130, 150], D: [280, 155], E: [370, 70] },
    edges: [["A", "B"], ["A", "C"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "B"], ["D", "E"]] };
  D.xo2 = { w: 360, h: 220, r: 17, alt: "Graphe non orienté de l'exercice 2 : 5 sommets, 6 arêtes",
    nodes: { "1": [60, 60], "2": [190, 40], "3": [110, 165], "4": [305, 95], "5": [250, 190] },
    edges: [["1", "2"], ["1", "3"], ["2", "3"], ["2", "4"], ["3", "5"], ["4", "5"]] };
  D.xo4 = { w: 430, h: 250, r: 17, directed: true, alt: "Graphe correspondant à la matrice de l'exercice 4",
    nodes: { "1": [40, 120], "2": [160, 45], "3": [160, 200], "4": [280, 120], "5": [280, 215], "6": [395, 160] },
    edges: [["1", "2"], ["1", "3"], ["2", "4"], ["3", "4"], ["3", "5"], ["4", "6"], ["5", "6"], ["5", "2"]] };
  D.xo5 = { w: 450, h: 260, r: 17, directed: true, alt: "Graphe pondéré des exercices 5 et 9",
    nodes: { A: [40, 130], B: [165, 40], C: [165, 220], D: [295, 95], E: [295, 220], F: [415, 150] },
    edges: [["A", "B", { l: "4", w: 4 }], ["A", "C", { l: "2", w: 2 }], ["C", "B", { l: "1", w: 1 }], ["B", "D", { l: "5", w: 5 }], ["C", "D", { l: "8", w: 8 }],
      ["C", "E", { l: "10", w: 10 }], ["D", "E", { l: "2", w: 2 }], ["D", "F", { l: "6", w: 6 }], ["E", "F", { l: "2", w: 2 }]] };
  D.xo6 = { w: 420, h: 270, r: 17, directed: true, alt: "Graphe orienté des exercices 6, 7 et 8",
    nodes: { A: [40, 130], B: [140, 40], C: [140, 130], D: [140, 220], E: [255, 55], F: [255, 185], G: [370, 115], H: [330, 240] },
    edges: [["A", "B"], ["A", "C"], ["A", "D"], ["B", "E"], ["C", "E"], ["C", "F"], ["D", "F"], ["E", "G"], ["F", "G"], ["G", "H"], ["H", "D"]] };
  D.xo10 = { w: 540, h: 210, r: 17, directed: true, alt: "Graphe orienté de l'exercice 10 (forte connexité)",
    nodes: { A: [40, 60], B: [140, 40], C: [95, 160], D: [230, 160], E: [300, 55], F: [345, 165], G: [440, 110], H: [510, 45] },
    edges: [["A", "B"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "D"], ["F", "G"], ["G", "H"], ["H", "G"]] };

  /* ---------- outils sur les graphes ---------- */
  function labels(spec) { return Object.keys(spec.nodes).sort(function (a, b) { return a.localeCompare(b, "fr", { numeric: true }); }); }
  function succ(spec, x) { return spec.edges.filter(function (e) { return e[0] === x; }).map(function (e) { return e[1]; }).sort(); }
  function pred(spec, x) { return spec.edges.filter(function (e) { return e[1] === x; }).map(function (e) { return e[0]; }).sort(); }
  function hasArc(spec, a, b) {
    return spec.edges.some(function (e) { return (e[0] === a && e[1] === b) || (!spec.directed && e[0] === b && e[1] === a); });
  }
  function poids(spec, a, b) { var e = spec.edges.filter(function (e) { return e[0] === a && e[1] === b; })[0]; return e ? e[2].w : null; }

  /* parcours du cours : états 0 (non découvert), 1 (découvert, en attente), 2 (exploré) */
  function parcours(spec, s, pile) {
    var L = labels(spec), st = {}, att = [s], rows = [], ordre = [s], par = {}, dist = {};
    L.forEach(function (x) { st[x] = 0; }); st[s] = 1; dist[s] = 0;
    rows.push({ u: "—", st: Object.assign({}, st), att: att.slice() });
    while (att.length) {
      var u = pile ? att.pop() : att.shift();
      succ(spec, u).forEach(function (v) { if (st[v] === 0) { st[v] = 1; att.push(v); ordre.push(v); par[v] = u; dist[v] = dist[u] + 1; } });
      st[u] = 2;
      rows.push({ u: u, st: Object.assign({}, st), att: att.slice() });
    }
    return { rows: rows, ordre: ordre, par: par, dist: dist };
  }
  function recursif(spec, s) {
    var vu = {}, ordre = [], piles = {}, appels = [];
    (function visiter(x) {
      vu[x] = true; ordre.push(x); appels.push(x); piles[x] = appels.slice();
      succ(spec, x).forEach(function (v) { if (!vu[v]) visiter(v); });
      appels.pop();
    })(s);
    return { ordre: ordre, piles: piles };
  }
  function dijkstra(spec, s) {
    var L = labels(spec), d = {}, p = {}, mq = {}, rows = [], modifs = {};
    L.forEach(function (x) { d[x] = Infinity; modifs[x] = 0; }); d[s] = 0;
    /* une ligne du tableau du cours : pour chaque sommet M (marqué 0/1), dp (distance provisoire), P (parent) */
    var snap = function (u) {
      var r = { u: u, c: {} };
      L.forEach(function (x) { r.c[x] = { m: mq[x] ? "1" : "0", dp: d[x] === Infinity ? "∞" : String(d[x]), par: x === s ? "-" : (p[x] || "?") }; });
      return r;
    };
    rows.push(snap("—"));
    for (;;) {
      var u = null;
      L.forEach(function (x) { if (!mq[x] && d[x] < Infinity && (u === null || d[x] < d[u])) u = x; });
      if (u === null) break;
      mq[u] = true;
      succ(spec, u).forEach(function (v) {
        if (!mq[v] && d[u] + poids(spec, u, v) < d[v]) { d[v] = d[u] + poids(spec, u, v); p[v] = u; modifs[v]++; }
      });
      rows.push(snap(u));
    }
    return { rows: rows, d: d, p: p, modifs: modifs, ordre: rows.slice(1).map(function (r) { return r.u; }) };
  }
  function desc(spec, x, inverse) {
    var vu = {}, f = [x]; vu[x] = true;
    while (f.length) {
      var u = f.shift();
      (inverse ? pred(spec, u) : succ(spec, u)).forEach(function (v) { if (!vu[v]) { vu[v] = true; f.push(v); } });
    }
    return Object.keys(vu).sort();
  }
  function chemin(par, s, t) { var c = [t]; while (c[0] !== s) c.unshift(par[c[0]]); return c; }

  /* ---------- comparaison des réponses ---------- */
  function toks(s) {
    return String(s || "").toUpperCase().replace(/INFINI|INF|OO/g, "∞").split(/[^A-Z0-9∞À-Ý]+/).filter(Boolean);
  }
  function same(given, ans, mode) {
    var g = String(given || "").trim();
    if (mode === "set") return toks(g).sort().join(" ") === toks(ans).sort().join(" ") && !(g === "" && ans !== "");
    if (mode === "yn") return g !== "" && g.toLowerCase().charAt(0) === ans.toLowerCase().charAt(0);
    if (mode === "file") {
      if (!ans) return /^(|vide|\(vide\)|∅.*|-|—|\/|aucun)$/i.test(g);
      return toks(g).join(" ") === toks(ans).join(" ");
    }
    if (mode === "pairs") {
      var pr = function (s) {
        var l = []; toks(s).forEach(function (t) { if (/^[A-Z]{2}$/.test(t)) l.push(t[0], t[1]); else l.push(t); });
        var o = []; for (var k = 0; k + 1 < l.length; k += 2) o.push(l[k] + ">" + l[k + 1]);
        return l.length % 2 ? "?" : o.sort().join(" ");
      };
      return g !== "" && pr(g) === pr(ans);
    }
    if (mode === "sym") {
      if (ans === "-") return /^[-—–]$/.test(g);
      if (ans === "?") return g === "?";
      return g !== "" && toks(g).join(" ") === toks(ans).join(" ");
    }
    if (mode === "dij") {
      var n = function (s) { return toks(String(s).replace(/\(\s*[-—–]\s*\)/g, "")).join(""); };
      return g !== "" && n(g) === n(ans);
    }
    return g !== "" && toks(g).join(" ") === toks(ans).join(" ");
  }

  /* ---------- fabrication des champs ---------- */
  function input(ans, mode, cls, ph) {
    var i = document.createElement("input");
    i.type = "text"; i.className = "xi" + (cls ? " " + cls : ""); i.autocomplete = "off"; i.spellcheck = false;
    i.dataset.ans = ans; i.dataset.mode = mode || "seq";
    if (ph) i.placeholder = ph;
    i.setAttribute("aria-label", "réponse");
    return i;
  }
  function td(content, cls) {
    var c = document.createElement("td"); if (cls) c.className = cls;
    if (content instanceof Node) c.appendChild(content); else c.textContent = content;
    return c;
  }
  function th(t) { var c = document.createElement("th"); c.textContent = t; return c; }
  function table(head) {
    var w = document.createElement("div"); w.className = "tw";
    var t = document.createElement("table"); t.className = "mat xo-t"; w.appendChild(t);
    if (head) { var tr = document.createElement("tr"); head.forEach(function (h) { tr.appendChild(th(h)); }); t.appendChild(tr); }
    return { wrap: w, t: t };
  }

  /* barre Vérifier / Correction / Effacer pour un bloc */
  function controls(block) {
    var bar = document.createElement("div"); bar.className = "ctl xo-bar";
    var score = document.createElement("span"); score.className = "xo-score"; score.setAttribute("aria-live", "polite");
    var mk = function (txt, cls, fn) { var b = document.createElement("button"); b.className = "btn" + (cls ? " " + cls : ""); b.textContent = txt; b.addEventListener("click", fn); bar.appendChild(b); };
    var all = function () { return Array.prototype.slice.call(block.querySelectorAll("input.xi")); };
    mk("Vérifier", "", function () {
      var ok = 0, xs = all();
      xs.forEach(function (i) {
        var good = same(i.value, i.dataset.ans, i.dataset.mode);
        i.classList.remove("rev"); i.classList.toggle("ok", good); i.classList.toggle("ko", !good);
        if (good) ok++;
      });
      score.textContent = ok + " / " + xs.length + " juste" + (ok > 1 ? "s" : "") + (ok === xs.length ? " 🎉" : "");
      /* l'explication d'une question ne s'affiche que si la réponse est juste (sinon elle donnerait la réponse) */
      block.querySelectorAll(".xo-q li").forEach(function (li) {
        var e = li.querySelector(".xo-expl"), i = li.querySelector("input.xi");
        if (e && i) e.hidden = !i.classList.contains("ok");
      });
    });
    mk("Correction", "ghost", function () {
      all().forEach(function (i) { i.value = i.dataset.show || i.dataset.ans || "(vide)"; i.classList.remove("ok", "ko"); i.classList.add("rev"); });
      score.textContent = "Correction affichée (en bleu).";
      block.querySelectorAll(".xo-expl, .xo-hide").forEach(function (e) { e.hidden = false; });
      block.querySelectorAll("[data-graph-late]").forEach(function (h) { if (!h.dataset.done) { window.GV.render(h, D[h.dataset.graphLate]); h.dataset.done = "1"; } });
    });
    mk("↺ Effacer", "ghost", function () {
      all().forEach(function (i) { i.value = ""; i.classList.remove("ok", "ko", "rev"); });
      score.textContent = "";
      block.querySelectorAll(".xo-expl").forEach(function (e) { e.hidden = true; });
    });
    bar.appendChild(score);
    return bar;
  }

  /* questions : [texte, réponse, mode, explication, texte affiché en correction] */
  function questions(host, qs) {
    var ol = document.createElement("ol"); ol.className = "xo-q";
    qs.forEach(function (q) {
      var li = document.createElement("li");
      var lab = document.createElement("span"); lab.innerHTML = q[0] + " "; li.appendChild(lab);
      var i = input(q[1], q[2] || "seq", "wide"); if (q[4]) i.dataset.show = q[4]; li.appendChild(i);
      if (q[3]) { var e = document.createElement("div"); e.className = "xo-expl"; e.hidden = true; e.innerHTML = "💡 " + q[3]; li.appendChild(e); }
      ol.appendChild(li);
    });
    host.appendChild(ol);
  }
  function block(id) { var b = $("#" + id); if (!b) return null; return b; }
  function finish(b) { b.appendChild(controls(b)); }

  /* ---------- 1 et 2 : matrices d'adjacence ---------- */
  function matrice(id, spec, qs) {
    var b = block(id); if (!b) return;
    var L = labels(spec), T = table([""].concat(L));
    L.forEach(function (a) {
      var tr = document.createElement("tr"); tr.appendChild(th(a));
      L.forEach(function (c) { tr.appendChild(td(input(hasArc(spec, a, c) ? "1" : "0", "seq"))); });
      T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    if (qs) questions(b.querySelector(".xo-zone"), qs);
    finish(b);
  }

  /* ---------- 3 : listes ---------- */
  function listes(id, spec, qs) {
    var b = block(id); if (!b) return;
    var T = table(["Sommet", "Successeurs", "Prédécesseurs"]);
    labels(spec).forEach(function (x) {
      var tr = document.createElement("tr"); tr.appendChild(th(x));
      var s = succ(spec, x).join(", "), p = pred(spec, x).join(", ");
      var i1 = input(s, "set", "wide", "ex. B, C"); i1.dataset.show = s || "∅ (aucun)";
      var i2 = input(p, "set", "wide"); i2.dataset.show = p || "∅ (aucun)";
      if (!s) i1.dataset.mode = "file"; if (!p) i2.dataset.mode = "file";
      tr.appendChild(td(i1)); tr.appendChild(td(i2)); T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    if (qs) questions(b.querySelector(".xo-zone"), qs);
    finish(b);
  }

  /* ---------- 4 : lire une matrice (donnée) ---------- */
  function lecture(id, spec, qs) {
    var b = block(id); if (!b) return;
    var L = labels(spec), T = table([""].concat(L));
    L.forEach(function (a) {
      var tr = document.createElement("tr"); tr.appendChild(th(a));
      L.forEach(function (c) { var v = hasArc(spec, a, c); tr.appendChild(td(v ? "1" : "0", v ? "one" : "")); });
      T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    questions(b.querySelector(".xo-zone"), qs);
    var h = document.createElement("div"); h.className = "xo-hide"; h.hidden = true;
    h.innerHTML = "<p><b>Le graphe dessiné à partir de la matrice :</b></p>";
    var g = document.createElement("div"); g.dataset.graphLate = "xo4"; g.style.maxWidth = "430px"; h.appendChild(g);
    b.querySelector(".xo-zone").appendChild(h);
    finish(b);
  }

  /* ---------- 5 : matrice des poids ---------- */
  function mpoids(id, spec, qs) {
    var b = block(id); if (!b) return;
    var L = labels(spec), T = table([""].concat(L));
    L.forEach(function (a) {
      var tr = document.createElement("tr"); tr.appendChild(th(a));
      L.forEach(function (c) { var w = a === c ? "0" : (poids(spec, a, c) == null ? "∞" : String(poids(spec, a, c))); tr.appendChild(td(input(w, "seq"))); });
      T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    if (qs) questions(b.querySelector(".xo-zone"), qs);
    finish(b);
  }

  /* ---------- 6 et 7 : tableaux de parcours (file ou pile) ---------- */
  function tabParcours(id, spec, s, pile, qs) {
    var b = block(id); if (!b) return;
    var L = labels(spec), r = parcours(spec, s, pile);
    var T = table(["Étape", "Sommet exploré"].concat(L, [pile ? "Pile (sommet à droite)" : "File (tête à gauche)"]));
    r.rows.forEach(function (row, k) {
      var tr = document.createElement("tr"); tr.appendChild(th(String(k)));
      if (k === 0) {
        tr.appendChild(td("—", "c"));
        L.forEach(function (x) { tr.appendChild(td(String(row.st[x]))); });
        tr.appendChild(td(row.att.join(" ")));
      } else {
        tr.appendChild(td(input(row.u, "seq")));
        L.forEach(function (x) { tr.appendChild(td(input(String(row.st[x]), "seq"))); });
        var f = input(row.att.join(" "), "file", "wide"); f.dataset.show = row.att.join(" ") || "(vide)"; tr.appendChild(td(f));
      }
      T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    if (qs) questions(b.querySelector(".xo-zone"), qs(r));
    finish(b);
  }

  /* ---------- 9 : Dijkstra ---------- */
  function tabDijkstra(id, spec, s, qs) {
    var b = block(id); if (!b) return;
    var L = labels(spec), r = dijkstra(spec, s);
    /* même tableau que l'exercice 9 du cours : Étape | pour chaque sommet : M, dp, P */
    var T = table(null), h1 = document.createElement("tr"), h2 = document.createElement("tr");
    var e = th("Étape"); e.rowSpan = 2; h1.appendChild(e);
    L.forEach(function (x) {
      var c = th(x); c.colSpan = 3; h1.appendChild(c);
      ["M", "dp", "P"].forEach(function (t) { h2.appendChild(th(t)); });
    });
    T.t.className += " xo-dij"; T.t.appendChild(h1); T.t.appendChild(h2);
    r.rows.forEach(function (row, k) {
      var tr = document.createElement("tr"); tr.appendChild(th(String(k)));
      L.forEach(function (x) {
        var c = row.c[x];
        if (k === 0) { tr.appendChild(td(c.m)); tr.appendChild(td(c.dp)); tr.appendChild(td(c.par)); }
        else {
          tr.appendChild(td(input(c.m, "seq", "sm")));
          tr.appendChild(td(input(c.dp, "seq", "sm")));
          tr.appendChild(td(input(c.par, "sym", "sm")));
        }
      });
      T.t.appendChild(tr);
    });
    b.querySelector(".xo-zone").appendChild(T.wrap);
    if (qs) questions(b.querySelector(".xo-zone"), qs(r));
    finish(b);
  }

  /* ---------- 8 et 10 : questions seules ---------- */
  function seules(id, qs) { var b = block(id); if (!b) return; questions(b.querySelector(".xo-zone"), qs); finish(b); }

  /* sommaire de la page : défilement sans changer l'adresse (le # sert au routage) */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-xo]"); if (!t) return;
    var x = document.getElementById(t.dataset.xo); if (x) x.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ======================= les exercices ======================= */
  var g1 = D.xo1, g2 = D.xo2, g4 = D.xo4, g5 = D.xo5, g6 = D.xo6, g10 = D.xo10;
  var nbArcs = function (g) { return String(g.edges.length); };

  matrice("xo-1", g1, [
    ["Degré sortant de C (nombre de successeurs) :", String(succ(g1, "C").length), "seq", "c'est la somme de la <b>ligne</b> C : C → A et C → D."],
    ["Degré entrant de B (nombre de prédécesseurs) :", String(pred(g1, "B").length), "seq", "c'est la somme de la <b>colonne</b> B : A → B et D → B."],
    ["Nombre d'arcs m (nombre total de 1) :", nbArcs(g1), "seq", "chaque arc donne exactement un 1 dans la matrice."],
    ["La matrice est-elle symétrique (oui / non) ?", "non", "yn", "non : A → B existe mais pas B → A. Seul un graphe non orienté donne toujours une matrice symétrique."],
    ["Combien de cases faut-il en mémoire ?", "25", "seq", "n × n = 5 × 5 = 25 cases, quel que soit le nombre d'arcs."]
  ]);

  var deg = function (x) { return String(succ(g2, x).length + pred(g2, x).length); };
  matrice("xo-2", g2, [
    ["Degré du sommet 2 :", deg("2"), "seq", "somme de la ligne 2 : voisins 1, 3 et 4."],
    ["Degré du sommet 5 :", deg("5"), "seq", "voisins 3 et 4."],
    ["Somme de tous les degrés :", String(2 * g2.edges.length), "seq", "Σ deg = 2m = 2 × 6 = 12 : chaque arête est comptée deux fois (une fois par extrémité)."],
    ["Nombre total de 1 dans la matrice :", String(2 * g2.edges.length), "seq", "chaque arête {i, j} donne deux 1 (case i, j et case j, i), donc 2m = 12."],
    ["La matrice est-elle symétrique (oui / non) ?", "oui", "yn", "oui, toujours pour un graphe non orienté. La diagonale est à 0 car il n'y a pas de boucle."]
  ]);

  listes("xo-3", g1, [
    ["Combien d'éléments en tout dans les listes de successeurs ?", nbArcs(g1), "seq", "un élément par arc : m = 7."],
    ["Mémoire d'une liste de successeurs (n + m) :", String(5 + g1.edges.length), "seq", "n + m = 5 + 7 = 12, contre n² = 25 pour la matrice."],
    ["Pour savoir si l'arc D → E existe, quelle représentation répond en O(1) (matrice / liste) ?", "matrice", "seq", "la matrice : on lit directement la case (D, E). Avec la liste, il faut parcourir les successeurs de D."],
    ["Liste d'arcs du graphe (écris les couples, ex. (A,B) (A,C) …) :", g1.edges.map(function (e) { return e[0] + e[1]; }).join(" "), "pairs", "un couple (départ, arrivée) par arc, soit m = 7 couples.",
      g1.edges.map(function (e) { return "(" + e[0] + "," + e[1] + ")"; }).join(" ")]
  ]);

  lecture("xo-4", g4, [
    ["Successeurs de 3 :", succ(g4, "3").join(", "), "set", "on lit la <b>ligne</b> 3 : des 1 dans les colonnes 4 et 5."],
    ["Prédécesseurs de 6 :", pred(g4, "6").join(", "), "set", "on lit la <b>colonne</b> 6 : des 1 dans les lignes 4 et 5."],
    ["Sommet sans successeur (ligne de 0) :", "6", "seq", "la ligne 6 ne contient que des 0 : c'est un puits."],
    ["Sommet sans prédécesseur (colonne de 0) :", "1", "seq", "la colonne 1 ne contient que des 0 : c'est une source."],
    ["Nombre de chemins de longueur 2 de 1 vers 4 :", "2", "seq", "1 → 2 → 4 et 1 → 3 → 4. On cherche les k avec M[1][k] = 1 et M[k][4] = 1 (c'est la case (1, 4) de M²)."]
  ]);

  mpoids("xo-5", g5, [
    ["Poids de l'arc C → B :", "1", "seq", "case (C, B)."],
    ["Que met-on dans la case (A, D), où il n'y a pas d'arc ?", "∞", "seq", "∞ veut dire « impossible ». Mettre 0 voudrait dire « arc gratuit », et Dijkstra le prendrait."]
  ]);

  tabParcours("xo-6", g6, "A", false, function (r) {
    return [
      ["Ordre de découverte :", r.ordre.join(" "), "seq", "c'est l'ordre d'entrée dans la file (les sommets passent à 1 dans cet ordre)."],
      ["Distance (en nombre d'arcs) de A à H :", String(r.dist.H), "seq", "le BFS découvre les sommets par « couches » : A (0) ; B, C, D (1) ; E, F (2) ; G (3) ; H (4)."],
      ["Parent de G :", r.par.G, "seq", "G est découvert quand on explore " + r.par.G + "."],
      ["Chemin de A à H reconstruit avec les parents :", chemin(r.par, "A", "H").join(" "), "seq", "on remonte les parents depuis H : H ← G ← E ← B ← A, puis on retourne la liste."]
    ];
  });

  tabParcours("xo-7", g6, "A", true, function (r) {
    return [
      ["Ordre de découverte :", r.ordre.join(" "), "seq", "on découvre B, C, D en explorant A (ils passent à 1), puis on sort le <b>dernier</b> : D, et on s'enfonce."],
      ["Quel sommet est exploré juste après A ?", r.rows[2].u, "seq", "avec une pile, c'est le dernier ajouté (D), pas le premier (B) comme avec la file."],
      ["Parent de E dans ce parcours :", r.par.E, "seq", "E est découvert quand on explore " + r.par.E + " (et non B, qui est exploré en dernier)."]
    ];
  });

  var rec = recursif(g6, "A");
  seules("xo-8", [
    ["Ordre de découverte en récursif depuis A :", rec.ordre.join(" "), "seq", "A → B → E → G → H → D → F, puis retour jusqu'à A, qui appelle C (ses successeurs E et F sont déjà vus)."],
    ["Pile des appels au moment où on visite H (du bas vers le haut) :", rec.piles.H.join(" "), "seq", "la pile des appels contient le chemin depuis le départ : visiter(A) a appelé visiter(B), qui a appelé visiter(E), etc."],
    ["Pile des appels au moment où on visite C :", rec.piles.C.join(" "), "seq", "on est revenu jusqu'à A, qui appelle C : la pile ne contient plus que A et C."],
    ["Dernier sommet découvert :", rec.ordre[rec.ordre.length - 1], "seq", "C, découvert seulement au retour dans A. Comparer avec la pile (ex. 7) : l'ordre n'est pas le même."]
  ]);

  tabDijkstra("xo-9", g5, "A", function (r) {
    return [
      ["Ordre de marquage :", r.ordre.join(" "), "seq", "à chaque étape on marque le sommet non marqué de plus petite distance."],
      ["Distance de A à F :", String(r.d.F), "seq", "valeur de F quand il est marqué."],
      ["Plus court chemin de A à F (en remontant les parents) :", chemin(r.p, "A", "F").join(" "), "seq", "F ← E ← D ← B ← C ← A : on lit la colonne P de la dernière ligne."],
      ["Combien de fois la distance de E a-t-elle été modifiée ?", String(r.modifs.E), "seq", "∞ → 12 (en marquant C) → 10 (en marquant D)."],
      ["La distance de B a baissé de 4 à 3 : grâce à quel sommet marqué ?", "C", "seq", "en marquant C (distance 2) : 2 + 1 = 3 < 4."]
    ];
  });

  var dD = desc(g10, "D"), aD = desc(g10, "D", true);
  var inter = function (a, b) { return a.filter(function (x) { return b.indexOf(x) >= 0; }); };
  seules("xo-10", [
    ["Desc(D) : sommets atteignables depuis D (D compris) :", dD.join(", "), "set", "BFS depuis D dans G : D → E → F → G → H."],
    ["Asc(D) : sommets qui atteignent D (D compris) :", aD.join(", "), "set", "BFS depuis D dans le transposé (flèches inversées) : D ← F ← E, et D ← C ← B ← A."],
    ["CFC(D) = Desc(D) ∩ Asc(D) :", inter(dD, aD).join(", "), "set", "les sommets à la fois descendants et ascendants de D."],
    ["CFC(A) :", inter(desc(g10, "A"), desc(g10, "A", true)).join(", "), "set", "on recommence avec un sommet pas encore classé."],
    ["CFC(G) :", inter(desc(g10, "G"), desc(g10, "G", true)).join(", "), "set", "G → H et H → G."],
    ["Nombre de composantes fortement connexes :", "3", "seq", "{A, B, C}, {D, E, F}, {G, H}."],
    ["Le graphe est-il fortement connexe (oui / non) ?", "non", "yn", "non, il a plus d'une CFC (par exemple D n'atteint pas A)."],
    ["Puits du graphe réduit (la CFC dont on ne sort pas) :", "G, H", "set", "graphe réduit : {A,B,C} → {D,E,F} → {G,H}. La source est {A, B, C}, le puits {G, H}."]
  ]);
})();
