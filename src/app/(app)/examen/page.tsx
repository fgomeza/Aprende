import type { Metadata } from 'next';
import { Examen } from '@/components/screens/Examen';
import { GuardedBack } from '@/components/ui/GuardedBack';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { Track } from '@/components/Track';

export const metadata: Metadata = { title: 'Examen' };

export default function Page() {
  return (
    <>
      <GuardedBack href="/" label="Inicio" />
      <Screen kind="examen">
        <Track act="examen" />
        <ClientOnly>
          <Examen />
        </ClientOnly>
      </Screen>
    </>
  );
}
