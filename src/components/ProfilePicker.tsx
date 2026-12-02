'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { createProfileAction, selectProfileAction, type CreateProfileState } from '@/server/actions';
import type { Profile } from '@/server/profiles';
import { Emoji } from './ui/Emoji';
import { Line } from './ui/Line';

// Tap your name to enter; ➕ adds a new profile by name. No passwords.
export function ProfilePicker({ profiles }: { profiles: Profile[] }) {
  const [adding, setAdding] = useState(profiles.length === 0);

  if (adding) return <NewProfile canCancel={profiles.length > 0} onCancel={() => setAdding(false)} />;

  return (
    <>
      <Line as="h1" text="¿Quién eres?" />
      <ul className="profiles" role="list">
        {profiles.map((p) => (
          <li key={p.id}>
            <form action={selectProfileAction.bind(null, p.id)}>
              <button type="submit" className="profile">
                <Emoji>🙂</Emoji>
                <span>{p.name}</span>
              </button>
            </form>
          </li>
        ))}
        <li>
          <button type="button" className="profile add" onClick={() => setAdding(true)}>
            <Emoji>➕</Emoji>
            <span>Nuevo perfil</span>
          </button>
        </li>
      </ul>
    </>
  );
}

function NewProfile({ canCancel, onCancel }: { canCancel: boolean; onCancel: () => void }) {
  const [state, action, pending] = useActionState<CreateProfileState, FormData>(createProfileAction, {});
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);

  return (
    <form action={action} className="new-profile" noValidate>
      <Line as="h1" text="¿Cómo te llamas?" />
      <label htmlFor="profile-name">Tu nombre</label>
      <input
        ref={input}
        id="profile-name"
        name="name"
        autoComplete="off"
        maxLength={30}
        defaultValue={state.name}
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? 'profile-error' : undefined}
      />
      {state.error && (
        <p id="profile-error" className="error" role="alert">
          {state.error}
        </p>
      )}
      <div className="row">
        {canCancel && (
          <button type="button" className="big plain" onClick={onCancel}>
            Volver
          </button>
        )}
        <button type="submit" className="big" disabled={pending}>
          ¡Listo!
        </button>
      </div>
    </form>
  );
}
