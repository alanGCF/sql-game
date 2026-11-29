/** Ganchos para pruebas E2E. Solo se exponen con ?test=1 (ver docs/plan/07-calidad-harness.md §5). */
export interface TestHooks {
  webgl: boolean;
  ready: boolean;
  info?: () => { calls: number; triangles: number };
  setVista?: (vista: string) => void;
  mirar?: (x: number, y: number) => void;
  /** Responde un objetivo (mientras llega la app Tickets, F3-03). */
  responder?: (mision: string, objetivo: string, valor: string) => Promise<{ correcta: boolean }>;
  partida?: () => {
    mision: string | null;
    pendientes: string[];
    eventos: string[];
    nombre: string;
    codigo: string | null;
    guardado: string;
    turno: number | string;
    flags: string[];
  };
  /** Tu usuario y tu contraseña de la partida (F4-18). */
  credenciales?: () => { usuario: string; contrasena: string };
  /** Inicia sesión en la computadora con tus credenciales, como el jugador, y limpia la pantalla (F4-18). */
  entrar?: () => Promise<void>;
  /** Hacia dónde mira la cámara (radianes) y en qué vista está (F4-19). */
  camara?: () => { yaw: number; pitch: number; vista: string };
  /** Muestra la pantalla negra con una fecha (F4-20). */
  fecha?: (texto: string) => void;
  /** El diálogo en pantalla (forma, nombre, detalle, texto) o null. */
  dialogo?: () => { forma: string; nombre: string; detalle: string; texto: string } | null;
  /** Lo que muestra el pizarrón: "[x] texto" por renglón y los favores en post-it. */
  pizarron?: () => { renglones: string[]; favores: string[] };
  /** Pistas anotadas en la libreta (F4-03), en orden. */
  pistas?: () => { objetivo: string; nivel: number; texto: string }[];
  /** La llamada que suena se va al buzón sin esperar (F4-04). */
  dejarSonar?: () => void;
  /** Mensajes en el buzón del teléfono. */
  buzon?: () => number;
  /** Lo que se está animando en el pizarrón (F4-07): renglones rayándose y post-its cayendo al bote. */
  animacionPizarron?: () => {
    tachando: number;
    cayendo: number;
    vistos: { tachados: number; caidos: number };
  };
  /** Quién está de visita en el cubículo y en qué va: llegando, aquí o yéndose (F4-09). */
  visitante?: () => { quien: string | null; fase: string | null };
  /** Hace sonar ya un sonido a lo lejos (F4-10): impresora, telefono_lejano, voceo, montacargas, puerta. */
  ambiental?: (tipo: string) => void;
  /** Cuadros dibujados desde que cargó la escena (F4-15): con la escena quieta no debe subir. */
  cuadros?: () => number;
  /** Alguien cruza a lo lejos (F4-15); con `avance` (0–1) se queda quieto ahí, para capturas. */
  paseo?: (ruta: number, quien: number, avance?: number) => void;
  /** Si alguien va caminando a lo lejos ahora. */
  paseante?: () => boolean;
  /** Pone una bandera como si se hubiera usado un objeto del escritorio (F4-14), p. ej. "uso_taza". */
  marcar?: (flag: string) => Promise<void>;
  /** Fuerza la decoración de bienvenida con un estilo ("A" o "B") para la consulta estética (F4-14). */
  decoracion?: (estilo: string) => void;
  /** Fija la hora que muestra la escena ("HH:MM", 24:00 = medianoche) para capturas de la ventana. */
  hora?: (hhmm: string) => void;
}

declare global {
  interface Window {
    __planta7?: TestHooks;
  }
}

export const isTestMode = new URLSearchParams(window.location.search).has("test");
/** En pruebas las animaciones van apagadas; `&animar=1` las prende para revisarlas (F4-07). */
export const animarEnPruebas = isTestMode && new URLSearchParams(window.location.search).has("animar");
/**
 * En pruebas el lienzo 3D dibuja a lo más 1280 px de ancho: con WebGL por software (SwiftShader) cada cuadro
 * a 1920×1080 cuesta ~0.5 s y la página los encola sin esperar; al cerrarla, el navegador tarda en drenarlos
 * y la prueba siguiente no alcanza a abrir. La interfaz sigue a 1920×1080. `&nitido=1` lo quita para revisar
 * capturas a resolución completa (revision-visual).
 */
export const lienzoReducido = isTestMode && !new URLSearchParams(window.location.search).has("nitido");

export function setTestHook<K extends keyof TestHooks>(key: K, value: TestHooks[K]): void {
  if (!isTestMode) return;
  window.__planta7 ??= { webgl: false, ready: false };
  window.__planta7[key] = value;
}
