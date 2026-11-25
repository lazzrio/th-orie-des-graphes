import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Scanner;

/**
 * Réseau routier sur une grille. Fichier : première ligne "nbLignes nbColonnes",
 * puis une ligne par ligne de la grille avec les altitudes (en mètres) séparées par des espaces.
 */
public class Graphe {
    private final int nbLignes;
    private final int nbColonnes;
    private final ArrayList<Sommet> sommets = new ArrayList<Sommet>();

    public Graphe(String fichier) throws IOException {
        Scanner sc = new Scanner(new File(fichier));
        nbLignes = sc.nextInt();
        nbColonnes = sc.nextInt();
        for (int l = 0; l < nbLignes; l++)
            for (int c = 0; c < nbColonnes; c++)
                sommets.add(new Sommet(l, c, sc.nextDouble()));
        sc.close();

        // chaque case est reliée à ses 4 voisines (haut, bas, gauche, droite) : un arc par sens
        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        for (Sommet s : sommets)
            for (int[] d : dirs) {
                int l = s.getLigne() + d[0];
                int c = s.getColonne() + d[1];
                if (l >= 0 && l < nbLignes && c >= 0 && c < nbColonnes)
                    s.ajouterArcSortant(new Arc(s, getSommet(l, c)));
            }
    }

    public Sommet getSommet(int ligne, int colonne) { return sommets.get(ligne * nbColonnes + colonne); }
}
