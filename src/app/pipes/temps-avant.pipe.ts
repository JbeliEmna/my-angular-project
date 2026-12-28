import { Pipe, PipeTransform } from '@angular/core';

// Pipe personnalisé : indique dans combien de temps part le trajet.
// Utilisation : {{ trajet.date | tempsAvant }}  =>  "Dans 3 jours" / "Aujourd'hui" / "Déjà parti"
@Pipe({ name: 'tempsAvant' })
export class TempsAvantPipe implements PipeTransform {
  transform(date: string, maintenant: Date = new Date()): string {
    const depart = new Date(date);
    const jourDepart = new Date(depart.getFullYear(), depart.getMonth(), depart.getDate());
    const aujourdhui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
    const jours = Math.round((jourDepart.getTime() - aujourdhui.getTime()) / (1000 * 60 * 60 * 24));

    if (jours < 0) return 'Déjà parti';
    if (jours === 0) return "Aujourd'hui";
    if (jours === 1) return 'Demain';
    return `Dans ${jours} jours`;
  }
}
