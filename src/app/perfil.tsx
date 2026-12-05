import { router } from "expo-router";
import { useState } from "react";
import { Alert, Switch, Text, View } from "react-native";

import { CampoFecha } from "@/components/campo-fecha";
import { CampoTexto } from "@/components/campo-texto";
import { Pantalla } from "@/components/pantalla";
import { SelectorSexo } from "@/components/selector-sexo";
import {
  Boton,
  Fila,
  Nota,
  Opcion,
  Subtitulo,
  Tarjeta,
  Texto,
} from "@/components/ui";
import type { Derecho } from "@/domain/acceso";
import { REGLAS } from "@/domain/reglas";
import { CUERPOS } from "@/domain/tipos";
import { restaurarCompras, useCompras, useDerechos } from "@/lib/compras";
import { useTema } from "@/hooks/use-tema";
import { useAppStore } from "@/store/app-store";

export default function Perfil() {
  const t = useTema();
  const perfil = useAppStore((s) => s.perfil);
  const cuerpos = useAppStore((s) => s.cuerpos);
  const actualizarPerfil = useAppStore((s) => s.actualizarPerfil);
  const activarCuerpo = useAppStore((s) => s.activarCuerpo);
  const fijarFechaExamen = useAppStore((s) => s.fijarFechaExamen);
  const marcarSuperada = useAppStore((s) => s.marcarSuperada);
  const reiniciar = useAppStore((s) => s.reiniciar);
  const derechos = useDerechos();
  const simulado = useCompras((s) => s.simulado);
  const simular = useCompras((s) => s.simular);
  const [edad, setEdad] = useState(String(perfil.edad));

  const guardarEdad = () => {
    const n = Number(edad);
    if (Number.isInteger(n) && n >= 18 && n <= 65)
      actualizarPerfil({ ...perfil, edad: n });
    else setEdad(String(perfil.edad));
  };

  const restaurar = async () => {
    const ok = await restaurarCompras().catch(() => false);
    Alert.alert(ok ? "Compras restauradas" : "No hay compras que restaurar");
  };

  const confirmarReinicio = () =>
    Alert.alert(
      "Borrar todos los datos",
      "Se borrará el progreso de los dos cuerpos en este móvil.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Borrar", style: "destructive", onPress: reiniciar },
      ],
    );

  const planTexto =
    derechos.has("pn") && derechos.has("gc")
      ? derechos.has("entrevista")
        ? "Dos cuerpos · anual"
        : "Dos cuerpos"
      : derechos.has("pn")
        ? "Policía Nacional"
        : derechos.has("gc")
          ? "Guardia Civil"
          : "Gratis";

  return (
    <Pantalla conCabecera>
      <Subtitulo>Cuerpos que preparas</Subtitulo>
      {CUERPOS.map((c) => (
        <Opcion
          key={c}
          texto={REGLAS[c].nombre}
          detalle={REGLAS[c].escala}
          marcada={cuerpos[c].activo}
          onPress={() => activarCuerpo(c, !cuerpos[c].activo)}
        />
      ))}
      <Nota>
        Desactivar un cuerpo no borra su progreso. Siempre queda al menos uno
        activo.
      </Nota>

      <Subtitulo>Fecha del examen</Subtitulo>
      {CUERPOS.filter((c) => cuerpos[c].activo).map((c) => (
        <CampoFecha
          key={c}
          etiqueta={REGLAS[c].nombre}
          valor={cuerpos[c].fechaExamen}
          minimo={new Date()}
          onCambio={(f) => fijarFechaExamen(c, f)}
        />
      ))}

      <Subtitulo>Pruebas ya superadas</Subtitulo>
      {CUERPOS.filter((c) => cuerpos[c].activo).map((c) => (
        <Tarjeta key={c}>
          <Text style={{ fontWeight: "700", color: t.texto, marginBottom: 6 }}>
            {REGLAS[c].nombre}
          </Text>
          {(
            [
              ["teorica", "Prueba teórica"],
              ["fisicas", "Pruebas físicas"],
            ] as const
          ).map(([prueba, nombre]) => (
            <Fila key={prueba} style={{ paddingVertical: 4 }}>
              <Texto>{nombre}</Texto>
              <Switch
                accessibilityLabel={`${nombre} superada en ${REGLAS[c].nombre}`}
                value={cuerpos[c].superadas[prueba]}
                onValueChange={(v) => marcarSuperada(c, prueba, v)}
              />
            </Fila>
          ))}
        </Tarjeta>
      ))}
      <Nota>
        Tu plan se centra en lo que te queda. Si ya tienes aprobada la teórica,
        solo verás entrenamiento físico, y al revés.
      </Nota>

      <Subtitulo>Datos para el baremo físico</Subtitulo>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <SelectorSexo
          valor={perfil.sexo}
          onCambio={(sexo) => actualizarPerfil({ ...perfil, sexo })}
        />
        <View style={{ width: 110 }}>
          <CampoTexto
            etiqueta="Edad"
            value={edad}
            onChangeText={setEdad}
            onEndEditing={guardarEdad}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
      </View>
      <Nota>Es lo único que comparten los dos cuerpos.</Nota>

      <Subtitulo>Suscripción</Subtitulo>
      <Tarjeta>
        <Fila>
          <Texto>Plan actual</Texto>
          <Text style={{ fontWeight: "700", color: t.acento }}>
            {planTexto}
          </Text>
        </Fila>
        {derechos.has("entrevista") ? (
          <Nota>Incluye la preparación de la entrevista.</Nota>
        ) : null}
        <Boton
          titulo="Ver planes"
          style={{ marginTop: 12 }}
          onPress={() => router.push("/suscripcion")}
        />
        <Boton
          titulo="Restaurar compras"
          variante="secundario"
          style={{ marginTop: 8 }}
          onPress={restaurar}
        />
      </Tarjeta>

      {__DEV__ ? (
        <>
          <Subtitulo>Desarrollo</Subtitulo>
          <Tarjeta>
            <Texto>Plan simulado (solo en desarrollo):</Texto>
            {(
              [
                ["real", "Compras reales", null],
                ["gratis", "Gratis", []],
                ["mensual", "Mensual, dos cuerpos", ["pn", "gc"]],
                [
                  "anual",
                  "Anual, dos cuerpos (con entrevista)",
                  ["pn", "gc", "entrevista"],
                ],
              ] as [string, string, Derecho[] | null][]
            ).map(([id, texto, derechosPlan]) => {
              const marcada =
                derechosPlan == null
                  ? simulado == null
                  : simulado != null &&
                    simulado.size === derechosPlan.length &&
                    derechosPlan.every((d) => simulado.has(d));
              return (
                <Opcion
                  key={id}
                  texto={texto}
                  marcada={marcada}
                  onPress={() =>
                    simular(derechosPlan ? new Set(derechosPlan) : null)
                  }
                />
              );
            })}
          </Tarjeta>
        </>
      ) : null}

      <Boton
        titulo="Borrar todos los datos"
        variante="secundario"
        style={{ marginTop: 24 }}
        onPress={confirmarReinicio}
      />
    </Pantalla>
  );
}
