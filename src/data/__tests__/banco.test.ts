import { examenesDe, preguntasDe, preguntasDeExamen } from '../banco';

describe('banco oficial', () => {
  it('no repite en el banco las preguntas de los modelos A y B', () => {
    const gc = examenesDe('GC');
    const total = gc.flatMap(preguntasDeExamen).length;
    const unicas = preguntasDe('GC');
    expect(unicas.length).toBeLessThanOrEqual(total);
    expect(new Set(unicas.map((p) => p.enunciado.toLowerCase())).size).toBe(unicas.length);
  });

  it('cada modelo sigue sirviendo como simulacro completo', () => {
    for (const e of examenesDe('GC')) expect(preguntasDeExamen(e)).toHaveLength(e.preguntasOficiales);
  });
});
