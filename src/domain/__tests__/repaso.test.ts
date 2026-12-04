import { aplicarRespuesta, pendientes } from '../repaso';

describe('repaso espaciado', () => {
  const hoy = '2026-12-04';

  it('un fallo entra en el repaso para mañana', () => {
    expect(aplicarRespuesta({}, 'p1', false, hoy)).toEqual({ p1: { racha: 0, vence: '2026-12-05' } });
  });

  it('los aciertos suben la racha a 1 y 3 días... y salen con tres seguidos', () => {
    let r = aplicarRespuesta({}, 'p1', false, hoy);
    r = aplicarRespuesta(r, 'p1', true, hoy);
    expect(r.p1).toEqual({ racha: 1, vence: '2026-12-07' });
    r = aplicarRespuesta(r, 'p1', true, hoy);
    expect(r.p1).toEqual({ racha: 2, vence: '2026-12-11' });
    r = aplicarRespuesta(r, 'p1', true, hoy);
    expect(r.p1).toBeUndefined();
  });

  it('un fallo reinicia la racha', () => {
    const r = aplicarRespuesta({ p1: { racha: 2, vence: hoy } }, 'p1', false, hoy);
    expect(r.p1.racha).toBe(0);
  });

  it('un acierto en una pregunta nueva no la añade', () => {
    expect(aplicarRespuesta({}, 'p1', true, hoy)).toEqual({});
  });

  it('separa las pendientes de hoy de las próximas', () => {
    const p = pendientes({ a: { racha: 0, vence: '2026-12-03' }, b: { racha: 1, vence: '2026-12-09' } }, hoy);
    expect(p.hoy.map(([id]) => id)).toEqual(['a']);
    expect(p.proximos.map(([id]) => id)).toEqual(['b']);
  });
});
