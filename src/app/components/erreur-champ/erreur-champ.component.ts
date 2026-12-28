import { Component, Input } from '@angular/core';

// COMPOSANT RÉUTILISABLE : affiche un message d'erreur sous un champ de formulaire.

@Component({
  selector: 'app-erreur-champ',
  template: `
    @if (afficher) {
      <p class="text-red-500 text-sm mt-1">⚠️ <ng-content /></p>
    }
  `,
})
export class ErreurChampComponent {
  @Input() afficher: boolean | null | undefined = false; 
}
