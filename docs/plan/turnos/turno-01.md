# Turno 1 — "Primer turno" · miércoles 28 de octubre

> **Estado: construido y publicado en la v0.1 (2026-11-29).** La fuente de verdad del contenido es:
> - `content/misiones/turno-01/` (misiones y favor);
> - `content/mundo/hosts/srv-sistemas.yaml` y `content/mundo/variables.yaml` (archivos del servidor y datos de la semilla);
> - `content/llamadas/` (teléfono);
> - `content/libreta/comandos/` (páginas de la libreta).
>
> Este documento es la vista completa del turno. **Si cambias el contenido, cambia también este documento en el mismo commit.**

## Resumen en 30 segundos

| | |
|---|---|
| **Día** | Miércoles 28 de octubre de 2026, turno vespertino (15:30–00:00). Tu primer turno de verdad. |
| **Dominio** | Linux 0: ubicarte, listar, leer archivos, moverte entre carpetas, atajos de la terminal, el manual y los archivos ocultos. |
| **Comandos nuevos** | `pwd`, `ls`, `cat`, `cd`, `history` (y la flecha ↑ y Tab), `man`, `ls -a` |
| **Historia** | Contestas tus primeros tickets y lees el **`LEEME.txt`** que dejó la ingeniera Rebeca Salcido: *"no confíes en los números del turno nocturno"*. Don Chuy te pide revisar la **Línea 3**, que se para sola en las noches: todos sus paros sin causa fueron a las **23:59**. El manual te enseña a ver lo oculto y aparece la carpeta secreta de R., **`.r/`**: *"Si encontraste esto, leíste el manual."* |
| **Misiones** | 4 principales (T1-M1 a T1-M4) y 1 favor (T1-F1, los lentes de Don Chuy) |
| **Duración** | 20–30 min |
| **Calificación** | Estrellas por misión: ★★★ sin pistas, ★★ con pistas de nivel 1–2, ★ con pista de nivel 3. El día en el calendario lleva el promedio redondeado de sus misiones. XP: 40 + 50 + 50 + 60 (+20 del favor). Logro: **"lei-el-manual"** (T1-M4). |

## Personajes que aparecen

| Personaje | Ext. | Papel en el T1 |
|---|---|---|
| **Eduardo Téllez (Lalo)** | 214 | Te deja el primer ticket, te llama entre misiones y te da las pistas por teléfono. Siempre "ando en piso". |
| **Ing. Karla Ibáñez** | 402 | Jefa de Calidad del turno. Te deja un ticket urgente sobre la nota de R. ("me avisas a mí primero"). |
| **Don Chuy (Jesús Ortega)** | 301 | Te visita después de que lees el LEEME, te pide revisar la Línea 3 y luego el favor de sus lentes. |
| **Lic. Mauricio Treviño** | 100 | Gerente de planta. Solo si le marcas: amable y demasiado interesado en "cualquier cosa que te parezca rara". |
| **Ing. Rebeca Salcido (R.)** | — | No aparece: solo sus notas. Usuario `rsalcido`. |
| **Comedor, Vigilancia, Conmutador** | 150, 900, 0 | Ambiente y rumores si les marcas. |

## Cómo arranca el turno

1. **Pantalla negra**: "Miércoles 28 de octubre".
2. Apareces sentado. Ya no hay globos ni tarjeta (eso fue el T0); la **taza** se queda. El **calendario** tiene el 27 con el sello "Bienvenida" y el 28 encerrado como "hoy".
3. El **monitor** está en la consola de inicio de sesión: **hay que iniciar sesión** con tu usuario y tu contraseña (están en la libreta). Cada turno empieza con la sesión cerrada.
4. Eduardo, en subtítulo con "Sistemas", te da el **primer encargo** (briefing de T1-M1). En el **pizarrón** aparecen los pendientes de la misión en curso.
5. Las misiones van **en orden**: al cerrar una llega la siguiente. El favor llega al empezar T1-M4 y no caduca.

## Dónde se trabaja

- **Terminal** (en el monitor, app "Terminal"): sesión `{{usuario}}@srv-sistemas`, empezando en tu carpeta personal `/home/{{usuario}}`. Es un shell simulado con salida fiel a Debian 13. **No se puede pegar**: todo se teclea.
- **Tickets** (en el monitor, app "Tickets"): la mesa de ayuda. Cada pregunta de un ticket es un pendiente; la respuesta **se teclea** y la app dice si quedó resuelto ("Ticket resuelto") o comenta el error.
- **Libreta**: las páginas de cada comando aparecen al aprenderlo (pestaña Comandos), lo que vas descubriendo (Historia), las pistas que te dio Eduardo (Pistas) y tus notas (Mis notas).

---

## Misión por misión

Las misiones se validan **por resultado**: vale cualquier forma correcta de llegar. Las respuestas aceptan mayúsculas o minúsculas, espacios de más y números con unidad o con letra ("8 paros", "ocho"). Las **pistas** las da Eduardo por teléfono en tres niveles: empujón → concepto → comando exacto. El comando exacto también hay que teclearlo.

---

### T1-M1 · ¿Dónde estoy? — *Ticket* (~4 min)

- **Enseña:** `linux.nav.pwd` (`pwd`) y `linux.nav.ls` (`ls`, `ls <ruta>`).
- **Te llega:** ticket de Eduardo en la app Tickets.
- **Datos que cambian con la semilla:** cuántos tickets hay en `~/tickets` (`{{n_tickets}}`, de 3 a 6).

**Briefing (Eduardo, subtítulo):**
> **Eduardo:** ¡Ya llegaste! Ya sin globos hasta pareces de aquí. Te dejé tu primer ticket en la app de Tickets; es facilito, nomás para que te ubiques en el servidor.
>
> **Eduardo:** La terminal siempre está parada en alguna carpeta. Contéstame en cuál estás y cuántos tickets hay en tu carpeta de tickets, no en la app. Ando en piso; si te atoras, márcame al 214.

| Pendiente (pizarrón / Tickets) | Respuesta correcta | Comentarios a respuestas equivocadas | Pistas (1 → 2 → 3) |
|---|---|---|---|
| Ticket de Eduardo: ¿en qué carpeta estás? (ruta completa) | `/home/{{usuario}}` (también con `/` al final) | `~` → "Casi. ~ es el atajo de tu carpeta personal. Eduardo quiere la ruta completa, la que empieza con /." · solo el usuario o `home` → "Te falta parte de la ruta. La ruta completa empieza desde la raíz, con /." | La terminal te puede decir dónde estás parado. Hay un comando para eso. → Hay un comando de tres letras, viene de "print working directory". Te dice la carpeta en la que estás. → Teclea `pwd` y contéstame lo que te salga, completito, con todo y las diagonales. |
| Ticket de Eduardo: ¿cuántos tickets hay en tu carpeta de tickets? | `{{n_tickets}}` (también "N tickets") | `1` → "Ese es el de la app. Eduardo pregunta por los archivos de tu carpeta tickets, en el servidor." · `2` → "Esos son los elementos de tu carpeta. Eduardo pregunta qué hay dentro de la carpeta tickets." | Tus tickets viven en una carpeta que se llama tickets. ¿Ya viste qué hay en tu carpeta? → ls te lista lo que hay en una carpeta. Si después de ls escribes el nombre de otra carpeta, te lista esa. → Teclea `ls tickets` y cuenta cuántos archivos salen. |

- **Solución de referencia:** `pwd` → contestar → `ls` → `ls tickets` → contestar. **También valen:** `ls /home/{{usuario}}/tickets`, `ls ~/tickets`.
- **Al terminar (llamada entrante de Eduardo):**
  > ¡Eso! Ya te ubicas.
  >
  > Oye, ese LEEME.txt lo dejó la ingeniera que estaba antes. Karla, de Calidad, ya te dejó un ticket sobre él; ahorita te busca.
- **Libreta:** páginas de `pwd` y `ls`. Historia: *"Mi carpeta en el servidor es /home/{{usuario}}. Ahí hay un LEEME.txt que dejó la ingeniera anterior."*

---

### T1-M2 · El LEEME — *Ticket* (~5 min)

- **Enseña:** `linux.files.cat` (`cat <archivo>`).
- **Te llega:** ticket de Karla. En la app Tickets **no se ve el folio ni quién lo pide**: hay que encontrarlo en los archivos.
- **Datos de la semilla:** el folio del ticket de Karla (`{{folio_karla}}`, 1043–1080) y en qué lugar de la bandeja cae.

**Briefing (Karla, subtítulo "Calidad"):**
> **Karla:** Soy Karla Ibáñez, de Calidad. Te dejé un ticket desde la tablet de piso y no me guardó el folio; lo necesito para mi reporte. Búscalo entre los tuyos.
>
> **Karla:** Es sobre una nota que me dijeron que dejó la ingeniera anterior en tu carpeta. Dime con qué inicial la firmó. Y rápido, que tengo junta en diez minutos.

| Pendiente | Se cumple con | Comentarios | Pistas (1 → 2 → 3) |
|---|---|---|---|
| Ticket de Karla: ¿qué folio le tocó a su ticket? | `{{folio_karla}}` (también `T-NNNN`, `T-NNNN.txt`, `TNNNN`) | — | Con ls ves los nombres de los tickets, pero no quién los pidió. Hay que ver qué dice cada uno por dentro. → Hay un comando cortito que te muestra todo lo que tiene un archivo. Viene de "concatenate". Ábrelos uno por uno. → Teclea `cat tickets/T-{{folio_karla}}.txt`: ese es el de Karla. El número después de la T es el folio. |
| Leer LEEME.txt | Que la terminal muestre `/home/{{usuario}}/LEEME.txt` (cualquier ruta) | — | La nota está en tu carpeta. Ya sabes ver qué hay ahí. → El comando que te muestra lo que tiene un archivo sirve para cualquier archivo de texto. → Teclea `cat LEEME.txt`, con mayúsculas; Linux sí las distingue. |
| Ticket de Karla: ¿con qué inicial firmó la nota? | `R` (también `R.`, `— R.`, `-R`) | "Rebeca", "Salcido" → "Karla pide solo la inicial con la que está firmada la nota." | Las firmas casi siempre van hasta abajo. → Vuelve a abrir LEEME.txt y fíjate en la última línea. → La última línea de `cat LEEME.txt` dice "— R.". Contéstale R. |

**El `LEEME.txt`** (dueño `rsalcido`, modificado el viernes 23 a las 23:41):
```
Para quien me reemplace:

1. Ya te creé tu cuenta: {{usuario}}. La contraseña te la da Eduardo.
2. Los tickets llegan a ~/tickets/. Uno por archivo.
3. Si la impresora de la Línea 2 falla, casi siempre es el cable. Nadie me cree.

Y una cosa más: no confíes en los números del turno nocturno.
Revisa todo dos veces.
— R.
```

**Los tickets de `~/tickets`** (`T-NNNN.txt`, `{{n_tickets}}` archivos con folios seguidos):
```
Ticket T-1061
Solicita: Ing. Karla Ibáñez (Calidad)
Asunto: Nota de la ingeniera anterior (LEEME.txt)
Detalle: Contesta aquí con qué inicial está firmada. Urge.
```
Los demás son de rutina, con solicitante y asunto al azar: impresora de etiquetas de la Línea 2, pantalla trabada de la Línea 1, no se puede entrar al MES (Almacén), tóner del comedor, voceo que no se oye en el almacén, monitor del taller que no prende.

- **Solución de referencia:** `ls tickets` → `cat tickets/T-{{folio_karla}}.txt` → contestar el folio → `cat LEEME.txt` → contestar `R`. **También valen:** rutas absolutas o con `~`.
- **Al terminar: visita de Don Chuy** (con opciones):
  > **Don Chuy:** ¿Qué tanto lees, joven? Traes cara de que la computadora te debe dinero.
  >
  > **Opción 1, "Una nota de la ingeniera de antes."** → «…los números del turno nocturno». Desde aquí se alcanza a leer tu pantalla, joven; de lejos todavía veo bien. / Esa muchacha hablaba poco, pero nunca se equivocaba. Al rato te busco, que traigo un pendiente con la Línea 3.
  >
  > **Opción 2, "Nada, cosas del sistema."** → Ajá, cosas del sistema. Caras vemos, corazones no sabemos, pero pantallas sí: desde aquí se alcanza a leer la tuya. ¿Es lo que dejó la ingeniera? / Esa muchacha hablaba poco, pero nunca se equivocaba. Al rato te busco, que traigo un pendiente con la Línea 3.

  Luego piensas: *"¿Cuáles números? Primer turno y ya heredé un misterio."* Queda la bandera `leyo_leeme`.
- **Libreta:** página de `cat`. Historia: *"R. dejó una nota para quien la reemplazara. Dice que no confíe en los números del turno nocturno."*

---

### T1-M3 · Moverse por la planta — *Ticket* (~6 min)

- **Enseña:** `linux.nav.cd` (`cd`, rutas absolutas y relativas, `..`, `~`) y `linux.shell.atajos` (`history`, flecha ↑, Tab).
- **Te llega:** ticket de Don Chuy.
- **Datos de la semilla:** paros sin causa de la Línea 3 en octubre (`{{paros_l3}}`, 3–8) y piezas del turno matutino de cada línea (`{{piezas_l1}}`, `{{piezas_l2}}`, `{{piezas_l3}}`, 300–900).

**Briefing (Don Chuy, subtítulo "Mantenimiento"):**
> **Don Chuy:** Quiubo, joven, otra vez Don Chuy. La Línea 3 se me para sola en las noches y nadie me sabe decir por qué. Las máquinas no se cansan; si se paran, es por algo.
>
> **Don Chuy:** Lalo dice que en esa computadora, en «diagonal ese-erre-ve, diagonal líneas», hay una carpeta por cada línea. Yo a las máquinas no les creo nada, pero a ver, ¿cuántos paros sin causa lleva la Línea 3 este mes?

| Pendiente | Se cumple con | Comentarios | Pistas (1 → 2 → 3) |
|---|---|---|---|
| Ir a la carpeta de la Línea 3 | La terminal parada en `/srv/lineas/linea3` | — | Lo que dice Don Chuy es una ruta, /srv/lineas. Hay que irse para allá en vez de quedarte en tu carpeta. → cd viene de "change directory". cd y la ruta, y la terminal se cambia de carpeta. Escribe las primeras letras y dale Tab, que ella completa el resto. → Teclea `cd /srv/lineas/linea3` y luego `pwd` para confirmar dónde quedaste. |
| Ticket de Don Chuy: ¿cuántos paros sin causa lleva la Línea 3 en octubre? | `{{paros_l3}}` | Si contestas las piezas → "Ese número es de piezas. Busca el renglón de los paros." | En la carpeta de cada línea hay un archivo con su estado. ¿Ya viste cómo se llama? → Ya que estés en la carpeta, ls te dice el nombre del archivo y cat te lo muestra. → Teclea `cat /srv/lineas/linea3/estado.txt` y busca el renglón de los paros. |
| Revisar todo lo que llevas tecleado | Ejecutar `history` | — | La terminal se acuerda de todo lo que le escribes. Nomás hay que pedírselo. → Hay un comando que te enseña tu historial, todo lo que has tecleado. Se llama como "historia" en inglés. → Teclea `history`. |

**El estado de la Línea 3** (`/srv/lineas/linea3/estado.txt`):
```
Línea 3: OPERANDO
Piezas turno matutino: {{piezas_l3}}
Paros sin causa (octubre): {{paros_l3}}
Nota: todos los paros sin causa son a las 23:59
```
Las líneas 1 y 2 tienen 0 paros; la 2 trae la nota "impresora de etiquetas intermitente".

- **Al llegar a la Línea 3 (llamada entrante de Eduardo):**
  > Te marco de volada, que ando en piso.
  >
  > La flecha para arriba te repite tus comandos anteriores, Tab te completa nombres y history te enseña todo lo que has tecleado. Tus dedos te lo van a agradecer.
- **Solución de referencia:** `cd /srv/lineas/linea3` → `ls` → `cat estado.txt` → contestar → `history`. **También valen:** `cd /srv` → `cd lineas` → `cd linea3`; o leer con la ruta completa sin moverse y luego `cd /srv/lineas/linea2` → `cd ../linea3`. **No cuentan:** quedarse en `/srv/lineas`, o leer el archivo sin entrar a la carpeta.
- **Libreta:** páginas de `cd` y de los atajos (`history`, ↑, Tab). Historia: *"La Línea 3 lleva {{paros_l3}} paros sin causa en octubre. Según su estado, todos fueron a las 23:59."*

---

### T1-M4 · Pregúntale al manual — *Ticket* (~5 min)

- **Enseña:** `linux.help.man` (`man ls`; también `ls --help`) y `linux.nav.ocultos` (`ls -a`).
- **Te llega:** llamada de Eduardo. Empiezas parado en `/srv/lineas/linea3`, así que repasas `cd ~`.
- **Respuestas fijas a propósito:** `-a` es un dato de Linux y la nota de R. es parte de la historia.

**Briefing (Eduardo, por teléfono):**
> **Eduardo:** Te marco rapidito, que ando en piso. Algo que nadie te enseña, cada comando trae su propio manual y viene en el mismo servidor. Nomás hay que pedírselo.
>
> **Eduardo:** Rebeca era bien maniática con sus cosas; lo importante nunca lo dejaba a la vista. Pregúntale al manual de ls cómo ver lo oculto, a ver si te dejó algo más.

| Pendiente | Se cumple con | Comentarios | Pistas (1 → 2 → 3) |
|---|---|---|---|
| Ticket de Eduardo: ¿qué opción de ls muestra los archivos ocultos? | `-a` (también `a`, `--all`, `ls -a`) | `-l` → "Esa muestra los detalles de cada archivo, no los ocultos. Sigue buscando en el manual." | Yo tampoco me sé todas las opciones de memoria, eh. Para eso está el manual; el comando para pedirlo lo apuntaste en tu libreta el primer día. → Las opciones son letras con guion que van después del comando, como -l. man y el nombre del comando te abre su manual; busca la que habla de lo que empieza con punto. → Teclea `man ls` y fíjate en la primera opción de la lista. |
| Revisar si R. dejó algo oculto en tu carpeta | Leer `/home/{{usuario}}/.r/hola` | — | Ya que sepas cómo, fíjate qué hay escondido en tu carpeta personal. → Con ls y la opción que viste en el manual salen los ocultos. Si ves una carpeta rara, asómate y abre lo que tenga. → Teclea `cd ~`, luego `ls -a` y `cat .r/hola`. |

**Lo que aparece con `ls -a` en tu carpeta:**
```
.  ..  .bash_logout  .bashrc  .profile  .r  LEEME.txt  tickets
```

**`.r/hola`** (dueño `rsalcido`, viernes 23 a las 23:50):
```
Si encontraste esto, leíste el manual.
Ya vas mejor que la mayoría.
— R.
```
En `.r/` también están `notas.txt` (se lee y se respalda en el T2) y la carpeta `.llaves/` (sirve en el T10). En el T1 nadie te pide abrirlos.

- **Al leer `.r/hola`:** bandera `vio_carpeta_r` y pensamiento: *"Escondida, pero no tanto: solo había que leer el manual. R. quería que alguien la encontrara, y me tocó a mí."*
- **Solución de referencia:** `man ls` → contestar `-a` → `cd ~` → `ls -a` → `ls .r` → `cat .r/hola`. **También valen:** `ls -a /home/{{usuario}}` y luego `cd /home/{{usuario}}/.r` → `cat hola`; o `ls --help` → `cd` → `ls --all` → `cat .r/hola`.
- **Al terminar (llamada entrante de Eduardo):**
  > ¿Encontraste algo de Rebeca? Ahorita no me cuentes, ando en piso con la pantalla de la Línea 1.
  >
  > Mañana me platicas con calma. Ya casi es hora de checar salida; buen primer turno.
- **Libreta:** páginas de `man` y de los ocultos. Historia: *"R. dejó una carpeta oculta, .r/, dentro de mi carpeta. Adentro hay una nota suya, «Si encontraste esto, leíste el manual»."*
- **Logro:** "lei-el-manual".

---

## Favor

### T1-F1 · Los lentes de Don Chuy — *Favor de repaso* (~3 min)

- **Repasa:** `cd` y `cat` (no enseña nada nuevo).
- **Te llega:** visita de Don Chuy al empezar T1-M4. Queda como **post-it amarillo** en el pizarrón y **no caduca** (sigue en los turnos siguientes si no lo haces).
- **Dato de la semilla:** piezas de la Línea 1 en el turno matutino (`{{piezas_l1}}`).

> **Don Chuy:** Joven, ya ni la amuelo, otra vez yo. Se me quedaron los lentes en la casa y en la pantallita de la línea no veo nada. A la vejez, viruelas.
>
> **Don Chuy:** En el piso me están pidiendo cuántas piezas sacó la Línea 1 en el turno de la mañana. Viene en el estado de la línea, ¿verdad? ¿Me lo buscas? Cuando lo tengas, márcame al taller, a la 301.

**Se contesta por teléfono** (decisión D-35, opción C): le marcas a Don Chuy a la **301**.

1. Contesta: *"Mantenimiento, habla Chuy Ortega. ¿Qué pasó, joven?"* con las opciones **1. "Ya tengo lo que me pediste."** y **2. "Nada, nomás quería platicar."** (esta gasta paciencia y sale una de sus conversaciones).
2. Con la 1: *"¡Ándale! A ver, dime, que ya traigo la pluma en la mano."*. En la tarjeta de llamada aparecen el pendiente ("Piezas de la Línea 1 en el turno matutino") y un campo para **teclear** la respuesta (no se puede pegar), con los botones **"Decírselo"** (Enter) y **"Colgar"** (Esc).
3. Si le cuadra: *"Eso mero, gracias. Ahorita paso a tu cubículo, que te traigo algo."* Cuelgas y llega su visita.
4. Si no le cuadra: dice el comentario de esa respuesta (abajo) o *"Mmm, eso no me suena, y mira que yo de oído no fallo. Échale otro ojito y me vuelves a marcar, ¿sí?"*. Le vuelves a marcar cuando quieras: **entregar un favor no gasta su paciencia**. Cuenta como fallo para el "Igual y le marco a Eduardo…".

| Pendiente | Respuesta | Comentarios (los dice Don Chuy) | Pistas de Eduardo (1 → 2 → 3) |
|---|---|---|---|
| Favor de Don Chuy: piezas de la Línea 1 en el turno matutino | `{{piezas_l1}}` | Piezas de otra línea → "Ah, caray, esas se me hacen de otra línea. Yo ocupo las de la Línea 1; búscalas y me vuelves a marcar, ¿sí?" | Es como lo de la Línea 3, pero en la carpeta de la Línea 1. Cuando lo tengas, márcale a Don Chuy. → Muévete con cd a la carpeta de la Línea 1 y abre su estado con cat. Luego le marcas al taller, a la 301. → Teclea `cd /srv/lineas/linea1` y luego `cat estado.txt`. Márcale a Don Chuy, a la 301, y dile las piezas. |

- **Al terminar:** el post-it se arruga y cae al bote. Visita de Don Chuy: *"¿Ves, joven? Cuando yo digo «ahorita», es ahorita." / "Toma, una tuerca de scrap de la Línea 1. Pa' un freno ya no sirve, pero de pisapapeles cumple."* Recompensa: 20 XP y el adorno **tuerca pisapapeles** en el escritorio.
- **Historia de la corrección:** hasta la v0.1 el objetivo se contestaba con `donde: libreta`, pero la libreta no tenía dónde escribirlo, así que en producción el favor no se podía terminar. Se corrigió en F4-22 (2026-12-15); la e2e "favores (D-35)" lo contesta por la interfaz, sin el gancho de prueba.

---

## Teléfono, visitas y ambiente del día

Igual que en el T0: cada contacto tiene **paciencia por turno**. Las llamadas 1–2 son charla o rumor, la 3 es "ponte a trabajar" y de la 4 en adelante no contesta. Gerencia gasta paciencia al doble. Primero salen las conversaciones del turno y las que pide una bandera, después las generales, sin repetirse en el turno.

| Contacto | Lo que dice en el T1 (además de sus conversaciones generales) |
|---|---|
| **Eduardo (214)** | **Pistas** con "¿Qué ocupas?" → "Necesito una pista" (no gasta paciencia) o "Nada, nomás quería platicar". Si hay varios pendientes: "¿Con cuál te atoraste?". Tras la tercera pista de un objetivo: "Eso ya te lo pasé completito, pero va de nuevo. También lo tienes en tu libreta, en Pistas." · **Charla del turno**: "Rapidito, que ando en piso. ¿Cómo vas con tu primer turno?" → "Bien, ya me voy ubicando." (*"Así se habla. Ya ni me vas a necesitar… no, sí me vas a necesitar."*) o "La verdad, todavía no le agarro la onda." (*"Normal, el primer día nadie le entiende a nada; yo duré una semana. Ve paso por paso y lee lo que sale en la pantalla, que casi siempre ahí viene la respuesta."*). · **Si ya leíste el LEEME**: *"Ya leíste el LEEME, ¿verdad? Rebeca no escribía nada nomás porque sí. Ni la lista del súper."* · **Si ya viste `.r/`**: *"Si es lo de Rebeca, mañana me platicas con calma, ¿va? Por teléfono no, que en esta planta hasta las paredes oyen."* |
| **Don Chuy (301)** | Si tienes pendiente su favor de los lentes: su menú para decirle las piezas (arriba). Si ya leíste el LEEME: *"Me quedé pensando en la nota de la ingeniera. Esa muchacha sí bajaba a piso; se paraba junto a las líneas nomás a oírlas, como yo."* / *"Yo de números no sé. Pero si una máquina me dice una cosa con el ruido y la pantalla dice otra, yo le creo al ruido."* |
| **Karla (402)** | *"Calidad, Karla. ¿Es por mi ticket? Lo ocupo para mi reporte antes de que acabe el turno."* → "Ya te lo contesté." (*"Ah, va. Lo reviso entre junta y junta."*) o "Ahorita lo busco." (*"Porfa. Y si esa nota dice algo de Calidad, me avisas a mí primero, ¿sí?"*) |
| **Lic. Treviño (100)** | *"¡Qué gusto! ¿Cómo va ese primer turno? Me dicen que vas muy bien."* / *"Y cualquier cosa que te parezca rara, me la platicas a mí directamente, ¿eh? Sin pena. Para eso estamos."* |
| **Comedor (150)** | *"Comedor, buenas. Hoy hay pozole rojo, corazón, con su tostadita y todo. Vente antes de que se acabe, que aquí el pozole vuela."* · General: *"Dicen que la ingeniera de sistemas se fue sin despedirse de nadie… Ay, ya ni me hagas caso."* |
| **Vigilancia (900)** | *"Todo tranquilo, joven. Ahorita. Ya en la noche es otra cosa. Entre el cambio de turno y los que se quedan tarde, la pluma del estacionamiento no deja de subir y bajar."* |
| **Conmutador (0)** | Generales: el directorio de la mampara, que a Eduardo mejor le marques a la 214, y el aviso del estacionamiento de visitas. |

- **Llamadas entrantes:** suenan con timbre y el teléfono vibra; si no contestas en ~20 s, se van al **buzón** y la luz del teléfono se queda encendida.
- **Sonidos a lo lejos y oficina viva:** igual que en el T0 (subtítulos para todo sonido).

## Cierre del turno

1. Eduardo llama al terminar T1-M4: "Ya casi es hora de checar salida; buen primer turno."
2. El calendario guarda el día con sus **estrellas** y una palomita por favor hecho. Al acercarte, "Días trabajados" muestra el resumen del 28.
3. **"Checar salida"** aparece solo si existe el turno siguiente. Hoy el T2 no está publicado, así que el turno termina sin botón. Qué ve el jugador al terminar el último turno publicado es la decisión abierta **D-33** (recomendación: "Continuará…").

---

## Herramientas que se enseñan (y lo que permite el simulador)

| Concepto | Comando | Misión | Lo que acepta el servidor del juego (superficie v1) | Página de libreta |
|---|---|---|---|---|
| Dónde estoy | `pwd` | T1-M1 | sin opciones | `content/libreta/comandos/pwd.md` |
| Listar | `ls`, `ls <ruta>` | T1-M1 | `-a -l -h -1 -R -t -r -d` y combinadas (`-la`, `-lh`); en el T1 solo se pide `ls` y `ls -a` | `ls.md` |
| Ver un archivo | `cat <archivo>` | T1-M2 | varios archivos, `-n` | `cat.md` |
| Moverse | `cd <ruta>`, `cd ..`, `cd ~`, `cd` solo, `cd -` | T1-M3 | absolutas y relativas | `cd.md` |
| Atajos | `history`, flecha ↑, Tab | T1-M3 | `history` muestra todo lo tecleado; ↑ repite; Tab completa nombres | `history.md` |
| Manual | `man ls` (también `ls --help`) | T1-M4 | `man <cmd>` con visor propio | `man.md` |
| Ocultos | `ls -a` | T1-M4 | lo que empieza con punto | (en `ls.md`) |
| Utilidades | `clear`, `exit` | — | `clear` limpia; `exit` en tu servidor no cierra: *"Todavía no acaba mi turno. Mejor me quedo."* | `clear.md`, `exit.md` |

Cada página de la libreta tiene **Para qué sirve**, **Ejemplo**, **En este servidor** (lo que acepta el simulador) y **En tu Linux real** (diferencias con Debian o Ubuntu de verdad, para que lo aprendido sirva fuera del juego).

### Ayudas de la terminal para principiantes

Cuando un comando falla, debajo del error de bash sale una **glosa** (↳) que explica qué pasó, sin regañar:

- **Ruta sin la diagonal inicial:** sugiere la ruta con `/`.
- **Acentos en un nombre:** recuerda que los archivos se llaman sin acento.
- **Falta la extensión** (`cat LEEME`): sugiere `LEEME.txt`.
- **Ruta absoluta inexistente:** sugiere `ls` de la carpeta de arriba.
- **`cd` con dos palabras:** sugiere el nombre junto.
- **`cd` solo:** explica que regresa a tu carpeta personal (`~`).
- **El `~` del prompt:** se explica la primera vez que usas `cd`.
- **Opción pegada al comando** (`ls-a`): "Te faltó un espacio: `ls -a`".
- **Comando en español** (`historial`): sugiere el nombre en inglés.
- **Mayúsculas en el comando** (`man LS`): recuerda las minúsculas.
- **Errores típicos** (`cd..`, una carpeta o un archivo como si fuera comando, frases en español): explicación corta.

Antes de ejecutar, algunas cosas **no llegan a la terminal** y se convierten en **pensamiento**:
- **Pedir ayuda** (`help`, `manual`, `ayuda`): *"El manual de un comando se pide con `man`, por ejemplo `man ls`."*
- **Comandos de Windows** (`dir`, `cls`…): *"Eso es de Windows. Aquí creo que se usa…"* y el equivalente.
- **Algo de Linux que todavía no te enseñan:** *"Mmm, eso no me lo han enseñado. Mejor no me arriesgo."*
- **Algo peligroso:** *"Si hago esto me corren el primer día."*
- **Algo sin sentido:** *"Creo que me dormí sobre el teclado."*
- **Los atajos `!` del historial:** *"Para repetir un comando aquí uso la flecha para arriba."*
- **Pegar texto:** *"Mejor lo escribo yo, así se me queda."*

Si fallas **3 veces seguidas** (comandos con error o respuestas equivocadas del mismo objetivo), piensas: *"Igual y le marco a Eduardo…"*.

---

## El servidor `srv-sistemas` al empezar el T1

```
/home/{{usuario}}/            (700, tuyo; la creó R. el viernes 23 a las 23:50)
├── .bashrc  .profile  .bash_logout     (los de Debian)
├── LEEME.txt                (de rsalcido, vie 23 23:41)
├── tickets/                 ({{n_tickets}} tickets T-NNNN.txt; uno es de Karla)
└── .r/                      (oculta, de rsalcido)
    ├── hola                 (T1-M4)
    ├── notas.txt            (T2: "Lo que no cuadra", "Alguien entra de noche", "Si me sacan")
    └── .llaves/             (750, T10)
/srv/lineas/linea1/estado.txt   (piezas {{piezas_l1}}, 0 paros)
/srv/lineas/linea2/estado.txt   (piezas {{piezas_l2}}, 0 paros, impresora de etiquetas intermitente)
/srv/lineas/linea3/estado.txt   (piezas {{piezas_l3}}, {{paros_l3}} paros, todos a las 23:59)
/home/etellez/ y /home/rsalcido/  (700: no se pueden abrir)
/etc/hostname                    (srv-sistemas)
```

## Datos que cambian con la semilla

| Variable | Rango | Dónde se usa |
|---|---|---|
| `{{usuario}}` | primer nombre del jugador | Toda la sesión, rutas, LEEME |
| `{{contrasena_becario}}` | palabra del desierto + 2 dígitos | Inicio de sesión (dictada en el T0) |
| `{{n_tickets}}` | 3–6 | T1-M1 (cuántos tickets) |
| `{{folio_karla}}` | 1043–1080 | T1-M2 (folio del ticket de Karla; su lugar en la bandeja también cambia) |
| `{{paros_l3}}` | 3–8 | T1-M3 (siempre menos que `n_alarmas_fuga` del T3: no toda alarma para la línea) |
| `{{piezas_l1}}`, `{{piezas_l2}}`, `{{piezas_l3}}` | 300–900 | T1-M3 (comentario si contestas piezas) y T1-F1 |

La historia y los personajes no cambian con la semilla; solo los datos.

## Hilos que abre para turnos futuros

- **"No confíes en los números del turno nocturno"** (R.): eje de toda la historia. Se confirma en el T4 (inspecciones del lote que dicen PASA) y en el T6 (scrap 0 desde el 14 de agosto).
- **Paros a las 23:59 en la Línea 3**: en el T3 los registros muestran a `delta_svc` entrando cada noche unos minutos antes de medianoche.
- **La carpeta `.r/`**: `notas.txt` se lee y se respalda en el T2; en el T3 la carpeta original desaparece y tu respaldo es lo único que queda. `.llaves/` sirve en el T10.
- **Karla: "si esa nota dice algo de Calidad, me avisas a mí primero"**: las modificaciones sospechosas del T4 las firma `kibanez`; su papel (aliada o no) se decide en el T9.
- **Treviño: "cualquier cosa que te parezca rara, me la platicas a mí"**: ironía que se paga en el T7.
- **Eduardo: "en esta planta hasta las paredes oyen"** y "mañana me platicas con calma": en el T2 te visita en persona (propuesta en [turno-02.md](turno-02.md)).
- **Don Chuy: "le creo al ruido"** y la impresora de la Línea 2 ("casi siempre es el cable"): se cierra en el T5, cuando Don Chuy reconecta el cable.
- **Vigilancia: la pluma del estacionamiento de noche**: rumor de movimiento nocturno.
