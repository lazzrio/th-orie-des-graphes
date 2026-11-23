#!/usr/bin/env python3
"""Génère les schémas et les tableaux de trace de la « Fiche de révision » (parts/p17_fiche_revision.html).

Usage (depuis le dossier du site) :  python outils/gen_revision_figs.py  puis  python outils/build.py

- écrit un fragment HTML par figure dans parts/figs/r_<nom>.html (inclus avec {{PART:figs/r_<nom>.html}}) ;
- réutilise la classe F et les styles .ffig de outils/gen_fiche_figs.py (couleurs = variables de css/style.css) ;
- ajoute un petit bloc CSS entre deux marqueurs (idempotent) ;
- toutes les valeurs affichées (couleurs, ordres, distances, parents) sont CALCULÉES ici par les algorithmes, pas saisies.
"""
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_fiche_figs import F, figure  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "parts", "figs")
CSS = os.path.join(ROOT, "css", "style.css")
CSS_BEGIN = "/* === FIGURES FICHE REVISION (généré par outils/gen_revision_figs.py, ne pas éditer à la main) === */"
CSS_END = "/* === /FIGURES FICHE REVISION === */"


# ------------------------------------------------------------------ algorithmes (calcul des valeurs affichées)
def adj_of(edges):
    d = {}
    for a, b in edges:
        d.setdefault(a, set()).add(b)
        d.setdefault(b, set()).add(a)
    return d


def sequentiel(adj, ordre):
    col = {}
    for s in ordre:
        used = {col[v] for v in adj[s] if v in col}
        c = 0
        while c in used:
            c += 1
        col[s] = c
    return col


def dsatur(adj, ordre_init):
    col, trace = {}, []
    deg = {s: len(adj[s]) for s in adj}
    rest = list(ordre_init)
    while rest:
        sat = {s: len({col[v] for v in adj[s] if v in col}) for s in rest}
        best = max(rest, key=lambda s: (sat[s], deg[s], -ordre_init.index(s)))
        used = {col[v] for v in adj[best] if v in col}
        c = 0
        while c in used:
            c += 1
        trace.append((best, dict(sat), c))
        col[best] = c
        rest.remove(best)
    return col, trace


def welsh_powell(adj, ordre_init):
    ordre = sorted(ordre_init, key=lambda s: (-len(adj[s]), ordre_init.index(s)))
    col, c, classes = {}, 0, []
    while len(col) < len(ordre):
        cl = []
        for s in ordre:
            if s in col:
                continue
            if all(col.get(v) != c for v in adj[s]):
                col[s] = c
                cl.append(s)
        classes.append((c, cl))
        c += 1
    return col, ordre, classes


def dijkstra(succ, s0):
    INF = float("inf")
    dp = {n: INF for n in succ}
    par = {n: None for n in succ}
    mark, order, rows = set(), [], []
    dp[s0] = 0
    rows.append((None, dict(dp), dict(par), set(mark)))
    while True:
        cand = [n for n in succ if n not in mark and dp[n] < INF]
        if not cand:
            break
        m = min(cand, key=lambda n: (dp[n], n))
        mark.add(m)
        order.append(m)
        for t, w in succ[m]:
            if t not in mark and dp[m] + w < dp[t]:
                dp[t] = dp[m] + w
                par[t] = m
        rows.append((m, dict(dp), dict(par), set(mark)))
    return dp, par, order, rows


def fmt(d):
    return "∞" if d == float("inf") else str(d)


def sub(label):
    m = re.match(r"^([A-Za-z]+)(\d+)$", label)
    return "%s<sub>%s</sub>" % (m.group(1), m.group(2)) if m else label


# ------------------------------------------------------------------ données (identiques à js/graph.js et aux corrigés)
CHEM_EDGES = [("p1", "p4"), ("p2", "p3"), ("p3", "p4"), ("p3", "p5"), ("p3", "p8"), ("p4", "p7"), ("p5", "p6"), ("p7", "p8")]
CHEM_NODES = ["p%d" % i for i in range(1, 9)]
DIJ_EDGES = [("B", "A", 6), ("A", "B", 4), ("B", "C", 2), ("C", "A", 1), ("A", "D", 5), ("A", "F", 6), ("C", "D", 2), ("C", "E", 8),
             ("D", "E", 2), ("E", "F", 10)]
DIJ_POS = {"A": (215, 55), "F": (405, 35), "D": (355, 135), "B": (55, 180), "C": (215, 205), "E": (385, 245)}
BFSX_EDGES = [("A", "C", 6), ("C", "B", 4), ("A", "B", 12), ("B", "D", 3)]
BFSX_POS = {"A": (45, 70), "C": (175, 28), "B": (320, 70), "D": (440, 70)}


def succ_w(edges):
    d = {}
    for a, b, w in edges:
        d.setdefault(a, []).append((b, w))
        d.setdefault(b, [])
    return d


# ------------------------------------------------------------------ figures
def fig_plan():
    f = F("rpl", 360, 326, "Plan du cours : les quatre semaines et leurs liens")
    rows = [("Semaine 1", "Modéliser et représenter", "vocabulaire · UML · matrice, listes|coloration"),
            ("Semaine 2", "Algorithmes et coût", "exhaustif, glouton · complexité|Séq., W-P, DSATUR · exploration"),
            ("Semaine 3", "Explorer un graphe", "BFS (file), DFS (pile) · chemins|parents · connexité"),
            ("Semaine 4", "Graphes pondérés", "plus court chemin · Dijkstra|file de priorité · métro")]
    links = ["coût de la coloration", "file ou pile ?", "avec des poids : Dijkstra"]
    y = 8
    for i, (wk, ttl, sub_t) in enumerate(rows):
        f.rect(6, y, 348, 58, "fs-box nxt" if i == 3 else "fs-box")
        f.text(16, y + 20, wk + " · " + ttl, "fs-h", anchor="start")
        f.text(16, y + 38, sub_t, "fs-s", anchor="start", dy=14)
        if i < 3:
            f.arc((180, y + 58), (180, y + 84), "tree", r1=0, r2=0)
            f.text(192, y + 76, links[i], "fs-s", anchor="start")
        y += 84
    cap = ("Le fil conducteur : <b>modéliser</b> (S1), <b>mesurer le coût</b> et choisir un algorithme (S2), "
           "<b>explorer</b> (S3), puis <b>pondérer</b> (S4). Chaque semaine réutilise la précédente.")
    return figure("plan", f, cap)

def build_repr():
    """Version propre de la figure « représentations » (mise en page en colonnes)."""
    arcs = [("1", "2"), ("1", "3"), ("2", "3"), ("3", "1"), ("3", "4")]
    succ = {k: [] for k in "1234"}
    for a, b in arcs:
        succ[a].append(b)
    f = F("rrp", 360, 318, "Un même graphe orienté : dessin, matrice d'adjacence, liste de successeurs et liste d'arcs")
    pos = {"1": (28, 66), "2": (98, 30), "3": (98, 104), "4": (168, 66)}
    f.text(8, 14, "Le graphe (n = 4, m = 5)", "fs-h", anchor="start")
    f.arc(pos["1"], pos["2"], "", r1=13, r2=13)
    f.arc(pos["1"], pos["3"], "", r1=13, r2=13)
    f.arc(pos["2"], pos["3"], "", r1=13, r2=13)
    f.arc(pos["3"], pos["1"], "hot", bend=-14, r1=13, r2=13)
    f.arc(pos["3"], pos["4"], "", r1=13, r2=13)
    for k, v in pos.items():
        f.node(v, k, "", r=13)
    x0, y0, cw, ch = 214, 28, 28, 22
    f.text(x0 + 2.5 * cw, 14, "Matrice n × n", "fs-h")
    for j in range(4):
        f.rect(x0 + (j + 1) * cw, y0, cw, ch, "fs-cell hd", rx=0)
        f.text(x0 + (j + 1) * cw + cw / 2, y0 + 15, str(j + 1), "fs-s")
        f.rect(x0, y0 + (j + 1) * ch, cw, ch, "fs-cell hd", rx=0)
        f.text(x0 + cw / 2, y0 + (j + 1) * ch + 15, str(j + 1), "fs-s")
    for i, a in enumerate("1234"):
        for j, b in enumerate("1234"):
            one = b in succ[a]
            f.rect(x0 + (j + 1) * cw, y0 + (i + 1) * ch, cw, ch, "fs-cell rowh" if one else "fs-cell", rx=0)
            f.text(x0 + (j + 1) * cw + cw / 2, y0 + (i + 1) * ch + 15, "1" if one else "0", "fs-bt" if one else "fs-s")
    f.text(x0 + 2.5 * cw, y0 + 5 * ch + 14, "ligne i = successeurs de i", "fs-s")
    f.line((0, 168), (360, 168), "fs-sep")
    f.text(8, 188, "Liste de successeurs (mémoire n + m)", "fs-h", anchor="start")
    y = 198
    for k in "1234":
        f.rect(8, y, 26, 20, "fs-box nxt", rx=4)
        f.text(21, y + 14, k, "fs-bt")
        x = 44
        for t in succ[k]:
            f.arc((x - 8, y + 10), (x + 2, y + 10), "", r1=0, r2=0)
            f.rect(x + 2, y, 26, 20, "fs-box", rx=4)
            f.text(x + 15, y + 14, t, "fs-bt")
            x += 38
        if not succ[k]:
            f.text(44, y + 14, "∅ (aucun successeur)", "fs-s", anchor="start")
        y += 24
    f.line((0, 298), (360, 298), "fs-sep") if False else None
    f.text(8, 312, "Liste d'arcs : " + "  ".join("(%s,%s)" % a for a in arcs) + "   → m éléments", "fs-s", anchor="start")
    cap = ("Mêmes informations, trois codages : la <b>matrice</b> teste une adjacence en O(1) mais coûte n² ; la <b>liste de successeurs</b> "
           "coûte n + m et donne directement les voisins ; la <b>liste d'arcs</b> convient aux liens riches et aux multigraphes. "
           "L'arc 3 → 1 (rouge) est la seule « marche arrière » : il rend le graphe non symétrique.")
    return figure("repr", f, cap)


def fig_ordre():
    adj = adj_of([("a", "b"), ("b", "c"), ("c", "d")])
    o1, o2 = ["a", "d", "b", "c"], ["a", "b", "c", "d"]
    c1, c2 = sequentiel(adj, o1), sequentiel(adj, o2)
    assert max(c1.values()) + 1 == 3 and max(c2.values()) + 1 == 2
    f = F("ror", 360, 262, "Le même graphe (un chemin) coloré avec deux ordres différents : 3 couleurs ou 2 couleurs")
    for k, (ordre, col, ttl) in enumerate([(o1, c1, "Ordre a, d, b, c → %d couleurs" % (max(c1.values()) + 1)),
                                           (o2, c2, "Ordre a, b, c, d → %d couleurs" % (max(c2.values()) + 1))]):
        f.at(0, k * 130)
        f.text(8, 16, ttl, "fs-h", anchor="start")
        pos = {"a": (48, 62), "b": (128, 62), "c": (208, 62), "d": (288, 62)}
        for u, v in (("a", "b"), ("b", "c"), ("c", "d")):
            f.arc(pos[u], pos[v], "", r1=17, r2=17, directed=False)
        for s_ in "abcd":
            f.node(pos[s_], s_, "c%d" % col[s_], r=17, badge=ordre.index(s_) + 1)
        f.text(8, 104, "badge = rang de traitement|couleurs : " + ", ".join("%s → %d" % (s_, col[s_] + 1) for s_ in "abcd"), "fs-s", anchor="start", dy=14)
    f.at(0, 0)
    f.line((0, 128), (360, 128), "fs-sep")
    cap = ("Un chemin a–b–c–d est biparti : χ = 2. L'ordre a, d, b, c donne a et d la couleur 1, puis b la couleur 2 ; "
           "c a un voisin de couleur 2 (b) et un de couleur 1 (d) : il faut une <b>3<sup>e</sup> couleur</b>. "
           "Le glouton reste correct (coloration propre) mais pas optimal : <b>l'ordre compte</b>.")
    return figure("ordre", f, cap)

def fig_complexite():
    f = F("rcx", 360, 270, "Croissance comparée de n, n log n, n au carré et 2 puissance n")
    x0, y0, W, H = 40, 230, 290, 200
    nmax, ymax = 10, 100
    f.line((x0, y0), (x0 + W + 14, y0), "fs-ax")
    f.line((x0, y0), (x0, y0 - H - 12), "fs-ax")
    f.text(x0 + W + 18, y0 + 4, "n", "fs-s", anchor="start")
    f.text(x0 + 8, y0 - H - 4, "opérations", "fs-s", anchor="start")
    funcs = [("a", lambda n: n), ("b", lambda n: n * math.log2(max(n, 1))), ("c", lambda n: n * n), ("d", lambda n: 2 ** n)]
    ends = {}
    for cls, fn in funcs:
        pts = []
        for i in range(0, 201):
            n = nmax * i / 200
            v = fn(n)
            if v > ymax:
                pts.append((x0 + W * n / nmax, y0 - H))
                break
            pts.append((x0 + W * n / nmax, y0 - H * v / ymax))
        ends[cls] = pts[-1]
        f.add('<path class="fs-cv %s" d="M%s"/>' % (cls, " L".join("%.1f %.1f" % p for p in pts)))
    f.text(ends["d"][0] - 6, y0 - H - 4, "2ⁿ", "fs-lb", anchor="end")
    f.text(ends["c"][0] + 4, ends["c"][1] + 4, "n²", "fs-lb", anchor="start")
    f.text(ends["b"][0] - 4, ends["b"][1] - 9, "n log n", "fs-lb", anchor="end")
    f.text(ends["a"][0] - 4, ends["a"][1] - 9, "n", "fs-lb", anchor="end")
    for n in (0, 5, 10):
        f.text(x0 + W * n / nmax, y0 + 16, str(n), "fs-s")
    f.text(x0 + W / 2, 262, "taille n de l'entrée (sommets ou arêtes)", "fs-s")
    cap = ("Pour n = 10 : n = 10, n log n ≈ 33, n² = 100, 2ⁿ = 1 024 (la courbe sort du cadre dès n ≈ 7). Les trois premières sont <b>polynomiales</b> "
           "(« raisonnables ») ; 2ⁿ (brute force) devient inutilisable très vite. Parcours en O(n + m), Dijkstra en O(n²) ou O(m + n log n).")
    return figure("complexite", f, cap)

def fig_etats():
    f = F("ret", 360, 232, "Les trois états d'un sommet pendant une exploration et la collection de sommets à explorer")
    xs = [8, 128, 248]
    ttl = [("non découvert", "état 0"), ("découvert", "état 1 · marqué"), ("exploré", "état 2")]
    for i, (a, b) in enumerate(ttl):
        f.rect(xs[i], 12, 104, 52, "fs-box nxt" if i == 1 else "fs-box")
        f.text(xs[i] + 52, 34, a, "fs-bt")
        f.text(xs[i] + 52, 52, b, "fs-s")
    f.arc((112, 38), (128, 38), "tree", r1=0, r2=0)
    f.arc((232, 38), (248, 38), "tree", r1=0, r2=0)
    f.text(120, 84, "ajouté + marqué", "fs-s", anchor="middle")
    f.text(262, 84, "retiré : on parcourt|ses successeurs", "fs-s", anchor="middle", dy=14)
    f.line((0, 118), (360, 118), "fs-sep")
    f.text(8, 138, "Collection « à explorer » : tout se joue ici", "fs-h", anchor="start")
    f.rect(8, 148, 168, 76, "fs-box", rx=8)
    f.text(92, 168, "FILE (FIFO)", "fs-bt")
    f.text(92, 186, "retire le plus ancien", "fs-s")
    f.text(92, 204, "→ BFS : par niveaux", "fs-s")
    f.rect(184, 148, 168, 76, "fs-box", rx=8)
    f.text(268, 168, "PILE (LIFO)", "fs-bt")
    f.text(268, 186, "retire le dernier ajouté", "fs-s")
    f.text(268, 204, "→ DFS : en profondeur", "fs-s")
    cap = ("Un sommet n'est ajouté <b>qu'une fois</b> (marqué à l'ajout). On découvre <b>exactement</b> les sommets atteignables depuis le départ, "
           "quelle que soit la collection ; seul l'<b>ordre</b> change. Complexité O(n + m) avec des listes de successeurs.")
    return figure("etats", f, cap)

def fig_dijkstra():
    succ = succ_w(DIJ_EDGES)
    dp, par, order, rows = dijkstra(succ, "B")
    assert order == list("BCADEF") and [dp[s_] for s_ in order] == [0, 2, 3, 4, 6, 9]
    assert [par[s_] for s_ in order] == [None, "B", "C", "C", "D", "A"]
    f = F("rdj", 440, 350, "Exercice 9 : plus courts chemins depuis B, arborescence en bleu, ordre de marquage et distances")
    tree = {(par[s_], s_) for s_ in par if par[s_]}
    pairs = {(a, b) for a, b, _ in DIJ_EDGES}
    f.at(0, 22)
    for a, b, w in DIJ_EDGES:
        bend = -16 if (b, a) in pairs else 0
        cls = "tree" if (a, b) in tree else "faint"
        f.arc(DIJ_POS[a], DIJ_POS[b], cls, bend=bend, r1=17, r2=17, label=str(w), loff=(-13 if bend else -12))
    for s_, p in DIJ_POS.items():
        f.node(p, s_, "root" if s_ == "B" else "", r=17, badge=order.index(s_) + 1)
        f.text(p[0], p[1] + 36 if s_ in ("B", "C", "E") else p[1] - 28, "d = " + fmt(dp[s_]), "fs-s")
    f.at(0, 0)
    f.text(8, 318, "badge = ordre de marquage · d = distance définitive|flèches bleues = parents (plus courts chemins)|chemin B → F : " + " → ".join(chemin(par, "F")) + " (longueur pondérée " + str(dp["F"]) + ")", "fs-s", anchor="start", dy=15)
    cap = ("Dijkstra depuis B : à chaque étape on marque le sommet non marqué de plus petite distance provisoire, puis on met à jour ses successeurs non marqués. "
           "Le chemin se lit en <b>remontant les parents</b> depuis la destination.")
    return figure("dijkstra", f, cap)

def chemin(par, t):
    out = [t]
    while par[out[-1]]:
        out.append(par[out[-1]])
    return out[::-1]


def fig_bfs_dij():
    succ = succ_w(BFSX_EDGES)
    dp, par, order, _ = dijkstra(succ, "A")
    assert dp["D"] == 13 and chemin(par, "D") == ["A", "C", "B", "D"]
    f = F("rbd", 480, 312, "Contre-exemple du BFS : le chemin le plus court en arcs n'est pas le plus court en poids")
    for k, (ttl, path, cls) in enumerate([("BFS : 2 arcs, longueur pondérée 12 + 3 = 15", ["A", "B", "D"], "hot"),
                                         ("Dijkstra : 3 arcs, longueur pondérée 6 + 4 + 3 = 13", ["A", "C", "B", "D"], "tree")]):
        f.at(0, k * 156)
        f.text(8, 18, ttl, "fs-h", anchor="start")
        f.at(0, k * 156 + 40)
        used = set(zip(path, path[1:]))
        for a, b, w in BFSX_EDGES:
            c = cls if (a, b) in used else "faint"
            f.arc(BFSX_POS[a], BFSX_POS[b], c, r1=17, r2=17, label=str(w), loff=(-12 if (a, b) in (("A", "C"), ("C", "B")) else 14))
        for s_, p in BFSX_POS.items():
            f.node(p, s_, "root" if s_ == "A" else ("hotn" if (s_ in path and cls == "hot") else ""), r=17)
    f.at(0, 0)
    f.line((0, 156), (480, 156), "fs-sep")
    cap = ("Le BFS découvre D après 2 arcs (A → B → D) et s'arrête là : il ne compare pas les poids. Le chemin A → C → B → D a plus d'arcs mais un poids "
           "plus faible. D'où la <b>distance provisoire</b> mise à jour par Dijkstra.")
    return figure("bfs_dij", f, cap)

def fig_choix():
    f = F("rch", 360, 292, "Quel algorithme choisir selon la question posée")
    f.rect(70, 6, 220, 34, "fs-box nxt")
    f.text(180, 28, "Que demande l'énoncé ?", "fs-bt")
    rows = [("Répartir, éviter des|conflits (coloration)", "Séquentiel, W-P, DSATUR|(heuristiques) ;|brute force si petit"),
            ("Atteignable ? Moins|d'arcs ? Composantes ?", "BFS (file) / DFS (pile)|O(n + m) ; chemin =|remonter les parents"),
            ("Plus court chemin|avec poids ≥ 0", "Dijkstra O(n²) ou|O(m + n log n) (tas)|négatifs : Bellman-Ford")]
    y = 56
    for k, (a, b) in enumerate(rows):
        f.line((180, 40), (180, 50), "fs-ln")
        f.rect(6, y, 160, 62, "fs-box")
        f.text(86, y + 26, a, "fs-s", dy=15)
        f.arc((168, y + 31), (186, y + 31), "tree", r1=0, r2=0)
        f.rect(188, y, 166, 62, "fs-box nxt" if k == 2 else "fs-box")
        f.text(271, y + 21, b, "fs-s", dy=14)
        y += 78
    cap = "Réflexe d'examen : identifier d'abord <b>la question</b> (optimiser une coloration, atteindre, minimiser un poids), puis l'algorithme, puis la structure de données."
    return figure("choix", f, cap)

def table_col():
    adj = adj_of(CHEM_EDGES)
    seq = sequentiel(adj, CHEM_NODES)
    ordre_deg = sorted(CHEM_NODES, key=lambda s: (-len(adj[s]), CHEM_NODES.index(s)))
    ordonne = sequentiel(adj, ordre_deg)
    wp, wp_ordre, classes = welsh_powell(adj, CHEM_NODES)
    ds, trace = dsatur(adj, CHEM_NODES)
    k = lambda c: max(c.values()) + 1
    assert (k(seq), k(ordonne), k(wp), k(ds)) == (3, 2, 2, 2), (k(seq), k(ordonne), k(wp), k(ds))
    deg = {s: len(adj[s]) for s in CHEM_NODES}
    h = '<div class="tw"><table>\n<tr><th>Algorithme</th><th>Ordre / déroulé</th><th>Couleurs</th></tr>\n'
    h += "<tr><td><b>Séquentiel</b> (ordre p1 … p8)</td><td>" + ", ".join("%s → %d" % (sub(s), seq[s] + 1) for s in CHEM_NODES) + "</td><td><b>%d</b></td></tr>\n" % k(seq)
    h += "<tr><td><b>Séquentiel ordonné</b> (degré décroissant)</td><td>ordre : %s ; " % ", ".join(sub(s) for s in ordre_deg) + ", ".join("%s → %d" % (sub(s), ordonne[s] + 1) for s in ordre_deg) + "</td><td><b>%d</b></td></tr>\n" % k(ordonne)
    h += "<tr><td><b>Welsh-Powell</b> (une couleur à la fois)</td><td>" + " ; ".join("couleur %d : {%s}" % (c + 1, ", ".join(sub(s) for s in cl)) for c, cl in classes) + "</td><td><b>%d</b></td></tr>\n" % k(wp)
    h += "<tr><td><b>DSATUR</b></td><td>" + " ; ".join("%s (sat %d, deg %d) → %d" % (sub(s), sat[s], deg[s], c + 1) for s, sat, c in trace) + "</td><td><b>%d</b></td></tr>\n" % k(ds)
    h += "</table></div>\n"
    return h, ordre_deg


def table_dij():
    succ = succ_w(DIJ_EDGES)
    dp, par, order, rows = dijkstra(succ, "B")
    ids = sorted(succ)
    h = '<div class="tw"><table class="mat">\n<tr><th>Étape</th><th>Marqué</th>' + "".join("<th>%s</th>" % s for s in ids) + "</tr>\n"
    for i, (m, d, p, mk) in enumerate(rows):
        cells = ""
        for s in ids:
            txt = fmt(d[s]) + ("" if p[s] is None else " (%s)" % p[s])
            if s in mk:
                cells += '<td class="one"><b>%s</b></td>' % txt
            else:
                cells += "<td>%s</td>" % txt
        h += "<tr><th>%d</th><td>%s</td>%s</tr>\n" % (i, m or "—", cells)
    h += "</table></div>\n"
    return h


# ------------------------------------------------------------------ CSS et écriture
CSS_BLOCK = CSS_BEGIN + """
.ffig .fs-ax{fill:none;stroke:var(--muted);stroke-width:1.6}
.ffig .fs-cv{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ffig .fs-cv.a{stroke:var(--c2s)}
.ffig .fs-cv.b{stroke:var(--accent)}
.ffig .fs-cv.c{stroke:var(--warm)}
.ffig .fs-cv.d{stroke:var(--hot)}
.algo .meta .tag{text-transform:none;letter-spacing:0}
.rev-sec{margin-top:28px}
.rev-sec>h2{font-size:1.35rem;padding-bottom:6px;border-bottom:2px solid var(--accent-soft)}
.algo{border:1px solid var(--line);border-left:5px solid var(--accent);border-radius:12px;background:var(--surface);padding:12px 16px;margin:16px 0}
.algo>h3{margin:.1em 0 .4em}
.algo .meta{display:flex;flex-wrap:wrap;gap:6px 8px;margin:.3em 0 .6em}
.algo .meta .tag{font-size:.7rem}
.algo p{margin:.4em 0}
.qa details{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:8px 0;background:var(--surface)}
.qa summary{cursor:pointer;font-weight:600}
.qa details[open] summary{margin-bottom:6px;color:var(--accent)}
@media print{.qa details{break-inside:avoid}.algo{break-inside:avoid}}
""" + CSS_END


def write_css():
    with open(CSS, encoding="utf-8", newline="") as fh:
        css = fh.read()
    pat = re.compile(re.escape(CSS_BEGIN) + r".*?" + re.escape(CSS_END), re.S)
    if pat.search(css):
        css = pat.sub(lambda m: CSS_BLOCK, css)
    else:
        css = css.rstrip("\n") + "\n\n" + CSS_BLOCK + "\n"
    with open(CSS, "r+", encoding="utf-8", newline="") as fh:
        fh.seek(0)
        fh.write(css)
        fh.truncate()


def ecrire(name, html):
    with open(os.path.join(OUT, "r_%s.html" % name), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(html)


def main():
    os.makedirs(OUT, exist_ok=True)
    ecrire("plan", fig_plan())
    ecrire("repr", build_repr())
    ecrire("ordre", fig_ordre())
    ecrire("complexite", fig_complexite())
    ecrire("etats", fig_etats())
    ecrire("dijkstra", fig_dijkstra())
    ecrire("bfs_dij", fig_bfs_dij())
    ecrire("choix", fig_choix())
    t, _ = table_col()
    ecrire("table_col", t)
    ecrire("table_dij", table_dij())
    write_css()
    print("10 fragments écrits dans parts/figs/ (r_*.html), CSS mis à jour.")


if __name__ == "__main__":
    main()
