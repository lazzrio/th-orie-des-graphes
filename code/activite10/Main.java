import java.io.IOException;
import java.util.LinkedList;

public class Main {
    public static void main(String[] args) throws IOException {
        Graphe g=new Graphe("grille.txt");
        //Les deux points sont donnés en arguments : ligne et colonne du départ, puis de l'arrivée
        //sans arguments, on prend (3,0) comme départ et (3,7) comme arrivée
        int ligneDepart=3,colonneDepart=0,ligneArrivee=3,colonneArrivee=7;
        if(args.length==4){
            ligneDepart=Integer.parseInt(args[0]);
            colonneDepart=Integer.parseInt(args[1]);
            ligneArrivee=Integer.parseInt(args[2]);
            colonneArrivee=Integer.parseInt(args[3]);
        }
        Sommet depart=g.getSommet(ligneDepart,colonneDepart);
        Sommet arrivee=g.getSommet(ligneArrivee,colonneArrivee);

        LinkedList<Arc> chemin=Dijkstra.plusCourtChemin(depart,arrivee);

        //affichage du chemin : le départ puis l'arrivée de chaque arc
        System.out.print(depart);
        for(Arc a:chemin){
            System.out.print(" -> "+a.getArrivee());
        }
        System.out.println();
        //le dénivelé positif cumulé est la distance provisoire de l'arrivée
        System.out.println(chemin.size()+" cases, denivele positif cumule = "+(int)arrivee.dp+" m");
    }
}
