import java.util.ArrayList;

/** Un point géographique (une case de la grille) : position et altitude. */
public class Sommet {
    private final int id;
    private final int ligne;
    private final int colonne;
    private final double altitude;
    private final ArrayList<Arc> arcsSortants = new ArrayList<Arc>();

    public Sommet(int id, int ligne, int colonne, double altitude) {
        this.id = id;
        this.ligne = ligne;
        this.colonne = colonne;
        this.altitude = altitude;
    }

    public void ajouterArcSortant(Arc a) { arcsSortants.add(a); }
    public ArrayList<Arc> getArcsSortants() { return arcsSortants; }
    public int getId() { return id; }
    public int getLigne() { return ligne; }
    public int getColonne() { return colonne; }
    public double getAltitude() { return altitude; }

    @Override
    public String toString() { return "(" + ligne + "," + colonne + ")"; }
}
