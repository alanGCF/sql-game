# Turno 0 — "Bienvenida" · martes 27 de octubre

> **Estado: construido y publicado en la v0.1 (2026-11-29).** El guion lo aprobó el usuario el 2026-11-28. La fuente de verdad del contenido es `content/misiones/turno-00/` (diálogos, pendientes y pistas) y `content/llamadas/` (lo que contesta cada contacto). Este documento es la vista completa del turno. **Si cambias el contenido, cambia también este documento en el mismo commit.**

## Resumen en 30 segundos

| | |
|---|---|
| **Día** | Martes 27 de octubre de 2026, turno vespertino. El lunes 26 fue la inducción general a la planta; no se juega. |
| **Para qué sirve** | Tutorial de **controles** dentro de la historia. **No enseña Linux**: el jugador aprende a mirar, acercarse, usar los objetos del escritorio, iniciar sesión, usar el teléfono, la libreta, el pizarrón y el calendario. |
| **Historia** | Estudias mecatrónica y venías a **Mantenimiento**, pero Recursos Humanos te dio de alta en **Sistemas**, en el lugar de la ingeniera Rebeca Salcido, que renunció de un día para otro. Eduardo ("Lalo") te recibe y lo consulta con Rafa, el gerente de Sistemas: te quedas ahí "mientras se aclara". Gancho final: *"no le hagas caso a lo que dicen de la ingeniera Salcido"*. |
| **Misiones** | 2 de tipo `tutorial`: **T0-M1 Bienvenida** (escuchar a Eduardo, ~4 min) y **T0-M2 Tu escritorio** (10 pendientes de un clic, ~6 min). |
| **Duración** | 8–12 min. |
| **Calificación** | Sin estrellas ni XP. En el calendario el 27 queda con el sello **"Bienvenida"**. |

## Personajes que aparecen

| Personaje | Quién es | Cómo aparece en el T0 |
|---|---|---|
| **Tú** | Estudiante de mecatrónica; te dieron de alta en Sistemas por error de RH. Tu usuario de Linux es tu primer nombre en minúsculas y sin acentos (`{{usuario}}`; `tecnico` si el nombre no tiene letras) | Tus líneas salen como **"Tú"** en la conversación; lo que piensas sale en nube de pensamiento |
| **Eduardo Téllez ("Lalo")** | Sistemas Sr., 4 años en la planta, ext. **214**. Voz cálida y sarcástica, siempre con prisa | Llega caminando por el pasillo, se queda en tu cubículo durante la bienvenida y al final llama por teléfono |
| **Jesús "Don Chuy" Ortega** | Supervisor de Mantenimiento, ext. **301**. Sabio, de refranes, "la planta habla" | Pasa a presentarse cuando terminas los pendientes |
| **Rafa** | Gerente de Sistemas (turno matutino). No sale en pantalla ni en el directorio | Solo lo menciona Eduardo |
| **Ing. Rebeca Salcido (R.)** | Tu antecesora; renunció de golpe | Solo se menciona en el cierre |
| **Karla Ibáñez** | Jefa de Calidad del turno, ext. 402 | Solo se menciona ("tengo que ir a ayudarle a Karla") |

## Cómo arranca el turno

1. **Pantalla negra con la fecha**: "Martes 27 de octubre". Se quita sola a los 2.8 s, o antes con clic, Enter, Esc o espacio.
2. Apareces **sentado en tu cubículo**. El escritorio está decorado por ser tu primer día:
   - **globos** naranja, verde y blanco, atados a la esquina del monitor;
   - una **tarjeta doblada** parada en el escritorio que dice **"¡Bienvenid@, {nombre}!"**;
   - una **concha** sobre una servilleta;
   - una **taza nueva** con el logo del ocotillo (la taza se queda en los turnos siguientes; lo demás solo está el T0).
3. El **monitor** muestra la consola de Debian esperando inicio de sesión:
   ```
   Debian GNU/Linux 13 srv-sistemas tty1

   srv-sistemas login: _
   ```
4. En la mampara izquierda está el directorio de extensiones (Eduardo 214, Don Chuy 301, Karla 402, Lic. Treviño 100, Comedor 150, Vigilancia 900, Conmutador 0). En el monitor, un post-it: "Eduardo ext. 214".
5. **Eduardo llega por el pasillo** y empieza la conversación. Mientras alguien te habla, la cámara deja de seguir al mouse y voltea a verlo.

---

## T0-M1 · Bienvenida — *Tutorial* (~4 min)

- **Te llega:** Eduardo en persona (efecto `conversacion`: se queda hasta terminar su parte).
- **Pendiente:** "Escuchar a Eduardo" (no sale en el pizarrón: todavía no hay pizarrón de pendientes).
- **Se cumple cuando:** termina la conversación (bandera `bienvenida_terminada`).
- **Enseña:** nada de Linux. Avanzar diálogos con **Enter** o el botón, elegir opciones con clic o con las teclas **1–3**, y los botones de confirmación.
- **Si recargas la página a media bienvenida**, Eduardo vuelve a empezar la plática.

### La conversación completa

| # | Habla | Texto | Qué pasa en pantalla |
|---|---|---|---|
| 1 | Eduardo | ¡Tú debes ser quien entra a Sistemas! Soy Eduardo, vamos a estar en el mismo departamento. Pero me puedes decir Lalo si quieres. | |
| 2 | Eduardo | ¿Ya te dieron el recorrido o te aventaron directo aquí? | |
| 3 | Tú | El lunes me dieron la inducción, pero creo que hubo un error: yo venía para Mantenimiento. Estoy estudiando mecatrónica, no sistemas computacionales. | Sin opciones: es tu línea fija |
| 4 | Eduardo | ¿En serio? Qué extraño, aunque la verdad no me sorprende; esos de RH siempre andan en las nubes. Déjame revisarlo con Rafa, nuestro gerente. | |
| 5 | Tú | Gracias, porque en verdad no sé nada de lo que debo hacer aquí. | |
| 6 | Eduardo | No te preocupes. Mira, para empezar apunta tu usuario y tu contraseña: tu usuario es `{{usuario}}` y tu contraseña es `{{contrasena_becario}}`. | **Se abre la libreta** con el usuario y la contraseña ya apuntados. Botón **"Ya la apunté"**: cierra la libreta y vuelves a ver a Eduardo |
| 7 | Eduardo | Con eso inicias sesión en la computadora al empezar cada turno. La contraseña no se ve cuando la tecleas; es normal. Y no se la enseñes a nadie. | |
| 8 | Eduardo | Y tu número de empleado es para cuando vayas a trabajar desde otro dispositivo. Ese no lo dejes a la vista: apúntalo en las notas de tu teléfono personal. | Aparece la **tarjeta de Recursos Humanos** con tu número de empleado ("Apúntalo en las notas de tu teléfono…"), sin dejar de ver a Eduardo. Botón **"Ya lo anoté"** |
| 9 | Eduardo | Por último, ¿has usado Linux antes? | Dos opciones (ver abajo) |
| 10 | Eduardo | No importa. Apunta estos comandos, te van a servir para moverte por la terminal: pwd, ls, cat, cd, history y man. | **Se abre la libreta** en la pestaña Comandos con los seis comandos **solo con su nombre** (sin explicación). Botón **"Ya los apunté"** |
| 11 | Tú | Gracias, los voy a investigar en mi casa. | |
| 12 | Eduardo | Por nada. Te dejo, que tengo que ir a ayudarle a Karla, de Calidad. | |
| 13 | Eduardo | Ah, casi se me olvida: con el mouse volteas a ver lo que quieras; si le das clic a algo, te acercas o lo usas, y con Esc levantas la vista. | Explicación de controles |
| 14 | Eduardo | Interactúa con todo, y si tienes dudas de lo que tienes que hacer, en cualquier momento me marcas a mi extensión, la 214. | Eduardo se va por el pasillo |

**Pregunta de la línea 9: "¿has usado Linux antes?"**

| Opción | Bandera | Para qué |
|---|---|---|
| 1. "No, nunca." | `linux_nunca` | Encuesta anónima (F4-21): el servidor la cuenta **una vez por partida** al guardar, sin datos personales. Consulta en `docs/despliegue.md` §Encuesta |
| 2. "Lo vi en una clase, pero la verdad recuerdo muy poco." | `linux_poco` | Igual. Hoy la respuesta no cambia el juego |

### Al terminar (pensamientos)

> *Voy a apuntar todo en el pizarrón para que no se me olvide qué tengo que hacer.*
>
> *Venía a arreglar máquinas y acabé en Sistemas. Bueno, a darle.*

Y en el pizarrón aparecen los 10 pendientes de T0-M2.

### Libreta (pestaña Historia)

> Eduardo (le dicen Lalo, ext. 214) me recibió. RH me mandó a Sistemas aunque yo venía para Mantenimiento; él lo va a revisar con Rafa, el gerente de Sistemas.

Además, en la libreta quedan: tu **usuario y contraseña** (bloque de credenciales) y en **Comandos** los nombres `pwd`, `ls`, `cat`, `cd`, `history` y `man` en letra de mano. La explicación de cada uno aparece hasta que el T1 te lo enseña.

---

## T0-M2 · Tu escritorio — *Tutorial* (~6 min)

- **Te llega:** por el **pizarrón** (los pendientes aparecen solos).
- **Enseña:** a usar cada objeto del escritorio, a **iniciar sesión** en la computadora y a **llamar por teléfono**. Basta un clic en cada objeto; cada uno deja un pensamiento.
- **Orden:** libre. Cada pendiente se tacha en el pizarrón con animación de plumón (sin animación si "Reducir movimiento" está activo).
- **Pistas:** se le piden a Eduardo marcando a la 214 (el mismo pendiente "llamar a Lalo" se cumple al marcarle, aunque sea para pedir pista). Tres niveles en la voz de Eduardo.

| Pendiente (pizarrón) | Se cumple con | Pistas de Eduardo (1 → 2 → 3) | Lo que piensas al hacerlo |
|---|---|---|---|
| Computadora: iniciar sesión | Login correcto en la consola (bandera `inicio_sesion`) | La computadora está frente a ti; dale clic para acercarte. → Te pide tu usuario y luego tu contraseña. Los apuntaste en la libreta cuando te los dicté. → Dale clic al monitor; teclea `{{usuario}}`, Enter, la contraseña de tu libreta y Enter. La contraseña no se ve al teclearla. | (Aparece el mensaje del día de Debian 13) |
| Teléfono: llamar a Lalo (ext. 214) | Marcarle a Eduardo y que conteste (bandera `llamo_companero`) | El teléfono está a tu izquierda, junto a la lonchera. → Acércate al teléfono y márcame a mi extensión; viene en el directorio de la mampara. → Dale clic al teléfono, teclea 214 y presiona Enter o "Llamar". | Eduardo: "¡Eso! Así me marcas cuando me necesites…" |
| Libreta | Abrir la libreta | Tu libreta es la de espiral, a la derecha del teclado. → Ahí quedó lo que te dicté: tu usuario, tu contraseña y los comandos. Dale una revisada. → Dale clic a la libreta azul, a la derecha del teclado. | — |
| Pizarrón | Acercarte al pizarrón | El pizarrón está en la mampara de la derecha. → De cerca se leen mejor tus pendientes; se tachan solos cuando los cumples. → Dale clic al pizarrón de la mampara derecha. | — |
| Calendario | Acercarte al calendario | El calendario está en la mampara de la izquierda. → Ahí ves qué día es hoy y, al final de cada turno, cómo te fue. → Dale clic al calendario de la mampara izquierda. | — |
| Gafete | Clic en el gafete | Tu gafete está sobre el escritorio, del lado izquierdo del teclado. → Trae tu nombre y tu número de empleado, tapado. → Dale clic al gafete que está sobre el escritorio, del lado izquierdo del teclado. | *En la foto del gafete salgo con cara de lunes. Y el número viene tapado; menos mal que lo apunté.* |
| Taza de café | Clic en la taza | La taza nueva está a la derecha del escritorio. → Es la de la planta, la del logo del ocotillo. Café hay en la máquina del pasillo. → Dale clic a la taza que está a la derecha. | *Taza nueva con el ocotillo. El café de la máquina sabe a cartón, pero es gratis.* |
| Lonchera | Clic en la lonchera | Tu lonchera está a la izquierda, al fondo del escritorio. → Ahí viene tu cena; el turno es hasta las doce. → Dale clic a la lonchera, la caja azul que está junto al teléfono. | *Burritos de deshebrada para la cena. El turno es hasta las doce; más me vale.* |
| Foto | Clic en la foto | Hay una foto junto a la lámpara. → Algo tuyo en el escritorio; aquí pasas muchas horas. → Dale clic a la foto que está junto a la lámpara, detrás del monitor. | *Mi foto en las dunas de Samalayuca. Algo en este escritorio tiene que ser mío.* |
| Planta | Clic en la planta | Hay una planta junto al monitor. → Es del desierto, como todas aquí; aguanta casi todo. → Dale clic a la planta del lado derecho del monitor. | *Una plantita del desierto. Si ella aguanta aquí, yo también.* |

**No cuentan** (contraejemplos del harness): solo acercarte al monitor sin iniciar sesión, solo acercarte al teléfono sin marcar, o llamarle a otra persona en vez de a Eduardo.

### El inicio de sesión (lo primero "de Linux" que tecleas)

```
Debian GNU/Linux 13 srv-sistemas tty1

srv-sistemas login: {{usuario}}
Password:                      ← lo que tecleas no se ve (ni puntos)
Linux srv-sistemas 6.12.48+deb13-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.48-1 (2025-09-20) x86_64

The programs included with the Debian GNU/Linux system are free software;
…
{{usuario}}@srv-sistemas:~$
```

- Si fallas: `Login incorrect` y una ayuda debajo. Si el usuario está bien: *"La contraseña no coincide. Revisa tu libreta y tecléala tal cual, con minúsculas y números."* Si el usuario está mal: *"Tu usuario es tu primer nombre, en minúsculas y sin acentos. Lo tienes en tu libreta."*
- **No se puede pegar** la contraseña (regla del juego: todo se teclea).
- **Cada turno empieza con la sesión cerrada**: hay que volver a entrar.

### Al terminar los 10 pendientes

**Visita de Don Chuy** (llega por el pasillo; la cámara lo voltea a ver):

> **Don Chuy:** ¡Qué tal, joven! Soy Jesús Ortega, pero aquí todos me dicen Don Chuy. Soy el supervisor de Mantenimiento.
>
> **Don Chuy:** Ya me contó Lalo que tú venías para mi área. Mientras se arregla lo tuyo, cualquier cosa me marcas al taller, a la 301.
>
> **Don Chuy:** Y fíjate bien, que aquí la planta habla; nomás hay que saberla oír. ¡Qué gusto tenerte por acá!

**Llamada entrante de Eduardo** (suena el teléfono; si no contestas, se va al buzón):

> **Eduardo:** ¿Qué tal tu primer día en Sistemas? Ya hablé con Rafa; mientras se aclara lo tuyo, te quedas con nosotros. Ya puedes checar salida.
>
> **Eduardo:** Mañana empieza lo bueno. Ah, y no le hagas caso a lo que dicen de la ingeniera Salcido.

**Libreta (Historia):**

> Primer día en Sistemas: ya conozco mi escritorio. Don Chuy, de Mantenimiento, pasó a presentarse. Me quedo en Sistemas mientras se aclara lo mío.

---

## Teléfono y ambiente del día

Cada contacto tiene **paciencia por turno**: las llamadas 1–2 son charla o rumor, la 3 es "¿No tienes trabajo? Ponte a trabajar", y de la 4 en adelante no contesta. Gerencia gasta paciencia al doble. **Pedirle pista a Eduardo no gasta su paciencia**; platicar sí.

| Contacto (ext.) | Qué dice en el T0 |
|---|---|
| **Eduardo (214)** | Primera llamada: "¡Eso! Así me marcas cuando me necesites. Casi siempre ando en piso, pero el teléfono me sigue a todos lados." / "Y si te atoras, pídeme una pista; esas no te las cobro." Si hay pendientes, contesta "Sistemas, Eduardo. ¿Qué ocupas?" con las opciones "Necesito una pista" o "Nada, nomás quería platicar". |
| **Lic. Treviño (100)** | "Gerencia, Mauricio Treviño. ¡Ah, nuestro nuevo talento de sistemas! Te damos la bienvenida a la familia Ocotillo." / "Mi puerta siempre está abierta." |
| **Don Chuy (301), Karla (402), Comedor (150), Vigilancia (900), Conmutador (0)** | Sus conversaciones generales (ver `content/llamadas/`): Don Chuy con la prensa cuatro o "máquina que no hace ruido…", Karla a punto de entrar a junta, el comedor ("¿Ya comiste, corazón?") y el chisme de que la ingeniera se fue sin despedirse, la caseta "viendo las cámaras", el conmutador con el aviso del estacionamiento. |

- **Sonidos a lo lejos** (uno cada 2–4 min, nunca durante un diálogo) con subtítulo: impresora, teléfono lejano, voceo de la planta, montacargas, puerta.
- **Oficina viva**: de vez en cuando alguien cruza a lo lejos por el pasillo (nunca durante un diálogo; con "Reducir movimiento", nadie camina).
- **Reloj de pared**: en el tutorial el reloj avanza poco; llega como mucho a las 17:00.

## Cierre del turno

1. Aparece el botón **"Checar salida"**.
2. Al pulsarlo: **pantalla negra con la fecha del día siguiente**, "Miércoles 28 de octubre". No hay tarjeta de fin de turno.
3. Empieza el **Turno 1** (ver [turno-01.md](turno-01.md)). En el calendario, el **27 queda con el sello "Bienvenida"** y el 28 encerrado como "hoy".

## Herramientas y controles que se enseñan

| Qué | Cómo se enseña |
|---|---|
| Mirar con el mouse | La cámara sigue al cursor; Eduardo lo explica en la línea 13 |
| Acercarse y usar objetos (clic) | Los 10 pendientes de T0-M2 |
| Levantar la vista (Esc) | Eduardo, línea 13 |
| Avanzar diálogos (Enter o botón) y elegir opciones (clic o teclas 1–3) | La conversación de T0-M1 |
| Iniciar sesión (usuario, contraseña invisible, `Login incorrect`) | Pendiente "Computadora: iniciar sesión" |
| Teléfono: directorio, teclado, marcar, pistas, paciencia | Pendiente "Teléfono: llamar a Lalo" |
| Libreta: credenciales, comandos dictados, historia, pistas, notas propias | Se abre sola en la bienvenida y es un pendiente |
| Pizarrón: pendientes que se tachan solos | Es un pendiente |
| Calendario: día de hoy y calificación de cada turno | Es un pendiente |
| Gafete: nombre y número de empleado (tapado) | Es un pendiente |
| Número de empleado: para seguir la partida en otro dispositivo | Tarjeta de RH, línea 8 |

**Comandos de Linux:** ninguno se enseña en el T0. Solo se **dictan sus nombres** para el T1: `pwd`, `ls`, `cat`, `cd`, `history`, `man`.

## Datos que cambian con la semilla o con el jugador

| Dato | De dónde sale |
|---|---|
| Nombre (tarjeta, gafete) | Lo escribe el jugador en el gafete del menú ("Primer día de trabajo") |
| `{{usuario}}` | Primer nombre en minúsculas, sin acentos ni símbolos, hasta 16 caracteres; si choca con un usuario del sistema se le agrega un 2; `tecnico` si no tiene letras |
| `{{contrasena_becario}}` | Una palabra del desierto (duna, ocotillo, mezquite, biznaga, sotol, nopal, gobernadora, lechuguilla) más 2 dígitos |
| Número de empleado | El código de la partida (12 caracteres), lo genera el servidor al crear la partida |

## Hilos que abre para turnos futuros

- **El error de RH** (venías para Mantenimiento): Eduardo lo consulta con Rafa; te quedas "mientras se aclara". Si fue error real o gancho de la historia está pendiente de decidir (`pendientes.md` U-7).
- **"No le hagas caso a lo que dicen de la ingeniera Salcido"**: primer anuncio de R.; en el T1 aparece su `LEEME.txt`.
- **"Aquí la planta habla"** (Don Chuy): su forma de ver las cosas (le cree al ruido de las máquinas más que a la pantalla) es clave en la historia.
- **Karla de Calidad**: se menciona; en el T1 te deja su primer ticket.
- La **taza** con el logo se queda en todos los turnos.
