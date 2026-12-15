# Backlog

Formato: **Hacer**, **Listo cuando** (criterio observable), **Verificar** (comando o revisión). Estados: `pendiente`, `en-progreso`, `hecha (fecha)`, `bloqueada (motivo)`. `/siguiente-tarea` toma la primera `pendiente` con dependencias `hecha`. Una tarea = un commit `F#-##: …` en `develop`.

F0–F2 detalladas; F3+ se detallan al iniciar la fase.

---

## F0 — Base del proyecto

### F0-01 · Plan y harness inicial · `hecha (2026-11-07)`

### F0-02 · Instalar skills recomendadas · `pendiente` (usuario)
- **Hacer:** instalar el set "Tier 1" de `docs/skills.md` en tu Claude Code local; autorizar Context7 en los conectores de claude.ai.
- **Listo cuando:** `/plugin list` muestra superpowers; Context7 responde.

### F0-03 · Replanteo: escritorio 3D, calendario, compañero de pistas, libreta, código, aleatorización, seguridad, Railway · `hecha (2026-11-24)`
- Docs, ADR, decisiones y harness actualizados a las respuestas del usuario.

### F0-04 · Scaffold del proyecto · `hecha (2026-11-24)`
- **Hacer:** Vite + React + TS strict; three.js + @react-three/fiber + drei; Zustand; Zod; Biome; Vitest; Playwright (versión igual a la preinstalada) con proyectos `desktop-1080` y `desktop-720`; servidor Fastify mínimo (`/healthz`, estáticos, helmet); `shared/`; scripts `dev typecheck lint test validate:content play e2e build size start` (los no implementados imprimen "no implementado: <tarea>" y salen con código 1); estructura de `05-arquitectura.md`.
- **Listo cuando:** `npm run typecheck && npm run lint && npm run test && npm run build` pasan; `npm start` sirve el build y `/healthz`; un e2e de humo abre la página con WebGL.
- **Verificar:** `/verificar`.

### F0-05 · CI · `hecha (2026-11-24)` *(verde confirmado en el primer push)*
- **Hacer:** GitHub Actions según `07-calidad-harness.md` §CI (sin el job `goldens`, que llega en F1-05); `npm audit`; CodeQL; Dependabot.
- **Listo cuando:** el push a `develop` muestra todos los checks en verde.

### F0-06 · Despliegue en Railway · `hecha (2026-11-25)` *(https://rastro-en-el-log.up.railway.app; verificado: /healthz, cabeceras de seguridad, assets con caché inmutable y gzip, 404 uniforme, X-Forwarded-For falsificado ignorado. En los logs de Railway `remoteAddress` es la IP pública real y una IP falsificada en `X-Forwarded-For` no cambia nada: `TRUST_PROXY_HOPS=1` es correcto. Postgres sin proxy TCP público; despliega `main` esperando al CI; imagen base fijada por digest)* · depende: F0-04
- **Hacer:** `Dockerfile` multi-etapa (usuario no root), `.dockerignore`, servidor escuchando en `PORT`; guía en `docs/despliegue.md` (crear proyecto, servicio desde el repo con rama `main`, PostgreSQL, variables, healthcheck `/healthz`, "esperar a CI").
- **Listo cuando:** el usuario despliega `main` y `/healthz` responde 200 en la URL de Railway.
- **Verificar:** usuario + `curl -I` a la URL (cabeceras de seguridad presentes).

### F0-07 · Spike: escena 3D del cubículo + 3 estilos visuales · `hecha (2026-11-24)` *(el usuario eligió el estilo C, D-08)* · depende: F0-04
- **Hacer:** cubículo en graybox (escritorio, monitor, teclado, teléfono, libreta, pizarrón, calendario, post-its, lonchera, taza, adornos, mamparas, algo de oficina al fondo); cámara que sigue al cursor; resaltado al pasar el cursor; acercarse/alejarse del monitor con una terminal DOM de prueba; tres estilos (A/B/C de `direccion-arte.md`) conmutables con `?estilo=`; modo `?test=1`.
- **Listo cuando:** capturas de Playwright de los 3 estilos (vista general, mirando a los lados, monitor acercado) enviadas al usuario.
- **Verificar:** `/revision-visual`; el usuario elige estilo (D-08).

### F0-08 · Endurecimiento tras la auditoría de seguridad (2026-11-24) · `hecha (2026-11-24)` · depende: F0-04
- **Hacer:** respuesta uniforme con cabeceras para URL malformada; los 404 gastan límite; contador aparte para `/assets/`; validar `PORT` y `TRUST_PROXY_HOPS`; log con ruta declarada en vez de URL; dependencias del cliente a desarrollo; imagen `trixie` con código de root; Dependabot para Docker; Actions por SHA; `npm ci --ignore-scripts`; job `imagen` en CI; CodeQL solo con repo público; prueba de IP real documentada en `docs/despliegue.md`.
- **Pendiente fuera de esta tarea:** fijar imágenes por digest y comprobar `TRUST_PROXY_HOPS` en el primer despliegue (F0-06); escaneo de secretos de GitHub (lo activa el usuario si su plan lo permite); IPv6 agrupadas por /64 y no reenviar mensajes de Zod (F4).
- **Verificar:** `tests/server/app.test.ts`; job `imagen` en verde.

### F0-09 · Nombre, licencias y repositorio público · `hecha (2026-11-24)`
- **Hacer:** título "Rastro en el Log" (D-05) en README, `CLAUDE.md`, `index.html`, `package.json` y agentes (la planta de la historia sigue siendo Industrias Ocotillo, Planta 7); `LICENSE` (MIT, código) y `content/LICENSE.md` (CC BY-NC 4.0, contenido y docs) según D-06; CodeQL sube resultados a Security ahora que el repo es público.
- **Pendiente del usuario:** borrar la rama remota `claude/sql-linux-game-planning-e1w7ge` (el proxy de la sesión no permite borrar ramas) y confirmar en Settings que el escaneo de secretos y la protección de push están activos.

---

## F1 — Motor: shell, VFS, clasificador, comandos T1–T3

### F1-01 · VFS · `hecha (2026-11-24)` *(clon profundo para restaurar; la capa de diferencias para guardar pasa a F2-04)*
- **Hacer:** árbol en memoria, rutas absolutas/relativas, `..`, `~`, metadatos, permisos por usuario, capa de diferencias.
- **Listo cuando:** tests de rutas, permisos (r/w/x), diferencias y restauración.

### F1-02 · Reloj de juego, RNG y variables de partida · `hecha (2026-11-24)` *(generadores entero, ip, hora, elegir, clave; plantillas `{{var}}`)*
- **Hacer:** `clock.ts`; PRNG con semilla y sub-semillas; generadores de variables (`entero`, `ip`, `hora`, `elegir`); plantillas `{{var}}`.
- **Listo cuando:** misma semilla → mismas variables; semillas distintas → distribución dentro de rangos (test de 10 000 semillas).

### F1-03 · Lexer y parser · `hecha (2026-11-24)`
- **Hacer:** tokens, comillas, escapes, operadores `| > >> < 2> 2>&1 && || ;` → AST; detección de sintaxis avanzada (`$(`, backticks, heredoc, `&`).
- **Listo cuando:** tabla de ≥ 40 casos, incluidos errores de sintaxis con el mensaje real de bash.

### F1-04 · Clasificador de entrada (globo de pensamiento) · `hecha (2026-11-24)` *(67 casos; crece con cada comando)*
- **Hacer:** `classify()` con superficie, lista de comandos reales de Linux, patrones peligrosos, límites; frases variadas por caso.
- **Listo cuando:** tabla de ≥ 100 entradas clasificadas correctamente.

### F1-05 · Expansión, ejecutor y job de goldens · `hecha (2026-11-24)`
- **Hacer:** `~`, `$VAR`, `$?`, globs; tuberías; redirecciones; códigos de salida; historial. Script `scripts/capture-goldens.sh` + job de CI en `debian:stable`.
- **Listo cuando:** `echo hola > a && cat a | wc -c` produce `5`; el job de goldens corre en CI.

### F1-06 · Comandos T1 · `hecha (2026-11-24)` *(pwd ls cd cat echo man clear history exit; 38 goldens idénticos al sistema real)*
- **Hacer:** `pwd ls cd cat man clear history exit` (+ `echo`) con la superficie; goldens; entradas de libreta.
- **Listo cuando:** goldens verdes; `verificador-fidelidad` sin desviaciones no documentadas.

### F1-07 · Comandos T2 · `hecha (2026-11-24)` *(head tail mkdir touch cp mv rm; 36 goldens; `less` pasa a F3 por ser visor)*
- `echo head tail less mkdir touch cp mv rm` (+ `ls -l -h`).

### F1-08 · Comandos T3 · `hecha (2026-11-24)` *(grep wc sort uniq cut; 53 goldens; grep -r recorre en orden alfabético: desviación documentada)*
- `grep wc sort uniq cut`.

### F1-09 · Glosas, "quisiste decir", Windows y obsoletos · `hecha (2026-11-24)` *(Windows → globo con el equivalente; net-tools → command not found + herramienta moderna; dedazos con transposición)*
- **Listo cuando:** tests de 30 errores típicos de novato con su glosa (incluye `ifconfig`, `netstat`, `dir`, `cls`).

### F1-10 · Autocompletado · `hecha (2026-11-24)` *(comandos y rutas, `~`, ocultos con prefijo `.`, doble Tab lista opciones)*

### F1-12 · Correcciones de fidelidad halladas al verificar la libreta · `hecha (2026-11-24)` · depende: F2-10
- **Hacer:** páginas de `man` en español para todos los comandos del motor (hoy faltan head, tail, mkdir, touch, cp, mv, rm, grep, wc, sort, uniq, cut y exit, y responden "No manual entry"); `cp`/`mv` con destino `carpeta/` inexistente dan el error real ("Not a directory") en vez de crear un archivo; `!N` (expansión del historial) da el globo de pensamiento en vez de "command not found"; `sort -k N,M` se implementa (hoy se trata como `-k N`). Goldens nuevos para cp, mv y sort.
- **Listo cuando:** prueba que `man <cmd>` existe para cada comando; goldens nuevos en verde en el job `debian:stable`.

### F1-13 · `cp -r` deja las carpetas copiadas con el modo de origen · `hecha (2026-11-30)` *(como GNU cp sin -p: modo de origen menos la umask, puesto al final para poder copiar adentro; golden `cp/directorio-r-modos` capturado en el sistema real: `.llaves` 750 → `drwxr-x---`. Lo necesita el respaldo de `.r/` del T2)*

### F1-11 · `npm run play --exec` · `hecha (2026-11-24)` *(también shell interactivo y por stdin sobre el mundo base; `--mision` en F2-06)*

---

## F2 — Runtime de misiones + harness de contenido + T1 headless

### F2-01 · Esquemas (misión, favor, personajes, contactos, currículo, partida) · `hecha (2026-11-24)` *(misión/favor, `content/curriculo.yaml` con 65 conceptos y la superficie, `content/personajes.yaml` con contactos y paciencia, partida en `shared/`)*
- **Listo cuando:** `docs/ejemplos/mision-ejemplo.yaml` valida; errores legibles con ruta del campo.

### F2-02 · Pipeline de contenido (YAML → JSON por turno) · `hecha (2026-11-24)` *(el cargador del cliente con `import.meta.glob` llega en F2-07 junto con su primer consumidor)*
- **Hacer:** `npm run build:content` (parte de `build` y `dev`): lee `content/misiones/turno-NN/*.yaml`, valida con Zod, revisa ids únicos y que carpeta, `turno`, `orden` e id coincidan, y escribe `.generated/contenido/turno-NN.json` (misiones y favores ordenados) y `comun.json` (personajes). El tiempo extra va en `turno-te`, entre T8 y T9.
- **Listo cuando:** con cualquier error no genera nada y sale con 1; la salida no depende del orden de los archivos.
- **Verificar:** `tests/content/compilar.test.ts`.

### F2-03 · Predicados, `esperado_de`, eventos, pistas, estrellas · `hecha (2026-11-24)` *(runtime `MisionEnCurso`: parches con variables y generadores, eventos al_iniciar/al_cumplir/al_completar, pistas por nivel, estrellas D-09)*

### F2-04 · Guardado local, formato versionado y restaurar misión · `hecha (2026-11-24)` *(diferencias del mundo, guardar/cargar, restaurar; `shared/partida.ts` con esquema estricto, migraciones y límite de 64 KB; la escritura en IndexedDB va con la UI en F4)*

### F2-05 · Harness de contenido C1–C18 con semillas · `hecha (2026-11-24)` *(C1–C11, C13, C15–C18; C12 y C14 pasan a F2-09)*
- **Listo cuando:** un fixture por regla la dispara; el ejemplo pasa con 25 semillas.

### F2-10 · Páginas de libreta de los comandos implementados · `hecha (2026-11-24)` *(revisadas por `verificador-fidelidad`; las fallas del motor que encontró pasan a F1-12)* · depende: F1-06
- **Hacer:** `content/libreta/comandos/<comando>.md` para cada comando simulado (CLAUDE.md §Reglas de código): explicación corta, ejemplo y "En tu Linux real…"; prueba que falla si un comando de `src/engine/commands/` no tiene página.
- **Listo cuando:** la prueba pasa con todos los comandos actuales; `revisor-curricular` sin bloqueantes.

### F2-09 · Reglas C12 (finales alcanzables) y C14 (ortografía) · `parcial (2026-11-27)` *(C14 hecha: `scripts/lib/ortografia.ts` con `cspell-lib` y el español de cspell (ADR-021) más `content/diccionario.txt`; revisa los textos visibles de misiones, llamadas y páginas de la libreta y sale como aviso en `validate:content`; prueba con un fixture con falta. C12 sigue bloqueada hasta que exista contenido del Turno 13)* · depende: F2-05
- **Hacer:** C12 cuando exista contenido del Turno 13 (hoy no hay finales que revisar); C14 con `cspell` y diccionario es-MX del proyecto (dependencia nueva con ADR) al empezar a escribir contenido real (F2-08).
- **Listo cuando:** un fixture con un final inalcanzable y otro con una falta de ortografía disparan su regla.

### F2-06 · `npm run play --mision` (interactivo, `--solucion`, `--sesion/--cmd`) · `hecha (2026-11-24)` · depende: F2-03, F1-11
- **Hacer:** jugar una misión sobre el mundo base sin interfaz: briefing con nombres, pizarrón, comandos, `?pista`, `?responder`, `?pendientes`, efectos (llamadas, visitas, `wall`) y estrellas; `--solucion` corre la solución de referencia; `--sesion/--cmd` da un paso por llamada para agentes. Calendario de turnos en el motor (`inicioTurno`). El guardado de misión conserva los archivos leídos (objetivos de varias lecturas).
- **Verificar:** `tests/content/jugar.test.ts`, `tests/engine/calendario.test.ts`, `tests/engine/runtime.test.ts`.

### F2-07 · Mundo base de T1 con variables · `hecha (2026-11-24)` *(el post-it de la escena aún muestra una contraseña fija; pasa a `{{contrasena_becario}}` con los post-its en F4)*
- **Hacer:** `content/mundo/variables.yaml` (variables de partida) y `content/mundo/hosts/srv-sistemas.yaml` (usuarios, grupos y archivos al iniciar T1); `MundoEsquema` (Zod) y `crearShellBase(mundo, semilla, sesión)` en el motor; el harness, `npm run play` y la terminal del juego usan ese mundo (se retira `mundoDemo.ts`); `comun.json` lleva el mundo; C10 revisa que `host_inicial` y `usuario_inicial` existan.
- **Listo cuando:** el ejemplo pasa el harness sobre el mundo real; las variables se resuelven con 25 semillas; la terminal del juego muestra el mundo del contenido.
- **Verificar:** `tests/engine/mundo-base.test.ts`, `tests/content/mundo.test.ts`, e2e de la terminal.

### F2-08 · Misiones T1-M1 a T1-M4 + favor T1-F1 · `hecha (2026-11-24)` · depende: F2-05, F2-07, F1-06
- **Hecho:** cinco misiones en `content/misiones/turno-01/`, en verde con 25 semillas (aviso C17 en T1-M4, justificado). Revisadas por `revisor-curricular`, `disenador-narrativo` y `playtester-novato`; se aplicaron sus hallazgos. Motor: generadores en el mundo base (`bandeja_t1`), `esperado` con variables, `{{esperado}}` en `acepta_tambien`, `comentarios` para respuestas equivocadas comunes, glosas para errores de novato (`cd..`, una carpeta o un archivo como comando, frases en español) y aviso del prompt en el primer `cd`.
- **Listo cuando:** harness verde; revisores sin bloqueantes; `playtester-novato` completa T1.

---

## F3 — Escena del cubículo con T1 jugable · `cerrada (2026-11-25)` *(revisión visual aprobada por el usuario; en producción con a6b1024)*

Salida de la fase: se puede jugar T1 completo en el navegador desde el escritorio 3D (estilo C); revisión visual aprobada por el usuario. Las pistas por teléfono, la libreta y el código de partida llegan en F4. Las tareas marcadas **(consultar)** llevan decisiones de estética: se proponen 2–3 opciones con capturas antes de cerrarlas.

### F3-01 · Orquestador del turno (`src/game`, sin DOM) · `hecha (2026-11-24)` · depende: F2-02, F2-06, F2-08
- **Hacer:** cargar `turno-NN.json` y `comun.json`; un solo mundo por partida (semilla) que persiste entre misiones; avanzar misiones en orden; favores disponibles según `disponible_desde`; cola de efectos (diálogos, llamadas, visitas, flags) para la interfaz; respuestas por objetivo.
- **Listo cuando:** pruebas unitarias juegan T1 completo con la solución de cada misión, encadenadas sobre el mismo mundo, con 25 semillas.

### F3-02 · Terminal conectada a la misión en curso · `hecha (2026-11-24)` *(responder va por un gancho de prueba hasta la app Tickets, F3-03)* · depende: F3-01
- **Hacer:** la terminal del monitor ejecuta a través de la misión en curso; al cumplirse un objetivo se notifica a la interfaz.
- **Listo cuando:** e2e: en T1-M1, `pwd` + respuesta cumplen el objetivo y avanza a T1-M2.

### F3-03 · App Tickets en el monitor (consultar) · `hecha (2026-11-25)` *(D-21: mesa de ayuda corporativa)* · depende: F3-01
- **Hacer:** lista de tickets de la misión y campo para teclear la respuesta (sin pegar, D-17); retroalimentación de correcto/incorrecto con el `comentario` de la respuesta cuando lo hay. La app **no** lista los archivos de `~/tickets` ni muestra el folio o quién pide el ticket de Karla (T1-M1 y T1-M2 se resuelven con la terminal).
- **Listo cuando:** e2e responde los tickets de T1; capturas aprobadas por el usuario.

### F3-04 · Pizarrón con los pendientes del turno · `hecha (2026-11-24)` *(el brillo de la lámpara en el pizarrón se corrigió en F3-06)* · depende: F3-01
- **Hacer:** textura del pizarrón generada con los pendientes de la misión y del turno; tachado al cumplirse.
- **Listo cuando:** captura del pizarrón antes y después de cumplir un objetivo.

### F3-05 · Diálogos: briefing, llamadas y visitas en globos (consultar) · `hecha (2026-11-25)` *(D-22: llamadas en tarjeta, lo demás en subtítulo con departamento; varios globos por evento y el efecto `pensamiento` pasan a F4)* · depende: F3-01
- **Hacer:** capa DOM de diálogo con nombre del personaje, avance con clic o Enter, accesible por teclado; muestra el briefing y los efectos de la cola. Ampliar el esquema de efectos con varios globos por evento y un efecto `pensamiento` del protagonista (pedido de la revisión narrativa de T1).
- **Listo cuando:** e2e recorre el briefing de T1-M1; capturas aprobadas.

### F3-06 · Escena en estilo C definitiva · `hecha (2026-11-25)` *(solo estilo C, también por omisión en producción; ventana al fondo sobre las mamparas con la planta y la sierra: tarde → atardecer (18:20) → noche con luces; luz de la ventana, reflejos y luz de oficina por hora; reloj de pared con la hora del juego; lámpara como foco hacia el escritorio (sin brillo en el pizarrón); bordes redondeados en objetos pequeños; 111 draw calls. El reloj avanza 15 s por comando y al cerrar cada misión principal; medir en Iris Xe/UHD 620 queda para F9)* · depende: F0-07
- **Hacer:** materiales, luces y formas del estilo C según `direccion-arte.md`; ventana que cambia de tarde a noche con el reloj de juego; se retiran los estilos A y B; presupuesto de 150 draw calls.
- **Listo cuando:** capturas de referencia nuevas sin regresiones de encuadre; presupuesto cumplido.

### F3-07 · Menú sobre la escena (consultar) · `hecha (2026-11-25)` *(D-23: gafete; "Checar entrada" se activa con el código de partida en F4)* · depende: F3-06
- **Hacer:** Nueva partida, Continuar (el código llega en F4), Ajustes, Créditos; sobre la escena desenfocada.
- **Listo cuando:** e2e de nueva partida hasta T1-M1; capturas aprobadas.

### F3-08 · Ajustes básicos · `hecha (2026-11-25)` · depende: F3-07
- **Hacer:** reducir movimiento, tamaño de letra de la terminal, contraste alto; se guardan en el navegador.
- **Listo cuando:** e2e cambia cada ajuste y se conserva al recargar.

### F3-09 · Capturas de referencia (`toHaveScreenshot`) · `hecha (2026-11-25)` *(15 vistas a 1280×720 generadas y comparadas solo en CI, en el contenedor de Playwright fijado por digest; `[capturas]` en el último commit las regenera y un job sin dependencias las sube validadas. Para que las capturas fueran rápidas y estables, la escena se dibuja a demanda (ADR-018). El calendario ya encierra el día del turno (28 de oct en T1) y no trae estrellas de relleno)* · depende: F3-06
- **Hacer:** vistas de `07-calidad-harness.md` §5 con tolerancias; CI las compara.
- **Listo cuando:** CI en verde con las referencias aprobadas.

---

## F4 — Sistemas del escritorio + partidas en el servidor + Turno 0 → v0.1

Salida de la fase: T0–T1 jugables de punta a punta; continuar con el código en otra computadora; playtest ronda 1; release interno v0.1 en Railway. Toda animación por cuadro pide sus cuadros con `invalidate` (ADR-018). Las tareas **(consultar)** llevan decisiones de estética o funcionalidad: se proponen 2–3 opciones con capturas antes de cerrarlas.

### F4-01 · Teléfono: vista con directorio y teclado numérico (consultar) · `hecha (2026-11-26)` *(D-28 = A: aparato oscuro con pantallita verde y teclas con letras, y el directorio impreso pegado con cinta, que sale de `personajes.yaml` igual que la hoja de la mampara; la escena se oscurece un poco; marcar con teclas o clic, ocupado y no existe; la llamada en la tarjeta de D-22 con "Colgar"; Esc cuelga; e2e con teclado y con clic; capturas `telefono-marcando` y `telefono-llamada`)* · depende: F3-06
- **Hacer:** capa DOM al acercarse al teléfono: pantallita, teclado numérico (clic o teclas), directorio de extensiones de `02-trama.md`; marcar una extensión inicia la llamada; colgar con Esc.
- **Listo cuando:** e2e marca 214 con teclado y con clic; capturas aprobadas.

### F4-02 · Llamadas salientes y paciencia por turno · `hecha (2026-11-26)` *(`content/llamadas/<contacto>.yaml` para los 7 contactos con esquema Zod (`src/engine/llamadas.ts`) y regla C19 del harness en build y validate; elegir conversación por turno/bandera sin repetir; paciencia por contacto guardada en la partida (`llamadas`, opcional para guardados viejos); Gerencia con paciencia 1; opciones de respuesta en la tarjeta (clic o 1–3) que pueden dejar bandera; "no contesta" como pensamiento; llamada contestada = 2 min de reloj y bandera `llamo_<contacto>`)* · depende: F4-01
- **Hacer:** contenido `content/llamadas/` (por contacto: charla, rumores, avisos, "ponte a trabajar", no contesta) con esquema Zod y harness; paciencia por contacto y turno (Gerencia al doble); diálogos en tarjeta de llamada (D-22) con opciones de respuesta.
- **Listo cuando:** pruebas de paciencia (1–2 charla, 3 aviso, 4+ no contesta) y e2e de una llamada con opción de respuesta.

### F4-03 · Pistas de Eduardo por teléfono · `hecha (2026-11-26)` *(con pendientes, Eduardo contesta "¿Qué ocupas?" con "Necesito una pista" / "Nomás quería platicar"; con varios pendientes se elige el del pizarrón; empujón → concepto → comando exacto vía `Jornada.pista`, y después repite el comando sin cambiar estrellas; no gasta paciencia; las pistas se guardan en la partida (`pistas`) para la libreta; tres comandos con error o tres respuestas equivocadas seguidas → pensamiento. El e2e revisa las pistas anotadas por el gancho de pruebas; verlas en la libreta llega con F4-05)* · depende: F4-02
- **Hacer:** "Necesito una pista" en la llamada a Eduardo; elige el pendiente si hay varios; empujón → concepto → comando exacto (uno por llamada, `MisionEnCurso.pista`); no gasta paciencia (D-14); se anota en la libreta (Pistas); 3 fallos seguidos del mismo objetivo → pensamiento "Igual y le marco a Eduardo…"; las estrellas lo reflejan.
- **Listo cuando:** e2e pide las tres pistas de T1-M1 y las ve en la libreta; prueba de que no gasta paciencia.

### F4-04 · Llamadas entrantes y buzón · `hecha (2026-11-26)` *(las líneas seguidas en tarjeta de una persona forman una llamada que suena (`conTimbre`); tarjeta "Llamada entrante" con subtítulo del timbre; contestar con Enter, botón o clic en el teléfono 3D; el teléfono vibra y parpadea pidiendo cuadros solo mientras suena, quieto con "reducir movimiento" (y la animación de la tarjeta se apaga con `data-movimiento`); a los 20 s se va al buzón (luz roja), lo demás sigue; "Buzón (n)" en la vista del teléfono; buzón guardado en la partida; e2e contestada y perdida; capturas `llamada-entrante` y `llamada`)* · depende: F4-02
- **Hacer:** efecto `llamada` del motor hace sonar el teléfono (vibra y parpadea, con `invalidate`); contestar con clic o tecla; sin contestar → luz de buzón y mensaje para después. Respeta "reducir movimiento".
- **Listo cuando:** e2e de una llamada entrante contestada y otra perdida que queda en el buzón.

### F4-05 · Libreta: pestañas Historia, Comandos, Pistas y Mis notas (consultar) · `hecha (2026-11-27)` *(D-29 = B, libreta abierta a dos páginas, con Patrick Hand; apuntes de misiones terminadas (`Jornada.libreta`) con variables; páginas de comandos de `content/libreta/comandos/` con markdown mínimo sin HTML; pistas de Eduardo; Mis notas sin pegar, 200 × 500, guardadas con la partida; nada se selecciona ni copia; animación de escritura que respeta "reducir movimiento"; e2e de apuntes, pista, copiar/pegar bloqueados y nota guardada; capturas `libreta-historia` y `libreta-comandos`)* · depende: F2-10
- **Hacer:** capa de libreta de espiral con pestañas; entradas automáticas con letra manuscrita (fuente OFL registrada en `assets.md`) y animación de escritura; Comandos desde `content/libreta/comandos/` al aprenderlos; Mis notas tecleadas (sin pegar, 200 × 500 caracteres); texto no seleccionable ni copiable.
- **Listo cuando:** e2e: pegar bloqueado, copiar bloqueado, nota guardada; capturas aprobadas.

### F4-06 · Varios globos por evento y efecto `pensamiento` · `hecha (2026-11-26)` *(el `texto` de `mensaje`, `llamada_entrante`, `visita` y el nuevo `pensamiento` es un globo o una lista de 2 a 4; cada globo es un diálogo en orden; el pensamiento sale en la nube del protagonista con "Siguiente"; T1 parte en dos globos sus líneas largas y suma dos pensamientos (tras la visita de Don Chuy en T1-M2 y al encontrar `.r/hola`); harness y `npm run play` al día; e2e del pensamiento tras T1-M2)* · depende: F3-05
- **Hacer:** ampliar el esquema de efectos (pedido de la revisión narrativa de T1) y mostrar el pensamiento en la nube de `direccion-arte.md`.
- **Listo cuando:** harness con los efectos nuevos y e2e del pensamiento disparado por un evento.

### F4-07 · Pizarrón y post-its animados · `hecha (2026-11-27)` *(el plumón raya de izquierda a derecha lo recién cumplido (`recienTachados`) y luego pone la palomita; el post-it de un favor terminado se arruga y vuela en curva al bote nuevo del piso, sin cruzar el escritorio; post-its informativos rosas por efecto `postit`, guardados en la partida; con "reducir movimiento" sin animación; cuadros solo mientras se mueve; e2e con `&animar=1` y con reducir movimiento; capturas `pizarron-antes` y `pizarron-despues`)* · depende: F3-04
- **Hacer:** tachado con trazo de plumón al cumplir un pendiente; el post-it del favor se arruga y cae al bote al completarse; post-its informativos por efecto.
- **Listo cuando:** capturas antes/después y animaciones que respetan "reducir movimiento".

### F4-08 · Calendario con estrellas y resumen del día · `hecha (2026-11-27)` *(estrellas del turno = promedio redondeado de sus misiones principales; palomita por favor hecho en la hoja 3D; "Días trabajados" y resumen del día (misiones con estrellas, favores, hallazgos de la libreta) al elegirlo o con clic en la hoja (UV → día); e2e con T1 terminado; captura `calendario-resumen`. Shortcut: solo el turno en curso, los anteriores cuando haya más turnos jugables (F5); el e2e con T0 llega con F4-14)* · depende: F4-12
- **Hacer:** estrellas de cada turno terminado y marca de favores; clic en un día pasado → resumen (misiones, estrellas, hallazgos). Repetir misiones queda para F7.
- **Listo cuando:** e2e con una partida que terminó T0 y T1 muestra sus estrellas y el resumen.

### F4-09 · Visitas por el pasillo con opciones (consultar) · `hecha (2026-11-27)` *(D-30 = B, figura de bloques por personaje; llega por el pasillo detrás de la mampara derecha, se asoma junto a la entrada y se va al terminar sus líneas (pide cuadros solo al caminar; sin caminar con "reducir movimiento"); el efecto `visita` acepta 2–3 opciones con respuesta y bandera; la respuesta sale como la visita; Don Chuy en T1-M2 pregunta y el jugador contesta; e2e con y sin animación; captura `visita`. La visita de Don Chuy en T0 llega con F4-14)* · depende: F4-06
- **Hacer:** un personaje llega por el pasillo de la derecha (silueta sencilla), diálogo en subtítulo con departamento (D-22) y opciones de respuesta; se va al terminar.
- **Listo cuando:** e2e de la visita de Don Chuy en T0; capturas aprobadas.

### F4-10 · Audio escaso y subtítulos (D-19) · `hecha (2026-11-27)` *(Web Audio sintetizado en `src/ui/audio.ts` con buses de efectos, voces y ambiente; planificador con semilla (`src/game/ambientales.ts`): uno cada 2–4 min, 1–3 s, nunca dos a la vez ni durante diálogos; subtítulo de cada ambiental; balbuceo por personaje; timbre mientras suena tu teléfono; plumón, lápiz y objetivo cumplido; teclado sin sonido por omisión; Ajustes con modo silencio, volumen general, efectos, voces y ambiente (guardados); pruebas del planificador y e2e de subtítulos y ajustes)* · depende: F4-04
- **Hacer:** Web Audio sintetizado para interacción y murmullo de voces; ambientales a lo lejos (uno cada 2–4 min con la semilla, nunca durante diálogos); volúmenes y "modo silencio" en Ajustes; subtítulo para todo audio.
- **Listo cuando:** pruebas del planificador de ambientales (frecuencia, sin simultaneidad) y e2e de subtítulos.

### F4-11 · API de partidas en el servidor (Postgres) · `hecha (2026-11-25)` *(código de 11 símbolos + verificador Luhn mod 32 en `shared/codigo.ts`, en la cabecera `x-codigo-partida` y nunca en la URL; HMAC con `PARTIDAS_PEPPER`; límites por origen con IPv6 por /64, un presupuesto común para leer y guardar y tope de códigos inexistentes por hora; respuesta uniforme; revisión contra sobrescrituras; retención diaria de 60 días por lotes; repositorio en memoria y en Postgres con el mismo contrato, probado contra Postgres real en CI; ADR-019; dos auditorías de `auditor-seguridad` aplicadas. Pendiente del dueño en Railway: `PARTIDAS_PEPPER` y el usuario de permisos mínimos, ver `docs/despliegue.md`)* · depende: F0-08
- **Hacer:** tabla de partidas por código (12 caracteres sin ambiguos, `K7QF-29XM-PL4D`), crear/guardar/cargar con `PartidaEsquema` de `shared/`, consultas parametrizadas, 64 KB máximo, límites de tasa por origen y de códigos inexistentes, migraciones; driver de Postgres justificado en un ADR. Nada de correos ni contraseñas.
- **Listo cuando:** pruebas del servidor (código inválido, tamaño, tasa, versión de formato) y `auditor-seguridad` sin hallazgos altos.

### F4-12 · Guardado local, checkpoints y "Checar entrada" · `hecha (2026-11-25)` *(la partida guarda el mundo como diferencias contra el mundo base, el reloj y el avance de la misión; `Jornada.restaurar` la retoma sin repetir diálogos; IndexedDB tras cada acción (agrupado) y checkpoint al servidor al cerrar misión, favor o turno; sin conexión queda pendiente y se sube al volver (evento `online`); en un conflicto de revisión gana el último checkpoint; el gafete ofrece seguir la partida del navegador o checar entrada con otro número; un favor a medias se reinicia al cargar (shortcut))* · depende: F4-11
- **Hacer:** IndexedDB tras cada comando que cambia el estado; checkpoint al servidor al completar misión, favor o turno; menú "Checar entrada con mi número"; sin conexión sigue local y sincroniza al volver; el mundo se guarda como diferencias (`vfs-diff`).
- **Listo cuando:** e2e: terminar T1-M1, recargar en otro contexto del navegador, checar entrada con el código y seguir en T1-M2.

### F4-13 · Gafete con el código de partida (D-15) · `hecha (2026-11-26)` *(D-27 = A + C: tarjeta de Recursos Humanos con el número grande y "Ya lo anoté" antes de los diálogos; post-it con el número en el monitor; Eduardo lo menciona (línea en código hasta el contenido de T0, F4-14); el gafete del escritorio muestra nombre y número enmascarado (D-26))* · depende: F4-12
- **Hacer:** al empezar el primer día se genera el código, se muestra grande con "anótalo" y queda en el gafete (menú y objeto del escritorio).
- **Listo cuando:** e2e del primer día muestra el código y el gafete del escritorio lo tiene.

### F4-14 · Turno 0: bienvenida y tutorial · `hecha (2026-11-29)` *(contenido en `content/misiones/turno-00/` con el guion del usuario: efecto `conversacion` (Eduardo se queda hasta terminar; tus líneas como "Tú"), acciones que abren la libreta con tu usuario y contraseña o con los comandos del T1 (solo nombres) y la tarjeta del número sin dejar de verlo; la respuesta a "¿has usado Linux?" queda como bandera (F4-21); pensamiento y diez pendientes del escritorio (clic en cada objeto, iniciar sesión, llamar a Lalo; cada objeto deja un pensamiento); Don Chuy se presenta y Eduardo cierra por teléfono; "Checar salida" → fecha del T1 → T1-M1; sello "Bienvenida" en el calendario; misiones `tutorial` (objetivos de bandera, hasta 12, sin briefing, `en_pizarron`), paso `accion`, efectos `al_iniciar` encolados (y repetidos si recargas a media bienvenida); llamar a Eduardo cuenta aunque pidas pista; sin post-its de contraseña ni de número; el reloj del tutorial llega a las 17:00; decoración: globos atados al monitor y tarjeta con tu nombre en el escritorio (mezcla A+B elegida por el usuario, 2026-11-29), concha y taza con logo; e2e del T0 completo y de recargar a media bienvenida; revisiones narrativa y curricular aplicadas)* · depende: F4-01, F4-05, F4-09, F4-13, F4-17–F4-20
- **Hacer (guion aprobado por el usuario, 2026-11-28):** escritorio decorado (globos, tarjeta con el nombre, concha y taza nueva; consulta estética resuelta: globos de A y tarjeta de B). Eduardo llega y se queda hasta terminar su parte; conversación guionada: saludo ("Pero me puedes decir Lalo si quieres"), el jugador dice que venía para mantenimiento (estudia mecatrónica), Eduardo lo revisará con Rafa (gerente), le da usuario y contraseña (se abre la libreta con ellos apuntados y el botón "Ya la apunté"), le explica el número de empleado (tarjeta con "Ya lo anoté" sin dejar de verlo), le pregunta si ha usado Linux (dos opciones; la respuesta se registra, F4-21), le dicta los comandos del T1 (la libreta los apunta solo con su nombre, sin explicación) y le explica los controles y su extensión antes de irse. Pensamiento: "Voy a apuntar todo en el pizarrón…" y aparecen los pendientes: un renglón por objeto del escritorio (clic basta), iniciar sesión en la computadora y llamar a Lalo. Al terminarlos pasa Don Chuy, se presenta y se va; Eduardo llama con el cierre. Botón "Checar salida" → pantalla negra con la fecha del turno siguiente (F4-20) → T1 con el sello "Bienvenida" en el calendario y el día actual marcado. Se quitan los post-its de contraseña y de número de empleado del monitor.
- **Listo cuando:** harness con 25 semillas, `revisor-curricular` y `disenador-narrativo` sin pendientes, e2e de T0 completo hasta T1-M1, capturas aprobadas.

### F4-17 · Tu usuario en el servidor lleva tu nombre · `hecha (2026-11-28)` *(`src/engine/usuario.ts`: `usuarioDe(nombre)` toma el primer nombre en minúsculas sin acentos, válido en Debian y sin chocar con cuentas del sistema o de la planta, `tecnico` si no tiene letras; `conUsuario` instancia `{{usuario}}` en el mundo base y en cada misión al crear la jornada; `vars.usuario` para los textos; el harness usa un usuario distinto por semilla; `man pwd` y la página de la libreta muestran tu carpeta; `npm run play -- --nombre`)* · depende: F4-12
- **Hacer:** "becario" deja de existir: el usuario sale del primer nombre del gafete (minúsculas sin acentos, válido en Debian, sin chocar con otras cuentas; `tecnico` si no tiene letras). El mundo base y las misiones escriben `{{usuario}}`; la jornada los instancia; el harness prueba cada semilla con un usuario distinto.
- **Listo cuando:** pruebas de `usuarioDe`, harness verde con 25 semillas, prompt y carpeta con el nombre en el juego.

### F4-18 · Inicio de sesión al empezar cada turno y monitor bloqueado · `hecha (2026-11-28)` *(estados usuario → contraseña → abierta en `terminalStore`; `Password:` sin eco ni puntos; `Login incorrect` con glosa de qué revisar; mensaje del día de Debian 13; la bandera `inicio_sesion` vía la acción `marcar` de la partida; al cambiar de jornada (otra partida u otro turno) vuelve a pedirse; la sesión siempre empieza cerrada, también en pruebas (que no sean del login entran con el gancho `entrar`, que teclea tus credenciales por el camino del jugador; así ningún parámetro de la URL decide si la sesión empieza abierta, alerta `js/user-controlled-bypass` de CodeQL); el monitor 3D muestra la consola esperando login; el post-it de la contraseña ya trae la de la partida hasta que F4-14 lo quite. Shortcut: sin la línea "Last login"; confirmar con `verificador-fidelidad` qué imprime trixie)* · depende: F4-17
- **Hacer:** la terminal empieza cada turno en el inicio de sesión de Debian 13 (`srv-sistemas login:`, `Password:` sin eco, `Login incorrect`, mensaje del día); al entrar se pone la bandera `inicio_sesion`. Mientras no estás en la computadora, el monitor muestra la pantalla de inicio de sesión (sin spoilers del LEEME).
- **Listo cuando:** e2e de inicio de sesión correcto e incorrecto y captura del monitor.

### F4-19 · La cámara voltea a quien te habla · `hecha (2026-11-28)` *(en una visita la cámara mira los ojos del visitante y el cursor no la mueve; si estabas acercado a algo (no el teléfono) te levantas a verlo y al irse regresas a esa vista; en una llamada, desde la vista general, miras el teléfono, y una llamada no te saca de la computadora; gancho `camara` y e2e)* · depende: F4-09
- **Hacer:** mientras dura una visita la cámara deja de seguir al puntero y mira a quien vino; en una llamada, al teléfono. Al terminar, vuelve a seguir al puntero.
- **Listo cuando:** e2e que revisa hacia dónde mira la cámara durante la visita y después.

### F4-20 · Pantalla negra con la fecha al iniciar cada turno · `hecha (2026-11-28)` *(`fechaLarga(turno)` en `src/game/calendario.ts`; `PantallaFecha` al entrar desde el menú (empezar, seguir, checar entrada) y la usará "Checar salida" (F4-14); 2.8 s con desvanecido, sin él con "reducir movimiento"; clic, Enter, Esc o espacio la quitan; los diálogos esperan; e2e y prueba del formato)* · depende: F4-12
- **Hacer:** al empezar un turno (y tras "Checar salida") pantalla negra con la fecha en grande; con "reducir movimiento" sin desvanecido.
- **Listo cuando:** e2e de la pantalla de fecha al empezar y captura.

### F4-21 · Registro de "¿has usado Linux?" · `hecha (2026-11-28)` *(`shared/encuesta.ts` define la pregunta y sus dos respuestas; al guardar una partida (PUT) el servidor cuenta la respuesta si trae exactamente una, una vez por partida y pregunta, en una sola sentencia (`encuesta_partidas` + `encuesta_totales`); si contar falla, la partida se guarda igual y queda el código de error en el log; la retención borra quién contestó pero no los totales; consulta y permisos en `docs/despliegue.md`)* · depende: F4-14, F4-11
- **Hacer:** la respuesta del T0 se guarda como bandera de la partida; el servidor la cuenta una vez por partida al guardar, en una tabla de totales que no se borra con la retención; consulta documentada en `docs/despliegue.md`.
- **Listo cuando:** pruebas del servidor (cuenta una vez por partida, no cuenta respuestas inválidas) y `auditor-seguridad` sin hallazgos altos.

### F4-22 · Favores por teléfono (D-35) · `hecha (2026-12-15)` *(el favor T1-F1 pedía la respuesta "en la libreta", que no tenía dónde contestarla: en producción no se podía terminar y las e2e no lo vieron porque usaban el gancho `responder`. Opción C del usuario: `respuesta: { donde: llamada, contacto }` (ya no existe `donde: libreta`); `Jornada.entregasA(contacto)`; al marcarle, el contacto con sección `favores` en `content/llamadas/` contesta con "Ya tengo lo que me pediste" / "platicar", y la tarjeta de llamada trae el pendiente y un campo para teclear (sin pegar), "Decírselo" (Enter) y "Colgar" (Esc); no gasta paciencia; si no le cuadra, dice el comentario o su línea `mal` y le vuelves a marcar. Harness: quien recibe una respuesta por teléfono necesita la sección `favores`. e2e que contesta el favor por la interfaz (mal y luego bien) y captura `telefono-favor`. **En producción el 2026-12-15** (`main` = `56c4f98`), verificado con la e2e del favor contra el sitio)* · depende: F4-02, F4-16
- **Hacer:** que un favor se conteste marcándole a quien lo pidió; contenido de T1-F1 y de Don Chuy; harness; e2e sin el gancho; docs (D-35, mecánicas, arquitectura, guion del T1).
- **Listo cuando:** el favor de Don Chuy se termina en el navegador solo con la interfaz, con cualquier semilla, y `revisor-curricular` sin bloqueantes.

### F4-15 · Oficina viva básica · `hecha (2026-11-27)` *(planificador con semilla en `src/game/paseos.ts`: alguien cruza cada 1.5–3 min por el pasillo entre las filas de cubículos del fondo, en los dos sentidos, uno a la vez y nunca empieza durante un diálogo; figura de bloques (D-30) con ropa de oficina; `invalidate` solo mientras camina; sin paseos con "reducir movimiento"; gancho `cuadros` (cuadros dibujados) y e2e de que la escena quieta no dibuja, con y sin animaciones, y de que tras el paseo vuelve a quedarse quieta; captura `paseante`)* · depende: F4-10
- **Hacer:** alguien pasa a lo lejos de vez en cuando (con la semilla), con `invalidate` solo mientras camina; nada durante diálogos.
- **Listo cuando:** captura con la persona caminando y prueba de que la escena quieta no pide cuadros.

### F4-16 · Playtest ronda 1 y release v0.1 · `en-progreso` *(ronda 1 con `playtester-novato` en T0–T1, 2026-11-29: respuestas numéricas con unidad o con letra ("8 paros", "ocho"); glosas para la diagonal inicial que falta, acentos, la extensión que falta y rutas absolutas; `cd` con dos palabras, `cd` solo, `~` en el prompt, `ls-a` y demás opciones pegadas, comandos en español (`historial`), `man LS`; `help`/`manual`/`ayuda` llevan a `man`; la pista 1 de T1-M4 remite a la libreta. Preparación del release, 2026-11-29: CodeQL sin alertas (la sesión ya no se abre por la URL, F4-18), aviso de privacidad en Créditos y limpieza de la encuesta por lotes (F4-21), e2e de CI en un job por resolución y sin cola de GPU en pruebas (lienzo a lo más 1280 px y cada cuadro espera a la GPU), pruebas que no dependen de la velocidad de la máquina; CI 85 y CodeQL en verde. **Release v0.1 en producción el 2026-11-29** (main = 33bd5b7, aprobado por el usuario; CI de main en verde, Railway SUCCESS): en producción pasan el T0 completo hasta checar salida, el T1 completo, seguir la partida en otra computadora con el número de empleado y Créditos; la encuesta se cuenta (la app usa el usuario dueño de la base). Pendiente: playtest con personas en producción; opcional antes de anunciar el sitio, el usuario `rastro_app` con permisos mínimos)* · depende: F4-14, F4-21 *(develop → main al terminar todo F4, indicación del usuario 2026-11-28)*
- **Hacer:** `playtester-novato` en T0–T1, playtest con personas, correcciones; revisión de seguridad y visual; `develop` → `main` con aprobación del usuario.
- **Listo cuando:** T0–T1 de punta a punta en producción y continuar con código en otra computadora.

## F5 — Turnos encadenados, T2–T4 y SQL

Salida de la fase: T0–T4 jugables de punta a punta (T4 con `sqlite3` y la app Datos), favores T1–T3. Antes de construir cada turno se le presenta al usuario su guion (misiones, conceptos, diálogos, presentación, decisiones) y se espera su aprobación (indicación del usuario, 2026-11-30).

### F5-01 · Turnos encadenados y turnos bajo demanda · `hecha (2026-11-30)`
- **Hecho:** al checar salida el turno siguiente llega con tu mundo, tus misiones y favores terminados (estrellas), los favores pendientes (no caducan) y las banderas de la historia; las de la interfaz (`llamo_*`, `uso_*`, `inicio_sesion`) son del turno (`Jornada.checarSalida`). El guardado son diferencias contra el mundo de referencia (mundo base + parches de lo ya iniciado a hora fija por misión, ADR-022): los archivos largos de la historia no van en la partida. Los parches ganan a un archivo del jugador que estorbe. Libreta y calendario (DOM y 3D) con todos los días trabajados y su resumen; se corrigió el renglón con sello que se salía de la tarjeta. El harness y `npm run play` empiezan cada misión con lo que llega antes (`llegadaDe`); prueba de la partida completa encadenada con 25 semillas. Turnos desde el T2 como chunks diferidos (ADR-023; JS inicial 424.6 KB de 450); `?test=1&turno=N`; "Checar salida" espera el chunk del turno siguiente. Probado de punta a punta con un T2 de juguete (no se subió; la prueba e2e queda para el T2 real).
- **Verificar:** `tests/game/turnos.test.ts`, `tests/content/partida-completa.test.ts`, `tests/content/secuencia.test.ts`, `tests/game/calendario.test.ts`; e2e de escritorio.

### F5-02 · Guion del Turno 2 · `en-progreso` *(propuesta en `docs/plan/turnos/turno-02.md`; espera las respuestas del usuario a D-31–D-34)*
- **Hacer:** presentar el plan del T2 (misiones, conceptos, diálogos, cómo se presenta, mundo, favores, decisiones) y ajustarlo con el usuario.
- **Listo cuando:** el usuario lo aprueba; se actualizan `02-trama.md`, `03-curriculo.md` y `decisiones-abiertas.md`.

### F5-03 · Motor para el T2 · `pendiente` · depende: F5-02
- **Hacer:** `{{variable}}` en las fechas del mundo base y de los parches; generador `log_impresora`; predicado `salida_de` (salida de un comando en un mundo aparte); `less` según D-31 (visor, `man`, goldens, página de libreta); llaves ficticias de R. en `.r/.llaves/` (640, grupo `sistemas`).
- **Listo cuando:** pruebas unitarias y goldens en verde; `verificador-fidelidad` sin desviaciones no documentadas.

### F5-04 · Contenido del T2 · `pendiente` · depende: F5-03
- **Hacer:** T2-M1 a T2-M4, favores según D-32, llamadas del T2, páginas de libreta, diccionario; e2e "T1 completo → Checar salida → T2" y "T2 completo"; capturas.
- **Listo cuando:** harness con 25 semillas, partida completa en verde, `revisor-curricular`, `disenador-narrativo` y `playtester-novato` sin bloqueantes, capturas aprobadas.

### F5-05 · Fin del contenido publicado (D-33) · `pendiente` · depende: F5-02

### Resto de F5 (se detalla al llegar)
- T3 (guion → motor → contenido), `sql.js` en un worker, generador de `mes.db` con semilla, `sqlite3`, app Datos, predicados SQL, T4, favores T1–T3.

## F6 en adelante (resumen)

- **F6** Red · app Red · `wall` · T5 · favores T4–T5 · auditoría de seguridad · **v0.2**.
- **F7** T6–T8 · tiempo extra · logros · repetir misiones.
- **F8** T9–T13 · finales · epílogo · **v0.9**.
- **F9** Pulido · rendimiento en hardware · accesibilidad · vigencia · seguridad final · **v1.0**.
