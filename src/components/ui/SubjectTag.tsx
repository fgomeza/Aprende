'use client';

import { subjects } from '@/content';
import { useSubject } from '@/state/StoresContext';

// Under a screen's heading: which subject the screen shows. Only with more than one subject.
export function SubjectTag() {
  const [s] = useSubject();
  if (subjects().length < 2) return null;
  return (
    <p className="subject-tag">
      <span aria-hidden="true">{s.emoji}</span> {s.label}
    </p>
  );
}
