import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trajet } from '../models/trajet.model';

// Service HTTP : toutes les communications avec JSON Server pour les trajets.
@Injectable({ providedIn: 'root' })
export class TrajetService {
  private apiUrl = 'http://localhost:3000/trajets';

  constructor(private http: HttpClient) {}


  getTrajets(): Observable<Trajet[]> {
    return this.http.get<Trajet[]>(`${this.apiUrl}?_sort=date&_order=asc`);
  }

  
  getTrajetsConducteur(conducteurId: number): Observable<Trajet[]> {
    return this.http.get<Trajet[]>(`${this.apiUrl}?conducteurId=${conducteurId}&_sort=date&_order=asc`);
  }

  getTrajet(id: number): Observable<Trajet> {
    return this.http.get<Trajet>(`${this.apiUrl}/${id}`);
  }

  
  ajouterTrajet(trajet: Trajet): Observable<Trajet> {
    return this.http.post<Trajet>(this.apiUrl, trajet);
  }

  modifierTrajet(id: number, trajet: Trajet): Observable<Trajet> {
    return this.http.put<Trajet>(`${this.apiUrl}/${id}`, trajet);
  }

  changerPlacesReservees(id: number, placesReservees: number): Observable<Trajet> {
    return this.http.patch<Trajet>(`${this.apiUrl}/${id}`, { placesReservees });
  }

  // "?_dependent=reservations" : JSON Server supprime AUSSI les réservations de ce trajet
 
  supprimerTrajet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}?_dependent=reservations`);
  }
}
