import { InitialesPipe } from './initiales.pipe';

describe('InitialesPipe', () => {
  const pipe = new InitialesPipe();

  it('garde les 2 premières initiales en majuscules', () => {
    expect(pipe.transform('amine ben salah')).toBe('AB');
  });

  it('fonctionne avec un seul mot', () => {
    expect(pipe.transform('Sarra')).toBe('S');
  });

  it('renvoie "?" si le nom est vide', () => {
    expect(pipe.transform('')).toBe('?');
  });
});
