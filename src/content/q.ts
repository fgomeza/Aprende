// Shorthands for writing topic quizzes. All facts come from contenido/ciencias.html.
import type { Choice, ChoiceQuestion, Topic, TrueFalseQuestion } from './types';

export const Q = {
  /** Multiple choice: the answer plus two random others from at least 4 choices, so the trio changes. */
  mc(id: string, q: string, answer: string, choices: Choice[], why?: string): ChoiceQuestion {
    return { id, q, answer, choices, why };
  },
  /** A closed set of categories (e.g. sólido / líquido / gaseoso): all of them are shown, shuffled. */
  cat(id: string, q: string, answer: string, categories: Choice[], why?: string): ChoiceQuestion {
    return { id, q, answer, choices: categories, cat: true, why };
  },
  /** Verdadero / falso with at least one true and one false wording of the same fact. */
  vf(id: string, variants: TrueFalseQuestion['vf'], why?: string): TrueFalseQuestion {
    return { id, vf: variants, why };
  },
  /**
   * Subtopics, named after the headings in contenido/ciencias.html. `list` is
   * [[id, name, [quiz ids…], anchor], …]; `anchor` is the id of the section that teaches it.
   * `sets` maps each sort/order set id to a subtopic id.
   */
  subs(
    topic: Topic,
    list: [id: string, name: string, quiz: string[], source: string][],
    sets: Record<string, string>,
  ): void {
    topic.subs = list.map(([id, name, quiz, source]) => ({ id, name, quiz, source }));
    for (const set of [...(topic.sort ?? []), ...(topic.order ?? [])]) set.sub = sets[set.id];
  } /**
   * "Mis palabras": [[id, word, definition, [quiz ids], alias?], …]. Same words as
   * contenido/ciencias.html › Palabras clave.
   */,
  terms(topic: Topic, list: [id: string, word: string, def: string, quiz: string[], alias?: string][]): void {
    topic.terms = list.map(([id, word, def, quiz, alias]) => ({ id, word, def, quiz, alias: alias ?? '' }));
  },
};
