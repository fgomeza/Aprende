// Progress, history, spaced review, the exam goals, the chosen subject, the streak runs and usage marks. Today: the browser's localStorage (keys in
// KEYS; never rename them, they hold saved progress). Later: a Supabase-backed implementation of the same
// interfaces (docs/supabase.md). Each store is independent: missing, invalid or blocked storage
// means it behaves as if there were no history, in memory for the visit.
import { addDays, DAY_RE, daysBetween, isoDay } from '@/domain/dates';
import type { AnswerEvent, Doubt, ItemProgress, ProgressReader, SavedExam, Source } from '@/domain/types';
import type { Mark } from '@/domain/usage';

/** Per-item totals that decide what comes up in practice. Recording also logs and reschedules. */
export interface ProgressStore extends ProgressReader {
  /** `given`: id of the option picked (kept on wrong answers, for confusions). `exam`: exam id. */
  record(pid: string, ok: boolean, src?: Source, given?: string, exam?: string): void;
  clear(): void;
}

/** Dated answer log, saved exams and "No entendí", for Mis resultados and Hoy. */
export interface HistoryStore {
  today(): string;
  /** Epoch seconds, the clock of `log`'s `at` (and of the usage marks). */
  now(): number;
  log(pid: string, ok: boolean, src?: Source, given?: string, exam?: string): void;
  events(): AnswerEvent[];
  /** Returns false (and saves nothing) when the exam is invalid. */
  saveExam(x: Omit<SavedExam, 'date'> & { date?: string }): boolean;
  exams(): SavedExam[];
  /** Removes a saved exam and its answers from the log. False when it isn't saved. */
  deleteExam(x: SavedExam): boolean;
  saveDoubt(x: { topic: string; sub?: string; pid?: string }): boolean;
  doubts(): Doubt[];
}

/** Spaced review (Leitner boxes) for "Repaso de hoy". */
export interface ReviewStore {
  /** Right → up one box, due after 1, 3, 7 or 14 days; wrong → box 1, due tomorrow. */
  record(pid: string, ok: boolean, today?: string): void;
  /** 0 when never answered. */
  box(pid: string): number;
  /** Due on or before `today`, still existing in `index`, optionally only from `topics`. Most overdue first, then lowest box. */
  due(today: string, index: ReadonlyMap<string, { topic: string }>, topics?: string[] | null): string[];
  all(): Record<string, ReviewItem>;
}
export type ReviewItem = { box: number; due: string };

/** The optional exam goal ("Mi examen"). */
export type Mission = { date: string; topics: string[] };
export interface MissionStore {
  get(): Mission;
  set(x: Partial<Mission>): Mission;
  clear(): void;
  /** Days from `today` to the exam: 0 today, negative passed, null without a date. */
  daysLeft(today: string): number | null;
  /** The topics to aim at: the chosen ones, or all of them. */
  topics(all: string[]): string[];
}

/** The subject being studied ("¿Qué materia?" on the home screen). Every screen follows it. */
export interface SubjectStore {
  get(): string;
  /** Unknown ids are ignored. Returns the current subject. */
  set(id: string): string;
  /** For useSyncExternalStore: called after every change. Returns the unsubscribe function. */
  subscribe(cb: () => void): () => void;
}

/** One run of "Aprende y practica": the day it started and the streak it reached. */
export type RachaRun = { date: string; n: number; id: string };

/** Every streak run, per subject, in the order played. */
export interface RachaStore {
  /** Saves the run's streak: updates the run with that id, or adds it. `n` below 1 is ignored. */
  save(subject: string, id: string, n: number): void;
  /** The subject's runs, oldest first. */
  runs(subject: string): RachaRun[];
  /** The subject's highest run (the earliest on a tie), or null. */
  best(subject: string): RachaRun | null;
}

/** When the app is used: one mark per screen opened and per answer (for "¿Cuándo uso Aprende?"). */
export interface UsageStore {
  /** A screen was opened: remembers subject and activity for the next marks, and saves a mark. */
  enter(subject: string, act: string): void;
  /** An action on the current screen (an answer). Nothing before the first `enter`. */
  mark(): void;
  /** Every saved mark, oldest first. */
  marks(): Mark[];
}

/** Subjects and their topic ids, passed in so the stores stay independent of the content. */
export type Catalog = {
  /** In curriculum order; the first is the default. */
  subjects: readonly string[];
  /** A subject's topic ids, or null to accept any topic (tests). */
  topicsOf(subject: string): readonly string[] | null;
};

/** Anything with getItem/setItem/removeItem (localStorage), or null for memory only. */
export type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;

export const KEYS = {
  progress: 'aprende.v1',
  log: 'aprende.log.v1',
  exams: 'aprende.examenes.v1',
  doubts: 'aprende.dudas.v1',
  review: 'aprende.repaso.v1',
  mission: 'aprende.mision.v1',
  subject: 'aprende.materia.v1',
  racha: 'aprende.racha.v1',
  usage: 'aprende.uso.v1',
} as const;

/** Ciencias was the only subject before subjects could be chosen, so its exam goal keeps KEYS.mission. */
export const LEGACY_MISSION_SUBJECT = 'ciencias';

/** Where a subject's exam goal is saved: `aprende.mision.v1` for Ciencias, `aprende.mision.<id>.v1` otherwise. */
export function missionKey(subject: string): string {
  return subject === LEGACY_MISSION_SUBJECT ? KEYS.mission : `aprende.mision.${subject}.v1`;
}
export const LIMITS = { events: 20000, exams: 50, doubts: 500, runs: 500, marks: 30000 } as const;
export const REVIEW_DAYS = [1, 3, 7, 14] as const;

function read(store: KeyValue, key: string): unknown {
  try {
    return store ? JSON.parse(store.getItem(key) ?? 'null') : null;
  } catch {
    return null;
  }
}
function write(store: KeyValue, key: string, value: unknown) {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* memory only */
  }
}
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object';
const count = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
const num = (v: unknown): v is number => typeof v === 'number' && v >= 0;
const has = <T>(o: Record<string, T>, k: string) => Object.prototype.hasOwnProperty.call(o, k);

export function validEvent(e: unknown): e is AnswerEvent {
  return (
    Array.isArray(e) &&
    e.length >= 4 &&
    e.length <= 7 &&
    typeof e[0] === 'string' &&
    DAY_RE.test(e[0]) &&
    typeof e[1] === 'string' &&
    (e[2] === 0 || e[2] === 1) &&
    (e[3] === 'p' || e[3] === 'e') &&
    e.slice(4, 6).every((x) => typeof x === 'string') &&
    (e.length < 7 || (Number.isInteger(e[6]) && (e[6] as number) > 0))
  );
}

export function validExam(x: unknown): x is SavedExam {
  return (
    isObj(x) &&
    (x.id === undefined || (typeof x.id === 'string' && x.id.length > 0)) &&
    typeof x.date === 'string' &&
    DAY_RE.test(x.date) &&
    Array.isArray(x.topics) &&
    num(x.points) &&
    num(x.max) &&
    x.points <= x.max &&
    num(x.nota) &&
    Array.isArray(x.answers) &&
    x.answers.every(
      (a: unknown) => isObj(a) && typeof a.pid === 'string' && num(a.pts) && num(a.max) && a.pts <= a.max,
    )
  );
}

export function validDoubt(d: unknown): d is Doubt {
  return (
    Array.isArray(d) &&
    d.length === 4 &&
    typeof d[0] === 'string' &&
    DAY_RE.test(d[0]) &&
    d.slice(1).every((x) => typeof x === 'string') &&
    (d[1] as string).length > 0 &&
    (d[2] as string).length > 0
  );
}

/** `now`: tests. */
export function createHistory(store: KeyValue, now: () => number = Date.now): HistoryStore {
  let events: AnswerEvent[] = [];
  let exams: SavedExam[] = [];
  let doubts: Doubt[] = [];
  const rawLog = read(store, KEYS.log);
  const rawExams = read(store, KEYS.exams);
  const rawDoubts = read(store, KEYS.doubts);
  if (isObj(rawLog) && rawLog.v === 1 && Array.isArray(rawLog.e)) {
    events = rawLog.e.filter(validEvent).slice(-LIMITS.events);
  }
  if (isObj(rawExams) && rawExams.v === 1 && Array.isArray(rawExams.exams)) {
    exams = rawExams.exams.filter(validExam).slice(-LIMITS.exams);
  }
  if (isObj(rawDoubts) && rawDoubts.v === 1 && Array.isArray(rawDoubts.d)) {
    doubts = rawDoubts.d.filter(validDoubt).slice(-LIMITS.doubts);
  }
  return {
    today: () => isoDay(),
    now: () => Math.floor(now() / 1000),
    log(pid, ok, src, given, exam) {
      const ms = now();
      const g = !ok && typeof given === 'string' && given ? given : '';
      const x = typeof exam === 'string' ? exam : '';
      const e: AnswerEvent = [
        isoDay(new Date(ms)),
        pid,
        ok ? 1 : 0,
        src === 'e' ? 'e' : 'p',
        g,
        x,
        Math.floor(ms / 1000),
      ];
      events.push(e);
      if (events.length > LIMITS.events) events = events.slice(-LIMITS.events);
      write(store, KEYS.log, { v: 1, e: events });
    },
    events: () => events.slice(),
    saveExam(input) {
      const x = { date: isoDay(), ...input };
      if (!validExam(x)) return false;
      exams.push(x);
      if (exams.length > LIMITS.exams) exams = exams.slice(-LIMITS.exams);
      write(store, KEYS.exams, { v: 1, exams });
      return true;
    },
    exams: () => exams.slice(),
    deleteExam(target) {
      const i = target.id ? exams.findIndex((y) => y.id === target.id) : exams.indexOf(target);
      if (i < 0) return false;
      const x = exams[i]!;
      exams.splice(i, 1);
      if (x.id) {
        events = events.filter((e) => e[5] !== x.id);
      } else {
        // Exams saved before ids existed: each answer removes the latest untagged exam event of
        // that day with the same question and result.
        const drop = new Set<number>();
        for (const a of x.answers) {
          const ok = a.pts === a.max ? 1 : 0;
          for (let k = events.length - 1; k >= 0; k--) {
            const e = events[k]!;
            if (!drop.has(k) && !e[5] && e[3] === 'e' && e[0] === x.date && e[1] === a.pid && e[2] === ok) {
              drop.add(k);
              break;
            }
          }
        }
        events = events.filter((_, k) => !drop.has(k));
      }
      write(store, KEYS.exams, { v: 1, exams });
      write(store, KEYS.log, { v: 1, e: events });
      return true;
    },
    saveDoubt(x) {
      const d = [isoDay(), String(x.topic || ''), String(x.sub || ''), String(x.pid || '')];
      if (!validDoubt(d)) return false;
      doubts.push(d);
      if (doubts.length > LIMITS.doubts) doubts = doubts.slice(-LIMITS.doubts);
      write(store, KEYS.doubts, { v: 1, d: doubts });
      return true;
    },
    doubts: () => doubts.slice(),
  };
}

export function createReview(store: KeyValue): ReviewStore {
  let items: Record<string, ReviewItem> = {};
  const raw = read(store, KEYS.review);
  if (isObj(raw) && raw.v === 1 && isObj(raw.items)) {
    for (const [pid, r] of Object.entries(raw.items)) {
      if (
        isObj(r) &&
        [1, 2, 3, 4].includes(r.box as number) &&
        typeof r.due === 'string' &&
        DAY_RE.test(r.due)
      ) {
        items[pid] = { box: r.box as number, due: r.due };
      }
    }
  }
  const save = () => write(store, KEYS.review, { v: 1, items });
  return {
    record(pid, ok, today = isoDay()) {
      const own = has(items, pid) ? items[pid] : undefined;
      const box = ok ? Math.min(4, (own?.box ?? 0) + 1) : 1;
      items = { ...items, [pid]: { box, due: addDays(today, ok ? REVIEW_DAYS[box - 1]! : 1) } };
      save();
    },
    box: (pid) => (has(items, pid) ? items[pid]!.box : 0),
    due(today, index, topics) {
      return Object.keys(items)
        .filter((pid) => {
          const x = index.get(pid);
          return items[pid]!.due <= today && x && (!topics || !topics.length || topics.includes(x.topic));
        })
        .sort((a, b) => {
          const x = items[a]!;
          const y = items[b]!;
          return x.due < y.due ? -1 : x.due > y.due ? 1 : x.box - y.box;
        });
    },
    all: () => structuredClone(items),
  };
}

/** `knownTopic` filters saved topic ids (unknown or duplicate ones are dropped). */
export function createMission(
  store: KeyValue,
  knownTopic: (id: string) => boolean,
  key: string = KEYS.mission,
): MissionStore {
  const clean = (x: unknown): Mission => {
    const o = isObj(x) ? x : {};
    const date = typeof o.date === 'string' && DAY_RE.test(o.date) ? o.date : '';
    const topics = Array.isArray(o.topics)
      ? o.topics.filter(
          (id: unknown, i: number, all: unknown[]): id is string =>
            typeof id === 'string' && knownTopic(id) && all.indexOf(id) === i,
        )
      : [];
    return { date, topics };
  };
  const raw = read(store, key);
  let m: Mission = isObj(raw) && raw.v === 1 ? clean(raw) : { date: '', topics: [] };
  const save = () => write(store, key, { v: 1, date: m.date, topics: m.topics });
  const get = () => ({ date: m.date, topics: m.topics.slice() });
  return {
    get,
    set(x) {
      m = clean(x);
      save();
      return get();
    },
    clear() {
      m = { date: '', topics: [] };
      save();
    },
    daysLeft: (today) => (m.date ? daysBetween(today, m.date) : null),
    topics: (all) => (m.topics.length ? m.topics.slice() : all.slice()),
  };
}

export function createProgress(
  store: KeyValue,
  history?: HistoryStore,
  review?: ReviewStore,
  usage?: UsageStore,
): ProgressStore {
  let data: Record<string, ItemProgress> = {};
  const raw = read(store, KEYS.progress);
  if (isObj(raw) && raw.v === 1 && isObj(raw.items)) {
    for (const [id, r] of Object.entries(raw.items)) {
      if (isObj(r) && count(r.seen) && count(r.missed) && r.missed <= r.seen) {
        data[id] = { seen: r.seen, missed: r.missed, last: String(r.last ?? '') };
      }
    }
  }
  const empty: ItemProgress = { seen: 0, missed: 0, last: '' };
  const own = (id: string) => (has(data, id) ? data[id] : undefined);
  return {
    get: (id) => own(id) ?? empty,
    record(id, ok, src, given, exam) {
      history?.log(id, ok, src, given, exam);
      review?.record(id, ok);
      usage?.mark();
      const r = own(id) ?? empty;
      data[id] = { seen: r.seen + 1, missed: r.missed + (ok ? 0 : 1), last: isoDay() };
      write(store, KEYS.progress, { v: 1, items: data });
    },
    clear() {
      data = {};
      try {
        store?.removeItem(KEYS.progress);
      } catch {
        /* memory only */
      }
    },
  };
}

type RachaEntry = [date: string, subject: string, n: number, id: string];

export function validRun(r: unknown): r is RachaEntry {
  return (
    Array.isArray(r) &&
    r.length === 4 &&
    typeof r[0] === 'string' &&
    DAY_RE.test(r[0]) &&
    typeof r[1] === 'string' &&
    r[1].length > 0 &&
    Number.isInteger(r[2]) &&
    (r[2] as number) >= 1 &&
    typeof r[3] === 'string' &&
    r[3].length > 0
  );
}

/** Saved as `{ v: 1, r: [[date, subject, n, id], …] }`, the last LIMITS.runs runs. */
export function createRacha(store: KeyValue): RachaStore {
  let runs: RachaEntry[] = [];
  const raw = read(store, KEYS.racha);
  if (isObj(raw) && raw.v === 1 && Array.isArray(raw.r)) runs = raw.r.filter(validRun).slice(-LIMITS.runs);
  const mine = (subject: string): RachaRun[] =>
    runs.filter((r) => r[1] === subject).map((r) => ({ date: r[0], n: r[2], id: r[3] }));
  return {
    save(subject, id, n) {
      const i = runs.findIndex((r) => r[3] === id && r[1] === subject);
      const entry: RachaEntry = [i >= 0 ? runs[i]![0] : isoDay(), subject, n, id];
      if (!validRun(entry)) return;
      runs = i >= 0 ? runs.map((r, k) => (k === i ? entry : r)) : [...runs, entry].slice(-LIMITS.runs);
      write(store, KEYS.racha, { v: 1, r: runs });
    },
    runs: mine,
    best(subject) {
      let top: RachaRun | null = null;
      for (const r of mine(subject)) if (!top || r.n > top.n) top = r;
      return top;
    },
  };
}

export function validMark(m: unknown): m is Mark {
  return (
    Array.isArray(m) &&
    m.length === 3 &&
    Number.isInteger(m[0]) &&
    (m[0] as number) > 0 &&
    typeof m[1] === 'string' &&
    m[1].length > 0 &&
    typeof m[2] === 'string' &&
    m[2].length > 0
  );
}

/** Saved as `{ v: 1, m: [[epochSeconds, subject, act], …] }`, the last LIMITS.marks marks. `now`: tests. */
export function createUsage(store: KeyValue, now: () => number = Date.now): UsageStore {
  let marks: Mark[] = [];
  let ctx: { subject: string; act: string } | null = null;
  const raw = read(store, KEYS.usage);
  if (isObj(raw) && raw.v === 1 && Array.isArray(raw.m)) marks = raw.m.filter(validMark).slice(-LIMITS.marks);
  const add = () => {
    if (!ctx) return;
    const m: Mark = [Math.floor(now() / 1000), ctx.subject, ctx.act];
    if (!validMark(m)) return;
    marks.push(m);
    if (marks.length > LIMITS.marks) marks = marks.slice(-LIMITS.marks);
    write(store, KEYS.usage, { v: 1, m: marks });
  };
  return {
    enter(subject, act) {
      ctx = { subject, act };
      add();
    },
    mark: add,
    marks: () => marks.slice(),
  };
}

/** Saved as `{ v: 1, id }`. Missing, invalid or unknown → the first subject. */
export function createSubject(store: KeyValue, subjects: readonly string[]): SubjectStore {
  const first = subjects[0] ?? '';
  const raw = read(store, KEYS.subject);
  let id =
    isObj(raw) && raw.v === 1 && typeof raw.id === 'string' && subjects.includes(raw.id) ? raw.id : first;
  const listeners = new Set<() => void>();
  return {
    get: () => id,
    set(next) {
      if (!subjects.includes(next) || next === id) return id;
      id = next;
      write(store, KEYS.subject, { v: 1, id });
      for (const cb of listeners) cb();
      return id;
    },
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

export type Stores = {
  progress: ProgressStore;
  history: HistoryStore;
  review: ReviewStore;
  subject: SubjectStore;
  racha: RachaStore;
  usage: UsageStore;
  /** Each subject's own exam goal. */
  missions(subject: string): MissionStore;
};

/** Tests: one subject, any topic. */
export const ANY_CATALOG: Catalog = { subjects: [LEGACY_MISSION_SUBJECT], topicsOf: () => null };

/** All stores over one backing store (localStorage in the app, null in tests). */
export function createStores(store: KeyValue, catalog: Catalog = ANY_CATALOG, now?: () => number): Stores {
  const history = createHistory(store, now);
  const review = createReview(store);
  const usage = createUsage(store, now);
  const missions = new Map<string, MissionStore>();
  return {
    progress: createProgress(store, history, review, usage),
    history,
    review,
    subject: createSubject(store, catalog.subjects),
    racha: createRacha(store),
    usage,
    missions(subject) {
      let m = missions.get(subject);
      if (!m) {
        const topics = catalog.topicsOf(subject);
        m = createMission(store, (id) => !topics || topics.includes(id), missionKey(subject));
        missions.set(subject, m);
      }
      return m;
    },
  };
}

let browser: Stores | null = null;

/** The app's stores, created on first use in the browser. */
export function browserStores(catalog?: Catalog): Stores {
  if (!browser) {
    let ls: KeyValue = null;
    try {
      ls = window.localStorage;
      // Some browsers expose localStorage but throw on use when storage is blocked.
      ls.getItem(KEYS.progress);
    } catch {
      ls = null;
    }
    browser = createStores(ls, catalog);
  }
  return browser;
}
