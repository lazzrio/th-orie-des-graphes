import java.util.ArrayList;

/** Un itinéraire = suite ordonnée d'arcs. */
public class Itineraire {
    private final Sommet depart;
    private final Sommet arrivee;
    private final ArrayList<Arc> arcs;

    public Itineraire(Sommet depart, Sommet arrivee, ArrayList<Arc> arcs) {
        this.depart = depart;
        this.arrivee = arrivee;
        this.arcs = arcs;
    }

    public int getNbArcs() { return arcs.size(); }

    public double getDenivelePositifCumule() {
        double total = 0;
        for (Arc a : arcs) total += a.getDenivelePos();
        return total;
    }

    public double getDistance() {
        double total = 0;
        for (Arc a : arcs) total += a.getDistance();
        return total;
    }

    public void afficher(String titre) {
        System.out.println("--- " + titre);
        StringBuilder sb = new StringBuilder(depart.toString());
        for (Arc a : arcs) sb.append(" -> ").append(a.getArrivee());
        System.out.println(sb);
        System.out.println("distance = " + (int) getDistance() + " cases, denivele positif cumule = " + (int) getDenivelePositifCumule() + " m");
    }
}
