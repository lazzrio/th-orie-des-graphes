import java.util.ArrayList;

public class Sommet {
    private int ligne;
    private int colonne;
    private double altitude;
    private ArrayList<Arc> arcsSortants;

    //Pour l'algorithme de Dijkstra
    //dp : distance provisoire, c'est le dénivelé positif cumulé le plus petit trouvé jusqu'ici
    //marque : vrai quand dp est définitive
    //arcParent : arc par lequel on est arrivé sur ce sommet
    double dp=Double.POSITIVE_INFINITY;
    boolean marque=false;
    Arc arcParent=null;

    public Sommet(int ligne,int colonne,double altitude){
        this.ligne=ligne;
        this.colonne=colonne;
        this.altitude=altitude;
        this.arcsSortants=new ArrayList<Arc>();
    }

    public void ajouterArcSortant(Arc a){
        arcsSortants.add(a);
    }

    public ArrayList<Arc> getArcsSortants(){
        return arcsSortants;
    }

    public int getLigne(){
        return ligne;
    }

    public int getColonne(){
        return colonne;
    }

    public double getAltitude(){
        return altitude;
    }

    public String toString(){
        return "("+ligne+","+colonne+")";
    }
}
