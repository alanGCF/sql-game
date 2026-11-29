import { create } from "zustand";
import type { Shell } from "../engine";
import { isTestMode, setTestHook } from "../test-hooks";
import { LIMPIAR_PANTALLA } from "../ui/ansi";
import { usePartida } from "./partidaStore";

/**
 * Inicio de sesión (F4-18): cada turno la computadora te recibe en la consola de Debian 13 y entras con tu
 * usuario y tu contraseña. "usuario" y "contrasena" son los dos pasos de `login`; "abierta", ya en bash.
 */
export type EstadoSesion = "usuario" | "contrasena" | "abierta";

export const ENCABEZADO_TTY = "Debian GNU/Linux 13 srv-sistemas tty1";
export const PROMPT_LOGIN = "srv-sistemas login:";
export const PROMPT_PASSWORD = "Password:";
/** Lo que imprime Debian al entrar (uname y /etc/motd de trixie). */
const MOTD = [
  "Linux srv-sistemas 6.12.48+deb13-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.48-1 (2025-09-20) x86_64",
  "",
  "The programs included with the Debian GNU/Linux system are free software;",
  "the exact distribution terms for each program are described in the",
  "individual files in /usr/share/doc/*/copyright.",
  "",
  "Debian GNU/Linux comes with ABSOLUTELY NO WARRANTY, to the extent",
  "permitted by applicable law.",
];
/** `login` tarda un poco en contestar (más si te equivocas). */
const ESPERA_MS = { bien: 400, mal: 1500 };

export type TipoLinea = "prompt" | "stdout" | "stderr" | "glosa";
export interface LineaTerminal {
  id: number;
  tipo: TipoLinea;
  texto: string;
  prompt?: string;
}

interface EstadoTerminal {
  shell: Shell;
  lineas: LineaTerminal[];
  ocupada: boolean;
  sesion: EstadoSesion;
  /** El usuario que tecleaste en `login:` mientras se pide la contraseña. */
  intentoUsuario: string;
  /** Un paso del inicio de sesión: el usuario o la contraseña (que no se ve). */
  ingresar: (texto: string) => Promise<void>;
  /** Ejecuta una línea; devuelve el pensamiento si no se ejecutó (la UI conserva el input). */
  enviar: (linea: string) => Promise<{ ejecutada: boolean; pensamiento?: string }>;
  interrumpir: (linea: string) => void;
  /** Segundo Tab con varias opciones: bash repite la línea y lista los candidatos. */
  listarCandidatos: (linea: string, candidatos: string[]) => void;
}

let siguienteId = 1;
const MAX_LINEAS = 2000;

const linea = (tipo: TipoLinea, texto: string, prompt?: string): LineaTerminal => ({
  id: siguienteId++,
  tipo,
  texto,
  ...(prompt ? { prompt } : {}),
});
const pantallaDeLogin = (): LineaTerminal[] => [linea("stdout", ENCABEZADO_TTY), linea("stdout", "")];
const esperar = (ms: number) => new Promise((r) => setTimeout(r, isTestMode ? 0 : ms));

export const useTerminal = create<EstadoTerminal>()((set, get) => ({
  // La sesión es la de la partida: los comandos pasan por la misión en curso (F3-02).
  shell: usePartida.getState().jornada.shell,
  lineas: pantallaDeLogin(),
  ocupada: false,
  sesion: "usuario",
  intentoUsuario: "",
  async ingresar(texto) {
    const s = get();
    if (s.sesion === "usuario") {
      set({
        lineas: [...s.lineas, linea("prompt", texto, PROMPT_LOGIN)],
        sesion: "contrasena",
        intentoUsuario: texto.trim(),
      });
      return;
    }
    if (s.sesion !== "contrasena" || s.ocupada) return;
    set({ ocupada: true, lineas: [...s.lineas, linea("prompt", "", PROMPT_PASSWORD)] });
    const { usuario, contrasena } = usePartida.getState().credenciales();
    const usuarioBien = s.intentoUsuario === usuario;
    const bien = usuarioBien && texto === contrasena;
    await esperar(bien ? ESPERA_MS.bien : ESPERA_MS.mal);
    if (!bien) {
      set({
        ocupada: false,
        sesion: "usuario",
        intentoUsuario: "",
        lineas: [
          ...get().lineas,
          linea("stdout", ""),
          linea("stdout", "Login incorrect"),
          linea(
            "glosa",
            usuarioBien
              ? "↳ La contraseña no coincide. Revisa tu libreta y tecléala tal cual, con minúsculas y números."
              : "↳ Tu usuario es tu primer nombre, en minúsculas y sin acentos. Lo tienes en tu libreta.",
          ),
        ],
      });
      return;
    }
    set({
      ocupada: false,
      sesion: "abierta",
      intentoUsuario: "",
      lineas: [...get().lineas, ...MOTD.map((t) => linea("stdout", t))],
    });
    await usePartida.getState().marcar("inicio_sesion");
  },
  async enviar(linea) {
    const { shell } = get();
    const prompt = shell.prompt();
    set({ ocupada: true });
    let r: Awaited<ReturnType<ReturnType<typeof usePartida.getState>["ejecutar"]>>;
    try {
      r = await usePartida.getState().ejecutar(linea);
    } catch {
      // Un error inesperado del motor no debe dejar la terminal bloqueada.
      set({
        ocupada: false,
        lineas: [
          ...get().lineas,
          { id: siguienteId++, tipo: "prompt" as const, texto: linea, prompt },
          {
            id: siguienteId++,
            tipo: "stderr" as const,
            texto: "bash: error interno del simulador; intenta otro comando",
          },
        ],
      });
      return { ejecutada: true };
    }
    if (!r.ejecutada) {
      set({ ocupada: false });
      return { ejecutada: false, ...(r.pensamiento ? { pensamiento: r.pensamiento } : {}) };
    }
    let lineas = [...get().lineas, { id: siguienteId++, tipo: "prompt" as const, texto: linea, prompt }];
    for (const f of r.fragmentos) {
      if (f.tipo === "pensamiento") continue;
      let texto = f.texto;
      const idx = texto.lastIndexOf(LIMPIAR_PANTALLA);
      if (idx !== -1) {
        lineas = [];
        texto = texto.slice(idx + LIMPIAR_PANTALLA.length).replace("\x1b[3J", "");
        if (!texto) continue;
      }
      lineas.push({
        id: siguienteId++,
        tipo: f.tipo,
        texto: f.tipo === "glosa" ? `↳ ${texto}` : texto.replace(/\n$/, ""),
      });
    }
    set({ lineas: lineas.slice(-MAX_LINEAS), ocupada: false });
    return { ejecutada: true, ...(r.pensamiento ? { pensamiento: r.pensamiento } : {}) };
  },
  listarCandidatos(linea, candidatos) {
    const { shell, lineas } = get();
    set({
      lineas: [
        ...lineas,
        { id: siguienteId++, tipo: "prompt", texto: linea, prompt: shell.prompt() },
        { id: siguienteId++, tipo: "stdout", texto: candidatos.join("  ") },
      ],
    });
  },
  interrumpir(linea) {
    const { shell, lineas } = get();
    set({
      lineas: [...lineas, { id: siguienteId++, tipo: "prompt", texto: `${linea}^C`, prompt: shell.prompt() }],
    });
  },
}));

// Al empezar o cargar otra partida (o al empezar otro turno), la terminal se conecta a su shell y vuelve
// a pedir que inicies sesión.
usePartida.subscribe((s, previo) => {
  if (s.jornada !== previo.jornada)
    useTerminal.setState({
      shell: s.jornada.shell,
      lineas: pantallaDeLogin(),
      sesion: "usuario",
      intentoUsuario: "",
    });
});

// Las pruebas que no son del inicio de sesión entran con tus credenciales por el mismo camino que el jugador
// (usuario, Enter, contraseña, Enter) y luego limpian la pantalla, como con `clear`.
setTestHook("entrar", async () => {
  const t = useTerminal.getState();
  if (t.sesion === "abierta") return;
  const { usuario, contrasena } = usePartida.getState().credenciales();
  if (t.sesion === "usuario") await t.ingresar(usuario);
  await useTerminal.getState().ingresar(contrasena);
  useTerminal.setState({ lineas: [] });
});
