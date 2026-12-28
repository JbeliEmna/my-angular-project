import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trajet } from '../../models/trajet.model';
import { TrajetService } from '../../services/trajet.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { MessageVideComponent } from '../../components/message-vide/message-vide.component';
import { TrajetCarteComponent } from '../../components/trajet-carte/trajet-carte.component';
import { BarreRechercheComponent, Filtres } from '../../components/barre-recherche/barre-recherche.component';

// Composant PARENT : contient <app-barre-recherche> et plusieurs <app-trajet-carte>
@Component({
  selector: 'app-trajet-liste',
  imports: [RouterLink, TrajetCarteComponent, BarreRechercheComponent, MessageVideComponent],
  templateUrl: './trajet-liste.component.html',
})
export class TrajetListeComponent implements OnInit {
  trajets = signal<Trajet[]>([]);
  filtres = signal<Filtres>({ depart: '', arrivee: '', disponiblesSeulement: false });
  chargement = signal(true);
  erreur = signal(false);

  // computed = valeur calculée automatiquement à partir d'autres signals
  // (recalculée dès que "trajets" ou "filtres" change)
  trajetsFiltres = computed(() => {
    const f = this.filtres();
    return this.trajets().filter(
      (t) =>
        (!f.depart || t.depart === f.depart) &&
        (!f.arrivee || t.arrivee === f.arrivee) &&
        (!f.disponiblesSeulement || t.placesReservees < t.placesTotal)
    );
  });

  constructor(
    private trajetService: TrajetService,
    private notification: NotificationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.chargerTrajets();
  }

  chargerTrajets(): void {
    this.trajetService.getTrajets().subscribe({
      next: (data) => {
        this.trajets.set(data);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set(true);
        this.chargement.set(false);
      },
    });
  }

  
  estMonTrajet(trajet: Trajet): boolean {
    return this.auth.estProprietaire(trajet); 
  }

  onRechercher(filtres: Filtres): void {
    this.filtres.set(filtres);
  }

  onSupprimer(id: number): void {
    const trajet = this.trajets().find((t) => t.id === id);
    if (!trajet || !this.estMonTrajet(trajet)) return;
    if (!confirm('Voulez-vous vraiment supprimer ce trajet ?')) return;
    this.trajetService.supprimerTrajet(id).subscribe({
      next: () => {
        this.trajets.set(this.trajets().filter((t) => t.id !== id));
        this.notification.afficher('Trajet supprimé');
      },
      error: () => this.notification.afficher('Erreur lors de la suppression', 'erreur'),
    });
  }
}
