import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { formatoFechaCorta, formatoNumero } from '@/domain/fechas';
import type { ResultadoSimulacro } from '@/domain/tipos';
import { useTema } from '@/hooks/use-tema';

interface Props {
  simulacros: ResultadoSimulacro[];
  escala: number;
  referencia: number;
}

/** Línea con la nota de los últimos simulacros y la referencia (corte o mínimo). */
export function GraficoSimulacros({ simulacros, escala, referencia }: Props) {
  const t = useTema();
  const [ancho, setAncho] = useState(0);
  const datos = simulacros.slice(-10);
  const alto = 160;
  const m = { izq: 30, der: 12, arr: 14, aba: 24 };
  const w = Math.max(0, ancho - m.izq - m.der);
  const h = alto - m.arr - m.aba;
  const x = (i: number) => m.izq + (datos.length > 1 ? (i / (datos.length - 1)) * w : w / 2);
  const y = (v: number) => m.arr + h - (v / escala) * h;

  return (
    <View
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Notas de los últimos ${datos.length} simulacros`}
      style={{ height: alto }}>
      {ancho > 0 ? (
        <Svg width={ancho} height={alto}>
          {[0, 0.5, 1].map((f) => (
            <SvgText key={f} x={m.izq - 6} y={y(escala * f) + 4} fontSize={10} fill={t.suave} textAnchor="end">
              {String(escala * f)}
            </SvgText>
          ))}
          <Line x1={m.izq} x2={m.izq + w} y1={y(referencia)} y2={y(referencia)} stroke={t.suave} strokeDasharray="4 4" />
          <Polyline points={datos.map((d, i) => `${x(i)},${y(d.nota)}`).join(' ')} fill="none" stroke={t.acento} strokeWidth={2.5} />
          {datos.map((d, i) => (
            <Circle key={i} cx={x(i)} cy={y(d.nota)} r={3.5} fill={t.acento} />
          ))}
          {datos.length ? (
            <>
              <SvgText x={m.izq} y={alto - 6} fontSize={10} fill={t.suave}>
                {formatoFechaCorta(datos[0].fecha)}
              </SvgText>
              <SvgText x={m.izq + w} y={alto - 6} fontSize={10} fill={t.suave} textAnchor="end">
                {formatoFechaCorta(datos[datos.length - 1].fecha)}
              </SvgText>
              <SvgText x={x(datos.length - 1)} y={y(datos[datos.length - 1].nota) - 9} fontSize={12} fontWeight="700" fill={t.acento} textAnchor="end">
                {formatoNumero(datos[datos.length - 1].nota)}
              </SvgText>
            </>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}
