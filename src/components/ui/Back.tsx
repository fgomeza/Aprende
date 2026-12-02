import Link from 'next/link';

export function Back({ href, label }: { href: string; label: string }) {
  return (
    <Link className="back" href={href}>
      ⬅ {label}
    </Link>
  );
}
