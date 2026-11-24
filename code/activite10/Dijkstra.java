import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedList;
import java.util.PriorityQueue;

/** Recherche d'un itinéraire de dénivelé positif cumulé minimum (algorithme de Dijkstra). */
public class Dijkstra {

    /** Élément de la file de priorité : un sommet et sa distance provisoire au moment de l'insertion. */
    private static class Etat implements Comparable<Etat> {
        final Sommet sommet;
        final double dp;
        Etat(Sommet sommet, double dp) { this.sommet = sommet; this.dp = dp; }
        public int compareTo(Etat o) { return Double.compare(dp, o.dp); }
    }

    /**
     * critereDenivele = true : on minimise le dénivelé positif cumulé ;
     * false : on minimise le nombre de cases (poids 1 par arc, équivalent d'un BFS).
     */
    public static Itineraire plusCourtChemin(Graphe g, Sommet depart, Sommet arrivee, boolean critereDenivele) {
        int n = g.getSommets().size();
        double[] dp = new double[n];
        Arrays.fill(dp, Double.POSITIVE_INFINITY);
        boolean[] marque = new boolean[n];
        Arc[] arcParent = new Arc[n];

        dp[depart.getId()] = 0;
        PriorityQueue<Etat> file = new PriorityQueue<Etat>();
        file.add(new Etat(depart, 0));

        while (!file.isEmpty()) {
            Sommet u = file.poll().sommet;
            if (marque[u.getId()]) continue;      // entrée périmée : u est déjà marqué avec une meilleure distance
            marque[u.getId()] = true;
            if (u == arrivee) break;              // arrêt dès que l'arrivée est marquée
            for (Arc a : u.getArcsSortants()) {
                Sommet v = a.getArrivee();
                double poids = critereDenivele ? a.getDenivelePos() : a.getDistance();
                if (!marque[v.getId()] && dp[u.getId()] + poids < dp[v.getId()]) {
                    dp[v.getId()] = dp[u.getId()] + poids;
                    arcParent[v.getId()] = a;
                    file.add(new Etat(v, dp[v.getId()]));
                }
            }
        }
        // reconstitution : on remonte les arcs parents de l'arrivée jusqu'au départ
        LinkedList<Arc> arcs = new LinkedList<Arc>();
        Sommet courant = arrivee;
        while (courant != depart) {
            Arc a = arcParent[courant.getId()];
            arcs.addFirst(a);
            courant = a.getDepart();
        }
        return new Itineraire(depart, arrivee, new ArrayList<Arc>(arcs));
    }
}
