import { useEffect, useState } from "react";
import { usePartida } from "../game/partidaStore";
import { useEscena } from "../game/store";
import { ControlesAjustes } from "./Ajustes";
import { Calendario } from "./Calendario";
import { ChecarSalida } from "./ChecarSalida";
import { Dialogos } from "./Dialogos";
import { Libreta } from "./Libreta";
import { Menu } from "./Menu";
import { Monitor } from "./Monitor";
import { NumeroEmpleado } from "./NumeroEmpleado";
import { PantallaFecha } from "./PantallaFecha";
import { SonidoAmbiente } from "./SonidoAmbiente";
import { Telefono } from "./Telefono";

function EtiquetaHover() {
  const hover = useEscena((s) => s.hover);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const mover = (e: PointerEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("pointermove", mover);
    return () => window.removeEventListener("pointermove", mover);
  }, []);
  if (!hover) return null;
  return (
    <div className="etiqueta" style={{ left: pos.x + 16, top: pos.y + 16 }}>
      {hover}
    </div>
  );
}

function Pensamiento() {
  const texto = useEscena((s) => s.pensamiento);
  const pensar = useEscena((s) => s.pensar);
  useEffect(() => {
    if (!texto) return;
    const t = window.setTimeout(() => pensar(null), 3500);
    return () => window.clearTimeout(t);
  }, [texto, pensar]);
  if (!texto) return null;
  return (
    <div className="pensamiento" role="status" data-testid="pensamiento">
      {texto}
    </div>
  );
}

const NOMBRES: Record<string, string> = {
  pizarron: "Pizarrón de pendientes",
};

/** Capas DOM sobre la escena: etiqueta, terminal, pensamiento y botón para alejarse. */
export function Capas() {
  const vista = useEscena((s) => s.vista);
  const transicionando = useEscena((s) => s.transicionando);
  const setVista = useEscena((s) => s.setVista);
  const enMenu = useEscena((s) => s.enMenu);
  const porAnotar = usePartida((s) => s.numeroPorAnotar !== null);
  // En la bienvenida el número sale mientras Eduardo sigue hablando (F4-14).
  const numeroEnPlatica = usePartida((s) => s.dialogos[0]?.accion === "numero_empleado");
  // Los diálogos esperan a que se quite la pantalla de la fecha (F4-20).
  const conFecha = useEscena((s) => s.fecha !== null);
  const [ajustes, setAjustes] = useState(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVista("general");
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [setVista]);

  return (
    <>
      <EtiquetaHover />
      {!enMenu && (
        <button
          type="button"
          className="boton-ajustes"
          aria-expanded={ajustes}
          onClick={() => setAjustes((v) => !v)}
        >
          Ajustes
        </button>
      )}
      {!enMenu && ajustes && (
        <section className="panel-ajustes" aria-label="Ajustes">
          <ControlesAjustes />
          <button type="button" onClick={() => setAjustes(false)}>
            Cerrar
          </button>
        </section>
      )}
      {vista === "monitor" && <Monitor />}
      {vista === "telefono" && !transicionando && <Telefono />}
      {vista === "libreta" && !transicionando && <Libreta />}
      {vista === "calendario" && !transicionando && <Calendario />}
      {vista !== "general" && vista !== "monitor" && !transicionando && NOMBRES[vista] && (
        <div className="aviso-vista">{NOMBRES[vista]}</div>
      )}
      {vista !== "general" && !transicionando && (
        <button type="button" className="boton-alejar" onClick={() => setVista("general")}>
          Levantar la vista <kbd>Esc</kbd>
        </button>
      )}
      {/* Los diálogos esperan a que el jugador anote su número (D-27). */}
      {(!porAnotar || numeroEnPlatica) && !conFecha && <Dialogos />}
      {!enMenu && <NumeroEmpleado />}
      <Menu />
      <Pensamiento />
      <SonidoAmbiente />
      <ChecarSalida />
      <PantallaFecha />
    </>
  );
}
