# Pendientes y deuda técnica

Lista viva de todo lo que falta y **no se puede olvidar**: acciones del usuario, trabajo que sigue para el agente, deuda técnica y avisos conocidos. Una conversación nueva debe leer, en este orden: `CLAUDE.md`, este archivo y `docs/plan/backlog.md`.

**Cómo se mantiene:** al cerrar un pendiente, se borra su renglón (o se pasa a "Hecho recientemente" con fecha) en el mismo commit que lo resuelve. Lo nuevo se agrega con un id (`U-`, `A-`, `D-`) y la fecha en que apareció. Las decisiones de funcionalidad o estética siguen en `decisiones-abiertas.md`; aquí solo se enlazan.

Última revisión: 2026-12-15 (release).

---

## Estado al 2026-11-30

- **Producción (Railway):** release del 2026-12-15. `main` = `56c4f98`, el mismo commit que `develop` en ese momento. URL: https://rastro-en-el-log.up.railway.app.
  - Incluye: favores por teléfono (F4-22, corrige el favor de Don Chuy que no se podía terminar), turnos encadenados y bajo demanda (F5-01), `cp -r` con el modo de origen (F1-13), el aviso de privacidad que menciona el navegador y `npm audit fix`.
  - En producción pasan: Turno 0 completo hasta "Checar salida", Turno 1 completo, el favor de Don Chuy por teléfono, seguir la partida en otra computadora con el número de empleado, y Créditos. Logs sin errores.
- **`develop`:** después del release solo lleva documentos.
- **CI:** verde. e2e corre en dos jobs paralelos (`desktop-720` y `desktop-1080`, unos 10–15 min cada uno). CodeQL da 0 hallazgos.
- **Fase:** F4 terminada salvo el playtest con personas (U-2). **F5 en curso:** F5-01 hecha; el guion del T2 espera tu revisión (U-8).

---

## U · Acciones del usuario (solo tú puedes hacerlas)

| id | Qué | Por qué / urgencia | Cómo |
|---|---|---|---|
| U-1 (2026-11-25) | Crear el usuario de base `rastro_app` con permisos mínimos y cambiar `DATABASE_URL` del servicio `sql-game` para usarlo | Hoy la app entra con el usuario dueño (`postgres`): puede crear y borrar tablas. Con `rastro_app` solo lee y escribe renglones de `partidas`, `encuesta_partidas` y `encuesta_totales`; si se filtrara la contraseña o hubiera un error explotable, el daño queda limitado. **No urgente**; hacerlo antes de anunciar el sitio (v0.2). Requiere correr SQL y manejar una contraseña, por eso no lo hace el agente | Ver la secuencia de pasos debajo de esta tabla y `docs/despliegue.md` §Usuario de base con permisos mínimos. Al terminar, pedir al agente que revise en los logs que se siga guardando y contando la encuesta. Marca el renglón correspondiente de `08-seguridad.md` §Controles |
| U-2 (2026-11-29) | **Playtest con personas** (ronda 1): 3 a 5 personas que nunca hayan usado una terminal juegan T0–T1 en producción mientras tú observas sin ayudar | Es lo único que falta para cerrar F4-16. El playtest automatizado no detecta confusión, aburrimiento ni dónde se pierde la gente. El agente puede preparar una guía de observación de una página y, con tus notas, las correcciones | Anota dónde se atoran más de 1 minuto, qué leen mal, qué no encuentran y qué preguntan. Al final, pregunta qué entendieron de la historia y si seguirían jugando. Pásale las notas al agente |
| U-3 (2026-11-29) | En GitHub → pestaña **Security** → Code scanning, confirmar que las 2 alertas `js/user-controlled-bypass` (`src/game/terminalStore.ts`) aparecen **cerradas** | CodeQL ya da 0 hallazgos, pero el agente no puede ver esa pestaña (403). Si siguen abiertas, descártalas como "Fixed" | Revisión de 1 minuto |
| U-4 (2026-11-25) | Configurar en Railway una **alerta de uso** (crédito mensual del plan Hobby) y otra del **volumen de Postgres** | Evita sorpresas de costo. Además, al pasar 2 GB de tabla la app deja de crear y guardar partidas | Panel de Railway → Usage / alertas. Ver `docs/despliegue.md` §6 |
| U-5 (2026-11-29) | Al consultar la encuesta, **restar 2** a `linux_poco` | Las pruebas automatizadas del Turno 0 en producción (2026-11-29 y 2026-12-15) contestaron "Lo vi en una clase…". Los totales no se borran con la retención. Las partidas de prueba de esos días (2 y 2) sí se borran solas a los 60 días sin actividad | La consulta SQL está en `docs/despliegue.md` §Encuesta |
| U-6 (2026-11-07) | Tarea F0-02: instalar las skills "Tier 1" de `docs/skills.md` en tu Claude Code local y **autorizar Context7** en los conectores de claude.ai | Context7 da la documentación actual de librerías. Sigue sin autorizar: las sesiones caen a `npm view` y a los tipos instalados | claude.ai → Settings → Connectors |
| U-8 (2026-11-30) | **Revisar el guion del Turno 2** y contestar D-31 a D-34 | El T2 no se construye hasta que lo apruebes (indicación tuya del 2026-11-30) | Leer `docs/plan/turnos/turno-02.md`; las decisiones están al final |
| U-7 (2026-11-29) | Decisiones narrativas opcionales que dejó la revisión del Turno 0 | No bloquean nada. Conviene decidirlas antes de escribir T2–T4 (F5) para no reescribir | Ver la lista debajo de esta tabla. El agente las registra en `decisiones-abiertas.md` y en `02-trama.md` cuando decidas |

**Pasos de U-1:**
1. Genera la contraseña con `openssl rand -hex 24`.
2. En Railway, servicio Postgres → pestaña Database: corre `CREATE ROLE` y los 5 `GRANT` de `docs/despliegue.md`. Las tres tablas ya existen.
3. En el servicio `sql-game` → Variables, cambia en `DATABASE_URL` solo el usuario y la contraseña. Deja el mismo host, puerto y base.

**Decisiones narrativas de U-7:**
- El apellido de Rafa (el gerente), si aparece en el directorio del teléfono y si se queda neutral y fuera de cámara.
- Si el "error de RH" (venías a mantenimiento y te mandaron a Sistemas) fue real o es un gancho de la historia.
- De quién es la foto del escritorio.

Ya no hace falta nada sobre la retención de logs. El aviso de Créditos dice que los guarda Railway según su plan, sin prometer días.

---

## A · Trabajo que sigue para el agente

| id | Qué | Cuándo | Notas |
|---|---|---|---|
| A-2 | Revisar y **marcar** la lista §Controles de `08-seguridad.md` | Antes de v0.2 | Todas las casillas siguen sin marcar. La auditoría del 2026-11-29 encontró implementado todo salvo el usuario de permisos mínimos (U-1). `TRUST_PROXY_HOPS=1` se verificó el 2026-11-25. Hay que comprobarlas una por una y marcarlas |
| A-3 | Auditoría de seguridad completa: **OWASP ZAP baseline** contra el despliegue y revisión manual **ASVS nivel 1** | F6, antes del MVP público v0.2 | `08-seguridad.md` §Revisión, paso 3 y `06-roadmap.md` F6. La v0.1 es release interno |
| A-4 | **F5:** guion → motor → contenido del T2 (F5-02 a F5-05), luego T3, `sql.js` en un worker, `mes.db`, `sqlite3`, app Datos y T4 | En curso | Tareas en `backlog.md` §F5. Antes de cada turno, guion para el usuario. Leer la documentación actual de `sql.js` antes de usarlo. La prueba e2e "T1 → Checar salida → T2" ya está escrita y probada con un T2 de juguete: se agrega con el T2 real |
| A-5 | Playtest **ronda 2** (con personas y con `playtester-novato`) | F6 | `06-roadmap.md` |
| A-6 | Rotación de `PARTIDAS_PEPPER`: aceptar la clave anterior al leer (`PARTIDAS_PEPPER_ANTERIOR`) y recalcular el hash al guardar | Antes de necesitar rotarla; a más tardar en F9 | Hoy no existe: rotar la clave dejaría inservibles los números de empleado guardados. `08-seguridad.md` §Revisión, paso 5 |
| A-7 | Revisión mensual de alertas de Dependabot y actualización de dependencias | Cada mes (pendiente desde 2026-11) | `08-seguridad.md` §Revisión, paso 4. Dependencia nueva = ADR |

---

## D · Deuda técnica conocida

### Atajos marcados en el código (`// shortcut:`)

Se listan con `grep -rn "shortcut:" src server shared scripts`. Al resolver uno, se borra su comentario.

| Dónde | Qué falta | Cuándo |
|---|---|---|
| `src/scene/texturas.ts:8` | La letra de mano del pizarrón y los post-its usa la fuente de la interfaz (ya existe Patrick Hand) | Cuando se revise el pizarrón; es cambio visual, se consulta al usuario |
| `src/engine/mision/runtime.ts:168` | Al restaurar, el "inicio de la misión" es el momento de cargar la partida | Revisar si una misión depende de la hora de inicio |
| `src/engine/commands/texto.ts:174` | Orden alfabético donde en Linux real depende del sistema de archivos (desviación documentada) | Solo si una misión depende del orden |
| `src/engine/commands/man.ts:6` | Las páginas de `man` viven en código; pasarlas a `content/man/` con el visor paginado | Con `less` (D-31, F5-03) |
| `src/game/partidaStore.ts:242` | Si cambió el contenido y la misión guardada ya no existe, el turno empieza de nuevo (con tu mundo y lo de turnos anteriores) | Antes de cambiar ids de misiones ya publicadas |
| `src/game/contenido.ts:78` | El tiempo extra (TE) se jugaría como un turno más si existe su contenido; debe ser opcional | F7 |
| `src/game/jornada.ts:398` | Los archivos leídos se reinician con cada misión principal; un favor a medias que dependa de ellos puede fallar | Al escribir favores que dependan de archivos leídos |
| `src/game/jornada.ts:463` | El reloj de juego reparte el tiempo de forma uniforme por misión | Cuando haya eventos `reloj:HH:MM` (alarma de las 23:59, T3) |

### Otros

| id | Qué | Notas |
|---|---|---|
| D-1 | F4-18: al entrar a la consola falta la línea "Last login…" que imprime Debian | Confirmar con `verificador-fidelidad` qué imprime Debian 13 (trixie) en `login` y agregarlo |
| D-2 | F2-09: regla C12 del harness (todos los finales alcanzables) | Bloqueada hasta que existan T13 y los finales (F8) |
| D-3 | `three` 0.187 quitó `PCFSoftShadowMap`: `shadows="soft"` de `src/scene/Escena.tsx` cae a PCF normal. La consola avisa en cada carga | Las sombras ya no son suaves como se pensó. Elegir otra técnica (p. ej. VSM o PCF con más muestras) es **decisión estética**: proponer opciones con capturas |
| D-4 | `THREE.Clock` está deprecado en three 0.187 (aviso en consola) | Viene de @react-three/fiber 9.8. Se quita al actualizar R3F cuando use `THREE.Timer`; no tocar three por separado |
| D-5 | El build avisa de un chunk de más de 1500 kB | `npm run size` pasa, pero conviene dividir el código (three y la escena aparte). Los turnos desde el T2 ya van en chunks (ADR-023); queda `comun.json` (D-12). Revisar en F9 |
| D-6 | `actions/upload-artifact` (fijada por SHA) declara Node 20 y GitHub la fuerza a Node 24 (aviso en CI) | Actualizar a una versión con Node 24, fijada por SHA |
| D-7 | e2e: `tests/e2e/escena.spec.ts` tarda 8–12 min por resolución; el job tiene límite de 25 min | Si sigue creciendo, partirlo en varios archivos o usar `--shard` en la matriz de CI |
| D-8 | `tests/e2e/oficina.spec.ts` acepta 1 cuadro suelto tras el paseo (se vio en CI y no se reproducía en local) | Probablemente era la cola de GPU que ya se corrigió. Probar varias veces en CI con igualdad exacta y, si pasa, quitar la tolerancia |
| D-9 | Biome deja 2 avisos: `src/engine/vfs-diff.ts:75` (cadena opcional) y `src/ui/global.css:378` (`!important`) | No rompen la compuerta; limpiar cuando se toquen esos archivos |
| D-11 | La partida guarda el turno como número: el tiempo extra (`TE`) se guardaría como 0 (`src/game/guardado.ts`, `aPartida`) | Resolver en F7 junto con el TE (p. ej. guardar `TE` como 14, que el esquema ya permite). La auditoría del release (2026-12-15) lo confirmó (hallazgo bajo) |
| D-12 | `comun.json` (personajes, mundo, llamadas, libreta) va en el JS inicial y crece con cada turno | Cuando el JS inicial se acerque a 450 KB, partir llamadas y libreta por turno (ADR-023) |
| D-10 | El modo de prueba dibuja el lienzo 3D a lo más a 1280 px y cada cuadro espera a la GPU (`readPixels`). Sin eso, e2e se atoraba en CI | Es intencional (`07-calidad-harness.md`). Las capturas de revisión a 1920×1080 deben usar `&nitido=1` |
| D-13 (2026-12-15) | Si la misión de un favor deja de estar activa entre elegir "Ya tengo lo que me pediste" y pulsar Enter, `entregar` deja una promesa rechazada sin atrapar | Hallazgo bajo de la auditoría (robustez). Hoy no puede pasar con el contenido publicado. Envolver `entregar` en `try/catch` y colgar si ya no está activa. `src/game/partidaStore.ts` (`entregar`), `src/ui/Dialogos.tsx` |

---

## Cosas que una conversación nueva debe saber

- **Ramas:** solo `develop` y `main`. A `main` se va únicamente con aprobación del usuario y `--ff-only`. Railway despliega `main` cuando pasa su CI.
- **`[capturas]`:** con ese texto en el mensaje del último commit, CI regenera las capturas de referencia. El bot sube un commit (`F3-09: capturas…`) que no pasa por CI. Antes de llevar `develop` a `main`, ese commit debe traer solo PNG. No hagas push mientras corre una regeneración: el push nuevo cancela el CI en curso.
- **Modo de prueba (`?test=1`):**
  - arranca en T1 sin menú;
  - `&turno=N` arranca en el turno N si tiene contenido (desde el T2 llega por chunk; `ready` lo espera); `&turno=0` arranca en la bienvenida, `&menu=1` muestra el gafete y `&animar=1` prende las animaciones;
  - la sesión de la computadora siempre empieza cerrada: las pruebas entran con `window.__planta7.entrar()`;
  - `&nitido=1` da el lienzo a resolución completa.
- **Cómo se verificó la v0.1 en producción:**
  1. Una configuración temporal de Playwright con `baseURL` de producción, sin `webServer`, que no se sube.
  2. Correr con ella `turno0.spec.ts` ("bienvenida, pendientes…") y `escena.spec.ts` ("T1 completo", "en otra computadora…", "Créditos").
  3. Revisar en los logs de Railway que no aparezcan `ENCUESTA_PENDIENTE` ni "permission denied".
  
  Cada corrida crea partidas reales y suma a la encuesta: anótalo en U-5.

## Hecho recientemente

- 2026-12-15: **release a producción** (`main` = `56c4f98`) con aprobación del usuario. Antes: CI y CodeQL en verde, commits del bot solo con PNG y `auditor-seguridad` APTO PARA MAIN, sin hallazgos altos. Los dos bajos quedaron como deuda: D-11 (tiempo extra) y D-13 (`entregar` sin `try/catch`). Después: CI de main en verde, Railway SUCCESS, e2e en producción en verde y logs limpios. El próximo release seguirá el proceso de siempre (ver "Cómo se verificó la v0.1").
- 2026-12-15: `npm audit fix` (solo el lockfile): `cross-spawn` 7.0.6 crítica (inyección de comandos en Windows; viene de drei → `cross-env`, herramienta de desarrollo) y `minimatch` 11.0.9 baja (del servidor, `@fastify/static` → `glob`). La auditoría de dependencias de CI vuelve a verde. Siguen abiertos los PR de Dependabot de esa semana (A-7).
- 2026-12-15: F4-22, los favores se contestan por teléfono (D-35, opción C). El de los lentes de Don Chuy ya se puede terminar en el navegador (antes no había dónde contestarlo); e2e que lo contesta por la interfaz. En producción desde el release del mismo día.
- 2026-11-30: F5-01 (turnos encadenados: mundo, estrellas, libreta, calendario y favores pasan al turno siguiente; guardado contra el mundo de referencia; turnos bajo demanda; harness con lo que llega antes; partida completa encadenada), F1-13 (`cp -r` y el modo de las carpetas) y guion del T2 para revisión.
- 2026-11-29: release v0.1, CodeQL en 0, e2e de CI en paralelo y sin cola de GPU, aviso de privacidad en Créditos, limpieza de la encuesta por lotes, decoración del T0 (globos de A y tarjeta de B).
