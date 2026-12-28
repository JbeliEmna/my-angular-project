import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { NotificationService } from '../../services/notification.service';
import { InitialesPipe } from '../../pipes/initiales.pipe';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, AsyncPipe, InitialesPipe],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  menuOuvert = false; 


  nombreReservations$;

  constructor(
    public auth: AuthService,
    private reservationService: ReservationService,
    private notification: NotificationService,
    private router: Router
  ) {
    this.nombreReservations$ = this.reservationService.nombreReservations$;
  }

  seDeconnecter(): void {
    this.auth.deconnexion();
    this.reservationService.rafraichirCompteur(); 
    this.menuOuvert = false;
    this.notification.afficher('Vous êtes déconnecté');
    this.router.navigate(['/']);
  }
}
