import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { NotificationService } from '../../services/notification.service';
import { ErreurChampComponent } from '../../components/erreur-champ/erreur-champ.component';

// PAGE CONNEXION : formulaire TEMPLATE-DRIVEN (ngModel), car il n'a que 2 champs.
@Component({
  selector: 'app-connexion',
  imports: [FormsModule, RouterLink, ErreurChampComponent],
  templateUrl: './connexion.component.html',
})
export class ConnexionComponent {
  // objet lié aux champs avec [(ngModel)]
  identifiants = { email: '', motDePasse: '' };
  erreur = signal(''); // message affiché si la connexion échoue

  constructor(
    private auth: AuthService,
    private reservationService: ReservationService,
    private notification: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  seConnecter(form: NgForm): void {
    if (form.invalid) return;
    this.erreur.set('');

    this.auth.connexion(this.identifiants.email, this.identifiants.motDePasse).subscribe({
      next: (utilisateur) => {
        this.reservationService.rafraichirCompteur(); // badge de la navbar
        this.notification.afficher(`Bienvenue ${utilisateur.nom} 👋`);
        // queryParamMap : lit "?retour=/proposer" ajouté par le guard
        const retour = this.route.snapshot.queryParamMap.get('retour') || '/trajets';
        this.router.navigateByUrl(retour);
      },
      error: (e: Error) => this.erreur.set(e.message),
    });
  }
}
