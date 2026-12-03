// Shorthands for writing topic quizzes. All facts come from the subject's material
// (public/contenido/<subject>.html).
import type { Choice, ChoiceQuestion, Question, Topic, TrueFalseQuestion } from './types';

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
  /** Questions about one of the topic's readings: its text is shown with each of them. */
  read<T extends Question>(reading: string, questions: T[]): T[] {
    return questions.map((q) => ({ ...q, reading }));
  },
  /**
   * A spelling question: 🔊 reads `say` instead of the question, and the options get no 🔊.
   * Reading "pingüino" aloud gives away the ü; voices misread bare syllables like "güe".
   */
  spell<T extends Question>(q: T, say: string): T {
    return { ...q, say, silentChoices: true };
  },
  /**
   * Subtopics, named after the headings in the subject's material. `list` is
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
   * the subject's material › Palabras clave.
   */,
  terms(topic: Topic, list: [id: string, word: string, def: string, quiz: string[], alias?: string][]): void {
    topic.terms = list.map(([id, word, def, quiz, alias]) => ({ id, word, def, quiz, alias: alias ?? '' }));
  },
};
