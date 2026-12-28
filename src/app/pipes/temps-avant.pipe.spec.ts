import { TempsAvantPipe } from './temps-avant.pipe';

describe('TempsAvantPipe', () => {
  const pipe = new TempsAvantPipe();
  const maintenant = new Date('2027-01-10T10:00');

  it("affiche Aujourd'hui", () => {
    expect(pipe.transform('2027-01-10T18:00', maintenant)).toBe("Aujourd'hui");
  });

  it('affiche Demain', () => {
    expect(pipe.transform('2027-01-11T08:00', maintenant)).toBe('Demain');
  });

  it('affiche le nombre de jours', () => {
    expect(pipe.transform('2027-01-15T08:00', maintenant)).toBe('Dans 5 jours');
  });

  it('affiche Déjà parti pour une date passée', () => {
    expect(pipe.transform('2027-01-05T08:00', maintenant)).toBe('Déjà parti');
  });
});
