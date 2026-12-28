import { FormControl, FormGroup } from '@angular/forms';
import { dateFutureValidator, motsDePasseIdentiquesValidator, villesDifferentesValidator } from './validators';

describe('Validateurs personnalisés', () => {
  it('refuse une date passée', () => {
    const champ = new FormControl('2020-01-01T08:00', dateFutureValidator());
    expect(champ.errors).toEqual({ dateFuture: true });
  });

  it('accepte une date future', () => {
    const champ = new FormControl('2099-01-01T08:00', dateFutureValidator());
    expect(champ.errors).toBeNull();
  });

  it('refuse deux villes identiques', () => {
    const groupe = new FormGroup(
      { depart: new FormControl('Tunis'), arrivee: new FormControl('Tunis') },
      { validators: villesDifferentesValidator() }
    );
    expect(groupe.errors).toEqual({ memesVilles: true });
  });
});

describe('Validateur motsDePasseIdentiques', () => {
  const groupe = (mdp: string, conf: string) =>
    new FormGroup(
      { motDePasse: new FormControl(mdp), confirmation: new FormControl(conf) },
      { validators: motsDePasseIdentiquesValidator() }
    );

  it('refuse deux mots de passe différents', () => {
    expect(groupe('abcdef', 'abcxyz').errors).toEqual({ motsDePasseDifferents: true });
  });

  it('accepte deux mots de passe identiques', () => {
    expect(groupe('abcdef', 'abcdef').errors).toBeNull();
  });
});
