# Educación para el Hogar: notas para padres, administradores y desarrolladores

Este documento acompaña a [`public/contenido/hogar.html`](../public/contenido/hogar.html), el material de Educación para el Hogar (en la app, **Hogar**) escrito para el estudiante. Aquí va lo que **no** es para el niño: de dónde salió el material, qué se corrigió, qué errores conviene vigilar en casa y cómo entró Hogar en la app, con actividades que se parecen a las de clase. Al final está el banco de preguntas del que salieron las de la app.

> Hogar **ya está en la app** (materia `hogar`, 4 temas en `src/content/topics/hogar/`). `hogar.html` es su fuente de verdad, como `ciencias.html` y `espanol.html` (ver [spec.md](spec.md)). La sección 4 explica la materia, sus temas y las actividades nuevas; "Cómo quedó" al final de esa sección dice en qué se apartó de esta propuesta.

---

## 1. Fuente y alcance

El material viene de un PDF de 32 fotos de celular de segundo grado (Costa Rica, MEP):

- **Hojas de trabajo pegadas en el cuaderno** (I semestre): características de los alimentos (cuadro de color, sabor y tamaño; alimentos por color), conservación y refrigeración ("Dibuja los alimentos que guardan en la refrigeradora"), lámina "Almacenamiento en el refrigerador", fichas de la manzana (buen estado) y de la pera (dañada), ácido fólico y fibra.
- **Hoja de problemas de salud** (12 de octubre): colorear estreñimiento, depresión, anemia, insomnio, obesidad y visión borrosa; completar nombres de alimentos con ácido fólico.
- **El trabajo y las profesiones** (octubre): indicador 4.1.1, tres hojas "Las profesiones", rompecabezas profesión–lugar–herramientas, dibujo de servidores de la comunidad.
- **Temario del I semestre** (prueba del lunes 9 de junio de 2026, 15 %). La foto está repetida (páginas 21 y 25 del PDF).
- **Tarea #2**: exposición de 3 a 5 minutos sobre un problema de salud asignado (nombre, qué es, 1 o 2 síntomas, dibujos o recortes), con su rúbrica.
- **Dos pruebas calificadas** (dos versiones de la misma prueba): selección, correspondencia, identificación en el refrigerador y respuesta corta.

Las profesiones **no están en el temario del I semestre**. Vienen de hojas posteriores (indicador 4.1.1, "Reconoce la importancia que tiene el trabajo…") y probablemente son materia del II semestre.

### Temario → secciones del material

| Criterio o indicador | Sección en `hogar.html` |
|---|---|
| Identifica las características de los alimentos según su color, sabor y tamaño | `#u1`: `#carac-que-son`, `#carac-color`, `#carac-tamano`, `#carac-sabor`, `#carac-tabla` |
| Reconoce las formas de conservar y almacenar según sus características y el tipo de empaque | `#u2`: `#conservar-que-es`, `#conservar-refrigeracion`, `#conservar-refri`, `#conservar-alacena`, `#conservar-cocinar`; también `#carac-buen-estado`, `#carac-danado` |
| Reconoce los alimentos que contienen ácido fólico y fibras como fuentes importantes para evitar patologías | `#u3`: `#folico-que-es`, `#folico-alimentos`, `#fibra-que-es`, `#fibra-alimentos`, `#salud-problemas` |
| Tema transversal: estilos de vida saludables, consumo responsable | `#salud-problemas`, `#conservar-alacena` |
| 4.1.1 Reconoce la importancia del trabajo (hojas posteriores) | `#u4`: `#trabajo-que-es`, `#profesiones-que-hacen`, `#profesiones-comunidad` |

---

## 2. Correcciones al material escolar

`hogar.html` enseña lo que se vio en clase, con los mismos términos, salvo en estos puntos:

1. **El agua en la lista de "alimentos con fibra".** La hoja pone "Agua (8 vasos al día)" entre los ejemplos de fibra. El agua **no tiene fibra**. Lo que pasa es que la fibra necesita agua para funcionar bien. El material la pone aparte: "El agua no tiene fibra, pero la necesitamos para que la fibra haga bien su trabajo".
2. **"Brócoli: reduce el colesterol y alergias".** Lo del colesterol tiene algo de base, por la fibra. Lo de las alergias no. Se quitó la nota y el brócoli queda solo como verdura con fibra.
3. **Problemas de salud "por no consumir ácido fólico y fibra".** La hoja pone seis problemas bajo ese título: estreñimiento, depresión, anemia, insomnio, obesidad y visión borrosa. Solo dos tienen relación directa: **anemia ↔ ácido fólico** y **estreñimiento ↔ fibra (y agua)**. La obesidad se relaciona con la alimentación en general, y la fibra ayuda a sentirse lleno. Con la depresión y el insomnio la relación es débil. Con la visión borrosa no hay relación. El material presenta los cinco problemas de la Tarea #2 (sin visión borrosa) con qué son y sus síntomas. Solo afirma los dos vínculos fuertes; para los demás dice "qué ayuda" (hábitos), sin decir que el ácido fólico los causa o los cura.
4. **Frutas "con ácido fólico".** La hoja pone banano y pera. Tienen poco; las buenas fuentes son las hojas verdes, las leguminosas y el hígado. Se dejaron porque así se vio en clase, pero el material pone primero las hojas verdes ("Piensa en verde"). En la app conviene no preguntar "¿cuál tiene **más** ácido fólico?" entre frutas.
5. **Prueba, pregunta 7: "¿Cuál contiene ácido fólico? Pizza · Pan integral · Brócoli".** La respuesta esperada es brócoli. Pero en Costa Rica la harina de trigo se **fortifica por ley** con ácido fólico, así que el pan integral también lo tiene. En la app, no poner pan integral como distractor de ácido fólico.
6. **La carne cruda en el congelador.** La lámina de clase pone carnes, pollo y pescado en el congelador. Es lo que se enseña y lo que pide la prueba, y el material lo sigue. Matiz para adultos: la carne que se va a cocinar en uno o dos días puede ir en el estante más bajo del refrigerador, en un recipiente, para que no gotee sobre otros alimentos. No se incluyó para no contradecir la prueba.
7. **Las zonas del refrigerador** siguen la lámina "Almacenamiento en el refrigerador". La lámina pone "Estante inferior: frutas y verduras frescas" y además los cajones de verduras y de frutas; el material los junta en una sola zona ("Estante inferior y cajones"). Los lácteos van en el estante central, así que el yogur aparece en dos lugares (lácteo o "listo para comer"): ver la nota sobre el yogur en la sección 4.
8. **Aguacate "salado".** En el cuadro de clase el aguacate aparece como "salado". Su sabor es suave y no entra bien en los cuatro sabores. El material no lo usa en la tabla de sabores, y la app no debe preguntarlo.
9. **Sabores.** La hoja de teoría da cuatro sabores (amargo, dulce, salado, ácido). No se agregó *umami*, que no se ve a esta edad.
10. **Coherencia con Ciencias.** `ciencias.html › #alimentos-calidad` dice que los alimentos pierden calidad cuando "no se refrigeran alimentos como la carne, el pollo y la leche". Hogar dice lo mismo con otras palabras: carne al congelador, leche al refrigerador.
11. **Profesiones con nombre doble.** Las hojas usan "Médico/a" y "doctor", "Docente", "maestra" y "profesora". El material los pone juntos ("Docente (maestra, profesor)"). En la app, aceptar el nombre de la hoja en las preguntas y no poner dos sinónimos como opciones.
12. **"Agricultor" vs "jardinero".** Los rompecabezas tienen un jardinero (pala, regadera, carretillo, manguera) que el niño podría llamar agricultor. El material los separa: el agricultor **siembra y cosecha alimentos** y el jardinero **cuida plantas y jardines**.
13. **Contenido añadido**, que no estaba en las fotos: la fila del banano en el cuadro "Cómo describir un alimento" (amarillo, dulce, mediano: los tres datos ya estaban en el material; la usa la Ficha del alimento); los colores morado y café y sus ejemplos; la tabla "Me fijo en… buen estado / dañado"; la alacena con ejemplos (la prueba la pregunta, pero ninguna hoja la explica); la fecha de vencimiento; los alimentos que se comen solo cocinados (lo pide la respuesta corta, sin hoja de teoría); qué es cada problema de salud y sus síntomas; los servidores de la comunidad; la columna de herramientas, que combina los rompecabezas.

---

## 3. Para padres: errores frecuentes y cómo ayudar

Patrones vistos en el trabajo corregido (sin datos personales). Van por orden de cuánto aparecen.

| Patrón | Ejemplo típico | Cómo practicar en casa |
|---|---|---|
| **Respuesta corta en blanco o inventada** (lo que más puntos quitó) | "Menciona tres características de los alimentos" respondido con palabras sueltas sin relación; el otro nombre del ácido fólico, inventado | Practicar en voz alta tres frases: "**color, tamaño y sabor**", "ácido fólico = **vitamina B9**" y "en el congelador va **carne y helado**". Las preguntas cerradas salen mejor que recordar sin opciones: hay que practicar decirlo sin ver opciones (en la app, *Piensa y revela*) |
| **Color, tamaño o sabor confundidos** en la correspondencia | "Banano mediano" → color; "Limón ácido" → tamaño | Preguntar "¿la palabra dice cómo se **ve**, qué tan **grande** es o a qué **sabe**?" con frutas de la casa |
| **Zonas del refrigerador** | Estante superior y puerta confundidos; bebidas o queso fuera de su lugar | Abrir el refrigerador de la casa con la lámina de `#conservar-refri` y acomodar juntos |
| **Alimento con fibra o ácido fólico** | Pizza o refresco gaseoso marcados como fuente | "¿Viene de una **planta**? ¿Es **verde**?" Las bebidas gaseosas no tienen fibra |
| **Qué va en la alacena** | La carne marcada para la alacena | "¿Se daña si no tiene frío?" Carne, leche abierta y yogur sí se dañan |
| **Sabor marcado de más** | Marca tanto lo dulce como lo ácido en "marca lo dulce" | Leer la palabra subrayada de la instrucción antes de marcar |
| **Veterinario vs médico** | "Cuida la salud de los animales" → "doctor" | La frase del recuadro "Ojo" de `#profesiones-que-hacen` |
| **Ortografía de profesiones** | "bomber", "enfermera" escrito "ehfermera", "profesora" cortado | Ordenar las sílabas con tarjetas (po-li-cía, en-fer-me-ra) |

**Lo que sale bien** y conviene reforzar: unir cada profesión con lo que hace; marcar la respuesta correcta de "¿Quién cuida la salud…?"; los rompecabezas de herramientas; anemia como problema por falta de ácido fólico; el helado en el congelador; el yogur en el refrigerador; describir alimentos en el cuadro (casi completo).

**Para hacer en casa**, porque la app no puede: dibujar el refrigerador de la casa con sus alimentos, dibujar la profesión favorita y explicar por qué, y ensayar la **exposición oral** de la Tarea #2 (nombre del problema, qué es, 1 o 2 síntomas, con dibujos).

---

## 4. Para administradores y desarrolladores

### Materia y temas propuestos

- **Materia:** `{ id: 'hogar', name: 'Hogar', emoji: '🏠', source: 'contenido/hogar.html' }` en `src/content/curriculum.ts`.
- **Temas** (ids únicos en toda la app y para siempre). Ciencias ya usa `alimentos` y `salud`, así que no se pueden repetir:

  | Topic id | Título | `source` | Subtemas (ancla) |
  |---|---|---|---|
  | `caracteristicas` | Características de los alimentos | `u1` | `que-son` `carac-que-son`, `color` `carac-color`, `tamano` `carac-tamano`, `sabor` `carac-sabor`, `describir` `carac-tabla`, `buen-estado` `carac-buen-estado`, `danado` `carac-danado` |
  | `conservar` | Conservar y guardar los alimentos | `u2` | `que-es` `conservar-que-es`, `frio` `conservar-refrigeracion`, `refri` `conservar-refri`, `alacena` `conservar-alacena`, `cocinar` `conservar-cocinar` |
  | `nutrientes` | El ácido fólico y la fibra | `u3` | `folico` `folico-que-es`, `folico-alimentos` `folico-alimentos`, `fibra` `fibra-que-es`, `fibra-alimentos` `fibra-alimentos`, `problemas` `salud-problemas` |
  | `profesiones` | El trabajo y las profesiones | `u4` | `trabajo` `trabajo-que-es`, `que-hacen` `profesiones-que-hacen`, `comunidad` `profesiones-comunidad` |

- **Palabras clave** (`Q.terms`): salen de `#glosario`, que ya tiene 7 o más por tema.
- Revisar que las anclas existan (`tests/unit/content.test.ts`) y agregar los ids nuevos a `tests/fixtures/progress-ids.json`.

### Lo que encaja con las actividades actuales

- **`Q.cat`** (categorías cerradas): ¿color, tamaño o sabor? ("Sandía grande" → tamaño); los 4 sabores; congelador / refrigerador / alacena; buen estado / dañado.
- **`SortSet`** (Clasificar): alimentos por color (amarillos, anaranjados, rojos, verdes; es la hoja de columnas de clase), por sabor, congelador/refrigerador/alacena, con fibra / sin fibra, señales de buen estado / de dañado, se come crudo / solo cocinado.
- **`OrderSet`** (Ordenar): grande → mediano → pequeño (sandía, banano, uva). Y **sílabas → profesión**, como la hoja "Ordena las sílabas": `steps: ['po', 'li', 'cía']`. Con `Q.spell`, el 🔊 lee una instrucción ("Ordena las sílabas de una profesión que cuida a la comunidad"), nunca la palabra, porque la diría.
- **`Q.mc`**: "¿Quién cuida la salud de las personas?", "¿Cuál alimento se puede guardar en la alacena?", "Patricia pidió una fruta dulce…".
- **`Q.vf`**: afirmaciones de teoría (ver banco).
- **Piensa y revela** (`AskRecall`, hoy solo en Repaso de hoy): es lo más parecido a la **respuesta corta** de la prueba, la parte donde más puntos se perdieron. Ver la propuesta "Respuesta corta" abajo.

### Actividades nuevas para parecerse a la clase

Cada una dice cómo se usa, qué datos necesita y cómo respeta las reglas contra memorizar (`docs/spec.md`).

#### 🧊 El refrigerador (Clasificar con dibujo de lugares)

Es la hoja "Almacenamiento en el refrigerador" y la sección *Identificación* de la prueba ("escriba dentro del círculo el número del alimento").

- **Pantalla:** un refrigerador dibujado (CSS, como en `#conservar-refri`) con 7 zonas tocables: congelador, estante superior, estante central, estante inferior y cajones, y puerta arriba, en medio y abajo. Cada zona lleva **su nombre escrito**, así que el color no es la única señal. Debajo, una bandeja con 5 o 6 alimentos **en texto** ("Helado", "Salsa de tomate", "Lechuga").
- **Dos formas de tocar, como pidió el usuario:** alimento → zona, o zona → alimento. Lo primero que se toca queda marcado (`aria-pressed`); lo segundo completa la pareja. Tocar otra vez lo marcado lo desmarca.
- **Acierto:** la palabra se mueve dentro de la zona y se queda ahí, como en Clasificar. **Error:** se ve la regla de esa zona ("En la puerta, abajo, van las bebidas") y el alimento vuelve a la bandeja, para intentarlo después de otro (misma regla de `requeue`). Se registra solo el primer intento de cada alimento.
- **Datos:** un `SortSet` normal con `layout: 'refri'`, donde los `groups` son las 7 zonas (ids fijos: `congelador`, `superior`, `central`, `inferior`, `puerta-arriba`, `puerta-medio`, `puerta-abajo`). Los progress ids siguen siendo `conservar.sort.refri.<item>`, así que en Mezclado y Examen puede caer como un Clasificar de una sola pregunta, con las zonas en lista.
- **Rondas:** como en la prueba, una ronda pone **un alimento por zona** (de 5 a 7), sacados al azar de un banco más grande. Así cada ronda pide pensar en todas las zonas.
- **Contra memorizar:** aquí las zonas **no se barajan**, porque el lugar es justamente lo que se aprende. Es una excepción a "Clasificar baraja sus grupos" que hay que anotar en `spec.md`. Los alimentos sí cambian y se barajan.
- **El yogur:** puede ir en "listo para comer" (estante superior) o en lácteos (estante central). En las dos versiones de la prueba, el yogur en la puerta de arriba se marcó correcto, aunque la lámina pone ahí la mantequilla y las mermeladas. **No usar el yogur** en esta actividad; dejarlo para "¿refrigerador o alacena?".
- **Variante simple** (fase 1, sin componente nuevo): un `SortSet` con 3 grupos, congelador / refrigerador / alacena.

#### 🧩 Une con una línea / Rompecabezas (parejas)

Es "Une con una línea" (profesión → lo que hace), "Asocia las profesiones con sus herramientas" y los rompecabezas profesión–lugar–herramientas.

- **Pantalla:** dos columnas de 4 o 5 tarjetas, cada una barajada. Se toca una de la izquierda y luego una de la derecha (o al revés). Si es correcta, las dos se unen (se ponen una al lado de la otra, con ✓) y salen de la lista. Si no, se ve "El chef **prepara alimentos**" y las dos quedan libres.
- **Tipos de parejas:** profesión ↔ qué hace; profesión ↔ dónde trabaja; profesión ↔ herramientas ("manguera y casco"). Las herramientas van **en texto**, nunca en dibujo (regla de `types.ts`).
- **Datos:** `match: [{ id, title, emoji, left: 'Profesión', right: 'Qué hace', pairs: [[id, izquierda, derecha], …] }]`. Cada pareja tiene su progress id: `profesiones.par.<set>.<pair>`. Ese prefijo es nuevo y hay que agregarlo a `progress-ids.test.ts`.
- **Contra memorizar:** de un banco de 10 o más parejas, cada ronda saca 4 o 5, y las dos columnas se barajan cada vez. Una pareja fallada se pregunta otra vez en la ronda siguiente. En Examen, cada pareja puede caer como un `Q.mc` ("¿Qué hace el bombero?"), igual que el refrigerador cae como Clasificar.

#### 📋 Ficha del alimento (el cuadro de clase)

Es el cuadro "Alimento / Color / Sabor / Tamaño" de la primera hoja.

- **Pantalla:** el nombre del alimento ("Limón") y tres filas: **Color**, **Sabor**, **Tamaño**. Cada fila tiene sus opciones cerradas (sabor: amargo, dulce, salado, ácido; tamaño: grande, mediano, pequeño; color: 3 opciones de texto). Se llenan en cualquier orden. Al terminar, se ve la ficha completa.
- **Datos:** tres `Q.cat` con ids propios (`caracteristicas.ficha-limon-sabor`…), agrupados por un `card: 'limon'`. Fuera de la ficha (Repaso, Examen) cada uno es una pregunta suelta: "¿Qué sabor tiene el limón?".
- **Solo alimentos sin discusión** (ver correcciones 8 y 4): limón, café, helado, sandía, uva, banano, piña, sándwich. **No usar el aguacate.**

#### ✍️ Respuesta corta (Piensa y revela en la práctica)

La prueba tiene 8 puntos de respuesta corta, y ahí se perdieron casi todos.

- Usar `AskRecall` fuera de Repaso de hoy, para preguntas marcadas `recall: true`: "Menciona las tres características de los alimentos", "¿Con qué otro nombre se llama el ácido fólico?", "Menciona dos alimentos que van en el congelador" y "Menciona dos alimentos que se comen solo cocinados".
- El niño lo piensa o lo dice en voz alta, toca "Ver respuesta" (que muestra **todas** las respuestas aceptadas: carne, pollo, pescado, helado…) y elige "Lo sabía" o "No lo sabía". Se registra como cualquier respuesta.
- En Examen no hay autoevaluación: ahí van como `Q.mc` ("¿Cuál va en el congelador?").

#### 🔤 Completa con el banco de palabras

Es "Utilizando los siguientes nombres de trabajos, completa las oraciones" (panadero, tráfico, electricista, enfermero, policía, bombero).

- Basta con `Q.mc`: la oración con `___` y 4 opciones del banco ("El ___ apaga los incendios"). No hace falta componente nuevo.

#### 🍐 ¿Bueno o dañado?

Un `SortSet` con dos grupos (en buen estado / dañado) y señales como ejemplos: "Tiene moho blanco", "La cáscara es lisa y firme", "Huele a fermentado". No hace falta componente nuevo.

### Lo que no encaja

- **Dibujar** (el refrigerador de la casa, la profesión favorita), **colorear** y la **exposición oral**: no hay actividad de dibujo ni de voz. Se sugieren en la sección 3 para la casa.
- **Escribir con letras sueltas** ("L _ CH _ G A"): se puede hacer con `Q.spell` + `Q.cat` de letras, como en Español, pero aporta poco a Hogar. Mejor usar Ordenar sílabas.
- **Fotos de alimentos:** la regla de la app es que las respuestas no llevan dibujo. El dibujo del refrigerador es de **lugares**, no de respuestas, y por eso sí puede usarse.

### Cómo quedó (diciembre de 2026)

Todo lo anterior está hecho. Las tarjetas siguen la regla nueva (backlog L11): un párrafo, lista o tabla del material por tarjeta, hasta 8 por lección. Diferencias con la propuesta:

- **Respuesta corta** se pregunta sin opciones en **toda** la práctica (Recordar, Mezclado, Conocer, Aprende y practica, Repaso, Practicar mis errores), no solo en Repaso. En el Examen es opción múltiple. Son cuatro: las tres características, el otro nombre del ácido fólico, alimentos del congelador y alimentos que se comen solo cocinados.
- **El refrigerador:** el 🔊 de cada zona lee **solo su nombre**. Leer lo que guarda daría la respuesta. La leche **no** está en esta actividad, porque el material la pone en dos lugares (lácteos, en el estante central, y bebidas, en la puerta). Igual que el yogur.
- **¿Congelador, refrigerador o alacena?** no usa la carne: la lámina la pone en el congelador y la tabla de la alacena, en el refrigerador.
- **Ordenar sílabas:** *profesora* se cambió por *docente* (do-cen-te), porque el material dice "Docente (maestra, profesor)". El título de cada secuencia es la pista ("Sílabas: cuida y protege a la comunidad"), nunca la palabra.
- **Une con una línea:** tres juegos (qué hace, herramientas, dónde trabaja). Quedan fuera las parejas en que dos respuestas sirven: la enfermera en "qué hace", porque también cuida la salud de las personas, y el chef en "dónde trabaja", porque el mesero también trabaja en el restaurante. Las preguntas del banco "¿Qué hace el médico?", "¿Qué hace el bombero?" y "¿Dónde trabaja…?" salen de las parejas.
- **Ficha del alimento:** limón, café, helado, sándwich, sandía, uva y banano. La piña no se usa, porque el material no dice su sabor (solo "piña verde: ácido"). Las preguntas del banco sobre sabor y tamaño de esos alimentos son las filas de la ficha.
- **"0 °C y 4 °C"** se lee como lo diga la voz del dispositivo: las tarjetas y las opciones no tienen un texto aparte para la voz (`say` solo existe para la pregunta).
- **Banco, ajustes:**
  - "El oficial de ___ dirige el tránsito" daba la respuesta, así que quedó "El ___ dirige el tránsito de carros y personas".
  - En "¿Cuál alimento tiene ácido fólico?", *galletas* pasó a *el agua*, porque la harina está fortificada (corrección 5).

### Lectura en voz alta (🔊)

- En **Ordenar sílabas**, el 🔊 lee la instrucción, no la palabra (`Q.spell`), y las sílabas no llevan 🔊.
- En el refrigerador, el 🔊 de cada zona lee solo su nombre (ver "Cómo quedó").
- "0 °C y 4 °C": escribir el texto para la voz como "cero y cuatro grados" (`say`).

---

## 5. Banco de preguntas

Escritas para la app, a partir de los ejercicios y pruebas (sin copiar los ítems tal cual). Ya están en la app, con los ajustes de "Cómo quedó" (sección 4). Para agregar más, revisar el largo de las opciones (la más larga ≤ 1,5× la más corta o ≤ 2 palabras más; lo revisa `content.test.ts`). Tipo: **mc** (opción múltiple), **cat** (categorías cerradas), **vf** (verdadero/falso), **sort** (clasificar), **order** (ordenar), **refri** (el refrigerador), **par** (une con una línea), **ficha** (ficha del alimento), **recall** (respuesta corta). ✅ = respuesta.

### Características de los alimentos
1. **recall** Menciona las tres características de los alimentos. → color, tamaño y sabor
2. **mc** ¿Cuál de estas es una característica de los alimentos? ✅el sabor · el precio · la marca · la tienda
3. **cat** "Uva morada" habla del… ✅color · tamaño · sabor
4. **cat** "Banano mediano" habla del… color · ✅tamaño · sabor
5. **cat** "Limón ácido" habla del… color · tamaño · ✅sabor
6. **cat** "Sandía grande" habla del… color · ✅tamaño · sabor
7. **cat** "Mango dulce" habla del… color · tamaño · ✅sabor
8. **cat** El limón tiene sabor… amargo · dulce · salado · ✅ácido
9. **cat** El café negro tiene sabor… ✅amargo · dulce · salado · ácido
10. **cat** Las papas fritas tienen sabor… amargo · dulce · ✅salado · ácido
11. **cat** El helado tiene sabor… amargo · ✅dulce · salado · ácido
12. **mc** Patricia pidió una fruta dulce. ¿Cuál le damos? ✅banano · limón · papa · chile
13. **mc** Patricia pidió una fruta ácida. ¿Cuál le damos? ✅limón · sandía · pera · banano
14. **mc** ¿Qué alimento es de color morado? ✅uva · banano · naranja · limón
15. **mc** ¿Qué alimento es de color amarillo? ✅banano · uva · lechuga · fresa
16. **cat** La sandía es de tamaño… ✅grande · mediano · pequeño
17. **cat** La uva es de tamaño… grande · mediano · ✅pequeño
18. **order** Del más grande al más pequeño: sandía → banano → uva
19. **sort** Por color (amarillos / anaranjados / rojos / verdes): banano, piña, zanahoria, naranja, fresa, tomate, lechuga, limón
20. **sort** Por sabor (dulce / salado / ácido / amargo): helado, mango, papas fritas, palomitas, limón, café negro
21. **ficha** Limón: verde o amarillo · ácido · pequeño. Sandía: verde y roja · dulce · grande. Café: café · amargo · mediano.
22. **vf** "El tamaño dice qué tan grande es un alimento." (V) / "El sabor dice de qué color es un alimento." (F)
23. **sort** Buen estado / dañado: cáscara lisa y firme, color brillante, moho blanco, huele a fermentado, piel arrugada y blanda, manchas negras
24. **mc** Una pera con manchas blancas como algodón tiene… ✅moho · fibra · azúcar · cáscara
25. **vf** "Si un alimento tiene moho, no se debe comer." (V) / "Un alimento con mal olor está en buen estado." (F)
26. **mc** ¿Cómo es por dentro una manzana en buen estado? ✅crujiente y jugosa · blanda y café · seca y negra · con moho gris

### Conservar y guardar
1. **vf** "El frío hace que los alimentos tarden más en dañarse." (V) / "El calor hace que los alimentos duren más." (F)
2. **mc** ¿Entre qué temperaturas está el refrigerador? ✅0 °C y 4 °C · 20 °C y 30 °C · 50 °C y 60 °C · 90 °C y 100 °C
3. **cat** ¿Dónde se guardan los helados? alacena · refrigerador · ✅congelador
4. **cat** ¿Dónde se guarda el yogur? alacena · ✅refrigerador · congelador
5. **cat** ¿Dónde se guarda la harina? ✅alacena · refrigerador · congelador
6. **cat** ¿Dónde se guarda la leche abierta? alacena · ✅refrigerador · congelador
7. **mc** ¿Cuál alimento se puede guardar en la alacena? ✅arroz crudo · leche abierta · carne cruda · yogur
8. **mc** ¿Cuál alimento se debe guardar refrigerado? ✅yogur · galletas · harina · arroz crudo
9. **recall** Menciona dos alimentos que se guardan en el congelador. → carne, pollo, pescado, helado, hielo
10. **refri** Helado → congelador · Gelatina → estante superior · Queso → estante central · Lechuga → estante inferior y cajones · Mantequilla → puerta arriba · Salsa de tomate → puerta en medio · Jugo → puerta abajo
11. **refri** (banco) Pescado, pollo, hielo, pizza congelada · postre · sobras, comida cocinada, leche en caja abierta · zanahoria, brócoli, uvas, fresas · mermelada · mostaza, aderezo · agua, botella de leche
12. **cat** En la puerta del refrigerador, abajo, van… ✅las bebidas · las carnes · las verduras · los helados
13. **mc** ¿Dónde van las frutas y verduras frescas? ✅en los cajones de abajo · en el congelador · en la puerta · en la alacena
14. **mc** ¿Qué va en el estante central? ✅lácteos y sobras · helados y hielo · bebidas · mermeladas
15. **vf** "Las sobras de comida van en recipientes tapados." (V) / "La comida cocinada se guarda en la alacena." (F)
16. **recall** Menciona dos alimentos que se comen solo cocinados. → carne, pollo, pescado, huevo, frijoles, arroz, pastas
17. **sort** Se come crudo / solo cocinado: manzana, banano, lechuga, zanahoria, pollo, carne, huevo, frijoles
18. **vf** "La carne de pollo se debe cocinar antes de comerla." (V) / "La carne cruda se puede comer sin cocinar." (F)
19. **mc** ¿Para qué conservamos los alimentos? ✅para comerlos después · para que se dañen · para cambiarles el color · para que huelan feo
20. **vf** "La alacena debe estar limpia y seca." (V) / "La alacena debe estar húmeda." (F)

### El ácido fólico y la fibra
1. **mc** ¿Con qué otro nombre se llama el ácido fólico? ✅vitamina B9 · vitamina C · calcio · fibra
2. **recall** ¿Con qué otro nombre se llama el ácido fólico? → vitamina B9
3. **mc** ¿Qué problema de salud ayuda a evitar el ácido fólico? ✅anemia · tos · gripe · caries
4. **mc** ¿Qué vitamina ayuda a evitar la anemia? ✅ácido fólico · vitamina C · fibra · azúcar
5. **mc** ¿Cuál alimento tiene ácido fólico? ✅espinacas · pizza · refresco gaseoso · galletas (no usar pan integral; ver corrección 5)
6. **sort** Con ácido fólico / sin ácido fólico: lechuga, brócoli, espinacas, frijoles, hígado · refresco gaseoso, confites, papas fritas
7. **vf** "El ácido fólico lo necesitan hombres y mujeres." (V) / "El ácido fólico solo lo necesitan los adultos." (F)
8. **mc** ¿Cuál alimento tiene fibra? ✅pan integral · pizza · refresco gaseoso · helado
9. **mc** ¿Para qué nos sirve la fibra? ✅para la digestión · para ver mejor · para crecer el pelo · para dormir más
10. **vf** "La fibra viene de las plantas." (V) / "El refresco gaseoso tiene mucha fibra." (F)
11. **vf** "El agua no tiene fibra, pero ayuda a la fibra." (V) / "El agua es un alimento con mucha fibra." (F)
12. **cat** Por falta de fibra y agua nos puede dar… anemia · ✅estreñimiento · insomnio
13. **cat** Por falta de ácido fólico nos puede dar… ✅anemia · estreñimiento · insomnio
14. **mc** Cuando cuesta dormir de noche se llama… ✅insomnio · anemia · obesidad · estreñimiento
15. **mc** Cansancio y piel pálida pueden ser síntomas de… ✅anemia · obesidad · insomnio · estreñimiento
16. **mc** Una tristeza que dura mucho tiempo se llama… ✅depresión · anemia · obesidad · insomnio
17. **mc** ¿Qué es la pera "con cáscara"? ✅un alimento con fibra · un alimento dañado · una bebida · un lácteo
18. **mc** ¿Cuál es mejor para la fibra? ✅arroz integral · arroz blanco · pan blanco · galleta dulce

### El trabajo y las profesiones
1. **mc** ¿Qué es el trabajo? ✅lo que hacemos para mantenernos y ayudar · un juego para el recreo · un lugar para dormir · una comida del día
2. **mc** ¿Cuál es un beneficio del trabajo? ✅ganar dinero para la familia · no ver a nadie · dormir todo el día · perder el tiempo
3. **vf** "El trabajo nos permite ayudar a otras personas." (V) / "Solo trabajamos para jugar." (F)
4. **mc** ¿Quién cuida la salud de las personas? ✅el médico · el carpintero · el agricultor · el cartero
5. **mc** ¿Qué hace el médico? ✅cuida la salud de las personas · apaga incendios · prepara el pan · lleva las cartas
6. **mc** ¿Quién cuida la salud de los animales? ✅el veterinario · el médico · el bombero · el chef
7. **mc** ¿Quién apaga incendios y ayuda en emergencias? ✅el bombero · el policía · la docente · el mesero
8. **mc** ¿Qué hace el bombero? ✅apaga incendios · cuida plantas · corta el cabello · hace muebles
9. **mc** ¿Quién siembra y cosecha alimentos? ✅el agricultor · el chef · el mecánico · el cartero
10. **mc** ¿Quién prepara alimentos deliciosos? ✅el chef · el bombero · el policía · la estilista
11. **mc** ¿Quién construye y repara casas? ✅el constructor · el médico · la docente · el mesero
12. **mc** ¿Quién enseña y orienta a sus estudiantes? ✅la docente · la enfermera · la costurera · la pintora
13. **mc** ¿Quién cuida y protege a la comunidad? ✅el policía · el panadero · el pintor · el carnicero
14. **mc** El ___ arregla las instalaciones eléctricas. ✅electricista · panadero · bombero · cartero
15. **mc** El oficial de ___ dirige el tránsito. ✅tránsito · bomberos · cocina · correo
16. **mc** ¿Dónde trabaja la docente? ✅en la escuela · en el hospital · en la finca · en el taller
17. **mc** ¿Dónde trabaja el cartero? ✅en el correo · en la escuela · en la panadería · en la finca
18. **par** Profesión ↔ qué hace: médico/salud de las personas · bombero/apaga incendios · docente/enseña · chef/prepara alimentos · agricultor/siembra y cosecha
19. **par** Profesión ↔ herramientas: bombero/manguera y casco · estilista/tijeras y secadora · pintor/pinceles y caballete · costurera/aguja e hilo · carpintero/serrucho y cinta métrica · jardinero/regadera y carretillo · panadero/harina y rodillo · electricista/alicate · chofer/volante · mecánico/llave y desatornillador
20. **par** Profesión ↔ lugar: cartero/correo · médico/hospital · mecánico/taller · bombero/estación de bomberos · policía/estación de policía · docente/escuela · mesero/restaurante
21. **order** Sílabas: po · li · cía → policía
22. **order** Sílabas: en · fer · me · ra → enfermera
23. **order** Sílabas: pro · fe · so · ra → profesora
24. **order** Sílabas: mé · di · co → médico
25. **vf** "Todos los trabajos son importantes para la comunidad." (V) / "Solo algunos trabajos ayudan a la comunidad." (F)
