import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Pantalla } from "@/components/pantalla";
import { Boton, Fila, Nota, Subtitulo, Tarjeta, Texto } from "@/components/ui";
import {
  itemsGramatica,
  itemsOrtografia,
  lenguaDeEjemplo,
} from "@/data/bancos";
import {
  componerFicha,
  ERRORES_ELIMINAN,
  erroresGramatica,
  erroresOrtografia,
  FICHA_GRAMATICA,
  FICHA_ORTOGRAFIA,
  trocearFrase,
  type Ficha,
  type ItemGramatica,
  type ItemOrtografia,
} from "@/domain/bancos";
import { useTema } from "@/hooks/use-tema";
import { useAppStore, useCuerpoActual } from "@/store/app-store";

type Tipo = "ortografia" | "gramatica";

/** Ficha de ortografía o de gramática con el formato de la Guardia Civil. */
export default function Lengua() {
  const { tipo: param } = useLocalSearchParams<{ tipo?: string }>();
  const tipo: Tipo = param === "gramatica" ? "gramatica" : "ortografia";
  const { cuerpo, estado } = useCuerpoActual();
  const guardar = useAppStore((s) => s.guardarOrtografia);
  const [ronda, setRonda] = useState(0);

  const titulo = tipo === "ortografia" ? "Ortografía" : "Gramática";
  return (
    <Pantalla conCabecera>
      <Stack.Screen options={{ title: titulo }} />
      <FichaLengua
        key={ronda}
        tipo={tipo}
        esGC={cuerpo === "GC"}
        vistas={estado.vistas ?? {}}
        alCorregir={(errores, ids) => guardar(cuerpo, errores, tipo, ids)}
        otra={() => setRonda((r) => r + 1)}
      />
    </Pantalla>
  );
}

function FichaLengua({
  tipo,
  esGC,
  vistas,
  alCorregir,
  otra,
}: {
  tipo: Tipo;
  esGC: boolean;
  vistas: Record<string, string>;
  alCorregir: (errores: number, ids: string[]) => void;
  otra: () => void;
}) {
  const t = useTema();
  const [ficha] = useState(() =>
    tipo === "ortografia"
      ? componerFicha<ItemOrtografia | ItemGramatica>(
          itemsOrtografia(),
          FICHA_ORTOGRAFIA,
          vistas,
          Math.random,
        )
      : componerFicha<ItemOrtografia | ItemGramatica>(
          itemsGramatica(),
          FICHA_GRAMATICA,
          vistas,
          Math.random,
        ),
  );
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [errores, setErrores] = useState<number | null>(null);
  const corregida = errores != null;
  const tam = tipo === "ortografia" ? FICHA_ORTOGRAFIA : FICHA_GRAMATICA;

  const alternar = (clave: string) => {
    if (corregida) return;
    setMarcadas((m) => {
      const n = new Set(m);
      if (n.has(clave)) n.delete(clave);
      else n.add(clave);
      return n;
    });
  };

  const corregir = () => {
    const e =
      tipo === "ortografia"
        ? erroresOrtografia(ficha.ordinarias as ItemOrtografia[], marcadas)
        : erroresGramatica(ficha.ordinarias as ItemGramatica[], marcadas);
    setErrores(e);
    alCorregir(
      e,
      ficha.ordinarias.map((x) => x.id),
    );
  };

  const elimina = errores != null && errores >= ERRORES_ELIMINAN;

  return (
    <>
      <Tarjeta destacada>
        {corregida ? (
          <>
            <Nota>Errores</Nota>
            <Text
              style={{
                fontSize: 44,
                fontWeight: "800",
                color: elimina ? t.mal : t.acento,
              }}
            >
              {errores}
            </Text>
            <Texto>
              {esGC
                ? elimina
                  ? `No apto: en Guardia Civil ${ERRORES_ELIMINAN} errores o más eliminan.`
                  : `Apto: menos de ${ERRORES_ELIMINAN} errores.`
                : `Práctica. Como referencia, en Guardia Civil ${ERRORES_ELIMINAN} errores o más eliminan.`}
            </Texto>
          </>
        ) : (
          <Texto>
            {tipo === "ortografia"
              ? `Toca las palabras subrayadas que tengan falta de ortografía. ${tam.ordinarias} frases con 4 subrayados cada una y 1 de reserva.`
              : `Toca las frases incorrectas desde el punto de vista morfológico o sintáctico. ${tam.ordinarias} frases y ${tam.reserva} de reserva.`}{" "}
            Cuenta como error tanto no marcar lo incorrecto como marcar lo
            correcto.
          </Texto>
        )}
        {lenguaDeEjemplo(tipo) ? (
          <Nota>Banco de ejemplo: el definitivo está en preparación.</Nota>
        ) : null}
        {ficha.ordinarias.length < tam.ordinarias ? (
          <Nota>
            El banco aún tiene pocas frases: esta ficha trae{" "}
            {ficha.ordinarias.length} en lugar de {tam.ordinarias}.
          </Nota>
        ) : null}
      </Tarjeta>

      {tipo === "ortografia" ? (
        <FrasesOrtografia
          ficha={ficha as Ficha<ItemOrtografia>}
          marcadas={marcadas}
          corregida={corregida}
          alternar={alternar}
        />
      ) : (
        <FrasesGramatica
          ficha={ficha as Ficha<ItemGramatica>}
          marcadas={marcadas}
          corregida={corregida}
          alternar={alternar}
        />
      )}

      {corregida ? (
        <Fila style={{ gap: 8, marginTop: 8 }}>
          <Boton titulo="Otra ficha" style={{ flex: 1 }} onPress={otra} />
          <Boton
            titulo="Salir"
            variante="secundario"
            style={{ flex: 1 }}
            onPress={() => router.back()}
          />
        </Fila>
      ) : (
        <Boton titulo="Corregir" style={{ marginTop: 8 }} onPress={corregir} />
      )}
    </>
  );
}

function FrasesOrtografia({
  ficha,
  marcadas,
  corregida,
  alternar,
}: {
  ficha: Ficha<ItemOrtografia>;
  marcadas: Set<string>;
  corregida: boolean;
  alternar: (clave: string) => void;
}) {
  const t = useTema();
  const bloque = (it: ItemOrtografia, n: number, reserva: boolean) => (
    <Tarjeta
      key={it.id}
      style={reserva ? { opacity: corregida ? 1 : 0.7 } : undefined}
    >
      <Nota>
        {reserva ? "Reserva: solo cuenta si se anula otra frase" : `Frase ${n}`}
      </Nota>
      <Text
        style={{ fontSize: 17, lineHeight: 30, color: t.texto, marginTop: 4 }}
      >
        {trocearFrase(it).map((p, k) => {
          if (p.indice == null) return <Text key={k}>{p.texto}</Text>;
          const clave = `${it.id}:${p.indice}`;
          const marcada = marcadas.has(clave);
          const sub = it.subrayadas[p.indice];
          let fondo = marcada ? t.acentoSuave : "transparent";
          let color = marcada ? t.acento : t.texto;
          if (corregida && !reserva) {
            const bien = sub.falta === marcada;
            fondo = bien ? (sub.falta ? t.okFondo : "transparent") : t.malFondo;
            color = bien ? (sub.falta ? t.ok : t.texto) : t.mal;
          }
          return (
            <Text
              key={k}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcada }}
              onPress={() => !reserva && alternar(clave)}
              style={{
                textDecorationLine: "underline",
                fontWeight: "700",
                backgroundColor: fondo,
                color,
              }}
            >
              {p.texto}
            </Text>
          );
        })}
      </Text>
      {corregida
        ? it.subrayadas.map((s, i) =>
            s.falta || marcadas.has(`${it.id}:${i}`) ? (
              <Text
                key={i}
                style={{ color: t.suave, fontSize: 14, marginTop: 6 }}
              >
                <Text
                  style={{ fontWeight: "700", color: s.falta ? t.ok : t.mal }}
                >
                  {s.falta
                    ? `${s.texto} → ${s.correcta}`
                    : `${s.texto} está bien escrita`}
                </Text>
                {s.falta ? `. ${s.explicacion}` : ""}
              </Text>
            ) : null,
          )
        : null}
    </Tarjeta>
  );
  return (
    <>
      {ficha.ordinarias.map((it, i) => bloque(it, i + 1, false))}
      {ficha.reserva.map((it) => bloque(it, 0, true))}
    </>
  );
}

function FrasesGramatica({
  ficha,
  marcadas,
  corregida,
  alternar,
}: {
  ficha: Ficha<ItemGramatica>;
  marcadas: Set<string>;
  corregida: boolean;
  alternar: (clave: string) => void;
}) {
  const t = useTema();
  const fila = (it: ItemGramatica, n: number, reserva: boolean) => {
    const marcada = marcadas.has(it.id);
    const bien = !it.correcta === marcada;
    let borde: string = marcada ? t.acento : t.linea;
    if (corregida && !reserva) borde = bien ? t.ok : t.mal;
    return (
      <Pressable
        key={it.id}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: marcada }}
        onPress={() => !reserva && alternar(it.id)}
        style={{
          backgroundColor: t.tarjeta,
          borderRadius: 12,
          borderWidth: 1.5,
          borderColor: borde,
          padding: 12,
          marginBottom: 8,
          opacity: reserva && !corregida ? 0.7 : 1,
        }}
      >
        <Fila style={{ alignItems: "flex-start", gap: 10 }}>
          <Text style={{ color: t.suave, fontWeight: "700", width: 26 }}>
            {reserva ? "R" : n}
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, lineHeight: 22, color: t.texto }}>
              {it.frase}
            </Text>
            {corregida ? (
              <Text style={{ fontSize: 14, color: t.suave, marginTop: 4 }}>
                <Text
                  style={{
                    fontWeight: "700",
                    color: it.correcta ? t.ok : t.mal,
                  }}
                >
                  {it.correcta
                    ? "Correcta. "
                    : `Incorrecta: «${it.forma_correcta}». `}
                </Text>
                {it.explicacion}
              </Text>
            ) : null}
          </View>
          <Text
            style={{
              color: marcada ? t.acento : t.suave,
              fontWeight: "700",
              fontSize: 12,
            }}
          >
            {marcada ? "INCORRECTA" : ""}
          </Text>
        </Fila>
      </Pressable>
    );
  };
  return (
    <>
      {ficha.ordinarias.map((it, i) => fila(it, i + 1, false))}
      {ficha.reserva.length ? (
        <Subtitulo>Reserva (solo cuentan si se anula alguna)</Subtitulo>
      ) : null}
      {ficha.reserva.map((it) => fila(it, 0, true))}
    </>
  );
}
