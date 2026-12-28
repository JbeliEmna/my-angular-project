import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VILLES } from '../../models/villes';

export interface Filtres {
  depart: string;
  arrivee: string;
  disponiblesSeulement: boolean;
}

// Composant ENFANT de TrajetListeComponent.
@Component({
  selector: 'app-barre-recherche',
  imports: [FormsModule],
  templateUrl: './barre-recherche.component.html',
})
export class BarreRechercheComponent {
  @Output() rechercher = new EventEmitter<Filtres>();

  villes = VILLES;
  filtres: Filtres = { depart: '', arrivee: '', disponiblesSeulement: false };

  envoyer(): void {
    this.rechercher.emit({ ...this.filtres }); 
  }
}
