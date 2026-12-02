// Shapes shared by the domain modules, the stores and the screens.

/** Per-item totals (localStorage `aprende.v1` items). `last` is YYYY-MM-DD or ''. */
export type ItemProgress = { seen: number; missed: number; last: string };

/** What round picking needs to know about past answers. */
export type ProgressReader = { get(pid: string): ItemProgress };

/** `src`: 'p' practice, 'e' exam. */
export type Source = 'p' | 'e';

/**
 * Dated answer (localStorage `aprende.log.v1` entries): [date, pid, ok 0/1, src, given?, exam?].
 * `given` is the id of the wrong option picked ('' when absent but `exam` is set); `exam` is the id
 * of the exam the answer belongs to. Older 4-field entries stay valid.
 */
export type AnswerEvent =
  | [date: string, pid: string, ok: 0 | 1, src: Source]
  | [date: string, pid: string, ok: 0 | 1, src: Source, given: string]
  | [date: string, pid: string, ok: 0 | 1, src: Source, given: string, exam: string];

/** "No entendí": [date, topic, sub, pid] (pid '' on lesson cards). */
export type Doubt = [date: string, topic: string, sub: string, pid: string];

export type ExamAnswer = {
  pid: string;
  kind: 'quiz' | 'sort' | 'order';
  topic: string;
  pts: number;
  max: number;
  q: string;
  given: string;
  answer: string;
  why: string;
};

export type SavedExam = {
  /** Missing on exams saved before ids existed. */
  id?: string;
  date: string;
  topics: string[];
  points: number;
  max: number;
  nota: number;
  answers: ExamAnswer[];
};
