import { useEffect, useMemo, useState } from "react";
import { Quaternion, Vector3 } from "three";
import { usePartida } from "../game/partidaStore";
import { setTestHook } from "../test-hooks";
import { Mat, useTexturaCanvas } from "./contexto";
import { dibujarConcha, dibujarLetrero, dibujarTazaLogo } from "./texturas";

const ESCRITORIO_Y = 0.74;

/** Estilo de la decoración de bienvenida (consulta estética de F4-14). */
export type EstiloDecoracion = "A" | "B";

const COLORES_GLOBOS = ["#e0702b", "#2e7d6b", "#f2f2ee"];

/** Un globo con su nudo y su hilo hasta `ancla`. */
function Globo({
  pos,
  color,
  ancla,
  radio,
}: {
  pos: [number, number, number];
  color: string;
  ancla: [number, number, number];
  radio: number;
}) {
  const [x, y, z] = pos;
  const hilo = useMemo(() => {
    const de = new Vector3(x, y - radio * 1.35, z);
    const a = new Vector3(...ancla);
    const dir = a.clone().sub(de);
    const largo = dir.length();
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
    return { medio: de.add(a).multiplyScalar(0.5), largo, q };
  }, [x, y, z, ancla, radio]);
  return (
    <group>
      <mesh position={pos} scale={[1, 1.2, 1]} castShadow>
        <sphereGeometry args={[radio, 24, 18]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.05} />
      </mesh>
      <mesh position={[x, y - radio * 1.25, z]}>
        <coneGeometry args={[radio * 0.16, radio * 0.27, 10]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={hilo.medio} quaternion={hilo.q}>
        <cylinderGeometry args={[0.0015, 0.0015, hilo.largo, 4]} />
        <meshBasicMaterial color="#d9d6cf" />
      </mesh>
    </group>
  );
}

/**
 * Decoración del Turno 0 (02-trama.md §Turno 0, F4-14): globos, letrero con tu nombre, una concha y la taza
 * nueva con el logo de la planta. Solo el día de tu bienvenida.
 */
export function Decoracion() {
  const nombre = usePartida((s) => s.nombre);
  const turno = usePartida((s) => s.jornada.turno.turno);
  const [forzado, setForzado] = useState<EstiloDecoracion | null>(null);
  useEffect(() => {
    setTestHook("decoracion", (e) => setForzado(e as EstiloDecoracion));
  }, []);
  // shortcut: el estilo queda fijo cuando el usuario elija (consulta de F4-14); mientras, A.
  const estilo: EstiloDecoracion | null = forzado ?? (turno === 0 ? "A" : null);
  const letrero = useTexturaCanvas(512, 160, dibujarLetrero(nombre), nombre);
  const concha = useTexturaCanvas(128, 128, dibujarConcha);
  if (!estilo) return null;
  return (
    <group>
      {estilo === "A" ? (
        <>
          {/* Globos atados a la esquina del monitor, flotando sobre la mampara del frente */}
          {COLORES_GLOBOS.map((c, i) => (
            <Globo
              key={c}
              color={c}
              pos={[0.34 + i * 0.08, 1.4 + (i % 2) * 0.06, -0.55 - i * 0.03]}
              radio={0.06}
              ancla={[0.26, 1.2, -0.43]}
            />
          ))}
          {/* Letrero de cartulina pegado en la mampara izquierda */}
          <mesh position={[-0.872, 1.2, -0.62]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.34, 0.11]} />
            <Mat color="#ffffff" mapa={letrero} />
          </mesh>
        </>
      ) : (
        <>
          {/* Globos pegados en la esquina de la mampara izquierda */}
          {COLORES_GLOBOS.map((c, i) => (
            <Globo
              key={c}
              color={c}
              pos={[-0.78 + i * 0.06, 1.42 + (i % 2) * 0.05, -0.76 + i * 0.03]}
              ancla={[-0.86, 1.34, -0.78]}
              radio={0.05}
            />
          ))}
          {/* Tarjeta doblada parada en el escritorio, frente a ti */}
          <group position={[0.3, ESCRITORIO_Y, -0.36]} rotation={[0, -0.25, 0]}>
            <mesh position={[0, 0.04, 0.012]} rotation={[-0.3, 0, 0]}>
              <planeGeometry args={[0.24, 0.075]} />
              <Mat color="#ffffff" mapa={letrero} />
            </mesh>
            <mesh position={[0, 0.04, -0.012]} rotation={[0.3, Math.PI, 0]}>
              <planeGeometry args={[0.24, 0.075]} />
              <Mat color="#fbf6ea" />
            </mesh>
          </group>
        </>
      )}
      {/* Concha sobre una servilleta */}
      <group position={[0.46, ESCRITORIO_Y, -0.1]}>
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0.5]}>
          <planeGeometry args={[0.15, 0.15]} />
          <Mat color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.012, 0]} scale={[1, 0.5, 1]} castShadow>
          <sphereGeometry args={[0.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Mat color="#ffffff" mapa={concha} />
        </mesh>
      </group>
    </group>
  );
}

/** La taza nueva con el logo (se queda después del T0). */
export function useTexturaTaza() {
  return useTexturaCanvas(256, 96, dibujarTazaLogo);
}
