import { aptoGC, BAREMO_GC, BAREMO_PN, formatoMarca, leerMarca, puntosPN, resumenFisico, tramoEdad } from '../baremos';
import type { Marca } from '../tipos';

const pn = (sexo: 'H' | 'M', id: string) => BAREMO_PN[sexo].find((p) => p.id === id)!;
const gc = (sexo: 'H' | 'M', id: string) => BAREMO_GC[sexo].find((p) => p.id === id)!;

describe('puntosPN', () => {
  it('da 5 y 10 puntos en las marcas del anexo', () => {
    expect(puntosPN(pn('H', 'circuito'), 10.5).puntos).toBe(5);
    expect(puntosPN(pn('H', 'circuito'), 8.2).puntos).toBe(10);
    expect(puntosPN(pn('H', 'dominadas'), 17).puntos).toBe(10);
    expect(puntosPN(pn('M', 'suspension'), 57).puntos).toBe(5);
  });

  it('interpola entre 5 y 10', () => {
    expect(puntosPN(pn('H', 'dominadas'), 13.5).puntos).toBeCloseTo(7.5);
  });

  it('elimina en el circuito por encima del límite', () => {
    expect(puntosPN(pn('H', 'circuito'), 11.8)).toEqual({ puntos: 0, eliminado: true });
    expect(puntosPN(pn('M', 'circuito'), 12.8).eliminado).toBe(false);
  });
});

describe('Guardia Civil', () => {
  it('usa el tramo de edad correcto', () => {
    expect(tramoEdad(34)).toBe(0);
    expect(tramoEdad(35)).toBe(1);
    expect(tramoEdad(40)).toBe(2);
  });

  it('apto si iguala o mejora el mínimo', () => {
    expect(aptoGC(gc('H', 'flexiones'), 16, 25)).toBe(true);
    expect(aptoGC(gc('H', 'flexiones'), 15, 25)).toBe(false);
    expect(aptoGC(gc('H', 'm2000'), 565, 25)).toBe(true);
    expect(aptoGC(gc('H', 'm2000'), 566, 25)).toBe(false);
    expect(aptoGC(gc('M', 'nado'), 88, 41)).toBe(true);
  });
});

describe('resumenFisico', () => {
  const marca = (prueba: string, valor: number): Marca => ({ id: prueba, fecha: '2026-11-01', prueba, valor });

  it('pide registrar todas las pruebas', () => {
    expect(resumenFisico('PN', { sexo: 'H', edad: 25 }, []).estado).toBe('sin-datos');
  });

  it('PN supera con media de 5 o más', () => {
    const r = resumenFisico('PN', { sexo: 'H', edad: 25 }, [marca('circuito', 9.5), marca('dominadas', 13), marca('m1000', 192)]);
    expect(r.estado).toBe('supera');
  });

  it('GC solo es apto con las cuatro pruebas', () => {
    const marcas = [marca('coordinacion', 13.8), marca('m2000', 558), marca('flexiones', 22), marca('nado', 69)];
    expect(resumenFisico('GC', { sexo: 'H', edad: 26 }, marcas).estado).toBe('apto');
    expect(resumenFisico('GC', { sexo: 'H', edad: 26 }, [...marcas, { ...marca('nado', 75), fecha: '2026-11-02' }]).estado).toBe('no-apto');
  });

  it('las marcas de un cuerpo no cuentan en el otro', () => {
    const marcasPN = [marca('circuito', 9.5), marca('dominadas', 13), marca('m1000', 192)];
    expect(resumenFisico('GC', { sexo: 'H', edad: 26 }, marcasPN).estado).toBe('sin-datos');
  });
});

describe('leerMarca y formatoMarca', () => {
  it('lee tiempos, segundos y repeticiones', () => {
    expect(leerMarca('t', '3:12')).toBe(192);
    expect(leerMarca('s', '9,8')).toBeCloseTo(9.8);
    expect(leerMarca('rep', '12')).toBe(12);
  });

  it('rechaza marcas no válidas', () => {
    expect(leerMarca('t', '3:75')).toBeNaN();
    expect(leerMarca('rep', '12.5')).toBeNaN();
    expect(leerMarca('s', 'abc')).toBeNaN();
    expect(leerMarca('s', '')).toBeNaN();
  });

  it('formatea tiempos como mm:ss', () => {
    expect(formatoMarca('t', 192)).toBe('3:12');
    expect(formatoMarca('rep', 12)).toBe('12 rep');
  });
});
