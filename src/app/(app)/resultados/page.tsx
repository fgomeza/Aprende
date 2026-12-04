import type { Metadata } from 'next';
import { Resultados } from '@/components/screens/Resultados';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { Track } from '@/components/Track';

export const metadata: Metadata = { title: 'Mis resultados' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="resultados">
        <Track act="resultados" />
        <ClientOnly>
          <Resultados />
        </ClientOnly>
      </Screen>
    </>
  );
}
