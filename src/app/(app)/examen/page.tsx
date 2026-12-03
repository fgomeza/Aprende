import type { Metadata } from 'next';
import { Examen } from '@/components/screens/Examen';
import { GuardedBack } from '@/components/ui/GuardedBack';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';

export const metadata: Metadata = { title: 'Examen' };

export default function Page() {
  return (
    <>
      <GuardedBack href="/" label="Inicio" />
      <Screen kind="examen">
        <ClientOnly>
          <Examen />
        </ClientOnly>
      </Screen>
    </>
  );
}
