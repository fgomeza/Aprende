// The question shapes Hogar added: pairs (Une con una línea), fichas, respuesta corta, the fridge.
import { getTopic } from '@/content';
import { Q } from '@/content/q';
import { confusions } from '@/domain/stats';
import { index, matchItems, pairQuestion, pool, quizItems } from '@/domain/quiz';
import type { AnswerEvent } from '@/domain/types';

const prof = getTopic('profesiones')!;
const set = prof.match!.find((m) => m.id === 'que-hace')!;

describe('Une con una línea', () => {
  it('each pair is a pool entry with its own progress id', () => {
    const items = matchItems(prof, set);
    expect(items[0]!.pid).toBe(`profesiones.par.que-hace.${set.pairs[0]![0]}`);
    const e = pool(prof).find((x) => x.pid === 'profesiones.par.que-hace.bombero')!;
    expect(e.kind).toBe('par');
    expect(e.sub).toBe('que-hacen');
    expect(e.max).toBe(1);
  });

  it('a pair asked alone names the left side in lowercase', () => {
    const bombero = matchItems(prof, set).find((p) => p.id === 'bombero')!;
    expect(pairQuestion(set, bombero)).toBe('¿Qué hace el bombero?');
  });

  it('confusions name the right sides of the two pairs', () => {
    const ev: AnswerEvent[] = [
      ['2026-12-01', 'profesiones.par.que-hace.medico', 0, 'p', 'veterinario'],
      ['2026-12-02', 'profesiones.par.que-hace.medico', 0, 'e', 'veterinario'],
    ];
    expect(confusions(ev, index(), 2).map((c) => `${c.right}/${c.picked}`)).toEqual([
      'Cuida la salud de las personas/Cuida la salud de los animales',
    ]);
  });
});

describe('Ficha del alimento', () => {
  it('Q.ficha makes three closed-set questions that also stand alone', () => {
    const qs = Q.ficha(
      'x',
      'Limón',
      'el limón',
      {
        color: [
          'v',
          [
            ['v', 'Verde'],
            ['r', 'Rojo'],
            ['c', 'Café'],
          ],
        ],
        sabor: ['acido'],
        tamano: ['pequeno'],
      },
      {
        sabor: [
          ['acido', 'Ácido'],
          ['dulce', 'Dulce'],
        ],
        tamano: [
          ['pequeno', 'Pequeño'],
          ['grande', 'Grande'],
        ],
      },
    );
    expect(qs.map((q) => [q.id, q.q, q.cat, q.ficha])).toEqual([
      ['x-color', '¿De qué color es el limón?', true, ['Limón', 'Color']],
      ['x-sabor', '¿Qué sabor tiene el limón?', true, ['Limón', 'Sabor']],
      ['x-tamano', '¿De qué tamaño es el limón?', true, ['Limón', 'Tamaño']],
    ]);
  });
});

describe('Respuesta corta', () => {
  it('a recall question keeps its options for the exam and carries every accepted answer', () => {
    const item = quizItems(getTopic('conservar')!).find((i) => i.pid === 'conservar.congelador')!;
    expect(item.recall).toMatch(/^Carnes, pollo, pescado/);
    expect(item.ask().choices).toHaveLength(3);
  });
});
