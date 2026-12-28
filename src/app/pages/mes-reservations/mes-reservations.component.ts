import { Component, OnInit, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Reservation } from '../../models/reservation.model';
import { Trajet } from '../../models/trajet.model';
import { ReservationService } from '../../services/reservation.service';
import { TrajetService } from '../../services/trajet.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { PlacesRestantesPipe } from '../../pipes/places-restantes.pipe';
import { MessageVideComponent } from '../../components/message-vide/message-vide.component';
import { ListePassagersComponent } from '../../components/liste-passagers/liste-passagers.component';

// TABLEAU DE BORD "MES RÉSERVATIONS" (protégé par authGuard).


@Component({
  selector: 'app-mes-reservations',
  imports: [RouterLink, DatePipe, PlacesRestantesPipe, MessageVideComponent, ListePassagersComponent],
  templateUrl: './mes-reservations.component.html',
})
export class MesReservationsComponent implements OnInit {
  reservationsFaites = signal<Reservation[]>([]);
  reservationsRecues = signal<Reservation[]>([]);
  trajets = signal<Trajet[]>([]); 

  // computed : MES trajets = ceux dont je suis le conducteur
  mesTrajets = computed(() =>
    this.trajets().filter((t) => this.auth.estProprietaire(t))
  );

  // computed : total des places réservées par les passagers sur mes trajets
  placesRecues = computed(() =>
    this.reservationsRecues().reduce((total, r) => total + r.places, 0)
  );

  constructor(
    private reservationService: ReservationService,
    private trajetService: TrajetService,
    private notification: NotificationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.auth.idUtilisateur!; // le guard garantit qu'on est connecté

  
    forkJoin({
      faites: this.reservationService.getReservationsFaites(id),
      recues: this.reservationService.getReservationsRecues(id),
      trajets: this.trajetService.getTrajets(),
    }).subscribe((res) => {
      this.reservationsFaites.set(res.faites);
      this.reservationsRecues.set(res.recues);
      this.trajets.set(res.trajets);
    });
  }

  // retrouve le trajet d'une réservation grâce à trajetId
  trajetDe(reservation: Reservation): Trajet | undefined {
    return this.trajets().find((t) => t.id === reservation.trajetId);
  }

  // les passagers d'UN de mes trajets (envoyés au composant enfant <app-liste-passagers>)
  passagersDe(trajet: Trajet): Reservation[] {
    return this.reservationsRecues().filter((r) => r.trajetId === trajet.id);
  }

  // Le PASSAGER annule une réservation qu'il a faite
  annuler(reservation: Reservation): void {
    if (!confirm('Annuler cette réservation ?')) return;

    this.reservationService.annulerReservation(reservation.id!).subscribe(() => {
      this.reservationsFaites.set(this.reservationsFaites().filter((r) => r.id !== reservation.id));

      // on libère les places dans le trajet
      const trajet = this.trajetDe(reservation);
      if (trajet) {
        const places = Math.max(0, trajet.placesReservees - reservation.places);
        this.trajetService.changerPlacesReservees(trajet.id!, places).subscribe();
      }
      this.notification.afficher('Réservation annulée');
    });
  }
}
