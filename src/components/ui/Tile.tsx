import Link from 'next/link';
import { Emoji } from './Emoji';
import { SpeakButton } from './SpeakButton';

// Big menu tile (old UI.tile): a link when `href` is given, otherwise a button. 🔊 beside it.
export function Tile({
  href,
  onClick,
  emoji,
  text,
  className,
}: {
  href?: string;
  onClick?: () => void;
  emoji: string;
  text: string;
  /** Extra class on the wrapper (e.g. `hoy-main`). */
  className?: string;
}) {
  const body = (
    <>
      <Emoji>{emoji}</Emoji>
      <span>{text}</span>
    </>
  );
  return (
    <div className={className ? `line ${className}` : 'line'}>
      {href ? (
        <Link className="tile" href={href}>
          {body}
        </Link>
      ) : (
        <button type="button" className="tile" onClick={onClick}>
          {body}
        </button>
      )}
      <SpeakButton text={text} />
    </div>
  );
}
