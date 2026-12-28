import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'initiales' })
export class InitialesPipe implements PipeTransform {
  transform(nom: string | undefined | null): string {
    if (!nom) return '?';
    return nom
      .trim()
      .split(' ') 
      .filter((mot) => mot.length > 0)
      .slice(0, 2) 
      .map((mot) => mot[0].toUpperCase()) 
      .join(''); 
  }
}
