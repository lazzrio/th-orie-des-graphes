import java.util.*;

/**
 * Chapitre 6 : graphe transposé, test de forte connexité, composantes fortement connexes (CFC),
 * graphe réduit, sources et puits. Graphe orienté représenté par listes de successeurs.
 */
public class Cfc {

    /** Exercice 10 : graphe transposé (on inverse tous les arcs). Complexité O(n + m). */
    static ArrayList<ArrayList<Integer>> transpose(ArrayList<ArrayList<Integer>> g) {
        int n = g.size();
        ArrayList<ArrayList<Integer>> t = new ArrayList<ArrayList<Integer>>();
        for (int i = 0; i < n; i++) t.add(new ArrayList<Integer>());
        for (int u = 0; u < n; u++)
            for (int v : g.get(u)) t.get(v).add(u);       // arc u -> v dans G devient v -> u dans tG
        return t;
    }

    /** BFS : ensemble des sommets atteignables depuis s (s compris). O(n + m). */
    static boolean[] descendants(ArrayList<ArrayList<Integer>> g, int s) {
        boolean[] vu = new boolean[g.size()];
        ArrayDeque<Integer> file = new ArrayDeque<Integer>();
        vu[s] = true;
        file.add(s);
        while (!file.isEmpty()) {
            int u = file.poll();
            for (int v : g.get(u)) {
                if (!vu[v]) {
                    vu[v] = true;
                    file.add(v);
                }
            }
        }
        return vu;
    }

    static boolean tous(boolean[] t) {
        for (boolean b : t) if (!b) return false;
        return true;
    }

    /** Test « intuitif » : un BFS depuis chaque sommet. O(n (n + m)). */
    static boolean fortementConnexeIntuitif(ArrayList<ArrayList<Integer>> g) {
        for (int s = 0; s < g.size(); s++)
            if (!tous(descendants(g, s))) return false;
        return true;
    }

    /** Test avec le transposé : un BFS sur G et un BFS sur tG depuis un même sommet. O(n + m). */
    static boolean fortementConnexe(ArrayList<ArrayList<Integer>> g) {
        if (!tous(descendants(g, 0))) return false;
        return tous(descendants(transpose(g), 0));
    }

    /** CFC(x) = Desc(x) inter Asc(x), avec Asc(x) = Desc(x) dans le transposé. O(n + m). */
    static ArrayList<Integer> cfcDe(ArrayList<ArrayList<Integer>> g, ArrayList<ArrayList<Integer>> tg, int x) {
        boolean[] desc = descendants(g, x);
        boolean[] asc = descendants(tg, x);
        ArrayList<Integer> c = new ArrayList<Integer>();
        for (int y = 0; y < g.size(); y++) if (desc[y] && asc[y]) c.add(y);
        return c;
    }

    /** Toutes les CFC en relançant cfcDe pour chaque sommet pas encore classé : O(n (n + m)). */
    static ArrayList<ArrayList<Integer>> toutesCfc(ArrayList<ArrayList<Integer>> g) {
        ArrayList<ArrayList<Integer>> tg = transpose(g);
        boolean[] classe = new boolean[g.size()];
        ArrayList<ArrayList<Integer>> res = new ArrayList<ArrayList<Integer>>();
        for (int x = 0; x < g.size(); x++) {
            if (!classe[x]) {
                ArrayList<Integer> c = cfcDe(g, tg, x);
                for (int y : c) classe[y] = true;
                res.add(c);
            }
        }
        return res;
    }

    /** Kosaraju : DFS récursif sur tG (ordre de fin), puis DFS sur G dans l'ordre inverse de fin. O(n + m). */
    static ArrayList<ArrayList<Integer>> kosaraju(ArrayList<ArrayList<Integer>> g) {
        int n = g.size();
        ArrayList<ArrayList<Integer>> tg = transpose(g);
        boolean[] vu = new boolean[n];
        ArrayList<Integer> fin = new ArrayList<Integer>();
        for (int s = 0; s < n; s++) if (!vu[s]) dfsFin(tg, s, vu, fin);
        // le dernier sommet terminé est dans une source de tGR, donc dans un puits de GR
        boolean[] pris = new boolean[n];
        ArrayList<ArrayList<Integer>> res = new ArrayList<ArrayList<Integer>>();
        for (int i = n - 1; i >= 0; i--) {
            int s = fin.get(i);
            if (!pris[s]) {
                ArrayList<Integer> c = new ArrayList<Integer>();
                dfsCollecte(g, s, pris, c);
                Collections.sort(c);
                res.add(c);
            }
        }
        return res;
    }

    static void dfsFin(ArrayList<ArrayList<Integer>> g, int u, boolean[] vu, ArrayList<Integer> fin) {
        vu[u] = true;
        for (int v : g.get(u)) if (!vu[v]) dfsFin(g, v, vu, fin);
        fin.add(u);
    }

    static void dfsCollecte(ArrayList<ArrayList<Integer>> g, int u, boolean[] pris, ArrayList<Integer> c) {
        pris[u] = true;
        c.add(u);
        for (int v : g.get(u)) if (!pris[v]) dfsCollecte(g, v, pris, c);
    }

    // ---------------------------------------------------------------- données et affichage
    static ArrayList<ArrayList<Integer>> graphe(int n, int[][] arcs) {
        ArrayList<ArrayList<Integer>> g = new ArrayList<ArrayList<Integer>>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<Integer>());
        for (int[] a : arcs) g.get(a[0]).add(a[1]);
        return g;
    }

    static String nom(int i, String[] noms) { return noms == null ? String.valueOf(i) : noms[i]; }

    static void afficherListes(String titre, ArrayList<ArrayList<Integer>> g, String[] noms) {
        System.out.println(titre);
        for (int u = 0; u < g.size(); u++) {
            StringBuilder sb = new StringBuilder("  " + nom(u, noms) + " : ");
            for (int v : g.get(u)) sb.append(nom(v, noms)).append(' ');
            System.out.println(sb);
        }
    }

    static String ens(ArrayList<Integer> c, String[] noms) {
        StringBuilder sb = new StringBuilder("{");
        for (int i = 0; i < c.size(); i++) sb.append(i > 0 ? ", " : "").append(nom(c.get(i), noms));
        return sb.append("}").toString();
    }

    /** Graphe réduit, sources et puits (au niveau des CFC). */
    static void reduit(ArrayList<ArrayList<Integer>> g, ArrayList<ArrayList<Integer>> cfc, String[] noms) {
        int n = g.size();
        int[] num = new int[n];
        for (int i = 0; i < cfc.size(); i++) for (int s : cfc.get(i)) num[s] = i;
        TreeSet<String> arcs = new TreeSet<String>();
        int[] ent = new int[cfc.size()], sor = new int[cfc.size()];
        HashSet<String> deja = new HashSet<String>();
        for (int u = 0; u < n; u++)
            for (int v : g.get(u))
                if (num[u] != num[v] && deja.add(num[u] + ">" + num[v])) {
                    arcs.add(ens(cfc.get(num[u]), noms) + " -> " + ens(cfc.get(num[v]), noms));
                    sor[num[u]]++;
                    ent[num[v]]++;
                }
        System.out.println("  ordre du graphe reduit = " + cfc.size() + " (nombre de CFC), arcs :");
        for (String a : arcs) System.out.println("    " + a);
        StringBuilder src = new StringBuilder(), pui = new StringBuilder();
        for (int i = 0; i < cfc.size(); i++) {
            if (ent[i] == 0) src.append(ens(cfc.get(i), noms)).append(' ');
            if (sor[i] == 0) pui.append(ens(cfc.get(i), noms)).append(' ');
        }
        System.out.println("  CFC sources : " + src);
        System.out.println("  CFC puits   : " + pui);
    }

    static void etudier(String titre, ArrayList<ArrayList<Integer>> g, String[] noms) {
        System.out.println("===== " + titre);
        System.out.println("  fortement connexe (intuitif) : " + fortementConnexeIntuitif(g)
                + " ; (avec transpose) : " + fortementConnexe(g));
        ArrayList<ArrayList<Integer>> cfc = toutesCfc(g);
        StringBuilder sb = new StringBuilder();
        for (ArrayList<Integer> c : cfc) sb.append(ens(c, noms)).append(' ');
        System.out.println("  CFC (Desc inter Asc) : " + sb);
        ArrayList<ArrayList<Integer>> k = kosaraju(g);
        sb = new StringBuilder();
        for (ArrayList<Integer> c : k) sb.append(ens(c, noms)).append(' ');
        System.out.println("  CFC (Kosaraju, ordre de decouverte) : " + sb);
        reduit(g, cfc, noms);
    }

    public static void main(String[] args) {
        String[] L = {"A", "B", "C", "D", "E", "F", "G", "H"};
        // exercice 10 : G, G et H n'ont pas de successeur (puits)
        ArrayList<ArrayList<Integer>> g10 = graphe(8, new int[][]{{0, 1}, {0, 2}, {1, 2}, {1, 4}, {2, 0}, {2, 3}, {3, 4}, {4, 5}, {4, 7}, {5, 4}, {5, 3}, {5, 6}});
        afficherListes("Exercice 10 : G", g10, L);
        afficherListes("Exercice 10 : transpose de G", transpose(g10), L);
        etudier("Exercice 10 / page 7 : graphe A..H", g10, L);

        // exercice 11
        ArrayList<ArrayList<Integer>> g11 = graphe(10, new int[][]{{0, 8}, {0, 3}, {0, 1}, {1, 8}, {1, 2}, {2, 3}, {2, 4}, {2, 9}, {9, 1}, {3, 5}, {4, 7}, {7, 6}, {6, 4}});
        etudier("Exercice 11", g11, null);

        // graphes de la page 5
        etudier("G1", graphe(3, new int[][]{{2, 0}, {0, 1}, {1, 2}}), null);
        etudier("G2", graphe(5, new int[][]{{3, 0}, {0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 1}}), null);
        etudier("G3", graphe(3, new int[][]{{2, 0}, {0, 1}}), null);
        etudier("G4", graphe(6, new int[][]{{3, 4}, {4, 5}, {5, 3}, {1, 3}, {0, 1}, {1, 2}, {2, 0}}), null);
    }
}
