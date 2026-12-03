# Español: notas para padres, administradores y desarrolladores

Este documento acompaña a [`public/contenido/espanol.html`](../public/contenido/espanol.html), el material de Español escrito para el estudiante. Aquí va lo que **no** es para el niño: de dónde salió el material, en qué se corrigió el libro, qué errores conviene vigilar en casa y cómo podría entrar Español en la app. Al final hay un banco de preguntas para el futuro.

> La app ya usa este material: Español es la segunda materia (se elige en la pantalla de inicio), con los 9 temas de la tabla de la sección 4, en `src/content/topics/espanol/`. `espanol.html` es la fuente de verdad, igual que `ciencias.html` (ver [spec.md](spec.md)). Sus ids de progreso ya están congelados en `tests/fixtures/progress-ids.json`.

---

## 1. Fuente y alcance

El material viene de un PDF de 95 fotos de celular de segundo grado (Costa Rica, MEP):

- Páginas del libro de trabajo (Publicaciones Porras): teoría y ejercicios.
- Hojas de trabajo sueltas, pegadas en el cuaderno.
- Dos pruebas del segundo periodo, ya calificadas.
- Dos páginas de teoría en texto limpio (propósito de los textos, comunicación, lenguaje formal/informal, intención del hablante).
- El **temario del I examen de convocatoria**. En la foto parece decir que se envió el lunes 23 de noviembre y que el examen se aplica el viernes 4 de diciembre, pero cuesta leerlo.

Algunas páginas están repetidas (la de "letra que está entre", por ejemplo). Otras son lecturas de otras materias usadas como práctica de comprensión (semáforo, isla Tortuga, higiene, osos perezosos).

### Temario → secciones del material

| Indicador del temario | Sección en `espanol.html` |
|---|---|
| Relaciona palabras en sílabas; clasifica palabras según su número de sílabas | `#silaba-que-es`, `#silaba-cantidad` |
| Define e identifica la sílaba tónica y las átonas | `#silaba-tonica` |
| Identifica fonemas iniciales y finales | `#silaba-que-es` (párrafo final) |
| Prácticas sociales orales (volumen y tono de voz) | `#comu-hablar` |
| Enunciados con familias br, bl, cr, cl, dr, fr, fl, gr | `#trabadas-familias` |
| Comprensión lectora de narraciones y textos de estudio | `#u9` |
| Textos literarios: cuentos, poemas, leyendas, fábulas, trabalenguas, adivinanzas | `#texto-literarios` |
| Estrategias de comprensión: coherencia, comentario, subrayado | `#leer-estrategias` |
| Orden alfabético; mayúsculas y minúsculas de imprenta | `#abc-orden`, `#abc-palabras`, `#abc-mayusculas` |
| Elementos de la comunicación | `#comu-elementos` |
| Textos no literarios: receta, noticia, instrucciones, anuncio publicitario | `#texto-literarios` |
| Propósito de los textos: informar, entretener, instruir, interactuar | `#comu-proposito` |
| Intención del hablante | `#comu-intencion` |
| Lenguaje formal e informal | `#comu-lenguaje` |
| Mayúscula, punto, concordancia de género y número; tipos de punto; m antes de p y b; coma | `#u5`, `#orto-mp-mb` |
| (Hoja anterior del temario) -aba, -abas, -ábamos, -aban; r y rr; ge, gi, gue, gui, güe, güi | `#orto-aba`, `#orto-r-rr`, `#orto-g` |
| (Hoja anterior) Textos narrativos, expositivos, descriptivos; textos informativos (periódico, enciclopedia, revistas, internet); sustantivos propios y comunes | `#u6`, `#u7`, `#oracion-sustantivos` |

Nota: el temario tiene una hoja anterior que solo se ve en parte (PDF página 2). Los tres temas de esa hoja vienen de esa foto parcial.

---

## 2. Correcciones al material escolar

`espanol.html` enseña la regla correcta y usa los términos del libro cuando no están mal. Estas son las diferencias con el libro, para comentarlas con la maestra si hace falta:

1. **La r al inicio de palabra.** El libro dice que el *sonido suave* de la r "lo usamos al inicio o fin de una palabra" y pone *rosa* de ejemplo. Está mal: al inicio, la r **suena fuerte** pero se escribe con **una sola r** (rosa, ratón, rueda). El material lo enseña así. También es fuerte después de n, l, s (Enrique, alrededor, Israel); no se incluyó por ser poco común a esta edad.
2. **Los sonidos de la g.** El libro llama "sonido fuerte" a la g con cualquier vocal y pone juntos *gato, gorra, gusano* y *gigante, gelatina*. Después llama "sonido suave" a gue/gui. Lo correcto: **ga, go, gu, gue, gui** = sonido suave; **ge, gi** = sonido fuerte (como j). El material usa esta división.
3. **La sílaba.** El libro dice "Las sílabas son la unión de una consonante y una vocal". Es solo el caso más común: hay sílabas de una vocal sola (*a*-bri-go, *e*-le-fan-te, *i*-glú) y sílabas más largas (sol, bra). Se definió como "golpe de voz, siempre con una vocal".
4. **Sílaba tónica y tilde.** El libro dice que la tónica "coincide con el acento prosódico que se representa con… tilde". Eso puede hacer creer que toda sílaba tónica lleva tilde. El propio libro pregunta "La sílaba tónica siempre lleva tilde" (falso), y el material lo dice explícitamente. En el verdadero/falso "La sílaba tónica coincide con el acento ortográfico", la respuesta esperada por el libro probablemente es *verdadero*. Lo correcto es que coincide **cuando hay tilde**. Mejor no usar esa frase en la app.
5. **Tiempo verbal de -aba.** El temario dice "pretérito perfecto indicativo" para -aba, -abas, -ábamos, -aban. Esas terminaciones son del **pretérito imperfecto** (copretérito). El material evita el nombre y dice "lo que pasaba antes".
6. **"Más de 3 sílabas" vs "cuatro o más".** El libro usa las dos formas. Dicen lo mismo; el material usa "4 sílabas o más".
7. **Nombre de la Y.** El libro la llama "Ye" (nombre recomendado por la RAE). En la casa a veces se dice "i griega"; las dos se entienden.
8. **El oso perezoso.** El libro pregunta si el texto es narrativo, expositivo o descriptivo. Da información sobre un tema y describe rasgos, así que se puede discutir. El material lo usa solo como lectura de comprensión, no para clasificar tipos de texto.
9. **"Interactuar".** El temario lo pide como propósito, pero la hoja de teoría solo explica informar, entretener e instruir. Se agregó "interactuar" con ejemplos propios (carta, mensaje, invitación).
10. **Contenido añadido**, que no estaba en las fotos: la tabla de nombres de letras (completa a partir de la lámina de imprenta), el truco de mono/bi/tri/poli, la n antes de otras consonantes, palabras con v para contrastar con -aba, la tabla resumen de la g, el trabalenguas "Erre con erre", "Hablar y escuchar bien", los trucos para reconocer tipos de texto e intención, y los ejemplos de concordancia con *golondrina* y *catedral*. Las lecturas (Luly, semáforo, jardín de fresas, perezosos) se resumieron con palabras propias.
11. **Erratas del libro** que no se copiaron: "dividien" (dividen), "sustativos", "palabras que no se pueden dividir" para monosílabas (mejor: tienen una sola sílaba).

---

## 3. Para padres: errores frecuentes y cómo ayudar

Patrones vistos en el trabajo corregido (sin datos personales). Van por orden de cuánto aparecen.

| Patrón | Ejemplo típico | Cómo practicar en casa |
|---|---|---|
| **Intención del hablante** confundida; "exclamativa" usada para casi todo | Marcar "Cierre la puerta" o "¿Quiere ensalada?" como exclamativa | Usar los 4 pasos de `#comu-intencion`: primero mirar los signos ¿? y ¡!, luego "¿le dice a alguien qué hacer?" |
| **Narrativo / expositivo / descriptivo** cruzados | Un texto sobre las abejas marcado descriptivo; uno sobre un gato marcado expositivo | La tabla "Pregúntate…" de `#texto-descriptivo`. Con cualquier texto de la casa: ¿cuenta, explica o describe? |
| **Tipos de texto informativo** (periódico, revista, enciclopedia, internet) | Respuestas en blanco o inventadas | La tabla "Si dice… Es…" de `#info-internet`. Mostrar un periódico y una revista de verdad |
| **gue/gui vs ge/gi vs güe/güi** | "guemelos", "jemnasio", "gui" en girasol; pingüino sin diéresis | Decir la palabra despacio: ¿suena "j"? → ge/gi. ¿Se oye la u? → güe/güi |
| **n antes de p/b** | "sonbra", "canpana", "sienpre", "inportante" | Juego rápido: dictar palabras con mp/mb |
| **Concordancia** en oraciones propias | "El golondrina", "El catedral" | Leer en voz alta lo que escribió y preguntar "¿suena bien?" |
| **Responder la oración en vez de clasificarla** | A "¿Qué lenguaje usa '¡Hola Juan! ¿Todo bien?'?" responde "sí, todo bien" | Leer primero la instrucción en voz alta y decir con sus palabras qué hay que hacer |
| **Comprensión: respuestas fuera del texto** | En lecturas cortas, contesta con ideas que el texto no dice o deja incompleto | "Busca la respuesta en el texto y señálala con el dedo" antes de escribir |
| **Estrategias de comprensión** (subrayado, comentario, coherencia) | Confunde subrayado con comentario | Tres tarjetas con las definiciones de `#leer-estrategias` |
| **Propósito: entretener vs informar** | Un cuento marcado "informar" | "¿Es real o inventado? ¿Tiene personajes?" → cuento = entretener |
| **Orden alfabético** cuando no es obvio | Elegir el grupo equivocado entre tres listas | Escribir la primera letra de cada palabra y compararla con el abecedario |
| **Letra entre dos letras** al final del abecedario | Entre w e y escribió "W" | Cantar el abecedario desde la v |
| **Singular / plural** | *lápiz* y *piso* en plural; *nubes* en singular | "¿Es uno o son varios?" con objetos de la mesa |
| **Escritura de oraciones** | Sin mayúscula, sin punto, palabras pegadas, letra difícil de leer; a veces no usa la palabra pedida | La lista de 6 pasos de `#oracion-escribir`, revisando juntos cada oración |
| **r / rr** | rr al inicio ("rrata"), r simple entre vocales con sonido fuerte | La regla corta: rr solo entre dos vocales |

**Lo que sale bien** y conviene reforzar: alfabeto y mayúsculas/minúsculas, sustantivos propios y comunes, -aba con b, emisor y receptor, el semáforo, las palabras trabadas en ejercicios de unir con imagen.

**Varias páginas quedaron sin hacer o incompletas** (marcadas "falta hacer" o "incompleto"), sobre todo en las familias cr, dr, cl, bl y en escribir oraciones. Son buena práctica de repaso porque el material ya está en el libro.

---

## 4. Para administradores y desarrolladores

### Cómo quedó en la app

- **Materia:** `src/content/curriculum.ts`, `id: 'espanol'`, `name: 'Español'`, `emoji: '📚'`, `source: 'contenido/espanol.html'`.
- **Temas** (`Topic`, ids únicos en toda la app y para siempre), uno por unidad del material:

  | Topic id | Título | `source` | Subtemas (`Q.subs`, ancla) |
  |---|---|---|---|
  | `abecedario` | El abecedario | `u1` | letras `abc-letras`, mayúsculas `abc-mayusculas`, antes-después `abc-orden`, ordenar palabras `abc-palabras` |
  | `silaba` | La sílaba | `u2` | qué es `silaba-que-es`, cuántas `silaba-cantidad`, tónica `silaba-tonica` |
  | `ortografia` | Normas ortográficas | `u3` | mp-mb `orto-mp-mb`, -aba `orto-aba`, r-rr `orto-r-rr`, g `orto-g` |
  | `trabadas` | Sílabas trabadas | `u4` | qué son `trabadas-que-son`, familias `trabadas-familias` |
  | `oraciones` | Palabras y oraciones | `u5` | `oracion-sustantivos`, `oracion-numero`, `oracion-concordancia`, `oracion-mayuscula`, `oracion-puntos`, `oracion-coma`, `oracion-escribir` |
  | `textos` | Los textos | `u6` | `texto-que-es`, `texto-narrativo`, `texto-expositivo`, `texto-descriptivo`, `texto-literarios` |
  | `informativos` | Textos informativos | `u7` | `info-que-son`, `info-periodico`, `info-revista`, `info-enciclopedia`, `info-internet` |
  | `comunicacion` | La comunicación | `u8` | `comu-elementos`, `comu-hablar`, `comu-proposito`, `comu-lenguaje`, `comu-intencion`, `comu-mensaje` |
  | `lectura` | Leer y entender | `u9` | `leer-estrategias`, `leer-lecturas` |

  En `lectura`, cada lectura es un subtema propio (`luly`, `semaforo`, `fresas`, `perezosos`, ancla `leer-lecturas`), además de `estrategias`. En `textos`, el cuento de Topito (ejemplo de `#texto-narrativo`) también es una lectura, subtema `topito`, para que sus preguntas y la secuencia "La historia de Topito" muestren el cuento.
- **Palabras clave** (`Q.terms`): salen de `#glosario` en `espanol.html`. Se agregaron filas para que cada tema tenga al menos 3 (mayúscula, minúscula, doble erre, m antes de p y b, terminación -aba, familias de sílabas, periódico, revista, enciclopedia, internet). `lectura` tiene 3; el test pide 3 o más.
- **Tests:** `tests/unit/content.test.ts` revisa cada tema contra el material de su propia materia.

### Lo que encaja bien con las actividades actuales

- **`Q.cat`** para categorías cerradas: monosílaba/bisílaba/trisílaba/polisílaba; propio/común; singular/plural; narrativo/expositivo/descriptivo; las 4 intenciones; los 4 propósitos; formal/informal; emisor/receptor/mensaje.
- **`SortSet`** (Clasificar): palabras en propio/común, en tónica con o sin tilde, en ge-gi / gue-gui / güe-güi, en literario/no literario.
- **`OrderSet`** (Ordenar): ordenar 3-5 palabras alfabéticamente; las partes de un texto narrativo; la secuencia de una lectura (jardín de fresas).
- **`Q.vf`**: las afirmaciones de teoría (ver banco abajo).

### Lo que no encaja (todavía)

- **Completar con letras o sílabas** ("pin___no", "ca_pana"): resuelto con `Q.cat` de opciones fijas (gui/gi/güi, m/n, r/rr…) dentro de `Q.spell`. Las familias trabadas usan `Q.mc` con 4 sílabas.
- **Escribir oraciones, trazar letras, dibujar líneas para unir**: no hay actividad de texto libre ni de trazado. Unir palabra con imagen tampoco, porque las respuestas nunca llevan dibujo (`types.ts`: "a drawing can contradict the answer"). Hay que reformularlas como texto.
- **Lecturas**: resuelto con la actividad *Lecturas* (`Topic.readings`, `Q.read`). El texto se muestra con cada pregunta, también en Repaso, Examen y Mezclado.

### Cuidado con la lectura en voz alta (🔊)

Resuelto con `Q.spell`: el 🔊 de la pregunta lee una instrucción y las opciones no tienen 🔊. Las preguntas de sílaba tónica muestran la palabra separada en sílabas.

- En preguntas de ortografía, **leer en voz alta la palabra da la respuesta**: "girasol" dicho en voz alta no dice si va con g o j, pero "pingüino" sí revela que la u suena. Las preguntas de ortografía deberían leer la instrucción, no la palabra completa, o leer solo las opciones.
- Las voces del sistema leen mal palabras sueltas como "güe", "gui", "rr" o "mb". Mejor no ofrecer 🔊 en opciones que son sílabas sueltas, o escribirlas para que suenen bien ("ge con u", "doble erre").
- Las preguntas de sílaba tónica dependen de la pronunciación; la voz puede acentuar raro. Mejor apoyarse en la palabra escrita con la sílaba marcada.
- En "¿qué intención tiene…?", la voz lee los signos ¿? ¡! como entonación, lo cual ayuda.

---

## 5. Banco de preguntas para el futuro

Escritas para la app, a partir de los ejercicios y pruebas (sin copiar los ítems tal cual). Tipo: **mc** (opción múltiple), **cat** (categorías cerradas), **vf** (verdadero/falso), **sort** (clasificar), **order** (ordenar). ✅ = respuesta.

### Abecedario
1. **cat** ¿Cuántas letras tiene nuestro abecedario? 25 · 26 · ✅27 · 30
2. **mc** ¿Cuántas vocales hay? ✅5 · 4 · 6 · 22
3. **mc** ¿Qué letra va entre la b y la d? ✅c · a · e · ch
4. **mc** ¿Qué letra va después de la n? ✅ñ · o · m · p
5. **mc** ¿Qué letra va entre la w y la y? ✅x · v · z · w
6. **mc** ¿Qué letra va antes de la g? ✅f · h · e · j
7. **mc** ¿Cuál es la minúscula de Q? ✅q · p · g · d
8. **mc** ¿Cuál es la mayúscula de r? ✅R · P · B · K
9. **vf** "Al abecedario también se le llama alfabeto." (V) / "El abecedario tiene 22 vocales." (F)
10. **order** Ordena: princesa, blusa, frasco, glaciar, esponja → blusa, esponja, frasco, glaciar, princesa
11. **order** Ordena: cuna, casa, cielo → casa, cielo, cuna
12. **mc** ¿Qué grupo está en orden alfabético? ✅brisa – Francia – golondrina – piedra · blusa – camisa – ladrillo – edredón · uva – bicicleta – clavel – lápiz · tulipán – cruz – árbol – sonrisa

### Sílaba
1. **cat** "sol" es… ✅monosílaba · bisílaba · trisílaba · polisílaba
2. **cat** "iglú" es… monosílaba · ✅bisílaba · trisílaba · polisílaba
3. **cat** "culebra" es… monosílaba · bisílaba · ✅trisílaba · polisílaba
4. **cat** "hipopótamo" es… monosílaba · bisílaba · trisílaba · ✅polisílaba
5. **sort** Por número de sílabas: pez, mesa, pájaro, medicina, sal, bota, almuerzo, elefante
6. **mc** ¿Cuál es la sílaba tónica de "escalera"? ✅le · es · ca · ra
7. **mc** ¿Cuál es la sílaba tónica de "corazón"? ✅zón · co · ra · co-ra
8. **vf** "La sílaba tónica siempre lleva tilde." (F) / "Hay sílabas tónicas sin tilde, como en 'escuela'." (V)
9. **vf** "La sílaba átona es la de mayor intensidad." (F) / "La sílaba tónica es la que suena más fuerte." (V)
10. **vf** "La tilde se escribe sobre las vocales." (V) / "La tilde son dos puntitos sobre la u." (F)
11. **sort** Tónica con tilde / sin tilde: sacó, granja, también, fiesta, maíz, gallina, llegó, perro
12. **mc** ¿Cuál es el primer sonido de "mar"? ✅m · a · r · ma

### Normas ortográficas
1. **cat** ca__pana → ✅m · n
2. **cat** ca__ción → m · ✅n
3. **cat** so__bra → ✅m · n
4. **cat** vie__to → m · ✅n
5. **vf** "Antes de p y b se escribe m." (V) / "Antes de b se escribe n." (F)
6. **cat** Mabel y su prima visit___ el parque todos los días. → -aba · -abas · ✅-aban
7. **cat** Tú jug___ en el recreo. → -aba · ✅-abas · -aban
8. **cat** camina__a → ✅b · v (caminaba). Y sua__e → b · ✅v (suave)
9. **cat** __ana (el animal que croa) → ✅r · rr
10. **cat** pe__o (el animal que ladra) → r · ✅rr
11. **vf** "La rr nunca va al inicio de una palabra." (V) / "Ratón se escribe con rr." (F)
12. **cat** pin__ino → gui · ✅güi · gi
13. **cat** __rasol → gui · güi · ✅gi
14. **cat** __tarra → ✅gui · güi · gi
15. **cat** ci__eña → gue · ✅güe · ge
16. **cat** __latina → gue · güe · ✅ge
17. **vf** "En 'guitarra' la u no suena." (V) / "En 'pingüino' la u no suena." (F)
18. **mc** ¿Cómo se llaman los dos puntitos de la ü? ✅diéresis · tilde · coma · punto

(El 9 es buena prueba de la regla corregida: al inicio suena fuerte, pero va una sola r.)

### Sílabas trabadas
1. **cat** ___llo (insecto que canta) → ✅gri · cri · fri
2. **cat** ___sa (fruta roja) → ✅fre · bre · cre
3. **cat** ___cha (señala el camino) → ✅fle · ble · cle
4. **cat** pie___ → ✅dra · bra · gra
5. **cat** ___ma (para la piel) → ✅cre · gre · fre
6. **cat** ___vo (con martillo) → ✅cla · bla · fla
7. **cat** ___sa (ropa) → ✅blu · bru · flu
8. **sort** Por familia: grúa, flor, crema, dragón, blusa, clavo, fresa, brazo
9. **vf** "En una sílaba trabada la segunda consonante es r o l." (V) / "'Sol' tiene una sílaba trabada." (F)

### Palabras y oraciones
1. **cat** "Cartago" es un sustantivo… ✅propio · común
2. **cat** "helado" es un sustantivo… propio · ✅común
3. **sort** Propio / común: Daniel, carro, París, ropa, Olivia, burro, zapato, Irina
4. **vf** "Los sustantivos propios se escriben con mayúscula." (V) / "'mesa' es un sustantivo propio." (F)
5. **cat** "lápiz" es… ✅singular · plural
6. **sort** Singular / plural: nubes, playa, papeles, lámpara, montañas, piso, lápiz, maletas
7. **mc** ¿Qué oración tiene concordancia? ✅Las mariposas vuelan en el jardín. · El tigres ruge cuando está enojado. · Claudia compró unos vestido nuevos. · Los perro corre.
8. **cat** ___ golondrina es de color blanco. → El · ✅La · Los
9. **cat** El punto que termina todo el texto es… punto y seguido · punto y aparte · ✅punto final
10. **cat** Si después del punto la oración sigue en el mismo renglón, es… ✅punto y seguido · punto y aparte · punto final
11. **mc** ¿En cuál oración se usa bien la coma? ✅Mis frutas favoritas son la uva, el melón, la sandía y las fresas. · Mi mamá, me, compró, un helado. · En el bosque hay muchas plantas y árboles, · El, perro ladra.
12. **vf** "Una oración empieza con mayúscula." (V) / "Una oración termina con coma." (F)

### Los textos
1. **cat** "Había una vez un conejo llamado Topito…" es un texto… ✅narrativo · expositivo · descriptivo
2. **cat** "Las abejas viven en colmenas y hacen miel…" es un texto… narrativo · ✅expositivo · descriptivo
3. **cat** "Mi gato es suave, gris y de ojos verdes…" es un texto… narrativo · expositivo · ✅descriptivo
4. **cat** Tiene introducción, desarrollo y conclusión: ✅narrativo · expositivo · descriptivo
5. **cat** Describe objetos, animales y personas con adjetivos: narrativo · expositivo · ✅descriptivo
6. **cat** Explica detalles o da información sobre un tema: narrativo · ✅expositivo · descriptivo
7. **order** Partes del texto narrativo: introducción, desarrollo, conclusión
8. **mc** En la introducción… ✅se presentan los personajes, dónde y cuándo · se cuenta el final · se dan opiniones · se hace una lista
9. **sort** Literario / no literario: cuento, receta, fábula, noticia, poema, instrucciones, leyenda, anuncio
10. **mc** "La liebre y la tortuga" es una… ✅fábula · noticia · receta · enciclopedia
11. **vf** "La fábula deja una enseñanza." (V) / "La receta es un texto literario." (F)

### Textos informativos
1. **vf** "Los textos informativos no tienen personajes." (V) / "Los cuentos son textos informativos." (F)
2. **mc** Quiere juntar todas las áreas del conocimiento y va en orden alfabético: ✅enciclopedia · periódico · revista · cuento
3. **mc** Tiene secciones de noticias, deportes, anuncios y pasatiempos: ✅periódico · revista · enciclopedia · fábula
4. **mc** Habla de temas específicos como salud, mascotas o tecnología: ✅revista · periódico · leyenda · poema
5. **mc** Millones de computadoras conectadas como telaraña: ✅internet · revista · biblioteca · periódico
6. **sort** Informativo / no informativo: diccionario, cuento, periódico, fábula, enciclopedia, leyenda, revista, poema
7. **vf** "Los niños deben usar internet con un adulto." (V) / "Todo lo que existe está en internet." (F)
8. **cat** Una noticia sobre el acoso escolar es… receta · ✅noticia · anuncio

### La comunicación
1. **cat** Quien dice el mensaje es el… ✅emisor · receptor · mensaje
2. **cat** Quien escucha o lee es el… emisor · ✅receptor · mensaje
3. **cat** Lo que se dice es el… emisor · receptor · ✅mensaje
4. **cat** ¿Para qué se escribe una receta? informar · entretener · ✅instruir · interactuar
5. **cat** ¿Para qué se escribe un cuento? informar · ✅entretener · instruir · interactuar
6. **cat** ¿Para qué se escriben las noticias y los avisos? ✅informar · entretener · instruir · interactuar
7. **cat** "¡Hola, Juan! ¿Todo bien?" usa lenguaje… formal · ✅informal
8. **cat** "Disculpe, señora, ¿sabe dónde está la biblioteca?" usa lenguaje… ✅formal · informal
9. **cat** "¡Me alegra muchísimo verte!" → enunciativa · interrogativa · ✅exclamativa · imperativa
10. **cat** "En diciembre celebramos la Navidad." → ✅enunciativa · interrogativa · exclamativa · imperativa
11. **cat** "Cierre la puerta al salir." → enunciativa · interrogativa · exclamativa · ✅imperativa
12. **cat** "¿Quiere comer ensalada?" → enunciativa · ✅interrogativa · exclamativa · imperativa
13. **cat** "No me gusta el frío." → ✅enunciativa · interrogativa · exclamativa · imperativa
14. **vf** "Las oraciones interrogativas van entre ¿ ?" (V) / "Las oraciones imperativas siempre llevan ¿ ?" (F)
15. **mc** ¿Qué volumen de voz uso para hablar en clase? ✅ni muy bajito ni gritando · gritando · muy bajito · no hablo nunca

### Leer y entender
1. **cat** Pasar una línea debajo de las ideas importantes es… ✅subrayado · comentario · coherencia
2. **cat** Dar mi opinión sobre un tema es… subrayado · ✅comentario · coherencia
3. **cat** Que las ideas tengan sentido juntas es… subrayado · comentario · ✅coherencia
4. **mc** "Ana es tierna y amable." ¿Qué oración es coherente? ✅Sus amigos la quieren mucho. · Siempre responde grosera. · Pelea con todos. · No ayuda a nadie.
5. **mc** "A Martín le gusta mucho ir a la escuela." ¿Qué oración es coherente? ✅Se levanta feliz para no llegar tarde. · Llora cuando tiene que ir. · Prefiere ir a la playa. · Odia madrugar.
6. **mc** (Luly) ¿Qué le pasó a Luly? ✅Su luz no encendió. · Se perdió. · Se durmió. · Encontró la luna.
7. **mc** (Semáforo) El semáforo vehicular en amarillo significa… ✅cuidado, más despacio · alto · puede pasar · cruzar corriendo
8. **mc** (Semáforo) ¿Cuántos colores tiene el semáforo peatonal? ✅2 · 3 · 1 · 4
9. **order** (Jardín de fresas) Las plantas crecen → salen frutos rojos → la niña pregunta → el hermano dice que son fresas → las cuidan
10. **vf** (Perezosos) "El perezoso de tres dedos come plantas." (V) / "Es activo de día." (F)
