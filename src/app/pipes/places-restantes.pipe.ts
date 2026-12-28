import { Pipe, PipeTransform } from '@angular/core';
import { Trajet } from '../models/trajet.model';

@Pipe({ name: 'placesRestantes' })
export class PlacesRestantesPipe implements PipeTransform {
  transform(trajet: Trajet): string {
    const restantes = trajet.placesTotal - trajet.placesReservees;
    if (restantes <= 0) return 'Complet';
    if (restantes === 1) return '1 place restante';
    return `${restantes} places restantes`;
  }
}
