import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { NotificationService } from '../../services/notification.service';
import { ErreurChampComponent } from '../../components/erreur-champ/erreur-champ.component';
import { motsDePasseIdentiquesValidator } from '../../validators/validators';

// PAGE INSCRIPTION : formulaire RÉACTIF (FormBuilder), car il a plus de champs
// et un validateur personnalisé sur le groupe (mots de passe identiques).
@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink, ErreurChampComponent],
  templateUrl: './inscription.component.html',
})
export class InscriptionComponent {
  form: FormGroup;
  erreur = signal('');

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private reservationService: ReservationService,
    private notification: NotificationService,
    private router: Router
  ) {

    this.form = this.fb.group(
      {
        nom: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        telephone: ['', [Validators.required, Validators.pattern(/^[2-9][0-9]{7}$/)]],
        motDePasse: ['', [Validators.required, Validators.minLength(6)]],
        confirmation: ['', Validators.required],
      },
      { validators: motsDePasseIdentiquesValidator() } // validateur sur tout le groupe
    );
  }

  // true si le champ est invalide ET que l'utilisateur l'a déjà touché
  champInvalide(nom: string): boolean {
    const champ = this.form.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  sInscrire(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.erreur.set('');
    const { confirmation, ...utilisateur } = this.form.value;

    this.auth.inscription(utilisateur).subscribe({
      next: (u) => {
        this.reservationService.rafraichirCompteur();
        this.notification.afficher(`Compte créé ! Bienvenue ${u.nom} 🎉`);
        this.router.navigate(['/trajets']);
      },
      error: (e: Error) => this.erreur.set(e.message), // ex : "Cet email est déjà utilisé."
    });
  }
}
