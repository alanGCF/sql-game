import { useEffect, useRef } from "react";
import { formatearCodigo } from "../../shared/codigo";
import { usePartida } from "../game/partidaStore";

/**
 * Tarjeta de Recursos Humanos con el número de empleado recién creado (F4-13, D-27 opción A). En el T0 sale
 * cuando Eduardo te lo explica (F4-14); ya no queda en un post-it del monitor: no se deja a la vista.
 */
export function NumeroEmpleado() {
  const codigo = usePartida((s) => s.numeroPorAnotar);
  const nombre = usePartida((s) => s.nombre);
  const anotado = usePartida((s) => s.anotado);
  // En la bienvenida (F4-14) sale mientras Eduardo habla: sin oscurecer, para no dejar de verlo.
  const enPlatica = usePartida((s) => s.dialogos[0]?.accion === "numero_empleado");
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (codigo) boton.current?.focus();
  }, [codigo]);

  if (!codigo) return null;
  return (
    <div className={enPlatica ? "numero-fondo numero-fondo-platica" : "numero-fondo"}>
      <section
        className="numero-tarjeta"
        role="dialog"
        aria-modal="true"
        aria-labelledby="numero-titulo"
        aria-describedby="numero-explica"
      >
        <header className="numero-franja">
          <h2 id="numero-titulo">Tu número de empleado</h2>
          <p>Recursos Humanos · Planta 7 · Bienvenida, {nombre}</p>
        </header>
        <div className="numero-cuerpo">
          <p id="numero-explica">
            Este es tu <strong>número de empleado</strong>. Con él checas entrada en cualquier computadora.
          </p>
          <p className="numero-grande">{formatearCodigo(codigo)}</p>
          <p>
            <strong>Apúntalo en las notas de tu teléfono</strong> (o en un papel que guardes) y no lo dejes a
            la vista. Si lo pierdes, no podemos recuperarlo.
          </p>
          <button ref={boton} type="button" className="primario" onClick={anotado}>
            Ya lo anoté
          </button>
        </div>
      </section>
    </div>
  );
}
