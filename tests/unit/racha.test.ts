// "Aprende y practica": picking subtopics and questions, and a run's comebacks.
import { index } from '@/domain/quiz';
import {
  answerRun,
  COMEBACK_GAP,
  IDLE_END_MS,
  IDLE_WARN_MS,
  idlePhase,
  newRun,
  nextUnit,
  QW,
  questionStats,
  questionWeight,
  rightsInRow,
  startUnit,
  takeNext,
  unitKey,
  unitOf,
  unitQuestions,
  units,
  weightedSample,
  type Unit,
} from '@/domain/racha';
import { seeded } from '@/domain/random';
import type { AnswerEvent } from '@/domain/types';

const idx = index();
const TODAY = '2026-12-03';
const queColor: Unit = { topic: 'piel', sub: 'color' };
const queEs: Unit = { topic: 'piel', sub: 'que-es' };

/** Every question of a subtopic answered `ok` on `date`, `times` times. */
function answers(u: Unit, ok: 0 | 1, date: string, times = 1): AnswerEvent[] {
  const pids = [...idx.values()].filter((e) => e.topic === u.topic && e.sub === u.sub).map((e) => e.pid);
  const out: AnswerEvent[] = [];
  for (let t = 0; t < times; t++) for (const p of pids) out.push([date, p, ok, 'p']);
  return out;
}

function countPicks(list: Unit[], events: AnswerEvent[], n = 2000) {
  const rng = seeded(7);
  const c = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const u = nextUnit({ units: list, events, index: idx, today: TODAY, recent: [], rng })!;
    c.set(unitKey(u), (c.get(unitKey(u)) ?? 0) + 1);
  }
  return c;
}

describe('units', () => {
  it('lists subtopics with something to read and questions, only from the given topics', () => {
    const list = units(['piel'], idx);
    expect(list.length).toBeGreaterThan(2);
    expect(list.every((u) => u.topic === 'piel')).toBe(true);
  });
  it('a subtopic with a reading is read as that reading', () => {
    const luly = units(['lectura'], idx).find((u) => u.sub === 'luly');
    expect(luly?.reading).toBe('luly');
  });
});

describe('unitOf', () => {
  it('a subtopic with a reading is that reading; one with lesson cards, its cards', () => {
    expect(unitOf('lectura', 'luly')).toEqual({ topic: 'lectura', sub: 'luly', reading: 'luly' });
    expect(unitOf('piel', 'que-es')).toEqual({ topic: 'piel', sub: 'que-es' });
  });
  it('null for an unknown topic or subtopic', () => {
    expect(unitOf('nope', 'que-es')).toBeNull();
    expect(unitOf('piel', 'nope')).toBeNull();
  });
});

describe('question weights', () => {
  it('missed last time > never answered > 1 right > 3 right in a row', () => {
    const w = (events: AnswerEvent[]) => questionWeight(questionStats(events).get('x'));
    const wrong = w([[TODAY, 'x', 0, 'p']]);
    const fresh = w([]);
    const one = w([[TODAY, 'x', 1, 'p']]);
    const three = w([
      [TODAY, 'x', 1, 'p'],
      [TODAY, 'x', 1, 'p'],
      [TODAY, 'x', 1, 'p'],
    ]);
    expect([wrong, fresh, one, three]).toEqual([QW.wrong, QW.fresh, 0.5, 0.125]);
  });
  it('never drops below the floor, and one miss puts it back on top', () => {
    const many: AnswerEvent[] = Array.from({ length: 30 }, () => [TODAY, 'x', 1, 'p']);
    expect(questionWeight(questionStats(many).get('x'))).toBe(QW.floor);
    expect(questionWeight(questionStats([...many, [TODAY, 'x', 0, 'p']]).get('x'))).toBe(QW.wrong);
  });
  it('rightsInRow counts only since the last wrong answer', () => {
    const e: AnswerEvent[] = [
      [TODAY, 'x', 1, 'p'],
      [TODAY, 'x', 1, 'p'],
      [TODAY, 'x', 0, 'p'],
      [TODAY, 'x', 1, 'p'],
      [TODAY, 'y', 0, 'p'],
    ];
    expect(rightsInRow(e, 'x')).toBe(1);
    expect(rightsInRow(e, 'y')).toBe(0);
  });
  it('sampling draws missed questions far more often than ones right 3 times in a row', () => {
    const rng = seeded(3);
    let missed = 0;
    for (let i = 0; i < 1000; i++) {
      const [first] = weightedSample(['missed', 'known'], 1, (p) => (p === 'missed' ? QW.wrong : 0.125), rng);
      if (first === 'missed') missed++;
    }
    expect(missed).toBeGreaterThan(900);
  });
  it('a subtopic gives at most 5 questions, all its own', () => {
    const qs = unitQuestions({ topic: 'piel', sub: 'tacto' }, idx, new Map(), seeded(1));
    expect(qs).toHaveLength(5);
    expect(new Set(qs).size).toBe(5);
    expect(qs.every((p) => idx.get(p)?.sub === 'tacto')).toBe(true);
  });
});

describe('picking the next subtopic', () => {
  it('a weak subtopic comes far more often than a mastered one', () => {
    const events = [
      ...answers(queColor, 1, '2026-12-01'),
      ...answers(queColor, 1, TODAY),
      ...answers(queEs, 0, TODAY),
    ];
    const c = countPicks([queColor, queEs], events);
    expect(c.get(unitKey(queEs))!).toBeGreaterThan(3 * (c.get(unitKey(queColor)) ?? 0));
  });
  it('a subtopic not practiced for 14 days beats one practiced today', () => {
    const events = [...answers(queColor, 1, '2026-11-19'), ...answers(queEs, 1, TODAY)];
    const c = countPicks([queColor, queEs], events);
    expect(c.get(unitKey(queColor))!).toBeGreaterThan(c.get(unitKey(queEs))!);
  });
  it('skips the recent ones while others are left', () => {
    const list = units(['piel'], idx);
    const recent = list.slice(0, list.length - 1).map(unitKey);
    const rng = seeded(5);
    for (let i = 0; i < 50; i++) {
      const u = nextUnit({ units: list, events: [], index: idx, today: TODAY, recent, rng })!;
      expect(recent.slice(-3)).not.toContain(unitKey(u));
    }
  });
  it('with one subtopic, it is still picked; with none, null', () => {
    const one = nextUnit({
      units: [queEs],
      events: [],
      index: idx,
      today: TODAY,
      recent: [unitKey(queEs)],
      rng: seeded(1),
    });
    expect(one).toEqual(queEs);
    expect(
      nextUnit({ units: [], events: [], index: idx, today: TODAY, recent: [], rng: seeded(1) }),
    ).toBeNull();
  });
});

describe('a run', () => {
  const run = () => newRun(queEs, ['a', 'b', 'c']);

  it('right answers add to the streak; a wrong one keeps it and the subtopic goes on', () => {
    let r = takeNext(run())!;
    expect(r.cur).toBe('a');
    r = answerRun(r, true);
    expect(r.streak).toBe(1);
    r = answerRun(takeNext(r)!, false);
    expect(r.streak).toBe(1);
    expect(r.queue).toEqual(['c']);
    expect(r.comeback).toEqual([{ pid: 'b', dueAt: 2 + COMEBACK_GAP }]);
    expect(takeNext(r)!.cur).toBe('c');
  });

  it('a question missed inside a subtopic comes back in that subtopic after 3 answers', () => {
    let r = newRun(queEs, ['a', 'b', 'c', 'd', 'e']);
    r = answerRun(takeNext(r)!, false); // 'a' missed, answered = 1
    const asked: string[] = [];
    for (let i = 0; i < 4; i++) {
      r = takeNext(r)!;
      asked.push(r.cur!);
      r = answerRun(r, true);
    }
    expect(asked).toEqual(['b', 'c', 'd', 'a']);
    expect(r.queue).toEqual(['e']);
  });

  it('a missed question comes back after exactly 3 other answers, then leaves the list when right', () => {
    let r = answerRun(takeNext(run())!, false); // 'a' missed, answered = 1
    r = startUnit(r, queColor, ['x1', 'x2', 'x3', 'x4']);
    const asked: string[] = [];
    for (let i = 0; i < 4; i++) {
      r = takeNext(r)!;
      asked.push(r.cur!);
      r = answerRun(r, true);
    }
    expect(asked).toEqual(['x1', 'x2', 'x3', 'a']);
    expect(r.comeback).toEqual([]);
    expect(r.queue).toEqual(['x4']);
  });

  it('missed again, it comes back again', () => {
    let r = answerRun(takeNext(run())!, false);
    r = startUnit(r, queColor, ['x1', 'x2', 'x3', 'x4', 'x5']);
    for (let i = 0; i < 3; i++) r = answerRun(takeNext(r)!, true);
    r = takeNext(r)!;
    expect(r.cur).toBe('a');
    r = answerRun(r, false);
    expect(r.comeback).toEqual([{ pid: 'a', dueAt: 5 + COMEBACK_GAP }]);
  });

  it('at most one comeback per slot while the subtopic has questions', () => {
    let r = newRun(queEs, ['a', 'b']);
    r = answerRun(takeNext(r)!, false);
    r = startUnit(r, queColor, ['b']);
    r = answerRun(takeNext(r)!, false);
    r = startUnit(r, queEs, ['x1', 'x2', 'x3', 'x4']);
    // 'a' is due after answer 4, 'b' after answer 5.
    const order: string[] = [];
    for (let i = 0; i < 5; i++) {
      r = takeNext(r)!;
      order.push(r.cur!);
      r = answerRun(r, true);
    }
    // 'b' is due right after 'a', but one of the subtopic's own questions comes between them.
    expect(order).toEqual(['x1', 'x2', 'a', 'x3', 'b']);
  });

  it('a subtopic with nothing left returns null (time for a new one)', () => {
    expect(takeNext(newRun(queEs, []))).toBeNull();
  });
});

describe('idlePhase', () => {
  const min = 60_000;
  it('is active for under 24 minutes, counts down the 25th, then ends', () => {
    expect(IDLE_WARN_MS).toBe(24 * min);
    expect(IDLE_END_MS).toBe(25 * min);
    expect(idlePhase(0)).toEqual({ kind: 'active' });
    expect(idlePhase(24 * min - 1)).toEqual({ kind: 'active' });
    expect(idlePhase(24 * min)).toEqual({ kind: 'warn', secondsLeft: 60 });
    expect(idlePhase(24.5 * min)).toEqual({ kind: 'warn', secondsLeft: 30 });
    expect(idlePhase(25 * min - 1)).toEqual({ kind: 'warn', secondsLeft: 1 });
    expect(idlePhase(25 * min)).toEqual({ kind: 'end' });
    expect(idlePhase(10 * 60 * min)).toEqual({ kind: 'end' });
  });
});
