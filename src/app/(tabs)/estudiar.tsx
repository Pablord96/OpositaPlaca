import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { CabeceraPestana } from "@/components/cabecera";
import { Pantalla } from "@/components/pantalla";
import { SelectorCuerpo } from "@/components/selector-cuerpo";
import {
  Barra,
  Boton,
  Fila,
  Nota,
  Opcion,
  Subtitulo,
  Tarjeta,
  Texto,
} from "@/components/ui";
import { hayTemario, indiceTemario, preguntasDe, temasDe } from "@/data/banco";
import { preguntasPsicoDe, psicoDeEjemplo } from "@/data/bancos";
import { LIMITES_GRATIS } from "@/domain/acceso";
import { TIPOS_PSICO } from "@/domain/bancos";
import { formatoNumero, hoy } from "@/domain/fechas";
import { porcentaje } from "@/domain/nota";
import { nombreTema } from "@/domain/temario";
import { useAcceso } from "@/hooks/use-acceso";
import { usePlan } from "@/hooks/use-plan";
import { useTema } from "@/hooks/use-tema";
import { useCuerpoActual } from "@/store/app-store";

export default function Estudiar() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const { plan, diagnostico } = usePlan();
  const ultimaDe = (tipo: "ortografia" | "gramatica") =>
    estado.ortografia.filter((o) => (o.tipo ?? "ortografia") === tipo).at(-1);
  const ultimoPsico = estado.simulacrosPsico?.at(-1);
  const sinPreguntas = acceso.preguntasRestantes <= 0;
  const temas = temasDe(cuerpo);
  const indice = indiceTemario(cuerpo);
  const real = hayTemario(cuerpo);
  const totalPreguntas = preguntasDe(cuerpo).length;

  // Tema del día: el que propone el plan hoy o, si hoy no toca estudio, el de más prioridad.
  const tareaHoy = plan(hoy()).tareas.find((x) => x.tema);
  const temaDia = temas.find(
    (x) => x.id === (tareaHoy?.tema ?? diagnostico.temas[0]?.id),
  );

  const abrirLengua = (tipo: "ortografia" | "gramatica") =>
    router.push({ pathname: "/lengua", params: { tipo } });

  const abrir = (params: Record<string, string>, simulacro = false) => {
    if (sinPreguntas || (simulacro && !acceso.puedeSimulacro)) {
      router.push("/suscripcion");
      return;
    }
    router.push({ pathname: "/test", params });
  };

  return (
    <Pantalla>
      <CabeceraPestana titulo="Estudiar" />
      <SelectorCuerpo />

      {!acceso.premium ? (
        <Tarjeta>
          <Texto>
            Plan gratis: te quedan {acceso.preguntasRestantes} de{" "}
            {LIMITES_GRATIS.preguntasDia} preguntas hoy.
          </Texto>
          <Boton
            titulo="Ver planes"
            variante="secundario"
            style={{ marginTop: 10 }}
            onPress={() => router.push("/suscripcion")}
          />
        </Tarjeta>
      ) : null}

      {temaDia ? (
        <Tarjeta destacada>
          <Nota>Preguntas del día · según tu plan</Nota>
          <Text
            style={{
              fontSize: 19,
              fontWeight: "800",
              color: t.texto,
              marginTop: 2,
            }}
          >
            {nombreTema(temaDia)}: {temaDia.titulo}
          </Text>
          {tareaHoy ? (
            <Nota>{tareaHoy.motivo}</Nota>
          ) : (
            <Nota>
              Hoy tu plan no tiene estudio, pero puedes adelantar este tema.
            </Nota>
          )}
          <Fila style={{ gap: 8, marginTop: 10 }}>
            <Boton
              titulo="Empezar 10 preguntas"
              style={{ flex: 1 }}
              onPress={() => abrir({ modo: "dia", tema: temaDia.id })}
            />
            <Boton
              titulo="Resumen"
              variante="secundario"
              style={{ flex: 0.6 }}
              onPress={() =>
                router.push({ pathname: "/tema", params: { id: temaDia.id } })
              }
            />
          </Fila>
        </Tarjeta>
      ) : null}

      <Subtitulo>Temario de {reglas.nombre}</Subtitulo>
      {!real ? (
        <Nota>
          El temario se está preparando. Mientras tanto ves temas de ejemplo
          para probar la app; sus preguntas no son definitivas.
        </Nota>
      ) : null}
      {reglas.bloques.map((nombreBloque, b) => {
        const delBloque = indice.filter((x) => x.bloque === b);
        if (!delBloque.length) return null;
        const listos = delBloque.filter((x) => x.tema).length;
        return (
          <View key={nombreBloque} style={{ marginBottom: 8 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: t.suave,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                marginBottom: 6,
              }}
            >
              {nombreBloque}
              {real ? ` · ${listos} de ${delBloque.length} temas listos` : ""}
            </Text>
            {delBloque.map(({ tema, numero, titulo }) => {
              if (!tema) {
                return (
                  <Tarjeta
                    key={numero}
                    style={{ paddingVertical: 12, opacity: 0.55 }}
                  >
                    <Fila style={{ alignItems: "flex-start", gap: 10 }}>
                      <View
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          backgroundColor: t.linea,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text style={{ color: t.suave, fontWeight: "800" }}>
                          {numero}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: "600",
                            color: t.texto,
                          }}
                          numberOfLines={2}
                        >
                          {titulo}
                        </Text>
                        <Nota>Próximamente</Nota>
                      </View>
                    </Fila>
                  </Tarjeta>
                );
              }
              const a = estado.temas?.[tema.id];
              const pct = a && a.total ? porcentaje(a.aciertos, a.total) : null;
              return (
                <Pressable
                  key={tema.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${nombreTema(tema)}: ${tema.titulo}`}
                  onPress={() =>
                    router.push({ pathname: "/tema", params: { id: tema.id } })
                  }
                >
                  <Tarjeta style={{ paddingVertical: 12 }}>
                    <Fila style={{ alignItems: "flex-start", gap: 10 }}>
                      <View
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          backgroundColor: t.acentoSuave,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text style={{ color: t.acento, fontWeight: "800" }}>
                          {tema.ejemplo ? "Ej" : tema.numero}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: "700",
                            color: t.texto,
                          }}
                          numberOfLines={2}
                        >
                          {tema.titulo}
                        </Text>
                        <Nota>
                          {tema.preguntas.length} preguntas
                          {a?.total
                            ? ` · ${a.total} respondidas · ${pct} % de aciertos`
                            : " · sin empezar"}
                        </Nota>
                        {pct != null ? (
                          <View style={{ marginTop: 6 }}>
                            <Barra porcentaje={pct} />
                          </View>
                        ) : null}
                      </View>
                    </Fila>
                  </Tarjeta>
                </Pressable>
              );
            })}
          </View>
        );
      })}

      <Subtitulo>Practicar</Subtitulo>
      <Opcion
        letra="?"
        texto="Test de todo el temario"
        detalle={`${Math.min(20, totalPreguntas)} preguntas al azar, primero las que no has visto`}
        onPress={() => abrir({ modo: "aleatorio" })}
      />

      <Subtitulo>Ortografía y gramática</Subtitulo>
      <Nota>
        {cuerpo === "GC"
          ? "Formato oficial de Guardia Civil: con 6 errores o más, no apto."
          : "En Policía Nacional no es una prueba aparte; aquí puedes practicarla con el formato de Guardia Civil."}
      </Nota>
      <Opcion
        letra="Aa"
        texto="Ortografía"
        detalle={`5 frases con 4 palabras subrayadas y 1 de reserva.${ultimaDe("ortografia") ? ` Último intento: ${ultimaDe("ortografia")!.errores} errores.` : ""}`}
        onPress={() => abrirLengua("ortografia")}
      />
      <Opcion
        letra="Gr"
        texto="Gramática"
        detalle={`20 frases y 4 de reserva: marca las incorrectas.${ultimaDe("gramatica") ? ` Último intento: ${ultimaDe("gramatica")!.errores} errores.` : ""}`}
        onPress={() => abrirLengua("gramatica")}
      />

      <Subtitulo>Psicotécnicos</Subtitulo>
      <Tarjeta>
        <Text style={{ fontSize: 16, fontWeight: "700", color: t.texto }}>
          Simulacro de psicotécnicos
        </Text>
        <Nota>
          {reglas.psicotecnico.descripcion}.
          {reglas.psicotecnico.orientativo
            ? ` La convocatoria no fija el número de preguntas: haremos ${reglas.psicotecnico.preguntas}.`
            : ""}
          {psicoDeEjemplo(cuerpo) ? " Banco de ejemplo." : ""}
        </Nota>
        {ultimoPsico ? (
          <Nota>Último: {formatoNumero(ultimoPsico.nota)} / 10</Nota>
        ) : null}
        <Boton
          titulo="Empezar simulacro"
          style={{ marginTop: 10 }}
          onPress={() => abrir({ modo: "psico-simulacro" }, true)}
        />
      </Tarjeta>
      {TIPOS_PSICO.filter((x) => preguntasPsicoDe(cuerpo, x.id).length).map(
        (x) => {
          const a = estado.psicotecnicos?.[x.id];
          return (
            <Opcion
              key={x.id}
              letra={x.nombre.charAt(0)}
              texto={x.nombre}
              detalle={`${x.detalle} · ${preguntasPsicoDe(cuerpo, x.id).length} preguntas${a?.total ? ` · ${porcentaje(a.aciertos, a.total)} % de aciertos` : ""}`}
              onPress={() => abrir({ modo: "psico", tipo: x.id })}
            />
          );
        },
      )}
    </Pantalla>
  );
}
