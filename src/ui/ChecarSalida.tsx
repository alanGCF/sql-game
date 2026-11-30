import { useEffect, useState } from "react";
import type { TurnoCompilado } from "../engine/mision/compilar";
import { prepararTurnos, siguienteTurno } from "../game/contenido";
import { usePartida } from "../game/partidaStore";
import { useEscena } from "../game/store";

/**
 * "Checar salida" (F4-14): al terminar las misiones del turno y sin nadie hablándote, checas salida y empieza
 * el turno siguiente tras la pantalla negra con su fecha (F4-20). Sin turno siguiente todavía (o mientras su
 * contenido se carga), no aparece.
 */
export function ChecarSalida() {
  const terminado = usePartida((s) => s.turnoTerminado);
  const hayDialogos = usePartida((s) => s.dialogos.length > 0);
  const turno = usePartida((s) => s.jornada.turno.turno);
  const checarSalida = usePartida((s) => s.checarSalida);
  const enMenu = useEscena((s) => s.enMenu);
  const conFecha = useEscena((s) => s.fecha !== null);
  const [cargado, setCargado] = useState<TurnoCompilado["turno"] | null>(null);
  useEffect(() => {
    let vigente = true;
    prepararTurnos(turno).then(
      () => vigente && setCargado(turno),
      () => undefined, // sin conexión: el botón no aparece
    );
    return () => {
      vigente = false;
    };
  }, [turno]);
  if (!terminado || hayDialogos || enMenu || conFecha || cargado !== turno || !siguienteTurno(turno))
    return null;
  return (
    <button type="button" className="checar-salida" onClick={checarSalida}>
      Checar salida
    </button>
  );
}
