import type { Metadata } from 'next';
import { Palabras } from '@/components/screens/Palabras';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';

export const metadata: Metadata = { title: 'Mis palabras' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="palabras">
        <ClientOnly>
          <Palabras />
        </ClientOnly>
      </Screen>
    </>
  );
}
