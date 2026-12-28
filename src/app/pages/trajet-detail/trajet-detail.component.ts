import { Component, OnInit, computed, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, NgStyle } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trajet } from '../../models/trajet.model';
import { TrajetService } from '../../services/trajet.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { PlacesRestantesPipe } from '../../pipes/places-restantes.pipe';
import { TempsAvantPipe } from '../../pipes/temps-avant.pipe';

@Component({
  selector: 'app-trajet-detail',
  imports: [RouterLink, DatePipe, CurrencyPipe, NgStyle, PlacesRestantesPipe, TempsAvantPipe],
  templateUrl: './trajet-detail.component.html',
})
export class TrajetDetailComponent implements OnInit {
  trajet = signal<Trajet | null>(null);
  introuvable = signal(false);

  estComplet = computed(() => {
    const t = this.trajet();
    return !!t && t.placesReservees >= t.placesTotal;
  });

  // true si l'utilisateur connecté est le conducteur de ce trajet
  estMonTrajet = computed(() => this.auth.estProprietaire(this.trajet())); 

  pourcentage = computed(() => {
    const t = this.trajet();
    return t ? (t.placesReservees / t.placesTotal) * 100 : 0;
  });

  constructor(
    private route: ActivatedRoute, 
    private router: Router,
    private trajetService: TrajetService,
    private notification: NotificationService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.trajetService.getTrajet(id).subscribe({
      next: (t) => this.trajet.set(t),
      error: () => this.introuvable.set(true),
    });
  }

  supprimer(): void {
    const t = this.trajet();
    // Sécurité : seul le conducteur peut supprimer SON trajet
    if (!t || !this.estMonTrajet() || !confirm('Supprimer ce trajet ?')) return;
    this.trajetService.supprimerTrajet(t.id!).subscribe(() => {
      this.notification.afficher('Trajet supprimé');
      this.router.navigate(['/trajets']);
    });
  }
}
