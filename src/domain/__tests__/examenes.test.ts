import { EXAMENES_OFICIALES } from '@/data/examenes';

import { preguntasQuePuntuan, validarExamen, type ExamenOficial, type PreguntaOficial } from '../examenes';

const pregunta = (numero: number, extra: Partial<PreguntaOficial> = {}): PreguntaOficial => ({
  numero,
  enunciado: `Pregunta ${numero}`,
  opciones: ['a', 'b', 'c', 'd'],
  correcta: 0,
  reserva: numero > 100,
  bloque: null,
  ...extra,
});

const examen = (preguntas: PreguntaOficial[]): ExamenOficial => ({
  id: 'GC-2099-A',
  cuerpo: 'GC',
  anio: 2099,
  convocatoria: 'Prueba',
  fecha: '2099-07-10',
  modelo: 'A',
  minutos: 140,
  preguntasOficiales: 100,
  notaTiempo: null,
  fuentes: { cuestionario: 'https://example.org/c.pdf', plantilla: 'https://example.org/p.pdf' },
  preguntas,
});

const completo = () => Array.from({ length: 105 }, (_, i) => pregunta(i + 1));

describe('preguntasQuePuntuan', () => {
  it('usa las 100 ordinarias si no hay anuladas', () => {
    const p = preguntasQuePuntuan(examen(completo()));
    expect(p).toHaveLength(100);
    expect(p.at(-1)?.numero).toBe(100);
  });

  it('sustituye cada anulada por la siguiente reserva válida, en orden', () => {
    const ps = completo();
    ps[9] = pregunta(10, { correcta: null });
    ps[49] = pregunta(50, { correcta: null });
    ps[100] = pregunta(101, { correcta: null }); // la primera reserva también se anuló
    const p = preguntasQuePuntuan(examen(ps)).map((x) => x.numero);
    expect(p).toHaveLength(100);
    expect(p).not.toContain(10);
    expect(p).not.toContain(50);
    expect(p.slice(-2)).toEqual([102, 103]);
  });
});

describe('validarExamen', () => {
  it('acepta un examen completo', () => {
    expect(validarExamen(examen(completo()))).toEqual([]);
  });

  it('detecta preguntas que faltan, opciones de más y respuestas fuera de rango', () => {
    const ps = completo().filter((p) => p.numero !== 7);
    ps[0] = pregunta(1, { opciones: ['a', 'b', 'c'] });
    ps[1] = pregunta(2, { correcta: 4 });
    const problemas = validarExamen(examen(ps)).map((p) => p.mensaje);
    expect(problemas).toEqual(
      expect.arrayContaining([
        'tiene 99 preguntas ordinarias y el examen original tenía 100',
        'la pregunta 1 tiene 3 opciones y deberían ser 4',
        'la respuesta de la pregunta 2 no es válida',
        'faltan las preguntas 7',
      ]),
    );
  });
});

describe('número de preguntas del examen original', () => {
  it('respeta un examen con un número distinto de 100', () => {
    const ps = Array.from({ length: 123 }, (_, i) => pregunta(i + 1, { reserva: i + 1 > 120 }));
    const e = { ...examen(ps), preguntasOficiales: 120 };
    expect(validarExamen(e)).toEqual([]);
    expect(preguntasQuePuntuan(e)).toHaveLength(120);
  });

  it('rechaza un examen recortado', () => {
    const e = { ...examen(completo().slice(0, 60)), preguntasOficiales: 100 };
    expect(validarExamen(e).map((p) => p.mensaje)).toContain('tiene 60 preguntas ordinarias y el examen original tenía 100');
  });
});

describe('exámenes oficiales cargados en la app', () => {
  it('todos pasan la validación', () => {
    expect(EXAMENES_OFICIALES.flatMap(validarExamen)).toEqual([]);
  });

  it('no repite identificadores', () => {
    const ids = EXAMENES_OFICIALES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
