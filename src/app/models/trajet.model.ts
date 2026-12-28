export interface Trajet {
  id?: number; 
  conducteurId: number; 
  conducteur: string; 
  telephone: string;
  depart: string;
  arrivee: string;
  date: string; 
  prix: number; 
  placesTotal: number;
  placesReservees: number;
  voiture: string;
  description: string;
}
