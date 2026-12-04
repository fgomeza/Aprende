// Shorthands for writing topic quizzes. All facts come from the subject's material
// (public/contenido/<subject>.html).
import type { Choice, ChoiceQuestion, Question, Topic, TrueFalseQuestion } from './types';

/** A row of a Ficha del alimento: [answer id, choices, why?]. */
type FichaRow = [answer: string, choices: Choice[], why?: string];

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
   * Respuesta corta: a multiple choice that practice asks with no options. `full` is every accepted
   * answer, revealed after the child thinks or says it ("carne, pollo, pescado o helado").
   */
  recall(q: ChoiceQuestion, full: string): ChoiceQuestion {
    return { ...q, recall: full };
  },
  /**
   * Ficha del alimento: three closed-set questions about one food (`<id>-color`, `-sabor`,
   * `-tamano`), each one also a plain question elsewhere ("¿Qué sabor tiene el limón?").
   */
  ficha(
    id: string,
    food: string,
    name: string,
    rows: { color: FichaRow; sabor: [answer: string, why?: string]; tamano: [answer: string, why?: string] },
    closed: { sabor: Choice[]; tamano: Choice[] },
  ): ChoiceQuestion[] {
    const row = (k: string, q: string, label: string, [answer, choices, why]: FichaRow): ChoiceQuestion => ({
      ...Q.cat(`${id}-${k}`, q, answer, choices, why),
      ficha: [food, label],
    });
    return [
      row('color', `¿De qué color es ${name}?`, 'Color', rows.color),
      row('sabor', `¿Qué sabor tiene ${name}?`, 'Sabor', [rows.sabor[0], closed.sabor, rows.sabor[1]]),
      row('tamano', `¿De qué tamaño es ${name}?`, 'Tamaño', [rows.tamano[0], closed.tamano, rows.tamano[1]]),
    ];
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
   * `sets` maps each sort/order/match set id to a subtopic id.
   */
  subs(
    topic: Topic,
    list: [id: string, name: string, quiz: string[], source: string][],
    sets: Record<string, string>,
  ): void {
    topic.subs = list.map(([id, name, quiz, source]) => ({ id, name, quiz, source }));
    for (const set of [...(topic.sort ?? []), ...(topic.order ?? []), ...(topic.match ?? [])])
      set.sub = sets[set.id];
  } /**
   * "Mis palabras": [[id, word, definition, [quiz ids], alias?], …]. Same words as
   * the subject's material › Palabras clave.
   */,
  terms(topic: Topic, list: [id: string, word: string, def: string, quiz: string[], alias?: string][]): void {
    topic.terms = list.map(([id, word, def, quiz, alias]) => ({ id, word, def, quiz, alias: alias ?? '' }));
  },
};
