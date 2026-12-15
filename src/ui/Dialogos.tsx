import { type ClipboardEvent, type DragEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { Dialogo } from "../game/dialogos";
import { usePartida } from "../game/partidaStore";
import { useEscena } from "../game/store";
import { sonido } from "./audio";

/** Lo que dice el botón de una línea que pide algo (F4-14) y la bandera que deja al pulsarlo. */
const CONFIRMAR: Record<NonNullable<Dialogo["accion"]>, { boton: string; flag?: string }> = {
  apuntar_contrasena: { boton: "Ya la apunté", flag: "apunto_contrasena" },
  apuntar_comandos: { boton: "Ya los apunté", flag: "apunto_comandos" },
  numero_empleado: { boton: "Ya lo anoté" },
};

/** Iniciales para la tarjeta de llamada: sin títulos (Ing., Lic.) ni apodos entre comillas. */
function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter((p) => !/^(Ing|Lic)\.$/.test(p) && !/^["“«]/.test(p))
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

const capitalizar = (s: string) =>
  s.replace(/^(¿?)(\p{L})/u, (_m, a: string, b: string) => a + b.toUpperCase());

/**
 * Le dices por teléfono lo que te pidió (D-35): se teclea, no se pega. Enter se lo dice; Colgar (o Esc, en el
 * teléfono) termina la llamada sin decirle nada.
 */
function RespuestaPorTelefono({ pregunta, colgar }: { pregunta: string; colgar: () => void }) {
  const entregar = usePartida((s) => s.entregar);
  const pensar = useEscena((s) => s.pensar);
  const [valor, setValor] = useState("");
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    campo.current?.focus();
  }, []);
  const bloquear = (e: ClipboardEvent | DragEvent) => {
    e.preventDefault();
    pensar("Mejor lo escribo yo, así se me queda.");
  };
  const decir = (e: FormEvent) => {
    e.preventDefault();
    if (valor.trim()) void entregar(valor);
  };
  return (
    <form className="llamada-respuesta" onSubmit={decir}>
      <label className="llamada-respuesta-pregunta" htmlFor="llamada-respuesta">
        {capitalizar(pregunta)}
      </label>
      <input
        id="llamada-respuesta"
        ref={campo}
        className="llamada-respuesta-campo"
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onPaste={bloquear}
        onDrop={bloquear}
        autoComplete="off"
        spellCheck={false}
        maxLength={80}
      />
      <div className="llamada-respuesta-botones">
        <button type="submit" className="dialogo-opcion" disabled={!valor.trim()}>
          Decírselo <kbd>Enter</kbd>
        </button>
        <button type="button" className="dialogo-opcion llamada-respuesta-colgar" onClick={colgar}>
          Colgar <kbd>Esc</kbd>
        </button>
      </div>
    </form>
  );
}

/** Cuánto suena una llamada entrante antes de irse al buzón. */
const SUENA_MS = 20_000;

/**
 * Diálogos (D-22): las llamadas en una tarjeta a un lado; lo demás, como subtítulo abajo con el
 * departamento de quien habla. Se avanza con Enter (con el campo vacío) o con el botón.
 */
export function Dialogos() {
  const actual = usePartida((s) => s.dialogos[0]);
  const ultimo = usePartida((s) => s.dialogos.length === 1);
  // La última línea de una llamada que hiciste termina la llamada (F4-01).
  const cuelga = usePartida((s) => s.dialogos[0]?.saliente === true && s.dialogos[1]?.saliente !== true);
  const avanzar = usePartida((s) => s.avanzarDialogo);
  const elegir = usePartida((s) => s.elegirOpcion);
  const contestar = usePartida((s) => s.contestar);
  const perder = usePartida((s) => s.perderLlamada);
  const enMenu = useEscena((s) => s.enMenu);
  const marcar = usePartida((s) => s.marcar);
  const codigo = usePartida((s) => s.codigo);
  const accion = actual?.accion;
  /** Pulsar "Ya la apunté" y compañía: deja su bandera, cierra la libreta y sigue la plática (F4-14). */
  const confirmar = () => {
    if (!accion) return avanzar();
    if (accion === "numero_empleado") return usePartida.getState().anotado();
    const flag = CONFIRMAR[accion].flag;
    if (flag) void marcar(flag);
    useEscena.getState().setVista("general");
    avanzar();
  };

  // Al llegar a una línea que pide apuntar, se abre la libreta; la de tu número, la tarjeta (F4-14).
  useEffect(() => {
    if (!actual || enMenu) return;
    if (actual.accion === "apuntar_contrasena" || actual.accion === "apuntar_comandos")
      useEscena.getState().setVista("libreta");
    if (actual.accion === "numero_empleado" && codigo) usePartida.setState({ numeroPorAnotar: codigo });
  }, [actual, enMenu, codigo]);

  // Una llamada entrante suena un rato; si nadie contesta, se va al buzón (F4-04). Mientras, timbra (F4-10).
  useEffect(() => {
    if (!actual?.timbre || enMenu) return;
    sonido.timbre();
    const ring = window.setInterval(() => sonido.timbre(), 2500);
    const t = window.setTimeout(perder, SUENA_MS);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(ring);
    };
  }, [actual, enMenu, perder]);

  // Balbuceo de quien habla cuando aparece su globo (D-19); lo que piensas no suena.
  useEffect(() => {
    if (!actual || enMenu || actual.timbre || actual.forma === "pensamiento") return;
    sonido.balbuceo(actual.quien, actual.texto);
  }, [actual, enMenu]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: confirmar depende de `actual`, que ya está en la lista.
  useEffect(() => {
    if (!actual || enMenu) return;
    const opciones = actual.opciones?.length ?? 0;
    // En captura, antes que la terminal o Tickets: Enter cierra el diálogo si no estás escribiendo
    // (campo vacío; en bash, Enter con la línea vacía no hace nada). Con opciones, 1–3 eligen.
    const tecla = (e: KeyboardEvent) => {
      // Con el campo para decirle algo por teléfono, Enter es de ese campo (D-35).
      if (actual.responder) return;
      const n = Number(e.key);
      const opcion = opciones > 0 && Number.isInteger(n) && n >= 1 && n <= opciones;
      if (e.key !== "Enter" && !opcion) return;
      const foco = document.activeElement;
      if (e.key === "Enter" && foco instanceof HTMLButtonElement) return;
      if ((foco instanceof HTMLInputElement || foco instanceof HTMLTextAreaElement) && foco.value !== "")
        return;
      e.preventDefault();
      e.stopPropagation();
      if (actual.timbre) contestar();
      else if (opcion) void elegir(n - 1);
      else if (opciones === 0) confirmar();
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [actual, avanzar, elegir, contestar, enMenu]);

  if (!actual || enMenu) return null;
  if (actual.timbre) {
    const ext = actual.detalle.replace(/^Llamada/, "Llamada entrante");
    return (
      <section
        className="llamada llamada-sonando"
        data-testid="dialogo"
        aria-live="assertive"
        aria-label={`Llamada entrante de ${actual.nombre}`}
      >
        <div className="llamada-cabeza">
          <span className="llamada-avatar" aria-hidden="true">
            {iniciales(actual.nombre)}
          </span>
          <span>
            <span className="llamada-nombre">{actual.nombre}</span>
            <span className="llamada-detalle">{ext}</span>
          </span>
        </div>
        <p className="llamada-texto">[Suena tu teléfono]</p>
        <div className="llamada-pie">
          <button type="button" className="dialogo-contestar" onClick={contestar}>
            Contestar <kbd>Enter</kbd>
          </button>
        </div>
      </section>
    );
  }
  const boton = actual.opciones?.length ? (
    <ol className="dialogo-opciones" aria-label="Responder">
      {actual.opciones.map((o, i) => (
        <li key={o.texto}>
          <button type="button" className="dialogo-opcion" onClick={() => void elegir(i)}>
            <kbd>{i + 1}</kbd> {o.texto}
          </button>
        </li>
      ))}
    </ol>
  ) : accion && !(accion === "numero_empleado" && !codigo) ? (
    // La tarjeta del número trae su propio "Ya lo anoté".
    accion === "numero_empleado" ? null : (
      <button type="button" className="dialogo-siguiente dialogo-confirmar" onClick={confirmar}>
        {CONFIRMAR[accion].boton} <kbd>Enter</kbd>
      </button>
    )
  ) : (
    <button type="button" className="dialogo-siguiente" onClick={avanzar}>
      {cuelga ? "Colgar" : ultimo ? "Cerrar" : "Siguiente"} <kbd>Enter</kbd>
    </button>
  );
  if (actual.forma === "llamada") {
    return (
      <section
        className="llamada"
        data-testid="dialogo"
        aria-live="polite"
        aria-label={`Llamada de ${actual.nombre}`}
      >
        <div className="llamada-cabeza">
          <span className="llamada-avatar" aria-hidden="true">
            {iniciales(actual.nombre)}
          </span>
          <span>
            <span className="llamada-nombre">{actual.nombre}</span>
            <span className="llamada-detalle">{actual.detalle}</span>
          </span>
        </div>
        <p className="llamada-texto">{actual.texto}</p>
        {actual.responder ? (
          <RespuestaPorTelefono
            key={`${actual.responder.mision}/${actual.responder.objetivo}`}
            pregunta={actual.responder.pregunta}
            colgar={() => usePartida.getState().colgar()}
          />
        ) : (
          <div className={actual.opciones?.length ? "llamada-pie con-opciones" : "llamada-pie"}>{boton}</div>
        )}
      </section>
    );
  }
  if (actual.forma === "pensamiento") {
    // F4-06: lo que piensa el protagonista, en la nube (direccion-arte.md), en orden con los demás globos.
    return (
      <section
        className="pensamiento dialogo-pensamiento"
        data-testid="dialogo"
        aria-live="polite"
        aria-label="Lo que piensas"
      >
        <p className="dialogo-pensamiento-texto">{actual.texto}</p>
        {boton}
      </section>
    );
  }
  return (
    <section className="subtitulo" data-testid="dialogo" aria-live="polite">
      <p className="subtitulo-quien">
        {actual.nombre}
        {actual.detalle ? ` · ${actual.detalle}` : ""}
      </p>
      <p className="subtitulo-texto">{actual.texto}</p>
      {boton}
    </section>
  );
}
