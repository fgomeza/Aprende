// Shape of the learning content. Ids are part of saved progress: never rename one.

/** `[id, text]`. Text only: answers never carry a picture. */
export type Choice = readonly [id: string, text: string];

/** A lesson card. `sub` is its subtopic: a subtopic's cards form one micro-lesson in Conocer. */
export type Lesson = { sub: string; emoji: string; title: string; lines: string[] };

/** Multiple choice (`Q.mc`, 4+ choices, 3 shown) or a closed set of categories (`Q.cat`, all shown). */
export type ChoiceQuestion = {
  id: string;
  q: string;
  answer: string;
  choices: Choice[];
  cat?: boolean;
  why?: string;
};

/** Verdadero / falso: one wording is picked each time; at least one true and one false. */
export type TrueFalseQuestion = {
  id: string;
  vf: (readonly [sentence: string, isTrue: boolean])[];
  why?: string;
};

export type Question = ChoiceQuestion | TrueFalseQuestion;

/** `[id, text, groupId, why?]`. No picture: a drawing can contradict the answer. */
export type SortExample = readonly [id: string, text: string, group: string, why?: string];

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
};

export type OrderSet = { id: string; title: string; emoji: string; steps: string[]; sub?: string };

/** `source` is the id of its section in contenido/ciencias.html ("Ver esto en el material"). */
export type Subtopic = { id: string; name: string; quiz: string[]; source: string };

/** A key word for "Mis palabras". It unlocks when one of its `quiz` questions is answered right. */
export type Term = { id: string; word: string; def: string; quiz: string[]; alias: string };

export type Extra = 'cambios' | 'explorar';

export type Topic = {
  id: string;
  title: string;
  emoji: string;
  /** Anchor in contenido/ciencias.html. */
  source: string;
  lessons: Lesson[];
  quiz: Question[];
  sort?: SortSet[];
  order?: OrderSet[];
  extras?: Extra[];
  subs?: Subtopic[];
  terms?: Term[];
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
export type Subject = { id: string; name: string; source: string; topics: string[] };
