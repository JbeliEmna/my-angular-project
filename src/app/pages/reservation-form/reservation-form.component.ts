import { Component, OnInit, computed, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trajet } from '../../models/trajet.model';
import { Reservation } from '../../models/reservation.model';
import { TrajetService } from '../../services/trajet.service';
import { ReservationService } from '../../services/reservation.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { ErreurChampComponent } from '../../components/erreur-champ/erreur-champ.component';

// FORMULAIRE "TEMPLATE-DRIVEN" : le formulaire et ses validations sont écritsdans le HTML avec ngModel 
@Component({
  selector: 'app-reservation-form',
  imports: [FormsModule, RouterLink, DatePipe, CurrencyPipe, ErreurChampComponent],
  templateUrl: './reservation-form.component.html',
})
export class ReservationFormComponent implements OnInit {
  trajet = signal<Trajet | null>(null);


  reservation: Reservation = {
    trajetId: 0, utilisateurId: 0, conducteurId: 0, nom: '', email: '', telephone: '', places: 1,
  };

  // true si l'utilisateur essaie de réserver SON PROPRE trajet
  estMonTrajet = computed(() => this.auth.estProprietaire(this.trajet())); 

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private trajetService: TrajetService,
    private reservationService: ReservationService,
    private notification: NotificationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    // On PRÉ-REMPLIT le formulaire avec les infos du compte connecté
    const u = this.auth.utilisateur()!;
    this.reservation.utilisateurId = u.id!;
    this.reservation.nom = u.nom;
    this.reservation.email = u.email;
    this.reservation.telephone = u.telephone;

    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.trajetService.getTrajet(id).subscribe((t) => {
      this.trajet.set(t);
      this.reservation.trajetId = id;
   
      this.reservation.conducteurId = t.conducteurId;
    });
  }

  get placesRestantes(): number {
    const t = this.trajet();
    return t ? t.placesTotal - t.placesReservees : 0;
  }

  get total(): number {
    const t = this.trajet();
    return t ? t.prix * this.reservation.places : 0;
  }

  reserver(form: NgForm): void {
    const trajet = this.trajet();
    if (form.invalid || !trajet || this.estMonTrajet()) return;
    if (this.reservation.places > this.placesRestantes) {
      this.notification.afficher('Pas assez de places disponibles', 'erreur');
      return;
    }

    // 1) on enregistre la réservation  2) on met à jour les places du trajet
    this.reservationService.ajouterReservation(this.reservation).subscribe(() => {
      const nouvellesPlaces = trajet.placesReservees + this.reservation.places;
      this.trajetService.changerPlacesReservees(trajet.id!, nouvellesPlaces).subscribe(() => {
        this.notification.afficher('Réservation confirmée ! Bon voyage 🚗');
        this.router.navigate(['/mes-reservations']);
      });
    });
  }
}
