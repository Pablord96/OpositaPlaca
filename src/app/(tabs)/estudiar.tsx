import { router } from 'expo-router';

import { CabeceraPestana } from '@/components/cabecera';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Nota, Opcion, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { examenesDe, preguntasDe, preguntasDeBloque } from '@/data/banco';
import { LIMITES_GRATIS } from '@/domain/acceso';
import { useAcceso } from '@/hooks/use-acceso';
import { useCuerpoActual } from '@/store/app-store';

export default function Estudiar() {
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const ultimaOrto = estado.ortografia.at(-1);
  const sinPreguntas = acceso.preguntasRestantes <= 0;
  const examenes = examenesDe(cuerpo);
  const oficiales = examenes.length > 0;
  const totalPreguntas = preguntasDe(cuerpo).length;

  const abrir = (params: Record<string, string>) => {
    if (sinPreguntas || (params.modo === 'simulacro' && !acceso.puedeSimulacro)) {
      router.push('/suscripcion');
      return;
    }
    router.push({ pathname: '/test', params });
  };

  return (
    <Pantalla>
      <CabeceraPestana titulo="Estudiar" />
      <SelectorCuerpo />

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
        <Subtitulo>Exámenes oficiales</Subtitulo>
        <Nota>
          {examenes.length
            ? `${examenes.length} exámenes de ${reglas.nombre} para hacer completos, con el tiempo y la penalización oficiales.`
            : `Los exámenes oficiales de ${reglas.nombre} aún no están cargados.`}
        </Nota>
        <Boton titulo="Ir a Exámenes" style={{ marginTop: 8 }} onPress={() => router.navigate('/examenes')} />
      </Tarjeta>

      <Subtitulo>Practicar</Subtitulo>
      <Opcion
        letra="?"
        texto={oficiales ? 'Preguntas al azar de exámenes oficiales' : 'Preguntas al azar'}
        detalle={`${Math.min(20, totalPreguntas)} preguntas con corrección al momento`}
        onPress={() => abrir({ modo: 'aleatorio' })}
      />
      {!oficiales ? <Nota>Mientras no haya exámenes oficiales cargados, la práctica usa preguntas de ejemplo que no son oficiales.</Nota> : null}

      {reglas.bloques.some((_, i) => preguntasDeBloque(cuerpo, i).length) ? <Subtitulo>Test por bloque</Subtitulo> : null}
      {reglas.bloques.map((b, i) => preguntasDeBloque(cuerpo, i).length === 0 ? null : (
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
