import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Boton, Fila, Nota, Subtitulo, Tarjeta, Texto } from "@/components/ui";
import { SvgXml } from "react-native-svg";

import { buscarPregunta, buscarTema, preguntasDe, temasDe } from "@/data/banco";
import { preguntasPsico, preguntasPsicoDe } from "@/data/bancos";
import { notaPsico, TIPOS_PSICO, type TipoPsico } from "@/domain/bancos";
import {
  elegir,
  generarSimulacro,
  porNovedad,
  repartir,
  barajarCon,
} from "@/domain/seleccion";
import { nombreTema, preguntasDeTema } from "@/domain/temario";
import { formatoNumero, hoy, mmss } from "@/domain/fechas";
import {
  calcularNota,
  estrategiaPenalizacion,
  notaReferencia,
  redondear2,
} from "@/domain/nota";
import { pendientes } from "@/domain/repaso";
import { REGLAS } from "@/domain/reglas";
import {
  aItem,
  recontar,
  type ItemTest,
  type ModoTest,
} from "@/domain/test";
import type { CuerpoId } from "@/domain/tipos";
import { useAcceso } from "@/hooks/use-acceso";
import { ESPACIO, useTema } from "@/hooks/use-tema";
import { useAppStore } from "@/store/app-store";

const LETRAS = "abcd";

const PREGUNTAS_TEST_ALEATORIO = 20;
const PREGUNTAS_DEL_DIA = 10;
const PREGUNTAS_TEST_TEMA = 20;
const PREGUNTAS_PSICO = 10;

interface TestPreparado {
  items: ItemTest[];
  titulo: string;
  segundos: number;
}

function prepararItems(
  cuerpo: CuerpoId,
  modo: ModoTest,
  opciones: { tema?: string; tipo?: string; limite: number },
): TestPreparado {
  const vistas = useAppStore.getState().cuerpos[cuerpo].vistas ?? {};
  if (modo === "simulacro") {
    // Simulacro generado con el formato oficial: mismas preguntas y tiempo, repartidas por todo el temario.
    const sim = generarSimulacro(
      cuerpo,
      temasDe(cuerpo).map(preguntasDeTema),
      vistas,
    );
    return {
      items: sim.preguntas.map((p) => aItem(p, false)),
      titulo: "Simulacro",
      segundos: sim.minutos * 60,
    };
  }
  if (modo === "psico-simulacro") {
    // Simulacro de psicotécnicos: preguntas repartidas por igual entre los tipos.
    const ps = REGLAS[cuerpo].psicotecnico;
    const grupos = TIPOS_PSICO.map((t) =>
      porNovedad(preguntasPsicoDe(cuerpo, t.id), vistas, Math.random),
    ).filter((g) => g.length);
    const cuantas = repartir(
      grupos.map((g) => g.length),
      ps.preguntas,
    );
    const elegidas = barajarCon(
      grupos.flatMap((g, i) => g.slice(0, cuantas[i])),
      Math.random,
    );
    return {
      items: elegidas.map((p) => aItem(p, false)),
      titulo: "Simulacro de psicotécnicos",
      segundos: ps.minutos * 60,
    };
  }
  let lista: ItemTest[];
  let titulo: string;
  if (modo === "psico") {
    const tipo = TIPOS_PSICO.find((t) => t.id === opciones.tipo);
    const fuente = tipo
      ? preguntasPsicoDe(cuerpo, tipo.id as TipoPsico)
      : preguntasPsico(cuerpo);
    lista = elegir(fuente, PREGUNTAS_PSICO, vistas, Math.random).map((p) =>
      aItem(p, false),
    );
    titulo = `Psicotécnicos · ${tipo?.nombre ?? "Mezcla"}`;
  } else if (modo === "tema" || modo === "dia") {
    const tema = opciones.tema ? buscarTema(cuerpo, opciones.tema) : undefined;
    if (!tema) return { items: [], titulo: "Test", segundos: 0 };
    const n = modo === "dia" ? PREGUNTAS_DEL_DIA : PREGUNTAS_TEST_TEMA;
    lista = elegir(preguntasDeTema(tema), n, vistas, Math.random).map((p) =>
      aItem(p),
    );
    titulo =
      modo === "dia"
        ? `Preguntas del día · ${nombreTema(tema)}`
        : `${nombreTema(tema)} · ${tema.titulo}`;
  } else if (modo === "aleatorio") {
    lista = elegir(
      preguntasDe(cuerpo),
      PREGUNTAS_TEST_ALEATORIO,
      vistas,
      Math.random,
    ).map((p) => aItem(p));
    titulo = "Test de todo el temario";
  } else {
    const ids = pendientes(
      useAppStore.getState().cuerpos[cuerpo].repaso,
      hoy(),
    ).hoy.map(([id]) => id);
    lista = ids.flatMap((id) => {
      const p = buscarPregunta(cuerpo, id);
      return p ? [aItem(p, "cuerpo" in p)] : [];
    });
    titulo = "Repaso de fallos";
  }
  return { items: lista.slice(0, opciones.limite), titulo, segundos: 0 };
}

export default function Test() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    modo?: string;
    tema?: string;
    tipo?: string;
  }>();
  const modo: ModoTest =
    (
      [
        "simulacro",
        "tema",
        "dia",
        "aleatorio",
        "psico",
        "psico-simulacro",
        "repaso",
      ] as const
    ).find((m) => m === params.modo) ?? "aleatorio";
  const cuerpo = useAppStore((s) => s.cuerpoActual);
  const registrarRespuestas = useAppStore((s) => s.registrarRespuestas);
  const guardarSimulacro = useAppStore((s) => s.guardarSimulacro);
  const guardarSimulacroPsico = useAppStore((s) => s.guardarSimulacroPsico);
  const acceso = useAcceso(cuerpo);
  const reglas = REGLAS[cuerpo];
  const esSimulacro = modo === "simulacro" || modo === "psico-simulacro";

  // El test se prepara una sola vez, al abrir la pantalla.
  const [{ items, titulo, segundos }] = useState(() =>
    prepararItems(cuerpo, modo, {
      tema: params.tema,
      tipo: params.tipo,
      limite: esSimulacro ? Infinity : acceso.preguntasRestantes,
    }),
  );
  const [indice, setIndice] = useState(0);
  const [estimulosVistos, setEstimulosVistos] = useState<
    Record<string, boolean>
  >({});
  const [respuestas, setRespuestas] = useState<Record<string, number>>({});
  const [dudosas, setDudosas] = useState<Record<string, boolean>>({});
  const [terminado, setTerminado] = useState(false);
  const [transcurrido, setTranscurrido] = useState(0);
  const [inicio] = useState(() => Date.now());
  const scroll = useRef<ScrollViewInstance>(null);

  const terminar = () => {
    if (terminado) return;
    setTerminado(true);
    const contestadas = items.filter((it) => respuestas[it.id] !== undefined);
    registrarRespuestas(
      cuerpo,
      contestadas.map((it) => ({
        preguntaId: it.id,
        bloque: it.bloque,
        tema: it.tema,
        psico: it.psico,
        acierto: respuestas[it.id] === it.correcta,
      })),
      { simulacro: esSimulacro },
    );
    const rc = recontar(items, respuestas, dudosas);
    if (modo === "psico-simulacro") {
      guardarSimulacroPsico(cuerpo, {
        fecha: hoy(),
        preguntas: items.length,
        nota: redondear2(notaPsico(rc.aciertos, rc.errores, items.length)),
        aciertos: rc.aciertos,
        errores: rc.errores,
        blancos: rc.blancos,
      });
    } else if (esSimulacro) {
      guardarSimulacro(cuerpo, {
        fecha: hoy(),
        preguntas: items.length,
        nota: redondear2(
          calcularNota(cuerpo, rc.aciertos, rc.errores, items.length),
        ),
        aciertos: rc.aciertos,
        errores: rc.errores,
        blancos: rc.blancos,
      });
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const alPasarSegundo = useEffectEvent(() => {
    const s = Math.floor((Date.now() - inicio) / 1000);
    setTranscurrido(s);
    if (segundos && s >= segundos) terminar();
  });

  useEffect(() => {
    if (terminado) return;
    const id = setInterval(alPasarSegundo, 1000);
    return () => clearInterval(id);
  }, [terminado]);

  const salir = () => {
    if (terminado || Object.keys(respuestas).length === 0) return router.back();
    Alert.alert("Salir del test", "Perderás las respuestas de este test.", [
      { text: "Seguir", style: "cancel" },
      { text: "Salir", style: "destructive", onPress: () => router.back() },
    ]);
  };

  if (!items.length) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: t.fondo,
          padding: ESPACIO.l,
          paddingTop: insets.top + ESPACIO.xl,
        }}
      >
        <Texto>No hay preguntas disponibles.</Texto>
        {acceso.preguntasRestantes <= 0 ? (
          <Nota>Has llegado al límite de preguntas gratis de hoy.</Nota>
        ) : null}
        <Boton
          titulo="Volver"
          style={{ marginTop: 16 }}
          onPress={() => router.back()}
        />
      </View>
    );
  }

  if (terminado) {
    return (
      <Resultado
        items={items}
        respuestas={respuestas}
        dudosas={dudosas}
        titulo={titulo}
        modo={modo}
        cuerpo={cuerpo}
        scroll={scroll}
      />
    );
  }

  const it = items[indice];
  const respuesta = respuestas[it.id];
  const corregida = !esSimulacro && respuesta !== undefined;
  const ultima = indice === items.length - 1;
  const restante = segundos
    ? Math.max(0, segundos - transcurrido)
    : transcurrido;

  const responder = (k: number) => {
    if (corregida) return;
    setRespuestas((r) => {
      const n = { ...r };
      if (esSimulacro && n[it.id] === k) delete n[it.id];
      else n[it.id] = k;
      return n;
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.fondo, paddingTop: insets.top }}>
      <Fila
        style={{ paddingHorizontal: ESPACIO.l, paddingVertical: ESPACIO.s }}
      >
        <Pressable onPress={salir} accessibilityRole="button" hitSlop={10}>
          <Text style={{ color: t.acento, fontWeight: "700" }}>Salir</Text>
        </Pressable>
        <Text
          style={{
            color: t.texto,
            fontWeight: "700",
            flex: 1,
            textAlign: "center",
          }}
          numberOfLines={1}
        >
          {titulo}
        </Text>
        <Text
          accessibilityLabel="Tiempo"
          style={{
            fontVariant: ["tabular-nums"],
            fontWeight: "700",
            color: segundos && restante < 60 ? t.mal : t.texto,
          }}
        >
          {mmss(restante)}
        </Text>
      </Fila>
      <View style={{ height: 4, backgroundColor: t.linea }}>
        <View
          style={{
            height: 4,
            width: `${((indice + 1) / items.length) * 100}%`,
            backgroundColor: t.acento,
          }}
        />
      </View>

      <ScrollView
        ref={scroll}
        contentContainerStyle={{
          padding: ESPACIO.l,
          paddingBottom: insets.bottom + 120,
        }}
      >
        <Nota>
          {indice + 1} de {items.length}
          {it.referencia && corregida ? ` · ${it.referencia}` : ""}
        </Nota>
        {it.estimulo && !estimulosVistos[it.id] ? (
          <Tarjeta destacada style={{ marginTop: ESPACIO.m }}>
            <Nota>
              Memoriza esto. Tienes unos {it.estimulo.segundos} segundos;
              después se oculta.
            </Nota>
            {it.estimulo.texto ? (
              <Text
                style={{
                  fontSize: 18,
                  lineHeight: 26,
                  color: t.texto,
                  marginVertical: 8,
                }}
              >
                {it.estimulo.texto}
              </Text>
            ) : null}
            {it.estimulo.svg ? (
              <SvgXml xml={it.estimulo.svg} width="100%" height={200} />
            ) : null}
            <Boton
              titulo="Ver la pregunta"
              style={{ marginTop: 8 }}
              onPress={() =>
                setEstimulosVistos((v) => ({ ...v, [it.id]: true }))
              }
            />
          </Tarjeta>
        ) : (
          <>
            <Text
              style={{
                fontSize: 19,
                lineHeight: 27,
                fontWeight: "600",
                color: t.texto,
                marginVertical: ESPACIO.m,
              }}
            >
              {it.enunciado}
            </Text>
            {it.svg ? (
              <View
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 12,
                  padding: 8,
                  marginBottom: ESPACIO.m,
                }}
              >
                <SvgXml xml={it.svg} width="100%" height={180} />
              </View>
            ) : null}

            {it.opciones.map((o, k) => {
              let borde: string = t.linea;
              let fondo: string = t.tarjeta;
              if (corregida && k === it.correcta)
                [borde, fondo] = [t.ok, t.okFondo];
              else if (corregida && k === respuesta)
                [borde, fondo] = [t.mal, t.malFondo];
              else if (k === respuesta)
                [borde, fondo] = [t.acento, t.acentoSuave];
              return (
                <Pressable
                  key={k}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: k === respuesta,
                    disabled: corregida,
                  }}
                  onPress={() => responder(k)}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    padding: 14,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: borde,
                    backgroundColor: fondo,
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{ fontWeight: "800", color: t.suave, width: 18 }}
                  >
                    {LETRAS[k]}
                  </Text>
                  {it.opcionesSvg ? (
                    <View
                      style={{
                        flex: 1,
                        height: 72,
                        backgroundColor: "#fff",
                        borderRadius: 8,
                      }}
                    >
                      <SvgXml
                        xml={it.opcionesSvg[k]}
                        width="100%"
                        height="100%"
                      />
                    </View>
                  ) : (
                    <Text
                      style={{
                        flex: 1,
                        color: t.texto,
                        fontSize: 16,
                        lineHeight: 22,
                      }}
                    >
                      {o}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </>
        )}

        {corregida ? (
          <Tarjeta style={{ marginTop: 8 }}>
            <Text
              style={{
                fontWeight: "700",
                color: respuesta === it.correcta ? t.ok : t.mal,
              }}
            >
              {respuesta === it.correcta ? "Correcta." : "Incorrecta."}
            </Text>
            <Texto>{it.explicacion}</Texto>
          </Tarjeta>
        ) : null}

        {esSimulacro ? (
          <>
            <Pressable
              onPress={() => setDudosas((d) => ({ ...d, [it.id]: !d[it.id] }))}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: !!dudosas[it.id] }}
              style={{
                alignSelf: "flex-start",
                marginTop: 4,
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 999,
                borderWidth: 1.5,
                borderColor: dudosas[it.id] ? t.acento : t.linea,
              }}
            >
              <Text
                style={{
                  color: dudosas[it.id] ? t.acento : t.suave,
                  fontWeight: "600",
                }}
              >
                {dudosas[it.id] ? "Marcada como dudosa" : "Marcar como dudosa"}
              </Text>
            </Pressable>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 6,
                marginTop: 16,
              }}
            >
              {items.map((x, k) => (
                <Pressable
                  key={x.id}
                  onPress={() => setIndice(k)}
                  accessibilityLabel={`Pregunta ${k + 1}`}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor:
                      respuestas[x.id] !== undefined
                        ? t.acentoSuave
                        : t.tarjeta,
                    borderWidth: k === indice ? 2 : dudosas[x.id] ? 1.5 : 0,
                    borderColor: k === indice ? t.acento : t.suave,
                  }}
                >
                  <Text style={{ fontSize: 12, color: t.texto }}>{k + 1}</Text>
                </Pressable>
              ))}
            </View>
            <Nota>
              {modo === "psico-simulacro"
                ? "Cada error resta 1/3 de acierto"
                : reglas.penalizacionTexto.charAt(0).toUpperCase() +
                  reglas.penalizacionTexto.slice(1)}
              . Las preguntas en blanco no restan. Toca otra vez una respuesta
              para dejarla en blanco.
            </Nota>
          </>
        ) : null}
      </ScrollView>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: ESPACIO.l,
          paddingBottom: insets.bottom + ESPACIO.m,
          backgroundColor: t.fondo,
          flexDirection: "row",
          gap: 8,
        }}
      >
        {esSimulacro && indice > 0 ? (
          <Boton
            titulo="Anterior"
            variante="secundario"
            style={{ flex: 1 }}
            onPress={() => setIndice(indice - 1)}
          />
        ) : null}
        {!ultima ? (
          <Boton
            titulo="Siguiente"
            style={{ flex: 1 }}
            disabled={!esSimulacro && respuesta === undefined}
            onPress={() => {
              setIndice(indice + 1);
              scroll.current?.scrollTo({ y: 0, animated: false });
            }}
          />
        ) : null}
        {ultima || esSimulacro ? (
          <Boton
            titulo="Terminar"
            variante={ultima ? "principal" : "secundario"}
            style={{ flex: 1 }}
            disabled={!esSimulacro && respuesta === undefined}
            onPress={terminar}
          />
        ) : null}
      </View>
    </View>
  );
}

function Resultado({
  items,
  respuestas,
  dudosas,
  titulo,
  modo,
  cuerpo,
  scroll,
}: {
  items: ItemTest[];
  respuestas: Record<string, number>;
  dudosas: Record<string, boolean>;
  titulo: string;
  modo: ModoTest;
  cuerpo: CuerpoId;
  scroll: React.RefObject<ScrollViewInstance | null>;
}) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const r = REGLAS[cuerpo];
  const rc = recontar(items, respuestas, dudosas);
  const n = items.length;

  let cabecera: React.ReactNode;
  let estrategia: React.ReactNode = null;
  if (modo === "simulacro") {
    const nota = calcularNota(cuerpo, rc.aciertos, rc.errores, n);
    const ref = notaReferencia(cuerpo);
    const e = estrategiaPenalizacion(
      cuerpo,
      n,
      rc.errores,
      rc.dudosasBien,
      rc.dudosasMal,
    );
    cabecera = (
      <>
        <Nota>Nota del simulacro</Nota>
        <Text style={{ fontSize: 44, fontWeight: "800", color: t.acento }}>
          {formatoNumero(nota)}
          <Text style={{ fontSize: 20, color: t.suave }}>
            {" "}
            / {r.escalaNota}
          </Text>
        </Text>
        <Texto>
          {nota >= ref.valor ? "Por encima" : "Por debajo"} de{" "}
          {ref.esCorte ? "la nota de corte" : "la referencia"} (
          {formatoNumero(ref.valor)}).
        </Texto>
      </>
    );
    estrategia = (
      <>
        <Subtitulo>Estrategia de penalización</Subtitulo>
        <Tarjeta>
          <Fila>
            <Texto>Puntos perdidos por errores</Texto>
            <Text style={{ fontWeight: "700", color: t.mal }}>
              −{formatoNumero(e.perdidosPorErrores)}
            </Text>
          </Fila>
          <Fila style={{ marginTop: 8 }}>
            <Texto style={{ flex: 1 }}>
              Dudosas respondidas: {e.dudosasBien} bien, {e.dudosasMal} mal
            </Texto>
            <Text
              style={{
                fontWeight: "700",
                color: e.balanceDudosas >= 0 ? t.ok : t.mal,
              }}
            >
              {e.balanceDudosas >= 0 ? "+" : "−"}
              {formatoNumero(Math.abs(e.balanceDudosas))}
            </Text>
          </Fila>
          <Nota>
            {e.dudosasBien + e.dudosasMal === 0
              ? "No marcaste ninguna dudosa. Márcalas para saber si te compensa arriesgar."
              : e.balanceDudosas >= 0
                ? `Arriesgar en las dudosas te ha sumado puntos: con ${r.opciones} opciones compensa si descartas al menos una.`
                : "Arriesgar en las dudosas te ha restado: en las que no puedas descartar ninguna opción, déjalas en blanco."}
          </Nota>
        </Tarjeta>
      </>
    );
  } else if (modo === "psico-simulacro") {
    const nota = notaPsico(rc.aciertos, rc.errores, n);
    cabecera = (
      <>
        <Nota>Nota de psicotécnicos</Nota>
        <Text style={{ fontSize: 44, fontWeight: "800", color: t.acento }}>
          {formatoNumero(nota)}
          <Text style={{ fontSize: 20, color: t.suave }}> / 10</Text>
        </Text>
        <Texto>
          Corrección [A − E/3] × 10 / {n}. El tribunal fija cada año la nota
          mínima para ser apto.
        </Texto>
        {r.psicotecnico.orientativo ? (
          <Nota>
            Formato orientativo: la convocatoria no fija el número de preguntas.
          </Nota>
        ) : null}
      </>
    );
  } else {
    cabecera = (
      <>
        <Nota>Aciertos</Nota>
        <Text style={{ fontSize: 44, fontWeight: "800", color: t.acento }}>
          {rc.aciertos}/{n}
        </Text>
        <Texto>Los fallos se han añadido a tu repaso de {r.nombre}.</Texto>
      </>
    );
  }

  return (
    <ScrollView
      ref={scroll}
      style={{ flex: 1, backgroundColor: t.fondo }}
      contentContainerStyle={{
        padding: ESPACIO.l,
        paddingTop: insets.top + ESPACIO.l,
        paddingBottom: insets.bottom + 48,
      }}
    >
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          color: t.texto,
          marginBottom: 12,
        }}
      >
        {titulo}
      </Text>
      <Tarjeta destacada>{cabecera}</Tarjeta>
      <Fila>
        {[
          { v: rc.aciertos, l: "aciertos", c: t.ok },
          { v: rc.errores, l: "errores", c: t.mal },
          { v: rc.blancos, l: "en blanco", c: t.texto },
        ].map((x) => (
          <Tarjeta key={x.l} style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: x.c }}>
              {x.v}
            </Text>
            <Nota>{x.l}</Nota>
          </Tarjeta>
        ))}
      </Fila>
      {estrategia}
      <Subtitulo>Corrección</Subtitulo>
      {items.map((it, k) => {
        const a = respuestas[it.id];
        const estado =
          a === undefined ? "En blanco" : a === it.correcta ? "Bien" : "Mal";
        return (
          <Tarjeta key={it.id}>
            <Text
              style={{
                fontWeight: "700",
                color:
                  a === undefined ? t.suave : a === it.correcta ? t.ok : t.mal,
              }}
            >
              {k + 1}. {estado}
            </Text>
            <Texto style={{ marginVertical: 4 }}>{it.enunciado}</Texto>
            <Texto>
              Respuesta: {LETRAS[it.correcta]}) {it.opciones[it.correcta]}
            </Texto>
            {a !== undefined && a !== it.correcta ? (
              <Text style={{ color: t.mal }}>
                Tu respuesta: {LETRAS[a]}) {it.opciones[a]}
              </Text>
            ) : null}
            <Nota>{it.explicacion}</Nota>
          </Tarjeta>
        );
      })}
      <Boton titulo="Volver" onPress={() => router.back()} />
    </ScrollView>
  );
}
