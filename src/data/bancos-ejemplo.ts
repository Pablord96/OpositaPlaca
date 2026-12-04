/**
 * Bancos de ejemplo para probar la app mientras no hay bancos importados.
 * No son contenido definitivo.
 */
import type { ItemGramatica, ItemOrtografia, PreguntaPsico } from '@/domain/bancos';

const s = (texto: string, falta = false, correcta?: string, explicacion = 'Bien escrita.') => ({ texto, falta, correcta, explicacion });

export const ORTOGRAFIA_EJEMPLO: ItemOrtografia[] = [
  { id: 'EJ-ORT-1', frase: 'Hubo que avisar a la grúa porque el coche estaba mal aparcado.', subrayadas: [s('Hubo'), s('avisar'), s('grúa'), s('aparcado')] },
  {
    id: 'EJ-ORT-2',
    frase: 'El testigo declaró que el sospechoso llevaba una vufanda y una chaqueta de cuero.',
    subrayadas: [s('testigo'), s('sospechoso'), s('vufanda', true, 'bufanda', '«Bufanda» se escribe con b.'), s('chaqueta')],
  },
  {
    id: 'EJ-ORT-3',
    frase: 'Es imprescindible que el informe se entregue antes de que acave el turno.',
    subrayadas: [s('imprescindible'), s('informe'), s('entregue'), s('acave', true, 'acabe', 'El verbo «acabar» se escribe con b.')],
  },
  {
    id: 'EJ-ORT-4',
    frase: 'La víctima no quiso exibir sus heridas ni hablar del agresor.',
    subrayadas: [s('víctima'), s('exibir', true, 'exhibir', '«Exhibir» lleva h intercalada.'), s('heridas'), s('agresor')],
  },
  {
    id: 'EJ-ORT-5',
    frase: 'Tubieron que desalojar el edificio por un escape de gas en el sótano.',
    subrayadas: [s('Tubieron', true, 'Tuvieron', 'Las formas del pretérito de «tener» se escriben con v.'), s('desalojar'), s('escape'), s('sótano')],
  },
  {
    id: 'EJ-ORT-6',
    frase: 'Nadie sabía a ciencia cierta por qué el vehículo había desaparecido.',
    subrayadas: [s('ciencia'), s('por qué', false, undefined, 'Interrogativo indirecto: se escribe separado y con tilde.'), s('vehículo'), s('desaparecido')],
  },
];

const g = (frase: string, correcta: boolean, explicacion: string, forma_correcta?: string): Omit<ItemGramatica, 'id'> => ({ frase, correcta, explicacion, forma_correcta });

export const GRAMATICA_EJEMPLO: ItemGramatica[] = [
  g('Habían muchas personas esperando en la comisaría.', false, '«Haber» impersonal se usa siempre en singular.', 'Había muchas personas esperando en la comisaría.'),
  g('Me se ha caído la cartera en el andén.', false, 'El pronombre «se» va delante de «me».', 'Se me ha caído la cartera en el andén.'),
  g('Pienso que llegaremos a tiempo.', true, 'Construcción correcta: «pensar» no lleva «de» delante de «que».'),
  g('Pienso de que llegaremos a tiempo.', false, 'Dequeísmo: sobra la preposición «de».', 'Pienso que llegaremos a tiempo.'),
  g('Me alegro de que hayas aprobado.', true, '«Alegrarse» se construye con «de».'),
  g('Andé durante dos horas hasta encontrar ayuda.', false, 'El pretérito de «andar» es «anduve».', 'Anduve durante dos horas hasta encontrar ayuda.'),
  g('Si lo hubiera sabido, te habría avisado.', true, 'Condicional compuesto en la apódosis y subjuntivo en la condición.'),
  g('Si lo habría sabido, te hubiera avisado.', false, 'En la condición con «si» no se usa el condicional.', 'Si lo hubiera sabido, te habría avisado.'),
  g('Los agentes, cuyo jefe estaba de baja, siguieron con la investigación.', true, '«Cuyo» concuerda con lo poseído («jefe»).'),
  g('Dijistes que vendrías al juicio.', false, 'La segunda persona del pretérito no lleva -s final.', 'Dijiste que vendrías al juicio.'),
  g('Hubieron problemas en la entrega de las notificaciones.', false, '«Haber» impersonal va en singular.', 'Hubo problemas en la entrega de las notificaciones.'),
  g('Cuanto más practiques, mejor te saldrá el examen.', true, 'Construcción comparativa correcta.'),
].map((x, i) => ({ id: `EJ-GRA-${i + 1}`, ...x }));

const p = (tipo: PreguntaPsico['tipo'], enunciado: string, opciones: string[], correcta: number, explicacion: string, extra: Partial<PreguntaPsico> = {}) => ({
  tipo,
  enunciado,
  opciones,
  correcta,
  explicacion,
  dificultad: 1 as const,
  ...extra,
});

const PSICO_BASE = [
  p('series', '¿Qué número continúa la serie? 2, 6, 12, 20, 30, …', ['40', '42', '44', '36'], 1, 'Las diferencias crecen de 2 en 2: +4, +6, +8, +10 y +12.'),
  p('series', '¿Qué número continúa la serie? 3, 5, 9, 17, 33, …', ['49', '65', '66', '64'], 1, 'Cada número es el doble del anterior menos 1: 33 × 2 − 1 = 65.'),
  p('numerico', 'Un agente recorre 12 km en 2 horas. A la misma velocidad, ¿cuánto recorre en 3 horas y media?', ['18 km', '20 km', '21 km', '24 km'], 2, 'Va a 6 km/h: 6 × 3,5 = 21 km.'),
  p('verbal', 'Sinónimo de «diligente»:', ['Perezoso', 'Esmerado', 'Distraído', 'Lento'], 1, 'Diligente es quien actúa con cuidado y prontitud: esmerado.'),
  p('atencion', '¿Cuántas veces aparece la letra «b» en: a b d b c b a b d b?', ['4', '5', '6', '3'], 1, 'Aparece en las posiciones 2, 4, 6, 8 y 10.'),
  p('memoria', '¿De qué color era el coche?', ['Azul', 'Blanco', 'Rojo', 'Negro'], 2, 'El texto decía «coche rojo».', {
    estimulo: { texto: 'Matrícula 4821 KLM. Coche rojo. Conductor con gafas. Circulaba en dirección norte.', segundos: 8 },
  }),
];

export const psicoEjemplo = (cuerpo: 'PN' | 'GC'): PreguntaPsico[] => PSICO_BASE.map((x, i) => ({ id: `EJ-${cuerpo}-PSI-${i + 1}`, ...x }));
