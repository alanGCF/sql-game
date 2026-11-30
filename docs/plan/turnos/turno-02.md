# Turno 2 — "Lo que dejó R." · jueves 29 de octubre

> **Estado: propuesta para aprobación del usuario (2026-11-30).** Nada de esto está construido todavía. Al aprobarse, este documento queda como el guion del turno (igual que el del T0) y el contenido se escribe en `content/misiones/turno-02/`. Los diálogos son borradores: cada globo tiene ≤ 280 caracteres, tuteo y español de México, y pasan por `disenador-narrativo` antes de entrar al juego.

## Resumen en 30 segundos

| | |
|---|---|
| **Día** | Jueves 29 de octubre de 2026, turno vespertino (15:30–00:00). Día normal; el viernes 30 (T3) es víspera de Halloween. |
| **Dominio** | Linux 1: ver detalles de archivos, leer solo una parte, crear carpetas y archivos, escribir en archivos, copiar/mover/borrar y comodines. |
| **Comandos nuevos** | `ls -l`, `ls -lh`, `ls -la` · `head`, `tail`, `-n` (y `less`, ver D-31) · `mkdir`, `touch` · `echo`, `>`, `>>` · `cp`, `cp -r`, `mv`, `rm`, `rm -r` · comodines `*` y `?` |
| **Se repasan** | `cd`, `cat`, `man`, `ls -a` (ocultos), historial y Tab |
| **Historia** | Lees con calma lo que dejó R.: sus notas las escribió minutos antes de irse, "alguien entra de noche" al servidor y te pide una copia "antes de que la saquen". Empiezas tu propia bitácora y respaldas `.r/`. Gancho: mañana (T3) la carpeta original desaparece y tu respaldo es lo único que queda. |
| **Misiones** | 4 principales + el favor de Don Chuy del T1 si quedó pendiente (no caduca) + un favor nuevo si apruebas D-32 |
| **Duración** | 20–30 min |

## Cómo arranca el turno

1. **Pantalla negra** "Jueves 29 de octubre" (ya existe, F4-20).
2. Apareces sentado. El escritorio ya no tiene globos ni tarjeta (eso fue el T0); la taza se queda. El **pizarrón** muestra los pendientes del día; si no hiciste el favor de los lentes de Don Chuy, su post-it sigue ahí. El **calendario** tiene el 27 con el sello "Bienvenida", el 28 con tus estrellas y el 29 encerrado.
3. El **monitor** está en la pantalla de inicio de sesión: tecleas tu usuario y tu contraseña (la tienes en la libreta, pestaña Historia).
4. **Pensamiento** al sentarte: *"Segundo día. Hoy sí leo con calma lo que dejó R."*
5. **Eduardo pasa a tu cubículo** (visita) con el primer encargo. Así cumple lo que dijo ayer: "mañana me platicas con calma… por teléfono no".

## Misión por misión

Formato de cada misión: cómo te llega, qué se te pide (lo que sale en el pizarrón y en Tickets), qué tienes que hacer (cualquier solución correcta vale, se valida por resultado), diálogos, pistas de Eduardo (empujón → concepto → comando exacto), lo que se anota solo en la libreta y lo que cambia en el mundo.

---

### T2-M1 · La carpeta oculta — *Investigación* (~5 min)

- **Enseña:** `linux.nav.ls_largo` (`ls -l`, `-h`, `-la`). **Repasa:** `man`, `ls -a`, `cd`.
- **Te llega:** Eduardo en persona (visita por el pasillo, subtítulo con "Sistemas").
- **Datos que cambian con la semilla:** la hora a la que R. modificó `notas.txt` (entre 23:42 y 23:49 del viernes 23). El tamaño de `notas.txt` también cambia porque la nota lleva un dato de la partida.

**Diálogo (Eduardo, visita):**
> **Eduardo:** ¿Qué onda? Pasé antes de irme a piso. Ayer me dejaste picado: ¿Rebeca te dejó una carpeta escondida en tu home? No me enseñes nada; si alguien pregunta, yo ni vine.
>
> **Eduardo:** Antes de leerle nada, fíjate cuándo la tocó por última vez y cuánto pesa lo que dejó. El manual de ls tiene una opción que enseña los detalles de cada archivo. Ahorita regreso.

**Pendientes (pizarrón):**
1. "¿A qué hora modificó R. notas.txt por última vez?" → respuesta en la **libreta** (es investigación, D-17). Vale `23:47`, `11:47`, `Oct 23 23:47`… Si contestas la hora de otro archivo (la carpeta, `hola` o el `LEEME.txt`): *"Esa es la hora de otro archivo. Busca el renglón de notas.txt."*
2. "¿Cuánto pesa notas.txt?" → en bytes (vale `356`, `356 bytes`, `356B`). Si contestas `4.0K` o `4096`: *"Ese es el tamaño de la carpeta, no de la nota."*

**Qué tiene que hacer:** `man ls` (para encontrar `-l`), luego `ls -la ~/.r` o `cd ~/.r` + `ls -l`, o `ls -lh ~/.r/notas.txt`.

**Pistas de Eduardo:**
| Objetivo | 1 · empujón | 2 · concepto | 3 · comando |
|---|---|---|---|
| Hora | Lo de ayer, `ls -a`, nomás te enseña nombres. Para ver fechas hay que pedirle más detalles a ls. ¿Ya le preguntaste al manual? | La opción -l de ls da el formato largo: permisos, dueño, tamaño y fecha. Se junta con la de los ocultos: -la. | Teclea `ls -la ~/.r` y busca el renglón de notas.txt: la hora va antes del nombre. |
| Tamaño | En esa misma vista larga viene lo que pesa cada archivo. | El tamaño es la columna antes de la fecha. Con -h sale en K o M cuando es grande; uno chiquito sale en bytes. | Teclea `ls -lh ~/.r/notas.txt` y dime el número antes de la fecha. |

**Eventos:**
- Al contestar la hora → *pensamiento:* "Viernes 23 a las 23:47. Minutos antes de crearme la cuenta… y de irse para siempre."
- Al terminar → Eduardo regresa (visita con opciones):
  > **Eduardo:** Ya volví. ¿Qué tal lo de Rebeca?
  >
  > - *"Las escribió el viernes en la noche, antes de irse."* → **Eduardo:** Su última noche. Se quedó hasta tarde nomás para dejarte esto. Léelo con calma, pero sin hacer mucho ruido, ¿va?
  > - *"Nada raro, son notas viejas."* → **Eduardo:** Ajá. Si fueran nada, no las escondes con un punto. Léelas con calma, pero sin hacer mucho ruido, ¿va?

**Libreta (sola):** página de `ls` con `-l` y `-h` · Historia: *"R. modificó notas.txt el viernes 23 a las 23:47, unos minutos antes de irse."*

**Mundo:** sin archivos nuevos. Cambia el mundo base: `notas.txt` lleva la hora de la semilla y `.r/.llaves/` trae dos archivos (ver "Notas para turnos futuros").

---

### T2-M2 · Leer sin abrir todo — *Ticket* (~6 min)

- **Enseña:** `linux.files.ver_partes` (`head`, `tail`, `-n`; `less` según D-31). **Repasa:** `cat`.
- **Te llega:** Don Chuy en persona (visita, "Mantenimiento").
- **Datos que cambian:** el código de error del último renglón del log de la impresora (uno de `E-12`, `E-27`, `E-31`, `E-44`, `E-58`) y cuántos renglones tiene el log (250–450).

**Diálogo (Don Chuy, visita):**
> **Don Chuy:** Joven, ¿otra vez usted solito? La impresora de etiquetas de la Línea 2 dejó de imprimir, y sin etiqueta no sale ni una caja. Ya le di sus golpecitos y nada.
>
> **Don Chuy:** Lalo dice que esa máquina apunta todo en un archivo de su computadora, en «diagonal var, diagonal log». Es un mundo de renglones; nomás dígame qué dice el último, que de ahí agarramos.

**Pendientes:**
1. "Ticket de la Línea 2: ¿qué código de error trae el último renglón del log de la impresora?" → en **Tickets**. Vale `E-44` o `E44`. Si contestas un código que sí está en el log pero no es el último: *"Ese error sí salió, pero antes. Don Chuy quiere el más reciente: el de hasta abajo."*
2. "Notas de R.: ¿cómo se llama la primera parte?" → en la **libreta**. Vale `Lo que no cuadra` (con o sin "Parte 1:").

**Qué tiene que hacer:** `tail /var/log/impresora-l2.log` (o `tail -n 1`, o `cat` y subir todo, o `less` + `G` si existe); `head ~/.r/notas.txt` (o `head -n 4`, o `cat`).

**Pistas de Eduardo:**
| Objetivo | 1 · empujón | 2 · concepto | 3 · comando |
|---|---|---|---|
| Error | Ese log es larguísimo; con cat se te va todo de corrido. Lo que buscas está hasta abajo. | Hay un comando que enseña solo el final de un archivo: por omisión, los últimos diez renglones. Su gemelo enseña el principio. | Teclea `tail /var/log/impresora-l2.log` y dime el código del último renglón. |
| Parte 1 | Las notas de Rebeca están por partes y cada una empieza con su título. La primera está al principio, obvio. | Igual que con el final, hay un comando para ver solo los primeros renglones; con -n eliges cuántos. | Teclea `head -n 4 ~/.r/notas.txt`. |

**Eventos:**
- Al contestar el error → Don Chuy (sigue en tu cubículo): "E-44… eso es que no le llega señal. ¿Ve? Puro cable flojo, como dice la ingeniera. Ahorita le echo ojo." *(prepara el T5: la impresora y el cable)*
- Al terminar → *pensamiento* en dos globos: "«Lo que no cuadra: los números del turno nocturno salen perfectos. Demasiado perfectos.» Ya que estoy, la leo toda." / "«Parte 2: Alguien entra de noche. Siempre unos minutos antes de la medianoche.» ¿Entra a la planta… o al servidor?"

**Libreta:** páginas de `head` y `tail` · Historia: *"La impresora de la Línea 2 marcó E-44: no le llega señal. Don Chuy dice que es el cable."* y *"Notas de R., parte 2: «Alguien entra de noche», siempre minutos antes de la medianoche."*

**Mundo:** aparece `/var/log/impresora-l2.log` (generado con la semilla, formato moderno de rsyslog con fecha ISO 8601, como pide la política de vigencia).

---

### T2-M3 · Tu propia bitácora — *Ticket* (~5 min)

- **Enseña:** `linux.files.crear` (`mkdir`, `touch`) y `linux.shell.redireccion` (`echo`, `>`, `>>`).
- **Te llega:** llamada de Eduardo (suena el teléfono).

**Diálogo (Eduardo, llamada):**
> **Eduardo:** Oye, ¿y dónde estás apuntando lo que encuentras? Rebeca anotaba todo en el servidor, y por eso hoy sabemos algo de lo que vio.
>
> **Eduardo:** Hazte una bitácora: una carpeta bitacora en tu home y adentro un archivo hallazgos.txt, un hallazgo por renglón. Mínimo dos. Sin acentos en los nombres, que luego dan lata.

**Pendientes:**
1. "Crear la carpeta ~/bitacora"
2. "Escribir dos hallazgos en ~/bitacora/hallazgos.txt (uno por renglón)" — se revisa que el archivo tenga al menos dos renglones con texto. Lo que escribas es tuyo: no se compara el texto.

**Qué tiene que hacer:** `mkdir ~/bitacora` y luego `echo "…" > ~/bitacora/hallazgos.txt` y `echo "…" >> ~/bitacora/hallazgos.txt` (o `touch` primero y `>>` las dos veces). Si usas `>` dos veces, el archivo se queda con un solo renglón y el pendiente no se tacha: las pistas explican por qué.

**Pistas de Eduardo:**
| Objetivo | 1 · empujón | 2 · concepto | 3 · comando |
|---|---|---|---|
| Carpeta | Primero la carpeta. Hay un comando para crearlas; viene de «make directory». | mkdir y el nombre. Si estás en tu home, ahí la crea; si no, dale la ruta con ~/. | Teclea `mkdir ~/bitacora`. |
| Hallazgos | echo repite lo que le escribes. Con un signo de mayor que, en vez de enseñarlo, lo guarda en un archivo. | Ojo: un > reemplaza todo lo que tenía el archivo; dos >> lo agregan al final. El primero con uno, los demás con dos. | Teclea `echo "R. escribio sus notas antes de irse" > ~/bitacora/hallazgos.txt` y luego `echo "Alguien entra de noche" >> ~/bitacora/hallazgos.txt`. |

**Eventos:** al terminar → *pensamiento:* "Mi propia bitácora. Si R. lo hacía, yo también."

**Libreta:** páginas de `mkdir`, `touch` y `echo` (con `>` y `>>`) · Historia: *"Empecé mi bitácora en el servidor: ~/bitacora/hallazgos.txt."*

**Mundo:** lo crea el jugador (se guarda en la partida y sigue ahí los turnos siguientes).

---

### T2-M4 · Respaldo — *Investigación* (~7 min)

- **Enseña:** `linux.files.copiar_mover` (`cp`, `cp -r`, `mv`, `rm`, `rm -r`) y `linux.shell.globs` (`*`, `?`).
- **Te llega:** llamada de Eduardo.
- **Datos que cambian:** cuántos tickets de ayer hay en `~/tickets` (los del T1, `{{n_tickets}}`).

**Diálogo (Eduardo, llamada):**
> **Eduardo:** Última del día, lo prometo. Tus tickets de ayer siguen sueltos en tu carpeta; guárdalos en tickets/cerrados, que mañana te llegan más y luego no encuentras nada.
>
> **Eduardo:** Y otra cosa… ¿leíste hasta el final las notas de Rebeca? Si pidió una copia, yo que tú la hacía hoy. Ponle respaldo_r y déjala en tu home.

**Pendientes:**
1. "Ticket de Eduardo: guardar los tickets de ayer en ~/tickets/cerrados" — se tacha cuando en `~/tickets` ya solo queda la carpeta `cerrados` y adentro están todos los tickets.
2. "Respaldar la carpeta de R. completa en ~/respaldo_r" — se compara el árbol: mismos nombres y mismo contenido, **incluida** la carpeta oculta `.llaves`.

**Qué tiene que hacer:** `mkdir ~/tickets/cerrados` + `mv ~/tickets/T-* ~/tickets/cerrados/` (el comodín es la gracia: con 3–6 archivos, moverlos uno por uno también vale, pero la pista enseña `*`). Para el respaldo, `cp -r ~/.r ~/respaldo_r`. La trampa didáctica: `cp ~/.r/* ~/respaldo_r/` **no** copia `.llaves` (el `*` no agarra lo que empieza con punto, y sin `-r` cp se salta las carpetas) → el pendiente no se tacha y la pista lo explica. Si `respaldo_r` ya existía, `cp -r` crea `respaldo_r/.r` adentro: la pista enseña a borrarla con `rm -r` y volver a copiar.

**Pistas de Eduardo:**
| Objetivo | 1 · empujón | 2 · concepto | 3 · comando |
|---|---|---|---|
| Tickets | Son varios archivos y todos empiezan igual. No los muevas de uno en uno: para eso están los comodines. | mv mueve archivos. El asterisco vale por "lo que sea": T-* son todos los que empiezan con T-. Primero crea la carpeta. | Teclea `mkdir ~/tickets/cerrados` y luego `mv ~/tickets/T-* ~/tickets/cerrados/`. |
| Respaldo | Una copia tiene que llevar todo, hasta lo que no se ve. | cp copia; para una carpeta con todo adentro necesita -r. El * no agarra lo que empieza con punto. Si te equivocas, rm -r borra tu copia y empiezas de nuevo. | Teclea `cp -r ~/.r ~/respaldo_r` y revisa con `ls -la ~/respaldo_r`. |

**Eventos:**
- Al terminar el respaldo → bandera `respaldo_r` (la usa el epílogo) y *pensamiento:* "Listo: la copia de .r/ está a salvo en mi carpeta, hasta la de .llaves… ¿llaves de qué?"
- Al terminar la misión → llamada de Eduardo (cierre del día):
  > **Eduardo:** ¿Ya vas de salida? Mañana es viernes de Halloween y media planta viene disfrazada. Tú vente normal, que el disfraz de sistemas es la cara de desvelado.
  >
  > **Eduardo:** Buen turno. Y lo de Rebeca… guárdatelo, ¿va? Ni en el comedor.
- Al checar salida (si apruebas D-33 o ya existe el T3) → *pensamiento:* "¿Quién más sabe que existe .r/?"

**Libreta:** páginas de `cp`, `mv` y `rm` (con los comodines) · Historia: *"Hice una copia de .r/ en ~/respaldo_r, con todo y .llaves. R. pidió la copia por si la sacaban."*

**Mundo:** lo crea el jugador. El respaldo es **la evidencia del resto del juego**: el T3 borra `.r/` y lo que sigue sale de tu copia.

---

## Favores

| Favor | Estado | Qué pide |
|---|---|---|
| **T1-F1** · Los lentes de Don Chuy | Existe. Si no lo hiciste en el T1, sigue en el pizarrón (los favores no caducan; ya funciona) | Piezas de la Línea 1 (`cd` + `cat`) |
| **T2-F1** · Los menús del comedor | Del currículo; llega **al inicio del T3** (post-it del Comedor), porque repasa lo de T2-M4 | Ordenar los menús de la semana en una carpeta y renombrar el del jueves (`mkdir`, `mv`, `*`) |
| **T2-F2** · La ronda de la caseta *(propuesta, D-32)* | Nuevo; llega con T2-M3 por llamada de Vigilancia | "Joven, ¿me hace un paro? El de la mañana dejó la bitácora de rondas en el servidor y no sé a qué hora fue la última." → `tail` de `/srv/caseta/rondas.txt` + `ls -l` para ver cuándo la actualizaron. Repasa `ver_partes` y `ls_largo`. Recompensa: un adorno (linterna de mano en el escritorio, D-16) |

## Teléfono, visitas y ambiente del día

Conversaciones nuevas para `content/llamadas/` (solo en el turno 2; nunca dan respuestas):

- **Eduardo** (platicar): "Hoy ando con la impresora de la Línea 2 otra vez. Esa máquina y yo ya somos compadres." · Si ya hiciste el respaldo: "Hiciste bien con la copia. Rebeca decía que lo que no tiene respaldo no existe."
- **Don Chuy:** "Anoche, a las doce menos un minuto, pitó otra vez la estación de fuga de la Línea 3. Nadie la toca y se calla sola. Como mi suegra." *(prepara el T3)*
- **Karla:** "Hoy no puedo, joven; tengo auditoría de lotes con el licenciado. Si es de un ticket, déjamelo por escrito."
- **Comedor:** "Mañana hay pan de calabaza por Halloween. ¿Vienes disfrazado? Al que venga disfrazado le toca doble."
- **Vigilancia:** "Usted es el nuevo de sistemas, ¿no? Aquí en la noche no pasa nada… bueno, casi nada."
- **Lic. Treviño:** "¡Nuestro nuevo talento! ¿Ya te sientes en familia? Aquí en Ocotillo somos una familia. Cualquier cosa, mi puerta está abierta… por correo."

Ambiente: la oficina viva de siempre (gente que pasa, sonidos lejanos escasos). La luz pasa de tarde a noche con el reloj de juego.

## Cómo se presenta todo (interfaz)

- **Tickets:** los pendientes que se contestan "en Tickets" (M2 error, M4 tickets) aparecen como tickets de Supervisión Línea 2 y de Eduardo; los que dicen "libreta" se contestan en la libreta (D-17).
- **Pizarrón:** un renglón por pendiente; el plumón lo tacha al cumplirlo. Post-its de favores.
- **Libreta:** en Comandos aparecen las páginas nuevas al terminar cada misión; en Historia, los hallazgos; en Pistas, lo que te dicte Eduardo.
- **Calendario:** al terminar, el 29 recibe sus estrellas (promedio de las 4 misiones) y, si hiciste favores, sus palomitas. Puedes abrir el resumen del 28 y del 29.

## Trabajo técnico para construirlo (lo hago yo)

1. **Variables en fechas del mundo** (`mtime` del mundo base y `modificado` de los parches con `{{variable}}`): para que la hora de `notas.txt` cambie con la semilla.
2. **Generador `log_impresora`** (con semilla): 250–450 renglones en formato rsyslog moderno; el último con el error de la partida.
3. **Predicado `salida_de`**: evalúa un comando en un mundo aparte y compara su salida (como `estado_db` para SQL). Sirve para "en ~/tickets solo queda cerrados" y para futuros turnos.
4. **`less`** según lo que decidas en D-31 (con su página de `man`, de libreta y goldens contra Debian).
5. **Mundo base:** `.r/.llaves/id_ed25519` (640, legible por el grupo `sistemas`) e `id_ed25519.pub` (644), ficticias (ver abajo); `notas.txt` con la hora de la semilla y un dato de la partida en el texto (p. ej. cuántas noches lo vio R.), para que su tamaño también cambie.
6. **Contenido:** 4 misiones + favor(es) + llamadas del T2 + páginas de libreta + diccionario de ortografía.
7. **Revisión:** harness con 25 semillas, `revisor-curricular`, `disenador-narrativo`, `verificador-fidelidad` (`less`, `cp`), `playtester-novato` en T1→T2 completo.
8. **Pruebas e2e:** "T1 completo → Checar salida → T2" (la prueba ya está escrita y probada con un T2 de juguete) y "T2 completo"; capturas nuevas con `[capturas]`.

## Notas para turnos futuros (decisiones que este turno amarra)

- **El respaldo es la evidencia.** T3-M4 borra `.r/`; desde ahí todo sale de `~/respaldo_r`. Si el jugador borra su respaldo entre el T2 y el T3, el T3 necesita un plan B (p. ej. Eduardo "también hizo una copia"). Se resuelve al diseñar el T3.
- **La llave de R.** El T10 dice "la llave de R. en tu respaldo abre `mantto-delta`". Por eso la llave tiene que existir **desde ahora** en `.r/.llaves/` y ser copiable (640, grupo `sistemas`). En el T10, `ssh` la rechaza por tener permisos abiertos ("UNPROTECTED PRIVATE KEY FILE"): ahí se repasa `chmod 600` del T7. Hoy solo despierta la curiosidad ("¿llaves de qué?").
- **La impresora y el cable** del LEEME preparan el T5 (Don Chuy reconecta el cable).
- **La alarma de las 23:59** se menciona como rumor (Don Chuy) y prepara el T3.

## Decisiones para ti

| ID | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| **D-31** | ¿Cómo enseñamos `less` (y cómo se ve `man`)? `04-mecanicas.md` ya dice que ambos abren un visor dentro del monitor, pero hoy `man` imprime todo de corrido y `less` no existe. | **A.** Visor paginado en el monitor para `less` y `man`, como en Linux real (espacio/b o flechas para moverte, `/texto` para buscar, `q` para salir); te mando capturas del visor antes de cerrarlo. **B.** `less` sin visor (imprime todo, desviación documentada). **C.** No enseñar `less` en el T2; entra con `grep` en el T3. | **A**: es lo que la gente usa a diario y `man` en Linux real abre así; el T1 ya jugado no cambia de reglas, solo de cómo se ve el manual. |
| **D-32** | ¿El T2 lleva un favor propio? El del currículo (T2-F1, menús del comedor) llega hasta el inicio del T3. | **A.** Agregar T2-F2 "La ronda de la caseta" (Vigilancia, `tail` + `ls -l`) desde T2-M3. **B.** Solo el del currículo. | **A**: cada turno trae "4 misiones + 1 favor" y repasa lo recién aprendido. |
| **D-33** | ¿Qué ve quien termina el último turno publicado? Hoy, en producción, al terminar el T1 no pasa nada (no aparece "Checar salida"). | **A.** "Checar salida" → pantalla negra "Continuará… Tu siguiente turno llega pronto"; la partida queda guardada para seguir cuando salga el turno nuevo. **B.** Como hoy. | **A**: cerrar el día se siente bien y deja claro que no es un error. |
| **D-34** | ¿Quién te trae la primera misión del día? | **A.** Eduardo en persona (visita), como prometió ayer. **B.** Llamada. | **A**: da continuidad a "por teléfono no, que hasta las paredes oyen". |

Cuando contestes, actualizo este documento, `02-trama.md` (línea del T2), `03-curriculo.md` (favores) y `decisiones-abiertas.md`, y empiezo a construir.
