import type { ResultadoLinea, Shell } from "../engine";
import { inicioTurno } from "../engine/calendario";
import { elegirLlamada, type GuionLlamadas, type Llamada } from "../engine/llamadas";
import type { TurnoCompilado } from "../engine/mision/compilar";
import type { Mision } from "../engine/mision/esquema";
import {
  type Avance,
  type AvanceMision,
  aplicarParchesDeMision,
  type Efecto,
  MisionEnCurso,
} from "../engine/mision/runtime";
import { ENTRADA, favoresQueLlegan, horaDeParches, minutoDeMision } from "../engine/mision/secuencia";
import { crearShellBase, type MundoBase } from "../engine/mundo-base";
import { plantilla, type Variables } from "../engine/vars";
import type { Vfs } from "../engine/vfs";
import { aplicarDiferencias, type DiffVfs, diferencias } from "../engine/vfs-diff";

/** Lo que la interfaz tiene que mostrar, en orden. */
export type EventoJornada =
  | { tipo: "mision_iniciada"; mision: string; titulo: string; favor: boolean }
  | { tipo: "dialogo"; mision: string; entrega: Mision["entrega"]; quien: string; texto: string }
  | { tipo: "objetivo_cumplido"; mision: string; objetivo: string; pendiente: string }
  | { tipo: "efecto"; mision: string; efecto: Efecto }
  | { tipo: "mision_completada"; mision: string; estrellas: 1 | 2 | 3; favor: boolean }
  | { tipo: "turno_completado"; turno: TurnoCompilado["turno"] };

/** Un apunte automático de la libreta (F4-05): de la sección `libreta` de una misión terminada. */
export interface ApunteLibreta {
  mision: string;
  pestana: "historia" | "comandos" | "pistas";
  concepto?: string;
  texto?: string;
}

type Estrellas = 1 | 2 | 3;

/**
 * Lo que se guarda de la partida (F4-12): el mundo como diferencias contra el mundo de referencia (el mundo
 * base con la semilla más los parches de las misiones ya iniciadas, ADR-022), y lo terminado en todos los turnos.
 */
export interface EstadoJornada {
  reloj: number;
  mundo: DiffVfs;
  /** Misión principal en curso; null con el turno terminado. */
  mision: AvanceMision | null;
  /** Misiones y favores terminados en cualquier turno, con sus estrellas. */
  completadas: Record<string, Estrellas>;
  /** Favores terminados en cualquier turno (los que van a medias se reinician al cargar). */
  favores: string[];
  flags: string[];
  /** Llamadas del jugador a cada contacto en el turno: lo que lleva gastado de su paciencia (F4-02). */
  llamadas: Record<string, number>;
}

/** Una llamada contestada toma 2 minutos de reloj de juego. */
const SEGUNDOS_POR_LLAMADA = 120;

/** Banderas de lo que hiciste en la interfaz (llamar, usar un objeto, iniciar sesión): duran un turno. */
export function esBanderaDelTurno(flag: string): boolean {
  return flag.startsWith("llamo_") || flag.startsWith("uso_") || flag === "inicio_sesion";
}

/** Con qué llegas a un turno. */
export interface OpcionesJornada {
  /** Turnos anteriores, en orden: sus parches forman el mundo de referencia; libreta y calendario los recuerdan. */
  anteriores?: readonly TurnoCompilado[];
  flags?: Iterable<string>;
  /** Tu usuario en el servidor (F4-17). */
  jugador?: string;
  /** Misiones y favores ya terminados (de cualquier turno), con sus estrellas. */
  completadas?: Readonly<Record<string, Estrellas>>;
  /** Favores ya terminados (de cualquier turno). */
  favores?: readonly string[];
  /** Tu mundo al llegar: diferencias contra la referencia de los turnos anteriores (lo que hiciste antes). */
  mundo?: DiffVfs;
}

/** Pone en `vfs` el árbol de `nuevo` (con los metadatos de la raíz). */
function reemplazarMundo(vfs: Vfs, nuevo: Vfs): void {
  vfs.root.children = nuevo.root.children;
  Object.assign(vfs.root, { mode: nuevo.root.mode, owner: nuevo.root.owner, mtime: nuevo.root.mtime });
}

/**
 * Orquestador de un turno (F3-01): un solo mundo por partida que persiste entre misiones y entre turnos,
 * misiones principales en orden, favores que se activan al iniciar la misión de su `disponible_desde` (de
 * cualquier turno) y siguen pendientes hasta hacerse, y una cola de eventos para la interfaz. Sin DOM ni React.
 */
export class Jornada {
  private indice = -1;
  private principal: MisionEnCurso | null = null;
  private readonly favores: MisionEnCurso[] = [];
  private readonly cola: EventoJornada[] = [];
  private readonly hechas = new Map<string, Estrellas>();
  private readonly favoresHechos: string[] = [];
  private readonly llamadas = new Map<string, number>();
  /**
   * Mundo base con la semilla más los parches de las misiones ya iniciadas, aplicados a la hora fija de cada
   * misión (ADR-022). Lo que se guarda son las diferencias contra él: lo que hizo el jugador, no los archivos
   * que trae la historia (logs largos incluidos).
   */
  private readonly referencia: Vfs;
  readonly flags: Set<string>;
  /** Turnos anteriores, en orden. */
  readonly anteriores: readonly TurnoCompilado[];

  private constructor(
    readonly turno: TurnoCompilado,
    readonly shell: Shell,
    private readonly mundoBase: MundoBase,
    private readonly semilla: number,
    private readonly vars: Variables,
    private readonly jugador: string | undefined,
    o: OpcionesJornada,
  ) {
    this.flags = new Set(o.flags);
    this.anteriores = o.anteriores ?? [];
    for (const [id, e] of Object.entries(o.completadas ?? {})) this.hechas.set(id, e);
    this.favoresHechos.push(...(o.favores ?? []));
    // El shell recién creado tiene el mundo base: la referencia empieza ahí y suma los turnos anteriores.
    this.referencia = shell.mundo.vfs.clone();
    for (const t of this.anteriores) for (let k = 0; k < t.misiones.length; k++) this.parcharReferencia(t, k);
  }

  /** Jornada con el mundo base y la referencia de los turnos anteriores; la sesión, la de `sesion`. */
  private static crear(
    turno: TurnoCompilado,
    mundo: MundoBase,
    semilla: number,
    sesion: Mision | undefined,
    o: OpcionesJornada,
  ): Jornada {
    if (!sesion) throw new Error(`el turno ${turno.turno} no tiene misiones`);
    const { shell, vars } = crearShellBase(mundo, semilla, {
      host: sesion.host_inicial,
      usuario: sesion.usuario_inicial,
      ahora: inicioTurno(turno.turno),
      ...(o.jugador ? { jugador: o.jugador } : {}),
    });
    return new Jornada(turno, shell, mundo, semilla, vars, o.jugador, o);
  }

  /**
   * Empieza un turno. Con `mundo`, llegas con lo que hiciste en los turnos anteriores; los favores que te
   * pidieron antes y no has hecho siguen pendientes (no caducan, 03-curriculo.md §Favores).
   */
  static iniciar(turno: TurnoCompilado, mundo: MundoBase, semilla: number, o: OpcionesJornada = {}): Jornada {
    const j = Jornada.crear(turno, mundo, semilla, turno.misiones[0], o);
    j.ponerMundo(o.mundo);
    j.retomarFavores(j.anteriores.flatMap((t) => t.misiones.map((m) => m.id)));
    j.siguiente();
    return j;
  }

  /**
   * Retoma un turno guardado: reconstruye la referencia (turnos anteriores y misiones ya iniciadas), el mundo,
   * el reloj, la misión en curso y su avance, y los favores pendientes (desde cero). No vuelve a encolar
   * briefings ni diálogos.
   */
  static restaurar(
    turno: TurnoCompilado,
    mundo: MundoBase,
    semilla: number,
    e: EstadoJornada,
    o: Pick<OpcionesJornada, "anteriores" | "jugador"> = {},
  ): Jornada {
    const indice = e.mision ? turno.misiones.findIndex((m) => m.id === e.mision?.id) : turno.misiones.length;
    if (indice < 0) throw new Error(`la partida va en una misión que ya no existe: ${e.mision?.id}`);
    const ref = turno.misiones[Math.min(indice, turno.misiones.length - 1)];
    const j = Jornada.crear(turno, mundo, semilla, ref, {
      ...o,
      flags: e.flags,
      completadas: e.completadas,
      favores: e.favores,
    });
    const iniciadas = turno.misiones.slice(0, indice + 1);
    for (let k = 0; k < iniciadas.length; k++) j.parcharReferencia(turno, k);
    j.ponerMundo(e.mundo);
    const falta = e.reloj - j.shell.mundo.reloj.now();
    if (falta > 0) j.shell.mundo.reloj.avanzar(falta / 1000);
    for (const [id, n] of Object.entries(e.llamadas)) j.llamadas.set(id, n);
    j.indice = indice;
    if (e.mision && ref) {
      j.principal = new MisionEnCurso(ref, j.shell, semilla, j.vars, j.flags, { restaurando: true });
      j.principal.cargarAvance(e.mision);
      // Si cerraste a media bienvenida (nada cumplido todavía), la plática vuelve a empezar (F4-14).
      if (j.principal.cumplidos.size === 0) j.encolarAlIniciar(j.principal);
    }
    j.retomarFavores([...j.anteriores.flatMap((t) => t.misiones), ...iniciadas].map((m) => m.id));
    return j;
  }

  /**
   * Checar salida (F4-14): el turno siguiente, con tu mundo, lo que terminaste, los favores pendientes y las
   * banderas de la historia (las de la interfaz son del turno).
   */
  checarSalida(siguiente: TurnoCompilado): Jornada {
    if (!this.turnoCompletado()) throw new Error(`el turno ${this.turno.turno} no ha terminado`);
    const e = this.guardar();
    return Jornada.iniciar(siguiente, this.mundoBase, this.semilla, {
      anteriores: this.turnos(),
      flags: e.flags.filter((f) => !esBanderaDelTurno(f)),
      completadas: e.completadas,
      favores: e.favores,
      mundo: e.mundo,
      ...(this.jugador ? { jugador: this.jugador } : {}),
    });
  }

  guardar(): EstadoJornada {
    return {
      reloj: this.shell.mundo.reloj.now(),
      mundo: diferencias(this.referencia, this.shell.mundo.vfs),
      mision: this.principal?.avance() ?? null,
      completadas: Object.fromEntries(this.hechas),
      favores: [...this.favoresHechos],
      flags: [...this.flags],
      llamadas: Object.fromEntries(this.llamadas),
    };
  }

  /** Turnos anteriores y el turno en curso, en orden (libreta y calendario). */
  turnos(): readonly TurnoCompilado[] {
    return [...this.anteriores, this.turno];
  }

  /** El mundo del jugador: la referencia con sus diferencias (o la referencia tal cual). */
  private ponerMundo(diff: DiffVfs | undefined): void {
    reemplazarMundo(
      this.shell.mundo.vfs,
      diff ? aplicarDiferencias(this.referencia, diff) : this.referencia.clone(),
    );
  }

  /** Favores de los turnos conocidos que llegan al iniciar la misión `id`, en orden. */
  private favoresQueLlegan(id: string): Mision[] {
    return favoresQueLlegan(this.turnos(), id);
  }

  /** Aplica a la referencia los parches de la misión k del turno `t` y de los favores que llegan con ella. */
  private parcharReferencia(t: TurnoCompilado, k: number): void {
    const m = t.misiones[k];
    if (!m) return;
    const hora = horaDeParches(t, k);
    for (const x of [m, ...this.favoresQueLlegan(m.id)])
      aplicarParchesDeMision(this.referencia, x, this.semilla, this.vars, hora);
  }

  /** Activa (desde cero) los favores ya ofrecidos al iniciar alguna de esas misiones y que no se han hecho. */
  private retomarFavores(iniciadas: readonly string[]): void {
    const ya = new Set(iniciadas);
    for (const t of this.turnos())
      for (const f of t.favores)
        if (f.disponible_desde && ya.has(f.disponible_desde) && !this.favoresHechos.includes(f.id))
          this.favores.push(
            new MisionEnCurso(f, this.shell, this.semilla, this.vars, this.flags, {
              colocarSesion: false,
              restaurando: true,
            }),
          );
  }

  /** Misiones y favores terminados en todos los turnos, con sus estrellas. */
  completadas(): Record<string, Estrellas> {
    return Object.fromEntries(this.hechas);
  }

  actual(): MisionEnCurso | null {
    return this.principal;
  }

  favoresActivos(): readonly MisionEnCurso[] {
    return this.favores;
  }

  misionDe(id: string): MisionEnCurso | undefined {
    return [this.principal, ...this.favores].find((m) => m?.mision.id === id) ?? undefined;
  }

  turnoCompletado(): boolean {
    return this.indice >= this.turno.misiones.length;
  }

  /** Minutos desde las 00:00 del día del turno (24:00 = 1440): la escena ilumina con esto. */
  minutoDelDia(): number {
    const inicio = Date.parse(inicioTurno(this.turno.turno));
    return ENTRADA + (this.shell.mundo.reloj.now() - inicio) / 60_000;
  }

  /** Saca los eventos pendientes (p. ej. el briefing de la primera misión). */
  tomarEventos(): EventoJornada[] {
    return this.cola.splice(0);
  }

  async ejecutar(linea: string): Promise<{ resultado: ResultadoLinea; eventos: EventoJornada[] }> {
    const resultado = await this.shell.ejecutar(linea);
    if (resultado.ejecutada) for (const mc of this.activas()) this.registrar(mc, await mc.revisar());
    return { resultado, eventos: this.tomarEventos() };
  }

  async responder(
    misionId: string,
    objetivo: string,
    valor: string,
  ): Promise<{ correcta: boolean; comentario?: string; eventos: EventoJornada[] }> {
    const mc = this.misionDe(misionId);
    if (!mc) throw new Error(`la misión ${misionId} no está activa`);
    const r = await mc.responder(objetivo, valor);
    this.registrar(mc, r);
    return {
      correcta: r.correcta,
      ...(r.comentario ? { comentario: r.comentario } : {}),
      eventos: this.tomarEventos(),
    };
  }

  /**
   * El jugador llama a un contacto (F4-02): gasta su paciencia del turno y elige qué dice. Si contesta, deja
   * la bandera llamo_<contacto> (T0 pide marcarle a Eduardo), toma 2 minutos y se revisan los objetivos.
   */
  async llamar(
    contacto: string,
    guion: GuionLlamadas,
    paciencia: number,
  ): Promise<{ llamada: Llamada; eventos: EventoJornada[] }> {
    const n = (this.llamadas.get(contacto) ?? 0) + 1;
    this.llamadas.set(contacto, n);
    const llamada = elegirLlamada(guion, {
      turno: this.turno.turno,
      llamada: n,
      paciencia,
      flags: this.flags,
    });
    if (llamada.tipo !== "no_contesta") {
      this.shell.mundo.reloj.avanzar(SEGUNDOS_POR_LLAMADA);
      await this.decidir(`llamo_${contacto}`);
    }
    return { llamada, eventos: this.tomarEventos() };
  }

  /**
   * Apuntes de la libreta de las misiones y favores terminados en todos los turnos, en el orden del contenido
   * (turno por turno, misiones y luego favores), con las variables de la partida ya puestas (F4-05).
   */
  libreta(): ApunteLibreta[] {
    return this.turnos()
      .flatMap((t) => [...t.misiones, ...t.favores])
      .filter((m) => this.hechas.has(m.id))
      .flatMap((m) =>
        (m.libreta ?? []).map((e) => ({
          mision: m.id,
          pestana: e.pestana,
          ...(e.concepto ? { concepto: e.concepto } : {}),
          ...(e.texto ? { texto: plantilla(e.texto, this.vars) } : {}),
        })),
      );
  }

  /** Objetivos sin cumplir de la misión en curso y de los favores activos: de qué se puede pedir pista. */
  pendientesParaPista(): { mision: string; objetivo: string; pendiente: string }[] {
    return this.activas().flatMap((mc) =>
      mc
        .pendientes()
        .filter((p) => !p.cumplido)
        .map((p) => ({ mision: mc.mision.id, objetivo: p.id, pendiente: p.pendiente })),
    );
  }

  /**
   * Lo que se le contesta por teléfono a `contacto` (D-35): objetivos de respuesta con `donde: llamada` y ese
   * contacto, sin cumplir, de las misiones y favores activos.
   */
  entregasA(contacto: string): { mision: string; objetivo: string; pendiente: string }[] {
    return this.activas().flatMap((mc) => {
      const pendientes = mc.pendientes();
      return mc.mision.objetivos
        .filter(
          (o) =>
            "respuesta" in o.cuando &&
            o.cuando.respuesta.donde === "llamada" &&
            o.cuando.respuesta.contacto === contacto &&
            !mc.cumplidos.has(o.id),
        )
        .map((o) => ({
          mision: mc.mision.id,
          objetivo: o.id,
          pendiente: pendientes.find((p) => p.id === o.id)?.pendiente ?? o.pendiente,
        }));
    });
  }

  /**
   * Pista de Eduardo (F4-03): empujón → concepto → comando exacto, una por llamada. No gasta paciencia
   * (D-14). Después de la tercera repite el comando exacto (`nueva: false`, sin cambiar estrellas).
   */
  pista(misionId: string, objetivo: string): { nivel: 1 | 2 | 3; texto: string; nueva: boolean } {
    const mc = this.misionDe(misionId);
    if (!mc) throw new Error(`la misión ${misionId} no está activa`);
    const p = mc.pista(objetivo);
    return p ? { ...p, nueva: true } : { nivel: 3, texto: mc.textoPista(objetivo, 3), nueva: false };
  }

  /** Una bandera nueva por algo que el jugador eligió (opción de una llamada); revisa los objetivos. */
  /** Una variable de partida (p. ej. la contraseña de tu cuenta, F4-18). */
  variable(nombre: string): string | undefined {
    return this.vars[nombre];
  }

  async decidir(flag: string): Promise<EventoJornada[]> {
    this.flags.add(flag);
    for (const mc of this.activas()) this.registrar(mc, await mc.revisar());
    return this.tomarEventos();
  }

  private activas(): MisionEnCurso[] {
    return [...(this.principal ? [this.principal] : []), ...this.favores];
  }

  private iniciarMision(m: Mision, favor: boolean, parchesEn: number): MisionEnCurso {
    // shortcut: los archivos leídos se reinician con cada misión principal; un favor a medias que dependa
    // de archivo_leido perdería esas lecturas. Ningún favor de T1 lo hace; revisar si alguno lo necesita.
    if (!favor) this.shell.registro.leidos.clear();
    const mc = new MisionEnCurso(m, this.shell, this.semilla, this.vars, this.flags, {
      colocarSesion: !favor,
      parchesEn,
    });
    this.cola.push({ tipo: "mision_iniciada", mision: m.id, titulo: m.titulo, favor });
    for (const b of mc.briefing())
      this.cola.push({ tipo: "dialogo", mision: m.id, entrega: m.entrega, ...b });
    this.encolarAlIniciar(mc);
    return mc;
  }

  /** Los efectos al empezar una misión (la bienvenida del T0, F4-14). */
  private encolarAlIniciar(mc: MisionEnCurso): void {
    for (const efecto of mc.efectosAlIniciar())
      this.cola.push({ tipo: "efecto", mision: mc.mision.id, efecto });
  }

  private siguiente(): void {
    this.indice++;
    const m = this.turno.misiones[this.indice];
    if (!m) {
      this.principal = null;
      this.cola.push({ tipo: "turno_completado", turno: this.turno.turno });
      return;
    }
    const hora = horaDeParches(this.turno, this.indice);
    this.parcharReferencia(this.turno, this.indice);
    this.principal = this.iniciarMision(m, false, hora);
    for (const f of this.favoresQueLlegan(m.id)) {
      // Un favor ya hecho (si el turno se reinició) no regresa, pero sus parches sí, igual que en la referencia.
      if (this.favoresHechos.includes(f.id))
        aplicarParchesDeMision(this.shell.mundo.vfs, f, this.semilla, this.vars, hora);
      else this.favores.push(this.iniciarMision(f, true, hora));
    }
  }

  private registrar(mc: MisionEnCurso, a: Avance): void {
    const id = mc.mision.id;
    const pendientes = mc.pendientes();
    for (const o of a.cumplidos) {
      const pendiente = pendientes.find((p) => p.id === o)?.pendiente ?? o;
      this.cola.push({ tipo: "objetivo_cumplido", mision: id, objetivo: o, pendiente });
    }
    for (const efecto of a.efectos) this.cola.push({ tipo: "efecto", mision: id, efecto });
    if (!a.completada || !a.cumplidos.length) return;
    const favor = mc !== this.principal;
    const estrellas = mc.estrellas();
    this.hechas.set(id, estrellas);
    this.cola.push({ tipo: "mision_completada", mision: id, estrellas, favor });
    if (favor) {
      this.favores.splice(this.favores.indexOf(mc), 1);
      this.favoresHechos.push(id);
    } else {
      this.adelantarReloj();
      this.siguiente();
    }
  }

  /**
   * El reloj avanza con lo que haces (04-mecanicas.md): 15 s por comando y, al cerrar la misión k de n,
   * al menos hasta 15:30 + k/n del turno. Así la ventana pasa de la tarde a la noche aunque se teclee poco.
   */
  // shortcut: reparto uniforme por misión; revisar cuando haya eventos `reloj:HH:MM` (la alarma de las 23:59).
  private adelantarReloj(): void {
    const falta = minutoDeMision(this.turno, this.indice + 1) - this.minutoDelDia();
    if (falta > 0) this.shell.mundo.reloj.avanzar(Math.round(falta * 60));
  }
}
