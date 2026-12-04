import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CampoFecha } from '@/components/campo-fecha';
import { CampoTexto } from '@/components/campo-texto';
import { SelectorSexo } from '@/components/selector-sexo';
import { Boton, Nota, Opcion, Texto, Titulo } from '@/components/ui';
import { REGLAS } from '@/domain/reglas';
import { CUERPOS, type CuerpoId, type Sexo } from '@/domain/tipos';
import { ESPACIO, useTema } from '@/hooks/use-tema';
import { useAppStore } from '@/store/app-store';

const EDAD_MIN = 18;
const EDAD_MAX = 65;

export default function Alta() {
  const insets = useSafeAreaInsets();
  const completarAlta = useAppStore((s) => s.completarAlta);
  const [cuerpos, setCuerpos] = useState<CuerpoId[]>([]);
  const [sexo, setSexo] = useState<Sexo>('H');
  const [edad, setEdad] = useState('');
  const [fechas, setFechas] = useState<Partial<Record<CuerpoId, string>>>({});
  const t = useTema(cuerpos[0] ?? 'PN');

  const edadNum = Number(edad);
  const edadValida = Number.isInteger(edadNum) && edadNum >= EDAD_MIN && edadNum <= EDAD_MAX;
  const listo = cuerpos.length > 0 && edadValida;

  const alternar = (c: CuerpoId) =>
    setCuerpos((lista) => (lista.includes(c) ? lista.filter((x) => x !== c) : [...lista, c].sort()));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.fondo }}
      contentContainerStyle={{ padding: ESPACIO.l, paddingTop: insets.top + ESPACIO.xl, paddingBottom: insets.bottom + ESPACIO.xl }}
      keyboardShouldPersistTaps="handled">
      <Titulo>Prepara tu plaza</Titulo>
      <Texto suave style={{ marginBottom: ESPACIO.l }}>
        Elige el cuerpo o los dos. Si eliges los dos, cada uno va por separado: su propio test, penalización,
        baremo físico, progreso, repaso y fecha de examen.
      </Texto>

      {CUERPOS.map((c) => (
        <Opcion
          key={c}
          texto={REGLAS[c].nombre}
          detalle={`${REGLAS[c].escala} · ${REGLAS[c].opciones} opciones · ${REGLAS[c].penalizacionTexto}`}
          marcada={cuerpos.includes(c)}
          onPress={() => alternar(c)}
        />
      ))}

      <View style={{ flexDirection: 'row', gap: ESPACIO.m, marginTop: ESPACIO.m }}>
        <SelectorSexo valor={sexo} onCambio={setSexo} />
        <View style={{ width: 110 }}>
          <CampoTexto etiqueta="Edad" value={edad} onChangeText={setEdad} keyboardType="number-pad" maxLength={2} placeholder="25" />
        </View>
      </View>
      {edad && !edadValida ? <Nota>Introduce una edad entre {EDAD_MIN} y {EDAD_MAX} años.</Nota> : null}

      {cuerpos.map((c) => (
        <CampoFecha
          key={c}
          etiqueta={`Fecha prevista del examen de ${REGLAS[c].nombre} (opcional)`}
          valor={fechas[c] ?? null}
          minimo={new Date()}
          onCambio={(f) => setFechas((x) => ({ ...x, [c]: f }))}
        />
      ))}

      <Nota>El sexo y la edad solo se usan para calcular el baremo de las pruebas físicas.</Nota>

      <Boton
        titulo="Empezar"
        disabled={!listo}
        style={{ marginTop: ESPACIO.l }}
        onPress={() => completarAlta({ cuerpos, perfil: { sexo, edad: edadNum }, fechas })}
      />
    </ScrollView>
  );
}
