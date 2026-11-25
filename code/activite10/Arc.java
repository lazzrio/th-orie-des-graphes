/**
 * Un tronçon de route parcouru dans un sens : de depart vers arrivee.
 * Une route utilisable dans les deux sens donne deux arcs, car la montée dépend du sens.
 */
public class Arc {
    private final Sommet depart;
    private final Sommet arrivee;
    private final double poids;   // dénivelé positif : la montée dans ce sens

    public Arc(Sommet depart, Sommet arrivee) {
        this.depart = depart;
        this.arrivee = arrivee;
        // une descente coûte 0 : le poids n'est jamais négatif
        this.poids = Math.max(0, arrivee.getAltitude() - depart.getAltitude());
    }

    public Sommet getDepart() { return depart; }
    public Sommet getArrivee() { return arrivee; }
    public double getPoids() { return poids; }
}
