export interface Reservation {
  id?: number;
  trajetId: number; 
  utilisateurId: number; 
  conducteurId: number; 
  nom: string;
  email: string;
  telephone: string;
  places: number;
}
