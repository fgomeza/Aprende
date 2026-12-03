import type { Metadata } from 'next';
import { Racha } from '@/components/screens/Racha';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';

export const metadata: Metadata = { title: 'Aprende y practica' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="racha">
        <ClientOnly>
          <Racha />
        </ClientOnly>
      </Screen>
    </>
  );
}
