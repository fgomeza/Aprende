import type { Metadata } from 'next';
import { Racha } from '@/components/screens/Racha';
import { GuardedBack } from '@/components/ui/GuardedBack';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { Track } from '@/components/Track';

export const metadata: Metadata = { title: 'Aprende y practica' };

export default function Page() {
  return (
    <>
      <GuardedBack href="/" label="Inicio" />
      <Screen kind="racha">
        <Track act="racha" />
        <ClientOnly>
          <Racha />
        </ClientOnly>
      </Screen>
    </>
  );
}
