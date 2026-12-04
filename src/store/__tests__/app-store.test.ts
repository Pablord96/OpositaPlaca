import { useAppStore } from '../app-store';

jest.mock('expo-sqlite/kv-store', () => {
  const datos = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (k: string) => datos.get(k) ?? null,
      setItem: async (k: string, v: string) => void datos.set(k, v),
      removeItem: async (k: string) => void datos.delete(k),
    },
  };
});

describe('independencia entre cuerpos', () => {
  beforeEach(() => {
    useAppStore.getState().reiniciar();
    useAppStore.getState().completarAlta({
      cuerpos: ['PN', 'GC'],
      perfil: { sexo: 'M', edad: 30 },
      fechas: { PN: '2027-09-25', GC: '2027-07-10' },
    });
  });

  it('cada cuerpo tiene su propia fecha de examen', () => {
    const { cuerpos } = useAppStore.getState();
    expect(cuerpos.PN.fechaExamen).toBe('2027-09-25');
    expect(cuerpos.GC.fechaExamen).toBe('2027-07-10');
  });

  it('las respuestas de un cuerpo solo cambian su repaso, bloques y uso', () => {
    useAppStore.getState().registrarRespuestas('PN', [{ preguntaId: 'pn1', bloque: 0, acierto: false }]);
    const s = useAppStore.getState();
    expect(Object.keys(s.cuerpos.PN.repaso)).toEqual(['pn1']);
    expect(s.cuerpos.PN.bloques[0]).toEqual({ aciertos: 0, total: 1 });
    expect(s.cuerpos.GC.repaso).toEqual({});
    expect(s.cuerpos.GC.bloques[0]).toEqual({ aciertos: 0, total: 0 });
    expect(s.uso.GC.preguntasDia).toBe(0);
  });

  it('una misma pregunta de ortografía se repasa por separado en cada cuerpo', () => {
    useAppStore.getState().registrarRespuestas('PN', [{ preguntaId: 'o1', bloque: null, acierto: false }]);
    useAppStore.getState().registrarRespuestas('GC', [{ preguntaId: 'o1', bloque: null, acierto: false }]);
    useAppStore.getState().registrarRespuestas('GC', [{ preguntaId: 'o1', bloque: null, acierto: true }]);
    const s = useAppStore.getState();
    expect(s.cuerpos.PN.repaso.o1.racha).toBe(0);
    expect(s.cuerpos.GC.repaso.o1.racha).toBe(1);
  });

  it('las marcas y simulacros no se cruzan', () => {
    useAppStore.getState().guardarMarca('GC', { prueba: 'flexiones', valor: 20, fecha: '2026-12-01' });
    useAppStore.getState().guardarSimulacro('PN', { fecha: '2026-12-01', nota: 6, aciertos: 14, errores: 4, blancos: 2 });
    const s = useAppStore.getState();
    expect(s.cuerpos.PN.marcas).toHaveLength(0);
    expect(s.cuerpos.GC.marcas).toHaveLength(1);
    expect(s.cuerpos.GC.simulacros).toHaveLength(0);
  });

  it('el perfil físico es lo único compartido', () => {
    useAppStore.getState().actualizarPerfil({ sexo: 'H', edad: 36 });
    expect(useAppStore.getState().perfil).toEqual({ sexo: 'H', edad: 36 });
  });

  it('siempre queda al menos un cuerpo activo', () => {
    useAppStore.getState().activarCuerpo('PN', false);
    useAppStore.getState().activarCuerpo('GC', false);
    const s = useAppStore.getState();
    expect(s.cuerpos.GC.activo).toBe(true);
    expect(s.cuerpoActual).toBe('GC');
  });
});
