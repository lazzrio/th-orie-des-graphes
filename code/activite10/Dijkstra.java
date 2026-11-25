import java.util.LinkedList;
import java.util.PriorityQueue;

/** Recherche de l'itinéraire de dénivelé positif cumulé minimum (algorithme de Dijkstra). */
public class Dijkstra {

    /** Retourne la suite d'arcs de depart à arrivee. À appeler une seule fois par graphe chargé. */
    public static LinkedList<Arc> plusCourtChemin(Sommet depart, Sommet arrivee) {
        // au départ, tous les sommets ont dp = infini (voir Sommet) ; seul le départ vaut 0
        depart.dp = 0;
        PriorityQueue<Sommet> file = new PriorityQueue<Sommet>((a, b) -> Double.compare(a.dp, b.dp));
        file.add(depart);

        while (!file.isEmpty()) {
            Sommet u = file.poll();               // sommet non marqué de plus petite distance provisoire
            u.marque = true;
            if (u == arrivee) break;              // arrêt dès que l'arrivée est marquée
            for (Arc a : u.getArcsSortants()) {
                Sommet v = a.getArrivee();
                if (!v.marque && u.dp + a.getPoids() < v.dp) {
                    file.remove(v);               // on retire v avant de changer sa priorité
                    v.dp = u.dp + a.getPoids();
                    v.arcParent = a;
                    file.add(v);
                }
            }
        }

        // on remonte les arcs parents de l'arrivée jusqu'au départ
        LinkedList<Arc> chemin = new LinkedList<Arc>();
        for (Sommet s = arrivee; s != depart; s = s.arcParent.getDepart())
            chemin.addFirst(s.arcParent);
        return chemin;
    }
}
