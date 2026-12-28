import { Directive, ElementRef, HostListener, Input } from '@angular/core';

// Directive personnalisée : change la couleur de la bordure quand la souris passe dessus.

@Directive({ selector: '[appSurbrillance]' })
export class SurbrillanceDirective {
  @Input() couleur = '#10b981'; 

  constructor(private el: ElementRef) {}

  // @HostListener : réagit à un événement sur l'élément qui porte la directive
  @HostListener('mouseenter') onEntree() {
    this.el.nativeElement.style.borderColor = this.couleur;
    this.el.nativeElement.style.transform = 'translateY(-4px)';
  }

  @HostListener('mouseleave') onSortie() {
    this.el.nativeElement.style.borderColor = '';
    this.el.nativeElement.style.transform = '';
  }
}
