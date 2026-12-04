import { TEMARIO } from '@/data/temario';

import { azarConSemilla, elegir, generarSimulacro, repartir } from '../seleccion';
import { preguntasDeTema, validarTema, type Tema } from '../temario';

const temaPN = (numero: number, preguntas = 3): Tema => ({
  id: `PN-T${String(numero).padStart(2, '0')}`,
  cuerpo: 'PN',
  numero,
  bloque: 0,
  titulo: 'La Constitución Española de 1978',
  fuentes: [{ titulo: 'Constitución Española', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229' }],
  resumen: [{ titulo: 'Ideas clave', puntos: ['España se constituye en un Estado social y democrático de Derecho (art. 1.1 CE).'] }],
  preguntas: Array.from({ length: preguntas }, (_, i) => ({
    id: `PN-T${String(numero).padStart(2, '0')}-${String(i + 1).padStart(3, '0')}`,
    enunciado: `Pregunta ${i + 1}`,
    opciones: ['a', 'b', 'c'],
    correcta: i % 3,
    explicacion: 'Porque sí.',
    referencia: 'art. 1 CE',
    dificultad: 1,
  })),
});

describe('validarTema', () => {
  it('acepta un tema bien formado', () => {
    expect(validarTema(temaPN(1), 'PN-T01.json')).toEqual([]);
  });

  it('detecta los errores habituales', () => {
    const t = temaPN(2);
    t.preguntas[0].opciones = ['a', 'b', 'c', 'd'];
    t.preguntas[1].id = t.preguntas[2].id;
    t.preguntas[2].referencia = '';
    t.fuentes = [{ titulo: 'Web', url: 'http://ejemplo.com' }];
    const e = validarTema(t, 'PN-T03.json');
    expect(e.join('\n')).toMatch(/3 opciones/);
    expect(e.join('\n')).toMatch(/id repetido/);
    expect(e.join('\n')).toMatch(/referencia/);
    expect(e.join('\n')).toMatch(/fuente no válida/);
    expect(e.join('\n')).toMatch(/PN-T02.json/);
  });

  it('rechaza las opciones de tipo "todas son correctas"', () => {
    const t = temaPN(1);
    t.preguntas[0].opciones[2] = 'Todas son correctas';
    expect(validarTema(t).join()).toMatch(/todas\/ninguna/);
  });

  it('todos los temas importados son válidos y no repiten ids', () => {
    const errores = TEMARIO.flatMap((t) => validarTema(t, `${t.id}.json`).map((e) => `${t.id}: ${e}`));
    expect(errores).toEqual([]);
    const ids = TEMARIO.flatMap((t) => [t.id, ...t.preguntas.map((p) => p.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('selección de preguntas', () => {
  it('reparte por igual sin pasarse de lo disponible', () => {
    expect(repartir([50, 50], 100)).toEqual([50, 50]);
    expect(repartir([10, 80, 80], 100)).toEqual([10, 45, 45]);
    expect(repartir([3, 4], 100)).toEqual([3, 4]);
    expect(repartir([40, 40, 40], 100).reduce((a, b) => a + b)).toBe(100);
  });

  it('prioriza las preguntas que no se han visto', () => {
    const preguntas = preguntasDeTema(temaPN(1, 6));
    const vistas = Object.fromEntries(preguntas.slice(0, 3).map((p) => [p.id, '2026-12-01']));
    const elegidas = elegir(preguntas, 3, vistas, azarConSemilla(1));
    expect(elegidas.every((p) => !vistas[p.id])).toBe(true);
  });

  it('el simulacro tiene el número de preguntas oficial cuando hay temario suficiente', () => {
    const temas = Array.from({ length: 5 }, (_, i) => preguntasDeTema(temaPN(i + 1, 30)));
    const s = generarSimulacro('PN', temas, {}, azarConSemilla(7));
    expect(s.preguntas).toHaveLength(100);
    expect(s.completo).toBe(true);
    expect(s.minutos).toBe(50);
    expect(new Set(s.preguntas.map((p) => p.id)).size).toBe(100);
    // Las cinco temas aportan 20 preguntas cada uno.
    for (let i = 1; i <= 5; i++) expect(s.preguntas.filter((p) => p.tema === `PN-T0${i}`)).toHaveLength(20);
  });

  it('con poco temario devuelve las que hay y lo indica', () => {
    const s = generarSimulacro('GC', [preguntasDeTema({ ...temaPN(1, 3), cuerpo: 'GC' })], {}, azarConSemilla(3));
    expect(s.preguntas).toHaveLength(3);
    expect(s.completo).toBe(false);
    expect(s.objetivo).toBe(100);
  });
});

describe('índice del temario', () => {
  it('muestra todos los temas de la convocatoria de PN y marca los que ya tienen contenido', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { indiceTemario, hayTemario } = require('@/data/banco') as typeof import('@/data/banco');
    if (!hayTemario('PN')) return;
    const indice = indiceTemario('PN');
    expect(indice).toHaveLength(45);
    expect(indice.filter((e) => e.tema).length).toBe(TEMARIO.filter((t) => t.cuerpo === 'PN').length);
  });
});
