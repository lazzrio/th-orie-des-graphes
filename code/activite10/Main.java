import java.io.IOException;
import java.util.LinkedList;

public class Main {
    public static void main(String[] args) throws IOException {
        Graphe g = new Graphe("grille.txt");

        // points choisis par l'utilisateur : ligne et colonne du départ, puis de l'arrivée
        // (java Main l1 c1 l2 c2 ; sinon valeurs par défaut)
        int l1 = 3, c1 = 0, l2 = 3, c2 = 7;
        if (args.length == 4) {
            l1 = Integer.parseInt(args[0]);
            c1 = Integer.parseInt(args[1]);
            l2 = Integer.parseInt(args[2]);
            c2 = Integer.parseInt(args[3]);
        }
        Sommet depart = g.getSommet(l1, c1);
        Sommet arrivee = g.getSommet(l2, c2);

        LinkedList<Arc> chemin = Dijkstra.plusCourtChemin(depart, arrivee);

        StringBuilder sb = new StringBuilder(depart.toString());
        for (Arc a : chemin) sb.append(" -> ").append(a.getArrivee());
        System.out.println(sb);
        System.out.println(chemin.size() + " cases, denivele positif cumule = " + (int) arrivee.dp + " m");
    }
}
