/** Dibujos 2D para texturas del cubículo. Fuentes del sistema: no se descarga nada. */

import { FUENTE_MANO, FUENTE_MONO, FUENTE_UI } from "../ui/fuentes";

// Las mismas fuentes empaquetadas que la interfaz (D-25): las texturas se ven igual en todos los sistemas.
const MONO = FUENTE_MONO;
const SANS = FUENTE_UI;
// shortcut: la letra de mano del pizarrón y los post-its usa la fuente de la interfaz hasta elegir una
// manuscrita OFL empaquetada (F4-05). Antes caía en una distinta en cada sistema (Segoe Print, DejaVu, cursiva).
const MANO = FUENTE_UI;

/**
 * Pantalla del monitor cuando no estás en la computadora (F4-18): la consola de Debian esperando que
 * inicies sesión, como si la hubieras cerrado. Nada de lo que hiciste se ve desde lejos.
 */
export function dibujarPantalla(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#c9c9c9";
  ctx.font = `30px ${MONO}`;
  ctx.fillText("Debian GNU/Linux 13 srv-sistemas tty1", 24, 56);
  ctx.fillText("srv-sistemas login: █", 24, 136);
}

const MESES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

/**
 * Calendario de pared del 26 de octubre al 16 de noviembre de 2026 (el periodo del juego). `hoy` va
 * encerrado y el título es su mes; el sábado 7 es el tiempo extra.
 */
// shortcut: las estrellas por turno terminado llegan con la partida guardada (F4); hoy no se dibujan.
/** Lo que se anota en un día trabajado (F4-08): estrellas del turno terminado y favores hechos. */
export interface MarcaDia {
  estrellas: number | null;
  favores: number;
  /** Un día sin calificación lleva su sello, p. ej. "Bienvenida" (F4-14). */
  sello?: string;
}

export function dibujarCalendario(hoy: string, marcas: Readonly<Record<string, MarcaDia>> = {}) {
  return (ctx: CanvasRenderingContext2D, w: number) => {
    const [, mesHoy = 10, diaHoy = 28] = hoy.split("-").map(Number);
    ctx.fillStyle = "#f6f3ec";
    ctx.fillRect(0, 0, w, 520);
    ctx.fillStyle = "#e0702b";
    ctx.fillRect(0, 0, w, 70);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 34px ${SANS}`;
    ctx.fillText(`${MESES[mesHoy - 1] ?? ""} 2026`, 22, 48);
    const dias = ["L", "M", "M", "J", "V", "S", "D"];
    const celda = w / 7;
    ctx.font = `bold 22px ${SANS}`;
    ctx.fillStyle = "#555";
    for (const [i, d] of dias.entries()) ctx.fillText(d, i * celda + celda / 2 - 7, 100);
    // Del lunes 26 de octubre al lunes 16 de noviembre (4 filas).
    const fechas: [number, number][] = [];
    for (let d = 26; d <= 31; d++) fechas.push([10, d]);
    for (let d = 1; d <= 16; d++) fechas.push([11, d]);
    ctx.font = `24px ${SANS}`;
    for (const [i, [mes, dia]] of fechas.entries()) {
      const col = i % 7;
      const fila = Math.floor(i / 7);
      const x = col * celda + 10;
      const y = 140 + fila * 92;
      ctx.strokeStyle = "#d8d2c4";
      ctx.strokeRect(col * celda, y - 30, celda, 92);
      ctx.fillStyle = mes !== mesHoy ? "#a8a29a" : col >= 5 ? "#9a9a9a" : "#222";
      ctx.fillText(String(dia), x, y);
      if (mes === mesHoy && dia === diaHoy) {
        ctx.strokeStyle = "#c0392b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + 14, y - 8, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      if (mes === 11 && dia === 7) {
        ctx.fillStyle = "#3d5a80";
        ctx.font = `16px ${SANS}`;
        ctx.fillText("T. extra", x, y + 34);
        ctx.font = `24px ${SANS}`;
      }
      const marca = marcas[`2026-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`];
      if (marca?.estrellas) {
        ctx.font = `20px ${SANS}`;
        ctx.fillStyle = "#e0a21b";
        ctx.fillText("★".repeat(marca.estrellas), x, y + 30);
        ctx.fillStyle = "#cfc6b4";
        ctx.fillText(
          "★".repeat(3 - marca.estrellas),
          x + ctx.measureText("★".repeat(marca.estrellas)).width,
          y + 30,
        );
        ctx.font = `24px ${SANS}`;
      }
      if (marca?.sello) {
        // Sello de hule ladeado, en verde.
        ctx.save();
        ctx.translate(x + celda / 2 - 10, y + 30);
        ctx.rotate(-0.18);
        ctx.font = `bold 15px ${SANS}`;
        const ancho = ctx.measureText(marca.sello).width + 10;
        ctx.strokeStyle = "#2e7d6b";
        ctx.lineWidth = 2;
        ctx.strokeRect(-ancho / 2, -14, ancho, 20);
        ctx.fillStyle = "#2e7d6b";
        ctx.fillText(marca.sello, -ancho / 2 + 5, 1);
        ctx.restore();
        ctx.lineWidth = 1;
        ctx.font = `24px ${SANS}`;
      }
      if (marca?.favores) {
        // Una palomita verde por cada favor hecho, abajo a la derecha.
        ctx.font = `bold 18px ${SANS}`;
        ctx.fillStyle = "#2e7d32";
        ctx.fillText("✓".repeat(Math.min(3, marca.favores)), x + celda - 34, y + 52);
        ctx.font = `24px ${SANS}`;
      }
    }
  };
}

/** Parte un texto en renglones que caben en `ancho` píxeles con la fuente actual del contexto. */
function envolver(ctx: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const renglones: string[] = [];
  let actual = "";
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (actual && ctx.measureText(prueba).width > ancho) {
      renglones.push(actual);
      actual = palabra;
    } else actual = prueba;
  }
  if (actual) renglones.push(actual);
  return renglones;
}

/** Pizarrón con los pendientes de la misión: los cumplidos se tachan con plumón rojo. */
/**
 * Pizarrón de pendientes. `tachando` (F4-07): textos que el plumón está rayando ahora y cuánto lleva (0..1);
 * la raya crece de izquierda a derecha y la palomita aparece al final.
 */
export function dibujarPizarron(
  renglones: readonly { texto: string; hecho: boolean }[],
  tachando: ReadonlyMap<string, number> = new Map(),
) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#f4f5f1";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1f3b73";
    ctx.font = `bold 40px ${MANO}`;
    ctx.fillText("PENDIENTES", 30, 60);
    // Con muchos pendientes (los objetos del escritorio en el T0, F4-14) la letra es más chica.
    const apretado = renglones.length > 5;
    const alto = apretado ? 26 : 32;
    const separacion = apretado ? 8 : 16;
    ctx.font = `${apretado ? 22 : 26}px ${MANO}`;
    if (!renglones.length) {
      ctx.fillText("Nada por ahora.", 36, 120);
      return;
    }
    let y = apretado ? 105 : 115;
    for (const r of renglones) {
      const lineas = envolver(ctx, r.texto, w - 110);
      if (y + (lineas.length - 1) * alto > h - 16) break;
      const avance = r.hecho ? (tachando.get(r.texto) ?? 1) : 0;
      const palomita = r.hecho && avance >= 1;
      ctx.fillStyle = palomita ? "#2e7d32" : "#1f3b73";
      ctx.fillText(palomita ? "✓" : "□", 30, y);
      // La raya recorre todos los renglones del pendiente, uno tras otro.
      const anchos = lineas.map((l) => ctx.measureText(l).width + 4);
      let porRayar = avance * anchos.reduce((a, b) => a + b, 0);
      lineas.forEach((l, i) => {
        const yl = y + i * alto;
        ctx.fillStyle = r.hecho ? "#2e7d32" : "#1f3b73";
        ctx.fillText(l, 66, yl);
        const largo = Math.min(porRayar, anchos[i] ?? 0);
        porRayar -= largo;
        if (largo > 0) {
          ctx.strokeStyle = "#c62828";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(64, yl - 9);
          ctx.lineTo(64 + largo, yl - 9 + Math.sin(largo / 40) * 1.5);
          ctx.stroke();
        }
      });
      y += lineas.length * alto + separacion;
    }
  };
}

export function dibujarPostIt(texto: string[], color = "#f4d35e") {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#3a3320";
    ctx.font = `26px ${MANO}`;
    texto.forEach((t, i) => {
      ctx.fillText(t, 14, 44 + i * 34);
    });
  };
}

/** Gafete del escritorio: nombre y número enmascarado (D-26); sin partida, un gafete genérico. */
export function dibujarGafete(nombre: string, numero: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => gafete(ctx, w, h, nombre, numero);
}

function gafete(ctx: CanvasRenderingContext2D, w: number, h: number, nombre: string, numero: string) {
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e0702b";
  ctx.fillRect(0, 0, w, 40);
  ctx.fillStyle = "#fff";
  ctx.font = `bold 22px ${SANS}`;
  ctx.fillText("INDUSTRIAS OCOTILLO", 12, 28);
  ctx.fillStyle = "#bbb";
  ctx.fillRect(14, 56, 70, 86);
  ctx.fillStyle = "#222";
  ctx.font = `bold 24px ${SANS}`;
  ctx.fillText(nombre.toUpperCase().slice(0, 16), 96, 84);
  ctx.font = `18px ${MONO}`;
  ctx.fillText(numero, 96, 118);
}

/** Reloj de pared con la hora del juego (`minuto` = minutos desde las 00:00). */
export function dibujarReloj(minuto: number) {
  return (ctx: CanvasRenderingContext2D, w: number) => {
    const r = w / 2;
    ctx.fillStyle = "#f2efe8";
    ctx.beginPath();
    ctx.arc(r, r, r - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 8;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(r + Math.sin(a) * (r - 18), r - Math.cos(a) * (r - 18));
      ctx.lineTo(r + Math.sin(a) * (r - 34), r - Math.cos(a) * (r - 34));
      ctx.stroke();
    }
    const aguja = (ang: number, largo: number, grosor: number) => {
      ctx.lineWidth = grosor;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.lineTo(r + Math.sin(ang) * largo, r - Math.cos(ang) * largo);
      ctx.stroke();
    };
    const m = Math.floor(minuto) % 720;
    aguja((m / 720) * Math.PI * 2, r * 0.5, 10);
    aguja(((m % 60) / 60) * Math.PI * 2, r * 0.75, 6);
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(r, r, 9, 0, Math.PI * 2);
    ctx.fill();
  };
}

/** Colores de la ventana a una hora dada (los calcula src/game/hora.ts). */
export interface ColoresVentana {
  cielo: string;
  horizonte: string;
  montes: string;
  planta: string;
  lucesPlanta: number;
}

// Estrellas fijas (posición relativa) para que la noche no cambie entre cuadros.
const ESTRELLAS = [
  [0.06, 0.12],
  [0.14, 0.3],
  [0.22, 0.08],
  [0.31, 0.22],
  [0.4, 0.1],
  [0.47, 0.34],
  [0.55, 0.16],
  [0.63, 0.06],
  [0.71, 0.26],
  [0.78, 0.12],
  [0.86, 0.32],
  [0.93, 0.18],
  [0.1, 0.42],
  [0.67, 0.4],
] as const;

/**
 * La planta vista por la ventana del fondo: cielo de Juárez, la sierra, la nave de manufactura con su
 * chimenea y el tanque de agua. De noche se prenden las luces de la nave y el foco rojo de la chimenea.
 */
export function dibujarVentana(c: ColoresVentana) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    g.addColorStop(0, c.cielo);
    g.addColorStop(1, c.horizonte);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (c.lucesPlanta > 0.5) {
      ctx.fillStyle = `rgba(255,255,240,${(c.lucesPlanta - 0.5) * 1.4})`;
      for (const [x, y] of ESTRELLAS) ctx.fillRect(x * w, y * h, 2, 2);
    }
    // Sierra al fondo.
    ctx.fillStyle = c.montes;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.42);
    const sierra = [0.4, 0.32, 0.36, 0.27, 0.3, 0.38, 0.35, 0.41, 0.37, 0.43, 0.45];
    for (const [i, y] of sierra.entries()) ctx.lineTo((i / (sierra.length - 1)) * w, y * h);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();
    // Nave de manufactura, chimenea y tanque de agua.
    ctx.fillStyle = c.planta;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);
    ctx.fillRect(w * 0.12, h * 0.38, w * 0.42, h * 0.16);
    ctx.fillRect(w * 0.6, h * 0.44, w * 0.3, h * 0.1);
    ctx.fillRect(w * 0.47, h * 0.12, w * 0.022, h * 0.28);
    ctx.fillRect(w * 0.77, h * 0.18, w * 0.006, h * 0.27);
    ctx.fillRect(w * 0.81, h * 0.18, w * 0.006, h * 0.27);
    ctx.beginPath();
    ctx.ellipse(w * 0.793, h * 0.16, w * 0.04, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    if (c.lucesPlanta > 0) {
      ctx.fillStyle = `rgba(255,214,120,${c.lucesPlanta})`;
      for (let i = 0; i < 9; i++) ctx.fillRect(w * (0.15 + i * 0.042), h * 0.44, w * 0.018, h * 0.03);
      for (let i = 0; i < 6; i++) ctx.fillRect(w * (0.62 + i * 0.045), h * 0.48, w * 0.02, h * 0.025);
      for (let i = 0; i < 14; i++) ctx.fillRect(w * (0.03 + i * 0.07), h * 0.6, w * 0.006, h * 0.012);
      ctx.fillStyle = `rgba(255,60,50,${c.lucesPlanta})`;
      ctx.beginPath();
      ctx.arc(w * 0.481, h * 0.11, Math.max(3, w * 0.004), 0, Math.PI * 2);
      ctx.fill();
    }
    // Marco y parteluces.
    ctx.fillStyle = "#3a3d42";
    const grosor = Math.max(6, w * 0.008);
    for (let i = 0; i <= 4; i++) {
      const x = Math.min(w - grosor, (i / 4) * w - (i ? grosor / 2 : 0));
      ctx.fillRect(x, 0, grosor, h);
    }
    ctx.fillRect(0, 0, w, grosor);
    ctx.fillRect(0, h - grosor, w, grosor);
  };
}

export function dibujarFoto(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#8ec5e8");
  g.addColorStop(1, "#e8d2a6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#5b4636";
  ctx.beginPath();
  ctx.arc(w * 0.4, h * 0.55, w * 0.12, 0, Math.PI * 2);
  ctx.arc(w * 0.62, h * 0.58, w * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

/** Directorio de extensiones pegado en la mampara (F4-01): sale de personajes.yaml, como el del teléfono. */
export function dibujarDirectorio(filas: ReadonlyArray<readonly [string, string]>) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#222";
    ctx.font = `bold 24px ${SANS}`;
    ctx.fillText("EXTENSIONES", 16, 34);
    ctx.font = `19px ${MONO}`;
    filas.forEach(([quien, ext], i) => {
      const y = 70 + i * 27;
      ctx.textAlign = "left";
      ctx.fillText(quien, 16, y);
      ctx.textAlign = "right";
      ctx.fillText(ext, w - 16, y);
    });
    ctx.textAlign = "left";
  };
}

/** Letrero de cartulina de la bienvenida (T0, F4-14): plumón sobre papel, con el nombre del jugador. */
export function dibujarLetrero(nombre: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#fbf6ea";
    ctx.fillRect(0, 0, w, h);
    // Orilla de colores, como cartulina recortada.
    const colores = ["#e0702b", "#2e7d6b", "#f4d35e"];
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = colores[(x / 24) % 3] ?? "#e0702b";
      ctx.fillRect(x, 0, 24, 10);
      ctx.fillRect(x, h - 10, 24, 10);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#c0392b";
    if (!nombre) {
      ctx.font = `${Math.round(h * 0.42)}px ${FUENTE_MANO}`;
      ctx.fillText("¡Bienvenid@!", w / 2, h / 2);
      return;
    }
    ctx.font = `${Math.round(h * 0.3)}px ${FUENTE_MANO}`;
    ctx.fillText("¡Bienvenid@,", w / 2, h * 0.36);
    ctx.fillStyle = "#1f3b73";
    const corto = nombre.length > 18 ? `${nombre.slice(0, 17)}…` : nombre;
    ctx.font = `${Math.round(h * 0.34)}px ${FUENTE_MANO}`;
    ctx.fillText(`${corto}!`, w / 2, h * 0.7);
  };
}

/**
 * Concha (pan dulce) en coordenadas de la media esfera: arriba del lienzo es la punta y abajo la orilla. Los
 * surcos de azúcar son meridianos y abajo asoma el pan.
 */
export function dibujarConcha(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#f1e2cc";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#c98a4b";
  for (let i = 0; i < 12; i++) ctx.fillRect((i * w) / 12, 0, w * 0.025, h * 0.85);
  ctx.fillRect(0, h * 0.82, w, h * 0.18);
}

/** Taza nueva con el logo de la planta (Industrias Ocotillo). */
export function dibujarTazaLogo(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#f5f2ea";
  ctx.fillRect(0, 0, w, h);
  // El logo va en el frente de la taza (un cuarto del ancho: la textura le da la vuelta).
  const x0 = w * 0.62;
  const ancho = w * 0.26;
  ctx.fillStyle = "#e0702b";
  ctx.fillRect(x0, h * 0.18, ancho, h * 0.5);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 4;
  // Un ocotillo: tallos largos que salen de la base.
  const bx = x0 + ancho / 2;
  const by = h * 0.62;
  for (const dx of [-0.32, -0.14, 0, 0.16, 0.3]) {
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + dx * ancho * 0.6, by - h * 0.2, bx + dx * ancho, by - h * 0.38);
    ctx.stroke();
  }
  ctx.fillStyle = "#e0702b";
  ctx.font = `bold ${Math.round(h * 0.13)}px ${SANS}`;
  ctx.textAlign = "center";
  ctx.fillText("OCOTILLO", bx, h * 0.84);
}
