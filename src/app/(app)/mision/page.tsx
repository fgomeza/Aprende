import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Mision } from '@/components/screens/Mision';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { HOY_ENABLED } from '@/lib/features';

export const metadata: Metadata = { title: 'Mi examen' };

export default function Page() {
  if (!HOY_ENABLED) redirect('/');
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
