'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCurrentLeaveGuard } from '@/state/leave-guard';
import { ConfirmDialog } from './ConfirmDialog';

// Like Back, but asks first while the screen has set a leave guard (useLeaveGuard).
export function GuardedBack({ href, label }: { href: string; label: string }) {
  const guard = useCurrentLeaveGuard();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Link
        className="back"
        href={href}
        onClick={(e) => {
          if (!guard) return;
          e.preventDefault();
          setAsking(true);
        }}
      >
        ⬅ {label}
      </Link>
      {asking && guard && (
        <ConfirmDialog
          {...guard}
          onStay={() => setAsking(false)}
          onLeave={() => {
            setAsking(false);
            router.push(href);
          }}
        />
      )}
    </>
  );
}
