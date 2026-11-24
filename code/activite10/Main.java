import java.io.IOException;

public class Main {
    public static void main(String[] args) throws IOException {
        Graphe g = new Graphe("grille.txt");
        System.out.println("Altitudes (m) :");
        g.afficher();

        // points choisis par l'utilisateur : ligne et colonne du départ, puis de l'arrivée
        // (en arguments : java Main l1 c1 l2 c2 ; sinon valeurs par défaut)
        int l1 = 0, c1 = 0, l2 = 7, c2 = 7;
        if (args.length == 4) {
            l1 = Integer.parseInt(args[0]);
            c1 = Integer.parseInt(args[1]);
            l2 = Integer.parseInt(args[2]);
            c2 = Integer.parseInt(args[3]);
        }
        Sommet depart = g.getSommet(l1, c1);
        Sommet arrivee = g.getSommet(l2, c2);
        System.out.println();
        System.out.println("Depart " + depart + " (alt. " + (int) depart.getAltitude() + " m), arrivee "
                + arrivee + " (alt. " + (int) arrivee.getAltitude() + " m)");

        Itineraire plusCourt = Dijkstra.plusCourtChemin(g, depart, arrivee, false);
        plusCourt.afficher("Itineraire le plus court (en cases)");
        Itineraire plusPlat = Dijkstra.plusCourtChemin(g, depart, arrivee, true);
        plusPlat.afficher("Itineraire de denivele positif minimum (Dijkstra)");
    }
}
