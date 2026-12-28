import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trajet } from '../../models/trajet.model';
import { PlacesRestantesPipe } from '../../pipes/places-restantes.pipe';
import { TempsAvantPipe } from '../../pipes/temps-avant.pipe';
import { CompletDirective } from '../../directives/complet.directive';
import { SurbrillanceDirective } from '../../directives/surbrillance.directive';

// Composant ENFANT RÉUTILISABLE : affiche UN trajet.
// Il est utilisé dans 2 pages : Trajets et Mon profil.


@Component({
  selector: 'app-trajet-carte',
  imports: [
    RouterLink, DatePipe, CurrencyPipe, UpperCasePipe,
    PlacesRestantesPipe, TempsAvantPipe, CompletDirective, SurbrillanceDirective,
  ],
  templateUrl: './trajet-carte.component.html',
})
export class TrajetCarteComponent {
  @Input({ required: true }) trajet!: Trajet;
  @Input() modifiable = false; // true seulement si le trajet appartient à l'utilisateur connecté
  @Output() supprimer = new EventEmitter<number>();

  get estComplet(): boolean {
    return this.trajet.placesReservees >= this.trajet.placesTotal;
  }

  onSupprimer(): void {
    this.supprimer.emit(this.trajet.id);
  }
}
