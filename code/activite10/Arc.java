public class Arc {
    private Sommet depart;
    private Sommet arrivee;
    private double poids;

    public Arc(Sommet depart,Sommet arrivee){
        this.depart=depart;
        this.arrivee=arrivee;
        //Le poids de l'arc est la montée dans ce sens
        //une descente vaut 0 : le poids n'est jamais négatif
        this.poids=Math.max(0,arrivee.getAltitude()-depart.getAltitude());
    }

    public Sommet getDepart(){
        return depart;
    }

    public Sommet getArrivee(){
        return arrivee;
    }

    public double getPoids(){
        return poids;
    }
}
