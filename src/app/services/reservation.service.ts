import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, forkJoin, tap } from 'rxjs';
import { Reservation } from '../models/reservation.model';
import { AuthService } from './auth.service';

// Service HTTP pour les réservations + service PARTAGÉ :
@Injectable({ providedIn: 'root' })
export class ReservationService {
  private apiUrl = 'http://localhost:3000/reservations';

  private nombreReservations = new BehaviorSubject<number>(0);
  nombreReservations$ = this.nombreReservations.asObservable();

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {
    this.rafraichirCompteur(); // valeur initiale au démarrage
  }


  getReservationsFaites(utilisateurId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}?utilisateurId=${utilisateurId}`);
  }


  getReservationsRecues(conducteurId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}?conducteurId=${conducteurId}`);
  }

  // tap() : exécute une action en plus sans modifier la réponse
  ajouterReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation).pipe(
      tap(() => this.rafraichirCompteur())
    );
  }

  annulerReservation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.rafraichirCompteur())
    );
  }

  rafraichirCompteur(): void {
    const id = this.auth.idUtilisateur;
    if (id === null) {
      this.nombreReservations.next(0); 
      return;
    }
    forkJoin({
      faites: this.getReservationsFaites(id),
      recues: this.getReservationsRecues(id),
    }).subscribe({
      next: (res) => this.nombreReservations.next(res.faites.length + res.recues.length),
      error: () => this.nombreReservations.next(0),
    });
  }
}
