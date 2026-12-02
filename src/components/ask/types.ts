// What every question reports when it is answered (old Ask opts.onAnswer).
export type AskResult = {
  ok: boolean;
  pts: number;
  max: number;
  q: string;
  given: string;
  /** Id of the option picked (multiple choice, sorting), kept in the log to spot confusions. */
  givenId?: string;
  answer: string;
  why: string;
  mistakes?: number;
};

/** "No entendí" target. `lesson: true` also offers to re-read that subtopic's lesson. */
export type DoubtTarget = { topic: string; sub: string | undefined; pid: string; lesson: boolean };

export type AskProps = {
  onAnswer?: (r: AskResult) => void;
  /** With onNext, a "Seguir" button (or nextLabel) appears after the answer. */
  onNext?: () => void;
  nextLabel?: string;
  /** Adds a "No entendí" button to the feedback. */
  doubt?: DoubtTarget;
};
