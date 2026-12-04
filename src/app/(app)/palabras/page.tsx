import type { Metadata } from 'next';
import { Palabras } from '@/components/screens/Palabras';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { Track } from '@/components/Track';

export const metadata: Metadata = { title: 'Mis palabras' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="palabras">
        <Track act="palabras" />
        <ClientOnly>
          <Palabras />
        </ClientOnly>
      </Screen>
    </>
  );
}
