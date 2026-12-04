import { router } from 'expo-router';

import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Nota, Opcion, Subtitulo, Tarjeta, Texto, Titulo } from '@/components/ui';
import { preguntasDe, preguntasDeBloque } from '@/data/banco';
import { LIMITES_GRATIS } from '@/domain/acceso';
import { useAcceso } from '@/hooks/use-acceso';
import { useCuerpoActual } from '@/store/app-store';

export default function Estudiar() {
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const ultimaOrto = estado.ortografia.at(-1);
  const sinPreguntas = acceso.preguntasRestantes <= 0;
  const nSimulacro = Math.min(reglas.simulacro.preguntas, preguntasDe(cuerpo).length);

  const abrir = (params: Record<string, string>) => {
    if (sinPreguntas || (params.modo === 'simulacro' && !acceso.puedeSimulacro)) {
      router.push('/suscripcion');
      return;
    }
    router.push({ pathname: '/test', params });
  };

  return (
    <Pantalla>
      <SelectorCuerpo />
      <Titulo>Estudiar</Titulo>

      {!acceso.premium ? (
        <Tarjeta>
          <Texto>
            Plan gratis: te quedan {acceso.preguntasRestantes} de {LIMITES_GRATIS.preguntasDia} preguntas hoy
            {acceso.puedeSimulacro ? ' y 1 simulacro este mes.' : '. Ya has hecho el simulacro de este mes.'}
          </Texto>
          <Boton titulo="Ver planes" variante="secundario" style={{ marginTop: 10 }} onPress={() => router.push('/suscripcion')} />
        </Tarjeta>
      ) : null}

      <Tarjeta destacada>
        <Subtitulo>Simulacro {reglas.nombre}</Subtitulo>
        <Nota>
          Formato oficial: {reglas.simulacro.descripcion}, {reglas.opciones} opciones, {reglas.penalizacionTexto}. Puedes dejar
          en blanco y marcar dudosas.
        </Nota>
        {nSimulacro < reglas.simulacro.preguntas ? (
          <Nota>Con el banco de ejemplo el simulacro tiene {nSimulacro} preguntas y el tiempo se ajusta en proporción.</Nota>
        ) : null}
        <Boton titulo="Empezar simulacro" style={{ marginTop: 8 }} onPress={() => abrir({ modo: 'simulacro' })} />
      </Tarjeta>

      <Subtitulo>Test por bloque</Subtitulo>
      {reglas.bloques.map((b, i) => (
        <Opcion
          key={b}
          letra={String(i + 1)}
          texto={b}
          detalle={`${preguntasDeBloque(cuerpo, i).length} preguntas · corrección al momento`}
          onPress={() => abrir({ modo: 'bloque', bloque: String(i) })}
        />
      ))}

      <Subtitulo>Ortografía y gramática</Subtitulo>
      <Opcion
        letra="Aa"
        texto={cuerpo === 'GC' ? 'Formato Guardia Civil' : 'Práctica de ortografía'}
        detalle={
          (cuerpo === 'GC'
            ? 'Prueba aparte: 6 o más errores eliminan.'
            : 'En Policía Nacional va dentro del test; aquí la practicas aparte.') +
          (ultimaOrto ? ` Último intento: ${ultimaOrto.errores} errores.` : '')
        }
        onPress={() => abrir({ modo: 'ortografia' })}
      />
    </Pantalla>
  );
}
