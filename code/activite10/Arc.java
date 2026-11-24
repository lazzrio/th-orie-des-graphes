/**
 * Un tronçon de route parcouru dans un sens : de depart vers arrivee.
 * Une route (non orientée) donne deux arcs, car la montée dépend du sens du parcours.
 */
public class Arc {
    private final Sommet depart;
    private final Sommet arrivee;
    private final double distance;     // longueur de la route (en cases ici)
    private final double denivelePos;  // montée dans ce sens, calculée à partir des altitudes

    public Arc(Sommet depart, Sommet arrivee, double distance) {
        this.depart = depart;
        this.arrivee = arrivee;
        this.distance = distance;
        // poids = montée uniquement : une descente ne coûte rien (poids 0, donc jamais négatif)
        this.denivelePos = Math.max(0, arrivee.getAltitude() - depart.getAltitude());
    }

    public Sommet getDepart() { return depart; }
    public Sommet getArrivee() { return arrivee; }
    public double getDistance() { return distance; }
    public double getDenivelePos() { return denivelePos; }
}
