import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Trajet } from '../models/trajet.model';

describe('AuthService.estProprietaire', () => {
  const service = new AuthService({} as HttpClient); 
  const trajetDeAmine = { conducteurId: 1 } as Trajet;

  it("renvoie true pour l'auteur du trajet", () => {
    service.utilisateur.set({ id: 1, nom: 'Amine', email: 'a@a.tn', telephone: '22123456' });
    expect(service.estProprietaire(trajetDeAmine)).toBe(true);
  });

  it('renvoie false pour un autre utilisateur', () => {
    service.utilisateur.set({ id: 5, nom: 'Mohamed', email: 'm@m.tn', telephone: '50111222' });
    expect(service.estProprietaire(trajetDeAmine)).toBe(false);
  });

  it("renvoie false si personne n'est connecté", () => {
    service.utilisateur.set(null);
    expect(service.estProprietaire(trajetDeAmine)).toBe(false);
  });
});
