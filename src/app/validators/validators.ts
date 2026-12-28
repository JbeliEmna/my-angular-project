
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';


export function dateFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; 
    const date = new Date(control.value);
    return date > new Date() ? null : { dateFuture: true };
  };
}

export function villesDifferentesValidator(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const depart = groupe.get('depart')?.value;
    const arrivee = groupe.get('arrivee')?.value;
    return depart && arrivee && depart === arrivee ? { memesVilles: true } : null;
  };
}

export function motsDePasseIdentiquesValidator(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const mdp = groupe.get('motDePasse')?.value;
    const confirmation = groupe.get('confirmation')?.value;
    return mdp && confirmation && mdp !== confirmation ? { motsDePasseDifferents: true } : null;
  };
}
