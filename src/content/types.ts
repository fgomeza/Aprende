// Shape of the learning content. Ids are part of saved progress: never rename one.

/** `[id, text]`. Text only: answers never carry a picture. */
export type Choice = readonly [id: string, text: string];

/** A table on a lesson card: a header row and rows with one cell per header. */
export type CardTable = { head: string[]; rows: string[][] };

/**
 * A lesson card: one paragraph or one table of the material. `sub` is its subtopic: a subtopic's
 * cards form one micro-lesson in Conocer. A card has lines, a table, or both (lines first).
 */
export type Lesson = { sub: string; emoji: string; title: string; lines: string[]; table?: CardTable };

/** Set by `Q.read` and `Q.spell`, on any kind of question. */
export type QuestionExtras = {
  /** Id of the topic's reading the question is about: its text is shown with the question. */
  reading?: string;
  /** What 🔊 reads instead of the question (spelling: saying the word would give the answer). */
  say?: string;
  /** No 🔊 on the options (bare letters and syllables, which voices misread or give away). */
  silentChoices?: boolean;
};

/** Multiple choice (`Q.mc`, 4+ choices, 3 shown) or a closed set of categories (`Q.cat`, all shown). */
export type ChoiceQuestion = QuestionExtras & {
  id: string;
  q: string;
  answer: string;
  choices: Choice[];
  cat?: boolean;
  why?: string;
  /** Ficha del alimento: [food, row] ("Limón", "Sabor"). Elsewhere it is a plain question. */
  ficha?: readonly [food: string, row: string];
  /**
   * Respuesta corta: in practice it is asked with no options ("Piensa y revela") and this text,
   * every accepted answer, is revealed. In the exam it is a plain multiple choice.
   */
  recall?: string;
};

/** Verdadero / falso: one wording is picked each time; at least one true and one false. */
export type TrueFalseQuestion = QuestionExtras & {
  id: string;
  vf: (readonly [sentence: string, isTrue: boolean])[];
  why?: string;
};

export type Question = ChoiceQuestion | TrueFalseQuestion;

/**
 * `[id, text, groupId, why?, full?]`. No picture: a drawing can contradict the answer. `full`: the
 * complete word when `text` has a gap (spelling sets), shown once the example is sorted.
 */
export type SortExample = readonly [id: string, text: string, group: string, why?: string, full?: string];

export type SortSet = {
  id: string;
  title: string;
  emoji: string;
  groups: Choice[];
  items: SortExample[];
  /** Keeps older progress ids (materia uses 'estado' → `materia.estado.<item>`). */
  prefix?: string;
  /** Subtopic id, set by `Q.subs`. */
  sub?: string;
  /** Spelling set: examples have a gap; 🔊 reads this instruction instead of the example. */
  spell?: string;
  /**
   * 'refri': the groups are the zones of a fridge, drawn in place and never shuffled (where a food
   * goes is what is learned). Group ids: congelador, superior, central, inferior, puerta-arriba,
   * puerta-medio, puerta-abajo.
   */
  layout?: 'refri';
  /** Group id → what goes there, shown after a wrong tap on that group ("Ahí van las bebidas."). */
  rules?: Record<string, string>;
};

/** `reading`: id of the topic's reading the sequence comes from; its text is shown with it. */
export type OrderSet = {
  id: string;
  title: string;
  emoji: string;
  steps: string[];
  sub?: string;
  reading?: string;
  /** Syllables: 🔊 reads this instruction instead of the title, and the steps get no 🔊. */
  spell?: string;
};

/**
 * Une con una línea: pairs `[id, left, right]` (left "El bombero", right "Apaga incendios").
 * `left` and `right` name the columns. `ask` is the question for one pair asked alone, with `{}`
 * for the left text in lowercase ("¿Qué hace {}?"). Progress ids: `<topic>.par.<set>.<pair>`.
 */
export type MatchSet = {
  id: string;
  title: string;
  emoji: string;
  left: string;
  right: string;
  ask: string;
  pairs: (readonly [id: string, left: string, right: string])[];
  sub?: string;
};

/** `source` is the id of its section in the subject's material ("Ver esto en el material"). */
export type Subtopic = { id: string; name: string; quiz: string[]; source: string };

/** A key word for "Mis palabras". It unlocks when one of its `quiz` questions is answered right. */
export type Term = { id: string; word: string; def: string; quiz: string[]; alias: string };

/** A short text to read (Lecturas). Its questions are tagged with `Q.read` and belong to `sub`. */
export type Reading = { id: string; title: string; emoji: string; sub: string; text: string[] };

export type Extra = 'cambios' | 'explorar';

export type Topic = {
  id: string;
  title: string;
  emoji: string;
  /** Anchor in the subject's material (public/contenido/<subject>.html). */
  source: string;
  lessons: Lesson[];
  quiz: Question[];
  sort?: SortSet[];
  order?: OrderSet[];
  match?: MatchSet[];
  extras?: Extra[];
  subs?: Subtopic[];
  terms?: Term[];
  readings?: Reading[];
};

// ---- La materia: the data behind Cambios and Explorar.
export type StateId = 'solido' | 'liquido' | 'gas';
export type Heat = 'gana' | 'pierde';
export type MatterState = {
  name: string;
  emoji: string;
  rule: string;
  examples: Choice[];
};
export type Change = {
  id: string;
  name: string;
  aliases: string[];
  from: StateId;
  to: StateId;
  heat: Heat;
  emoji: string;
  example: string;
};
export type MatterTopic = Topic & {
  states: Record<StateId, MatterState>;
  changes: Change[];
  heat: Record<Heat, readonly [emoji: string, text: string]>;
  steamNote: string;
};

export function isMatterTopic(t: Topic): t is MatterTopic {
  return 'states' in t && 'changes' in t;
}

export type Grade = { id: string; name: string; subjects: Subject[] };
/** `source` is the subject's material, served from public/ (e.g. 'contenido/ciencias.html'). */
export type Subject = { id: string; name: string; emoji: string; source: string; topics: Topic[] };
