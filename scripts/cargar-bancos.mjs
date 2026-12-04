#!/usr/bin/env node
/**
 * Copia los bancos de ortografía, gramática y psicotécnicos a src/data/bancos/
 * y regenera src/data/bancos/index.ts. Después ejecuta `npm test`, que los
 * valida con validarOrtografia, validarGramatica y validarPsico.
 *
 * Uso: node scripts/cargar-bancos.mjs <carpeta-con-json>
 */
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const origen = process.argv[2];
if (!origen) {
  console.error('Uso: node scripts/cargar-bancos.mjs <carpeta-con-json>');
  process.exit(1);
}
const destino = resolve('src/data/bancos');
const bancos = [
  ['GC-ortografia.json', 'ORTOGRAFIA_GC', 'BancoOrtografia'],
  ['GC-gramatica.json', 'GRAMATICA_GC', 'BancoGramatica'],
  ['PN-psicotecnicos.json', 'PSICO_PN', 'BancoPsico'],
  ['GC-psicotecnicos.json', 'PSICO_GC', 'BancoPsico'],
];
for (const [f] of bancos) {
  if (existsSync(join(origen, f))) {
    copyFileSync(join(origen, f), join(destino, f));
    console.log(`Copiado: ${f}`);
  }
}
const hay = bancos.filter(([f]) => existsSync(join(destino, f)));
const indice = `/**
 * Bancos importados. Archivo generado por scripts/cargar-bancos.mjs:
 * no lo edites a mano. Un banco sin archivo vale null y la app usa el de ejemplo.
 */
import type { BancoGramatica, BancoOrtografia, BancoPsico } from '@/domain/bancos';
${hay.map(([f, v]) => `import ${v.toLowerCase()} from './${f}';`).join('\n')}${hay.length ? '\n' : ''}
${bancos
  .map(([f, v, tipo]) => `export const ${v}: ${tipo} | null = ${hay.some(([g]) => g === f) ? `${v.toLowerCase()} as ${tipo}` : 'null'};`)
  .join('\n')}
`;
writeFileSync(join(destino, 'index.ts'), indice);
console.log(`Índice regenerado con ${hay.length} bancos.`);
