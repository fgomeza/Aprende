import type { Metadata } from 'next';
import { Mision } from '@/components/screens/Mision';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';

export const metadata: Metadata = { title: 'Mi examen' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="mision">
        <ClientOnly>
          <Mision />
        </ClientOnly>
      </Screen>
    </>
  );
}
