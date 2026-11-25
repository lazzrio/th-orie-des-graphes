import java.util.ArrayList;

/** Un point géographique (une case de la grille) : position, altitude et arcs sortants. */
public class Sommet {
    private final int ligne;
    private final int colonne;
    private final double altitude;
    private final ArrayList<Arc> arcsSortants = new ArrayList<Arc>();

    // état de l'algorithme de Dijkstra
    double dp = Double.POSITIVE_INFINITY;   // distance provisoire (dénivelé positif cumulé)
    boolean marque = false;
    Arc arcParent = null;                   // arc par lequel on est arrivé

    public Sommet(int ligne, int colonne, double altitude) {
        this.ligne = ligne;
        this.colonne = colonne;
        this.altitude = altitude;
    }

    public void ajouterArcSortant(Arc a) { arcsSortants.add(a); }
    public ArrayList<Arc> getArcsSortants() { return arcsSortants; }
    public int getLigne() { return ligne; }
    public int getColonne() { return colonne; }
    public double getAltitude() { return altitude; }

    @Override
    public String toString() { return "(" + ligne + "," + colonne + ")"; }
}
