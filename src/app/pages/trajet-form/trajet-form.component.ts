import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TrajetService } from '../../services/trajet.service';
import { Trajet } from '../../models/trajet.model';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { ErreurChampComponent } from '../../components/erreur-champ/erreur-champ.component';
import { VILLES } from '../../models/villes';
import { dateFutureValidator, villesDifferentesValidator } from '../../validators/validators';

// FORMULAIRE RÉACTIF (Reactive Form) : le formulaire est décrit dans le TypeScript.
@Component({
  selector: 'app-trajet-form',
  imports: [ReactiveFormsModule, RouterLink, ErreurChampComponent],
  templateUrl: './trajet-form.component.html',
})
export class TrajetFormComponent implements OnInit {
  villes = VILLES;
  idModification: number | null = null; 
  placesReservees = 0;
  trajetOriginal: Trajet | null = null; 
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private trajetService: TrajetService,
    private notification: NotificationService,
    private auth: AuthService
  ) {
   
    this.form = this.fb.group(
      {
        depart: ['', Validators.required],
        arrivee: ['', Validators.required],
        date: ['', [Validators.required, dateFutureValidator()]],
        prix: [5, [Validators.required, Validators.min(0), Validators.max(100)]],
        placesTotal: [3, [Validators.required, Validators.min(1), Validators.max(8)]],
        voiture: ['', Validators.required],
        description: ['', Validators.maxLength(200)],
      },
      { validators: villesDifferentesValidator() } 
    );
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      // Mode modification : on remplit le formulaire avec le trajet existant
      this.idModification = Number(id);
      // (proprietaireGuard a déjà vérifié que ce trajet appartient à l'utilisateur connecté)
      this.trajetService.getTrajet(this.idModification).subscribe((trajet) => {
        this.trajetOriginal = trajet;
        this.placesReservees = trajet.placesReservees;
        this.form.patchValue(trajet); // remplit les champs qui ont le même nom
      });
    }
  }

  // nom affiché dans le formulaire
  get nomConducteur(): string {
    return this.auth.utilisateur()?.nom ?? '';
  }


  champInvalide(nom: string): boolean {
    const champ = this.form.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); 
      return;
    }

    // On complète les valeurs du formulaire avec les infos du conducteur connecté
    const utilisateur = this.auth.utilisateur()!;
    const trajet = {
      ...this.form.value, // depart, arrivee, date, prix, placesTotal, voiture, description
      conducteurId: utilisateur.id,
      conducteur: utilisateur.nom,
      telephone: utilisateur.telephone,
      placesReservees: this.placesReservees,
    };

    if (this.idModification) {
      if (!this.auth.estProprietaire(this.trajetOriginal)) {
        this.notification.afficher('Seul le conducteur peut modifier ce trajet', 'erreur');
        return;
      }
      this.trajetService.modifierTrajet(this.idModification, trajet).subscribe(() => {
        this.notification.afficher('Trajet modifié avec succès');
        this.router.navigate(['/trajets', this.idModification]);
      });
    } else {
      this.trajetService.ajouterTrajet(trajet).subscribe(() => {
        this.notification.afficher('Trajet publié avec succès 🎉');
        this.router.navigate(['/trajets']);
      });
    }
  }
}
