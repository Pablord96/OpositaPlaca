/**
 * Banco de preguntas de ejemplo, copiado del prototipo.
 * Sirve para desarrollar sin conexión. El banco real vive en la tabla
 * `preguntas` de Supabase y se descarga por cuerpo.
 */
import type { Pregunta, PreguntaOrtografia } from '@/domain/tipos';

export const PREGUNTAS_EJEMPLO: Pregunta[] = [
  {
    "id": "pn1",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según el artículo 104 de la Constitución, las Fuerzas y Cuerpos de Seguridad actúan bajo la dependencia de:",
    "opciones": [
      "El Gobierno",
      "El Ministerio de Defensa",
      "Las Cortes Generales"
    ],
    "correcta": 0,
    "explicacion": "Art. 104.1 CE: bajo la dependencia del Gobierno, tienen como misión proteger el libre ejercicio de los derechos y libertades y garantizar la seguridad ciudadana.",
    "origen": null
  },
  {
    "id": "pn2",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "La detención preventiva no podrá durar más del tiempo estrictamente necesario y, en todo caso, el detenido deberá ser puesto en libertad o a disposición judicial en un plazo máximo de:",
    "opciones": [
      "72 horas",
      "48 horas",
      "24 horas"
    ],
    "correcta": 0,
    "explicacion": "Art. 17.2 CE: plazo máximo de setenta y dos horas.",
    "origen": null
  },
  {
    "id": "pn3",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": false,
    "enunciado": "Según la LO 2/1986, de Fuerzas y Cuerpos de Seguridad, el Cuerpo Nacional de Policía es:",
    "opciones": [
      "Un instituto armado de naturaleza civil",
      "Un instituto armado de naturaleza militar",
      "Un cuerpo civil no armado"
    ],
    "correcta": 0,
    "explicacion": "Art. 9.a LO 2/1986. La Guardia Civil, en cambio, es un instituto armado de naturaleza militar (art. 9.b).",
    "origen": null
  },
  {
    "id": "pn4",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "¿Cuál de estas funciones corresponde a la Policía Nacional según el artículo 12 de la LO 2/1986?",
    "opciones": [
      "La expedición del DNI y de los pasaportes",
      "El control de armas y explosivos",
      "El resguardo fiscal del Estado"
    ],
    "correcta": 0,
    "explicacion": "Art. 12.1.A.a: DNI y pasaportes son de la Policía Nacional. Armas, explosivos y resguardo fiscal son de la Guardia Civil (art. 12.1.B).",
    "origen": null
  },
  {
    "id": "pn5",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": false,
    "enunciado": "Según la LO 9/2015, la Escala Básica de la Policía Nacional comprende las categorías de:",
    "opciones": [
      "Oficial de Policía y Policía",
      "Subinspector y Policía",
      "Inspector y Oficial de Policía"
    ],
    "correcta": 0,
    "explicacion": "Art. 17 LO 9/2015, de Régimen de Personal de la Policía Nacional.",
    "origen": null
  },
  {
    "id": "pn6",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según el Código Penal, el hurto se castiga como delito leve cuando la cuantía de lo sustraído:",
    "opciones": [
      "No excede de 400 euros",
      "No excede de 600 euros",
      "No excede de 300 euros"
    ],
    "correcta": 0,
    "explicacion": "Art. 234.2 CP: multa de uno a tres meses si la cuantía no excede de 400 euros, salvo que concurra alguna circunstancia del art. 235.",
    "origen": null
  },
  {
    "id": "pn7",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "En el Código Penal, es pena grave la prisión:",
    "opciones": [
      "Superior a cinco años",
      "Superior a tres años",
      "Superior a dos años"
    ],
    "correcta": 0,
    "explicacion": "Art. 33.2.a CP: prisión permanente revisable y prisión superior a cinco años.",
    "origen": null
  },
  {
    "id": "pn8",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "Es competente para conocer del procedimiento de habeas corpus:",
    "opciones": [
      "El Juez de Instrucción del lugar donde se encuentre la persona privada de libertad",
      "La Audiencia Provincial del domicilio del detenido",
      "El Juez de Paz del lugar de la detención"
    ],
    "correcta": 0,
    "explicacion": "Art. 2 LO 6/1984, reguladora del procedimiento de habeas corpus.",
    "origen": null
  },
  {
    "id": "pn9",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "En la LO 4/2015, de protección de la seguridad ciudadana, las infracciones graves se sancionan con multa de:",
    "opciones": [
      "601 a 30.000 euros",
      "100 a 600 euros",
      "30.001 a 600.000 euros"
    ],
    "correcta": 0,
    "explicacion": "Art. 39.1 LO 4/2015: leves de 100 a 600, graves de 601 a 30.000 y muy graves de 30.001 a 600.000 euros.",
    "origen": null
  },
  {
    "id": "pn10",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "El Tribunal Constitucional se compone de:",
    "opciones": [
      "12 miembros",
      "9 miembros",
      "20 miembros"
    ],
    "correcta": 0,
    "explicacion": "Art. 159.1 CE: doce miembros nombrados por el Rey, por un periodo de nueve años.",
    "origen": null
  },
  {
    "id": "pn11",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "El Defensor del Pueblo es elegido por las Cortes Generales para un periodo de:",
    "opciones": [
      "Cinco años",
      "Cuatro años",
      "Nueve años"
    ],
    "correcta": 0,
    "explicacion": "Art. 2.1 LO 3/1981, del Defensor del Pueblo.",
    "origen": null
  },
  {
    "id": "pn12",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según la Ley 39/2015, cuando las normas reguladoras no fijen el plazo máximo para resolver un procedimiento, este será de:",
    "opciones": [
      "Tres meses",
      "Seis meses",
      "Un mes"
    ],
    "correcta": 0,
    "explicacion": "Art. 21.3 Ley 39/2015, del Procedimiento Administrativo Común.",
    "origen": null
  },
  {
    "id": "pn13",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "La Ley 40/2015 regula:",
    "opciones": [
      "El régimen jurídico del sector público",
      "El procedimiento administrativo común",
      "Los contratos del sector público"
    ],
    "correcta": 0,
    "explicacion": "El procedimiento común es la Ley 39/2015 y los contratos, la Ley 9/2017.",
    "origen": null
  },
  {
    "id": "pn14",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "La entrada en un domicilio sin consentimiento del titular ni resolución judicial solo es posible en caso de:",
    "opciones": [
      "Flagrante delito",
      "Orden del Delegado del Gobierno",
      "Autorización de un mando policial"
    ],
    "correcta": 0,
    "explicacion": "Art. 18.2 CE: el domicilio es inviolable salvo consentimiento, resolución judicial o flagrante delito.",
    "origen": null
  },
  {
    "id": "pn15",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "La responsabilidad penal de los mayores de 14 años y menores de 18 se regula en la:",
    "opciones": [
      "LO 5/2000",
      "LO 10/1995",
      "LO 6/1985"
    ],
    "correcta": 0,
    "explicacion": "LO 5/2000, reguladora de la responsabilidad penal de los menores. La LO 10/1995 es el Código Penal y la LO 6/1985, la LOPJ.",
    "origen": null
  },
  {
    "id": "pn16",
    "cuerpo": "PN",
    "bloque": 0,
    "comun": true,
    "enunciado": "El Tratado de Lisboa entró en vigor el:",
    "opciones": [
      "1 de diciembre de 2009",
      "1 de enero de 2007",
      "1 de noviembre de 1993"
    ],
    "correcta": 0,
    "explicacion": "Firmado el 13 de diciembre de 2007. El 1 de noviembre de 1993 entró en vigor el Tratado de Maastricht.",
    "origen": null
  },
  {
    "id": "pn17",
    "cuerpo": "PN",
    "bloque": 1,
    "comun": true,
    "enunciado": "La LO 1/2004 regula:",
    "opciones": [
      "Medidas de protección integral contra la violencia de género",
      "La igualdad efectiva de mujeres y hombres",
      "La protección de datos personales"
    ],
    "correcta": 0,
    "explicacion": "La igualdad efectiva es la LO 3/2007 y la protección de datos, la LO 3/2018.",
    "origen": null
  },
  {
    "id": "pn18",
    "cuerpo": "PN",
    "bloque": 1,
    "comun": false,
    "enunciado": "En drogodependencias, se llama tolerancia a:",
    "opciones": [
      "La necesidad de aumentar la dosis para obtener el mismo efecto",
      "Los síntomas que aparecen al dejar de consumir",
      "El deseo intenso de consumir"
    ],
    "correcta": 0,
    "explicacion": "Los síntomas al dejar de consumir son el síndrome de abstinencia y el deseo intenso se conoce como craving.",
    "origen": null
  },
  {
    "id": "pn19",
    "cuerpo": "PN",
    "bloque": 1,
    "comun": false,
    "enunciado": "¿Qué oración está correctamente escrita?",
    "opciones": [
      "Hubo muchos detenidos en la operación",
      "Hubieron muchos detenidos en la operación",
      "Habían muchos detenidos en la operación"
    ],
    "correcta": 0,
    "explicacion": "El verbo haber con sentido existencial es impersonal y va siempre en singular.",
    "origen": null
  },
  {
    "id": "pn20",
    "cuerpo": "PN",
    "bloque": 2,
    "comun": true,
    "enunciado": "Un byte equivale a:",
    "opciones": [
      "8 bits",
      "16 bits",
      "4 bits"
    ],
    "correcta": 0,
    "explicacion": "El byte es la unidad básica de almacenamiento y está formado por 8 bits.",
    "origen": null
  },
  {
    "id": "pn21",
    "cuerpo": "PN",
    "bloque": 2,
    "comun": true,
    "enunciado": "¿Cuál de estas memorias es volátil y pierde su contenido al apagar el equipo?",
    "opciones": [
      "RAM",
      "ROM",
      "Disco SSD"
    ],
    "correcta": 0,
    "explicacion": "La RAM es memoria de trabajo volátil. La ROM y el SSD conservan los datos sin alimentación.",
    "origen": null
  },
  {
    "id": "pn22",
    "cuerpo": "PN",
    "bloque": 2,
    "comun": false,
    "enunciado": "El control de las entidades y servicios privados de seguridad corresponde a:",
    "opciones": [
      "La Policía Nacional",
      "La Guardia Civil",
      "Exclusivamente a las policías autonómicas"
    ],
    "correcta": 0,
    "explicacion": "Art. 12.1.A.f LO 2/1986. La Guardia Civil colabora en lo relativo a guardas rurales y de caza.",
    "origen": null
  },
  {
    "id": "pn23",
    "cuerpo": "PN",
    "bloque": 2,
    "comun": true,
    "enunciado": "Un correo que suplanta a un banco para obtener las claves del usuario es un caso de:",
    "opciones": [
      "Phishing",
      "Ransomware",
      "Ataque DDoS"
    ],
    "correcta": 0,
    "explicacion": "El ransomware cifra archivos para pedir un rescate y el DDoS satura un servicio con peticiones.",
    "origen": null
  },
  {
    "id": "pn24",
    "cuerpo": "PN",
    "bloque": 1,
    "comun": true,
    "enunciado": "La Declaración Universal de los Derechos Humanos fue adoptada por la Asamblea General de la ONU el:",
    "opciones": [
      "10 de diciembre de 1948",
      "4 de noviembre de 1950",
      "16 de diciembre de 1966"
    ],
    "correcta": 0,
    "explicacion": "1950 es el Convenio Europeo de Derechos Humanos y 1966, los Pactos Internacionales.",
    "origen": null
  },
  {
    "id": "gc1",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": false,
    "enunciado": "Según la LO 2/1986, la Guardia Civil es:",
    "opciones": [
      "Un instituto armado de naturaleza militar",
      "Un instituto armado de naturaleza civil",
      "Un cuerpo de las Fuerzas Armadas",
      "Un cuerpo civil no armado"
    ],
    "correcta": 0,
    "explicacion": "Art. 9.b LO 2/1986. Depende del Ministro del Interior y, en misiones de carácter militar, del Ministro de Defensa.",
    "origen": null
  },
  {
    "id": "gc2",
    "cuerpo": "GC",
    "bloque": 1,
    "comun": false,
    "enunciado": "La Guardia Civil fue fundada en:",
    "opciones": [
      "1844",
      "1812",
      "1868",
      "1878"
    ],
    "correcta": 0,
    "explicacion": "Fundada en 1844 bajo la dirección del II Duque de Ahumada.",
    "origen": null
  },
  {
    "id": "gc3",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "¿Cuál de estas funciones corresponde a la Guardia Civil según el artículo 12 de la LO 2/1986?",
    "opciones": [
      "La custodia de costas, fronteras, puertos y aeropuertos",
      "La expedición del DNI",
      "El control de entrada y salida de extranjeros",
      "El control del juego"
    ],
    "correcta": 0,
    "explicacion": "Art. 12.1.B.d. DNI, extranjería y juego corresponden a la Policía Nacional.",
    "origen": null
  },
  {
    "id": "gc4",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según el artículo 11.2 de la LO 2/1986, la Guardia Civil ejerce sus funciones en:",
    "opciones": [
      "El resto del territorio nacional y su mar territorial",
      "Las capitales de provincia",
      "Los municipios de más de 20.000 habitantes",
      "Solo las zonas rurales"
    ],
    "correcta": 0,
    "explicacion": "La Policía Nacional actúa en capitales de provincia y en los términos municipales y núcleos urbanos que el Gobierno determine.",
    "origen": null
  },
  {
    "id": "gc5",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": false,
    "enunciado": "La Escala de Cabos y Guardias comprende los empleos de:",
    "opciones": [
      "Guardia civil, cabo, cabo primero y cabo mayor",
      "Guardia civil, cabo y sargento",
      "Guardia civil, cabo, sargento y brigada",
      "Guardia alumno, guardia civil y cabo"
    ],
    "correcta": 0,
    "explicacion": "Ley 29/2014, de Régimen del Personal de la Guardia Civil. Sargento y brigada pertenecen a la escala de suboficiales.",
    "origen": null
  },
  {
    "id": "gc6",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": false,
    "enunciado": "El régimen disciplinario de la Guardia Civil se regula en la:",
    "opciones": [
      "LO 12/2007",
      "LO 11/2007",
      "Ley 29/2014",
      "LO 2/1986"
    ],
    "correcta": 0,
    "explicacion": "La LO 11/2007 regula los derechos y deberes y la Ley 29/2014, el régimen de personal.",
    "origen": null
  },
  {
    "id": "gc7",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": false,
    "enunciado": "En el cumplimiento de misiones de carácter militar, la Guardia Civil depende del:",
    "opciones": [
      "Ministro de Defensa",
      "Ministro del Interior",
      "Presidente del Gobierno",
      "Jefe de Estado Mayor de la Defensa"
    ],
    "correcta": 0,
    "explicacion": "Art. 14.1 LO 2/1986.",
    "origen": null
  },
  {
    "id": "gc8",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según el artículo 1.3 de la Constitución, la forma política del Estado español es:",
    "opciones": [
      "La Monarquía parlamentaria",
      "El Estado social y democrático de Derecho",
      "La Monarquía constitucional",
      "La República federal"
    ],
    "correcta": 0,
    "explicacion": "El Estado social y democrático de Derecho aparece en el art. 1.1 CE, pero no es la forma política.",
    "origen": null
  },
  {
    "id": "gc9",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "El Congreso de los Diputados se compone de:",
    "opciones": [
      "Un mínimo de 300 y un máximo de 400 diputados",
      "Un mínimo de 250 y un máximo de 350",
      "Exactamente 350 diputados por mandato constitucional",
      "Un mínimo de 350 y un máximo de 450"
    ],
    "correcta": 0,
    "explicacion": "Art. 68.1 CE. La LOREG fija actualmente 350.",
    "origen": null
  },
  {
    "id": "gc10",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "El Consejo General del Poder Judicial está integrado por:",
    "opciones": [
      "El Presidente del Tribunal Supremo y veinte miembros",
      "Doce miembros",
      "Nueve miembros",
      "El Presidente del Tribunal Supremo y treinta miembros"
    ],
    "correcta": 0,
    "explicacion": "Art. 122.3 CE, por un periodo de cinco años.",
    "origen": null
  },
  {
    "id": "gc11",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Los españoles son mayores de edad a los:",
    "opciones": [
      "18 años",
      "16 años",
      "21 años",
      "14 años"
    ],
    "correcta": 0,
    "explicacion": "Art. 12 CE.",
    "origen": null
  },
  {
    "id": "gc12",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Comete robo quien se apodera de cosas muebles ajenas con ánimo de lucro empleando:",
    "opciones": [
      "Fuerza en las cosas, o violencia o intimidación en las personas",
      "Ningún medio violento",
      "Engaño bastante",
      "Abuso de confianza sobre lo recibido"
    ],
    "correcta": 0,
    "explicacion": "Art. 237 CP. Sin violencia es hurto, con engaño es estafa y lo recibido en depósito es apropiación indebida.",
    "origen": null
  },
  {
    "id": "gc13",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Los delitos leves prescriben:",
    "opciones": [
      "Al año",
      "A los seis meses",
      "A los tres meses",
      "A los cinco años"
    ],
    "correcta": 0,
    "explicacion": "Art. 131.1 CP: los delitos leves y los de injurias y calumnias prescriben al año.",
    "origen": null
  },
  {
    "id": "gc14",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "Según el artículo 1.2 de la Constitución, la soberanía nacional reside en:",
    "opciones": [
      "El pueblo español",
      "Las Cortes Generales",
      "El Rey",
      "El Gobierno"
    ],
    "correcta": 0,
    "explicacion": "Art. 1.2 CE: del pueblo español emanan los poderes del Estado.",
    "origen": null
  },
  {
    "id": "gc15",
    "cuerpo": "GC",
    "bloque": 1,
    "comun": true,
    "enunciado": "La Ley 31/1995 regula:",
    "opciones": [
      "La prevención de riesgos laborales",
      "La igualdad efectiva de mujeres y hombres",
      "El Estatuto de los Trabajadores",
      "El régimen general de la Seguridad Social"
    ],
    "correcta": 0,
    "explicacion": "Ley 31/1995, de 8 de noviembre, de Prevención de Riesgos Laborales.",
    "origen": null
  },
  {
    "id": "gc16",
    "cuerpo": "GC",
    "bloque": 1,
    "comun": true,
    "enunciado": "La Ley Orgánica de Protección de Datos Personales y garantía de los derechos digitales es la:",
    "opciones": [
      "LO 3/2018",
      "LO 15/1999",
      "LO 4/2015",
      "LO 1/1982"
    ],
    "correcta": 0,
    "explicacion": "La LO 15/1999 fue derogada por la LO 3/2018. La LO 1/1982 protege el honor, la intimidad y la propia imagen.",
    "origen": null
  },
  {
    "id": "gc17",
    "cuerpo": "GC",
    "bloque": 1,
    "comun": true,
    "enunciado": "La Declaración Universal de los Derechos Humanos se adoptó en:",
    "opciones": [
      "1948",
      "1945",
      "1950",
      "1966"
    ],
    "correcta": 0,
    "explicacion": "El 10 de diciembre de 1948, en París.",
    "origen": null
  },
  {
    "id": "gc18",
    "cuerpo": "GC",
    "bloque": 2,
    "comun": false,
    "enunciado": "En un mapa a escala 1:50.000, 4 cm equivalen en el terreno a:",
    "opciones": [
      "2 km",
      "200 m",
      "20 km",
      "0,2 km"
    ],
    "correcta": 0,
    "explicacion": "4 cm × 50.000 = 200.000 cm = 2.000 m = 2 km.",
    "origen": null
  },
  {
    "id": "gc19",
    "cuerpo": "GC",
    "bloque": 2,
    "comun": false,
    "enunciado": "Las curvas de nivel son líneas que unen puntos de igual:",
    "opciones": [
      "Altitud",
      "Pendiente",
      "Latitud",
      "Temperatura"
    ],
    "correcta": 0,
    "explicacion": "Cuanto más juntas están, mayor es la pendiente del terreno.",
    "origen": null
  },
  {
    "id": "gc20",
    "cuerpo": "GC",
    "bloque": 2,
    "comun": false,
    "enunciado": "Por una resistencia de 10 ohmios circula una corriente de 2 amperios. La tensión es de:",
    "opciones": [
      "20 V",
      "5 V",
      "12 V",
      "0,2 V"
    ],
    "correcta": 0,
    "explicacion": "Ley de Ohm: V = I × R = 2 × 10 = 20 voltios.",
    "origen": null
  },
  {
    "id": "gc21",
    "cuerpo": "GC",
    "bloque": 2,
    "comun": true,
    "enunciado": "Un programa que cifra los archivos del equipo y exige un pago para recuperarlos es:",
    "opciones": [
      "Ransomware",
      "Phishing",
      "Spyware",
      "Un cortafuegos"
    ],
    "correcta": 0,
    "explicacion": "El phishing suplanta identidades y el spyware espía la actividad del usuario.",
    "origen": null
  },
  {
    "id": "gc22",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": false,
    "enunciado": "El Servicio de Protección de la Naturaleza de la Guardia Civil se conoce como:",
    "opciones": [
      "SEPRONA",
      "GEAS",
      "UCO",
      "GAR"
    ],
    "correcta": 0,
    "explicacion": "GEAS son las actividades subacuáticas, UCO la Unidad Central Operativa y GAR el Grupo de Acción Rápida.",
    "origen": null
  },
  {
    "id": "gc23",
    "cuerpo": "GC",
    "bloque": 0,
    "comun": true,
    "enunciado": "El plazo máximo para poner al detenido a disposición judicial es de:",
    "opciones": [
      "72 horas",
      "24 horas",
      "48 horas",
      "96 horas"
    ],
    "correcta": 0,
    "explicacion": "Art. 17.2 CE y art. 520 LECrim.",
    "origen": null
  },
  {
    "id": "gc24",
    "cuerpo": "GC",
    "bloque": 1,
    "comun": true,
    "enunciado": "La LO 3/2007 regula:",
    "opciones": [
      "La igualdad efectiva de mujeres y hombres",
      "La violencia de género",
      "La dependencia",
      "La libertad sexual"
    ],
    "correcta": 0,
    "explicacion": "La violencia de género es la LO 1/2004 y la libertad sexual, la LO 10/2022.",
    "origen": null
  }
];

export const ORTOGRAFIA_EJEMPLO: PreguntaOrtografia[] = [
  {
    "id": "o1",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "exhausto",
      "vahído",
      "absorver",
      "cohibir"
    ],
    "correcta": 2,
    "explicacion": "Se escribe absorber, con b."
  },
  {
    "id": "o2",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "hierba",
      "enhebrar",
      "alhaja",
      "desaucio"
    ],
    "correcta": 3,
    "explicacion": "Se escribe desahucio, con h intercalada."
  },
  {
    "id": "o3",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "extraño",
      "espontáneo",
      "expléndido",
      "exhibir"
    ],
    "correcta": 2,
    "explicacion": "Se escribe espléndido, con s."
  },
  {
    "id": "o4",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "huésped",
      "aereo",
      "cárcel",
      "ámbito"
    ],
    "correcta": 1,
    "explicacion": "Aéreo es esdrújula y lleva tilde."
  },
  {
    "id": "o5",
    "enunciado": "Elige la oración correcta.",
    "opciones": [
      "Han habido varios accidentes",
      "Ha habido varios accidentes",
      "Habían habido varios accidentes",
      "Hubieron habido varios accidentes"
    ],
    "correcta": 1,
    "explicacion": "Haber existencial es impersonal: siempre en singular."
  },
  {
    "id": "o6",
    "enunciado": "Elige la opción correcta: \"Tiene que ___ más agentes de servicio\".",
    "opciones": [
      "a ver",
      "aber",
      "haber",
      "haver"
    ],
    "correcta": 2,
    "explicacion": "Infinitivo del verbo haber."
  },
  {
    "id": "o7",
    "enunciado": "Completa: \"No sé ___ no se presentó al examen\".",
    "opciones": [
      "porque",
      "porqué",
      "por qué",
      "por que"
    ],
    "correcta": 2,
    "explicacion": "Interrogativa indirecta: por qué, separado y con tilde."
  },
  {
    "id": "o8",
    "enunciado": "Completa: \"No es policía local, ___ guardia civil\".",
    "opciones": [
      "si no",
      "sino",
      "sinó",
      "si nó"
    ],
    "correcta": 1,
    "explicacion": "Sino es conjunción adversativa tras una negación."
  },
  {
    "id": "o9",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "prohibir",
      "cohete",
      "buhardilla",
      "deshechar"
    ],
    "correcta": 3,
    "explicacion": "Se escribe desechar, sin h."
  },
  {
    "id": "o10",
    "enunciado": "Señala la palabra escrita incorrectamente.",
    "opciones": [
      "jerarquía",
      "extranjero",
      "garaje",
      "cojer"
    ],
    "correcta": 3,
    "explicacion": "Coger se escribe con g."
  },
  {
    "id": "o11",
    "enunciado": "Elige la oración correcta.",
    "opciones": [
      "La dije que viniera",
      "Le dije que viniera",
      "Lo dije que viniera",
      "La dijo que viniera"
    ],
    "correcta": 1,
    "explicacion": "El complemento indirecto es le: usar la es laísmo."
  },
  {
    "id": "o12",
    "enunciado": "Completa: \"___ que ir a la comandancia antes de las ocho\".",
    "opciones": [
      "Ahí",
      "Ay",
      "Hay",
      "Ai"
    ],
    "correcta": 2,
    "explicacion": "Hay, del verbo haber."
  }
];
