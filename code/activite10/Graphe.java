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
        for (int l = 0; l < nbLignes; l++) {
            for (int c = 0; c < nbColonnes; c++) {
                sommets.add(new Sommet(l * nbColonnes + c, l, c, sc.nextDouble()));
            }
        }
        sc.close();
        // routes : chaque case est reliée à ses 4 voisines (haut, bas, gauche, droite)
        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        for (Sommet s : sommets) {
            for (int[] d : dirs) {
                int l = s.getLigne() + d[0];
                int c = s.getColonne() + d[1];
                if (l >= 0 && l < nbLignes && c >= 0 && c < nbColonnes) {
                    s.ajouterArcSortant(new Arc(s, getSommet(l, c), 1));
                }
            }
        }
    }

    public Sommet getSommet(int ligne, int colonne) { return sommets.get(ligne * nbColonnes + colonne); }
    public ArrayList<Sommet> getSommets() { return sommets; }
    public int getNbLignes() { return nbLignes; }
    public int getNbColonnes() { return nbColonnes; }

    /** Affiche la grille des altitudes. */
    public void afficher() {
        for (int l = 0; l < nbLignes; l++) {
            StringBuilder sb = new StringBuilder();
            for (int c = 0; c < nbColonnes; c++) sb.append(String.format("%4d", (int) getSommet(l, c).getAltitude()));
            System.out.println(sb);
        }
    }
}
