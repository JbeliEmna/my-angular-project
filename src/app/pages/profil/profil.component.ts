import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Trajet } from '../../models/trajet.model';
import { AuthService } from '../../services/auth.service';
import { TrajetService } from '../../services/trajet.service';
import { NotificationService } from '../../services/notification.service';
import { InitialesPipe } from '../../pipes/initiales.pipe';
import { TrajetCarteComponent } from '../../components/trajet-carte/trajet-carte.component';
import { MessageVideComponent } from '../../components/message-vide/message-vide.component';

// PAGE "MON PROFIL" (protégée par authGuard) :
// infos de l'utilisateur + liste des trajets qu'il a proposés.
// On RÉUTILISE ici le composant <app-trajet-carte> (le même que dans la liste des trajets).
@Component({
  selector: 'app-profil',
  imports: [InitialesPipe, TrajetCarteComponent, MessageVideComponent],
  templateUrl: './profil.component.html',
})
export class ProfilComponent implements OnInit {
  mesTrajets = signal<Trajet[]>([]);

  constructor(
    public auth: AuthService,
    private trajetService: TrajetService,
    private notification: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.auth.idUtilisateur!; // le guard garantit qu'on est connecté
    this.trajetService.getTrajetsConducteur(id).subscribe((t) => this.mesTrajets.set(t));
  }

 
  onSupprimer(id: number): void {
    const trajet = this.mesTrajets().find((t) => t.id === id);
    if (!this.auth.estProprietaire(trajet)) return;
    if (!confirm('Supprimer ce trajet ?')) return;
    this.trajetService.supprimerTrajet(id).subscribe(() => {
      this.mesTrajets.set(this.mesTrajets().filter((t) => t.id !== id));
      this.notification.afficher('Trajet supprimé');
    });
  }
}
