import java.util.LinkedList;
import java.util.PriorityQueue;

public class Dijkstra {

    public static LinkedList<Arc> plusCourtChemin(Sommet depart,Sommet arrivee){
        /*Au départ, tous les sommets ont une distance provisoire dp infinie (voir la classe Sommet)
        seul le sommet de départ a une distance de 0*/
        depart.dp=0;
        /*La file de priorité contient les sommets découverts qui ne sont pas encore marqués
        le premier sorti est celui qui a la plus petite distance provisoire dp*/
        PriorityQueue<Sommet> file=new PriorityQueue<Sommet>((a,b)->Double.compare(a.dp,b.dp));
        file.add(depart);
        while(!file.isEmpty()){
            //on prend le sommet non marqué de plus petite distance provisoire et on le marque
            Sommet u=file.poll();
            u.marque=true;
            //si c'est l'arrivée, on arrête la recherche
            if(u==arrivee){
                break;
            }
            //pour chaque successeur non marqué, on regarde si passer par u donne un dénivelé plus petit
            for(Arc a:u.getArcsSortants()){
                Sommet v=a.getArrivee();
                if(!v.marque && u.dp+a.getPoids()<v.dp){
                    /*on retire v de la file avant de changer sa priorité
                    puis on le remet avec sa nouvelle distance et son nouveau parent*/
                    file.remove(v);
                    v.dp=u.dp+a.getPoids();
                    v.arcParent=a;
                    file.add(v);
                }
            }
        }
        //reconstitution du chemin trouvé : on remonte les arcs parents depuis l'arrivée
        LinkedList<Arc> chemin=new LinkedList<Arc>();
        Sommet s=arrivee;
        while(s!=depart){
            chemin.addFirst(s.arcParent);
            s=s.arcParent.getDepart();
        }
        return chemin;
    }
}
