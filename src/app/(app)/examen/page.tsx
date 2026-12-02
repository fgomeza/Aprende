import type { Metadata } from 'next';
import { Examen } from '@/components/screens/Examen';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';

export const metadata: Metadata = { title: 'Examen' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="examen">
        <ClientOnly>
          <Examen />
        </ClientOnly>
      </Screen>
    </>
  );
}
