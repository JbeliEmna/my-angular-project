import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

// COMPOSANT RÉUTILISABLE : bloc affiché quand une liste est vide.
// Utilisé dans : Trajets, Mes réservations, Mon profil.

@Component({
  selector: 'app-message-vide',
  imports: [RouterLink],
  template: `
    <div class="col-span-full bg-white rounded-xl shadow p-10 text-center">
      <p class="text-4xl mb-3">{{ icone }}</p>
      <p class="text-slate-500 mb-4">{{ texte }}</p>
      <!-- le bouton n'apparaît que si le parent a donné un lien -->
      @if (lien) {
        <a [routerLink]="lien" class="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2">
          {{ texteLien }}
        </a>
      }
    </div>
  `,
})
export class MessageVideComponent {
  @Input({ required: true }) texte = ''; 
  @Input() icone = '😕';
  @Input() lien = '';
  @Input() texteLien = '';
}
