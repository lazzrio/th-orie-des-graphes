#!/usr/bin/env python3
"""Génère parts/figs/s5_grille.html : la grille d'altitudes de l'activité 10 avec deux itinéraires de (3,0) à (3,7).
Le chemin Dijkstra est celui affiché par code/activite10 (java Main 3 0 3 7) ; le chemin direct suit la ligne 3."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALT = [
    [10, 12, 15, 20, 25, 22, 18, 14],
    [11, 16, 25, 35, 40, 33, 24, 16],
    [13, 22, 38, 50, 55, 45, 30, 18],
    [15, 28, 45, 58, 60, 52, 35, 20],
    [14, 26, 42, 55, 57, 48, 32, 19],
    [12, 20, 33, 44, 46, 38, 26, 15],
    [11, 15, 22, 28, 30, 25, 18, 13],
    [10, 12, 14, 16, 18, 16, 14, 12],
]
BFS = [(3, c) for c in range(8)]
DIJ = [(3, 0), (4, 0), (5, 0), (6, 0), (7, 0)] + [(7, c) for c in range(1, 8)] + [(6, 7), (5, 7), (4, 7), (3, 7)]

h = ['<figure class="fig" style="max-width:520px;margin:10px auto"><div class="tw" style="margin:0"><table class="grid5" aria-label="Grille des altitudes">']
lo, hi = 10, 60
for l in range(8):
    h.append("<tr>")
    for c in range(8):
        a = ALT[l][c]
        t = (a - lo) / (hi - lo)
        cls = []
        if (l, c) in BFS:
            cls.append("p1")
        if (l, c) in DIJ:
            cls.append("p2")
        mark = ""
        if (l, c) == (3, 0):
            mark = "D"
        if (l, c) == (3, 7):
            mark = "A"
        style = "background:rgba(176,120,40,%.2f)" % (0.08 + 0.55 * t)
        h.append('<td class="%s" style="%s">%d%s</td>' % (" ".join(cls), style, a, ('<sup>%s</sup>' % mark) if mark else ""))
    h.append("</tr>")
h.append("</table></div>")
h.append('<figcaption>Altitudes (m), colline au centre. <span class="lg p1">&nbsp;&nbsp;</span> chemin direct : (3,0) → (3,7), 7 cases, D⁺ = 45 m · '
         '<span class="lg p2">&nbsp;&nbsp;</span> dénivelé minimum : 15 cases, D⁺ = 16 m. D = départ, A = arrivée.</figcaption></figure>')
out = os.path.join(ROOT, "parts", "figs", "s5_grille.html")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(h) + "\n")
print(out)
