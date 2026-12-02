import { STATUS, type Status } from '@/domain/stats';

/** ○ Nuevo, ◐ Aprendiendo, ● Dominado. The mark and the word, so color is never the only signal. */
export function StatusChip({ status }: { status: Status }) {
  const [mark, name] = STATUS[status];
  return (
    <span className={`status ${status}`}>
      {mark} {name}
    </span>
  );
}
