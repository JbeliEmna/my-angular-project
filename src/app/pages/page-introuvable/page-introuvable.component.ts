import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-introuvable',
  imports: [RouterLink],
  template: `
    <div class="text-center py-20">
      <p class="text-7xl mb-4">🚧</p>
      <h1 class="text-4xl font-bold mb-2">404</h1>
      <p class="text-slate-500 mb-6">Oups, cette route n'existe pas !</p>
      <a routerLink="/" class="bg-emerald-600 text-white rounded-lg px-5 py-3">Retour à l'accueil</a>
    </div>
  `,
})
export class PageIntrouvableComponent {}
