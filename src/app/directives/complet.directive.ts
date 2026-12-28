import { Directive, Input } from '@angular/core';

// Directive personnalisée d'attribut : grise un élément quand le trajet est complet.

@Directive({
  selector: '[appComplet]',
  host: {

    '[class.opacity-50]': 'appComplet',
    '[class.grayscale]': 'appComplet',
    '[class.pointer-events-none]': 'appComplet',
  },
})
export class CompletDirective {
  @Input() appComplet = false;
}
