#!/usr/bin/env node
/**
 * Copia los exámenes oficiales en formato JSON a src/data/examenes/ y
 * regenera src/data/examenes/index.ts. Después ejecuta `npm test`, que valida
 * cada examen con validarExamen.
 *
 * Uso: node scripts/cargar-examenes.mjs <carpeta-con-json>
 * El formato está descrito en src/domain/examenes.ts.
 */
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const origen = process.argv[2];
if (!origen) {
  console.error('Uso: node scripts/cargar-examenes.mjs <carpeta-con-json>');
  process.exit(1);
}

const destino = resolve('src/data/examenes');
const nombreValido = /^(PN|GC)-\d{4}(-[A-Za-z0-9]+)?\.json$/;

for (const f of readdirSync(origen).filter((f) => f.endsWith('.json'))) {
  if (!nombreValido.test(f)) {
    console.warn(`Ignorado (nombre no válido): ${f}`);
    continue;
  }
  const examen = JSON.parse(readFileSync(join(origen, f), 'utf8'));
  if (`${examen.id}.json` !== f) {
    console.warn(`Ignorado (el id ${examen.id} no coincide con el nombre del archivo): ${f}`);
    continue;
  }
  copyFileSync(join(origen, f), join(destino, f));
  console.log(`Copiado: ${f}`);
}

const archivos = readdirSync(destino).filter((f) => nombreValido.test(f)).sort();
const variable = (f) => basename(f, '.json').replace(/-/g, '_');
const indice = `/**
 * Exámenes oficiales importados. Archivo generado por scripts/cargar-examenes.mjs:
 * no lo edites a mano. Cada examen se valida con validarExamen en npm test.
 */
import type { ExamenOficial } from '@/domain/examenes';
${archivos.map((f) => `import ${variable(f)} from './${f}';`).join('\n')}${archivos.length ? '\n' : ''}
export const EXAMENES_OFICIALES: ExamenOficial[] = [${archivos.map((f) => `\n  ${variable(f)} as ExamenOficial,`).join('')}${archivos.length ? '\n' : ''}];
`;
writeFileSync(join(destino, 'index.ts'), indice);
console.log(`Índice regenerado con ${archivos.length} exámenes.`);
