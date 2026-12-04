#!/usr/bin/env node
/**
 * Copia los temas en formato JSON a src/data/temario/ y regenera
 * src/data/temario/index.ts. Después ejecuta `npm test`, que valida cada tema
 * con validarTema.
 *
 * Uso: node scripts/cargar-temario.mjs <carpeta-con-json>
 * El formato está descrito en src/domain/temario.ts.
 */
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const origen = process.argv[2];
if (!origen) {
  console.error('Uso: node scripts/cargar-temario.mjs <carpeta-con-json>');
  process.exit(1);
}

const destino = resolve('src/data/temario');
const nombreValido = /^(PN|GC)-T\d{2}\.json$/;

for (const f of readdirSync(origen).filter((f) => f.endsWith('.json'))) {
  if (!nombreValido.test(f)) {
    console.warn(`Ignorado (nombre no válido): ${f}`);
    continue;
  }
  const tema = JSON.parse(readFileSync(join(origen, f), 'utf8'));
  if (`${tema.id}.json` !== f) {
    console.warn(`Ignorado (el id ${tema.id} no coincide con el nombre del archivo): ${f}`);
    continue;
  }
  copyFileSync(join(origen, f), join(destino, f));
  console.log(`Copiado: ${f}`);
}

const archivos = readdirSync(destino).filter((f) => nombreValido.test(f)).sort();
const variable = (f) => basename(f, '.json').replace(/-/g, '_');
const indice = `/**
 * Temario importado. Archivo generado por scripts/cargar-temario.mjs:
 * no lo edites a mano. Cada tema se valida con validarTema en npm test.
 */
import type { Tema } from '@/domain/temario';
${archivos.map((f) => `import ${variable(f)} from './${f}';`).join('\n')}${archivos.length ? '\n' : ''}
export const TEMARIO: Tema[] = [${archivos.map((f) => `\n  ${variable(f)} as Tema,`).join('')}${archivos.length ? '\n' : ''}];
`;
writeFileSync(join(destino, 'index.ts'), indice);
console.log(`Índice regenerado con ${archivos.length} temas.`);
