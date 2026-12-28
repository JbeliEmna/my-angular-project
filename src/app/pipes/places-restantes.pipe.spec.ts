import { PlacesRestantesPipe } from './places-restantes.pipe';
import { Trajet } from '../models/trajet.model';

// Tests unitaires du pipe placesRestantes (lancer avec : npm test)
describe('PlacesRestantesPipe', () => {
  const pipe = new PlacesRestantesPipe();
  const trajet = (total: number, reservees: number) =>
    ({ placesTotal: total, placesReservees: reservees }) as Trajet;

  it('affiche "Complet" quand il ne reste aucune place', () => {
    expect(pipe.transform(trajet(3, 3))).toBe('Complet');
  });

  it('affiche le singulier pour 1 place', () => {
    expect(pipe.transform(trajet(4, 3))).toBe('1 place restante');
  });

  it('affiche le pluriel pour plusieurs places', () => {
    expect(pipe.transform(trajet(4, 1))).toBe('3 places restantes');
  });
});
