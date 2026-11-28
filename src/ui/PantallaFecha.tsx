import { useEffect } from "react";
import { useAjustes } from "../game/ajustes";
import { useEscena } from "../game/store";

/** Cuánto se queda la fecha en pantalla (el último medio segundo se desvanece). */
const DURA_MS = 2800;

/**
 * Pantalla negra con la fecha al empezar cada turno (F4-20): "Martes 27 de octubre", en grande. Se quita
 * sola o con un clic o una tecla; con "reducir movimiento" no se desvanece.
 */
export function PantallaFecha() {
  const fecha = useEscena((s) => s.fecha);
  const mostrarFecha = useEscena((s) => s.mostrarFecha);
  const quieto = useAjustes((s) => s.reducirMovimiento);

  useEffect(() => {
    if (!fecha) return;
    const t = window.setTimeout(() => mostrarFecha(null), DURA_MS);
    const saltar = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== "Escape" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      mostrarFecha(null);
    };
    window.addEventListener("keydown", saltar, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", saltar, true);
    };
  }, [fecha, mostrarFecha]);

  if (!fecha) return null;
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: el teclado también la quita (Enter, Esc o espacio).
    <div
      className={quieto ? "pantalla-fecha" : "pantalla-fecha pantalla-fecha-animada"}
      data-testid="pantalla-fecha"
      role="status"
      onClick={() => mostrarFecha(null)}
    >
      <p>{fecha}</p>
    </div>
  );
}
