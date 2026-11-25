import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Scanner;

public class Graphe {
    private int nbLignes;
    private int nbColonnes;
    private ArrayList<Sommet> sommets;

    //Le fichier contient sur la première ligne le nombre de lignes et le nombre de colonnes
    //puis une ligne par ligne de la grille avec les altitudes séparées par des espaces
    public Graphe(String fichier) throws IOException {
        sommets=new ArrayList<Sommet>();
        Scanner sc=new Scanner(new File(fichier));
        nbLignes=sc.nextInt();
        nbColonnes=sc.nextInt();
        //chaque case de la grille est un sommet
        for(int l=0;l<nbLignes;l++){
            for(int c=0;c<nbColonnes;c++){
                sommets.add(new Sommet(l,c,sc.nextDouble()));
            }
        }
        sc.close();
        //Chaque case est reliée à ses 4 voisines : haut, bas, gauche, droite
        //on crée un arc par sens, car la montée dépend du sens
        int[][] directions={{-1,0},{1,0},{0,-1},{0,1}};
        for(Sommet s:sommets){
            for(int[] d:directions){
                int l=s.getLigne()+d[0];
                int c=s.getColonne()+d[1];
                //on ne garde que les voisines qui sont dans la grille
                if(l>=0 && l<nbLignes && c>=0 && c<nbColonnes){
                    s.ajouterArcSortant(new Arc(s,getSommet(l,c)));
                }
            }
        }
    }

    //les sommets sont rangés ligne par ligne : la case (ligne,colonne) a pour indice ligne*nbColonnes+colonne
    public Sommet getSommet(int ligne,int colonne){
        return sommets.get(ligne*nbColonnes+colonne);
    }
}
