import type { Metadata } from 'next';
import { Repaso } from '@/components/screens/Repaso';
import { Back } from '@/components/ui/Back';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Screen } from '@/components/ui/Screen';
import { Track } from '@/components/Track';

export const metadata: Metadata = { title: 'Repaso de hoy' };

export default function Page() {
  return (
    <>
      <Back href="/" label="Inicio" />
      <Screen kind="repaso">
        <Track act="repaso" />
        <ClientOnly>
          <Repaso />
        </ClientOnly>
      </Screen>
    </>
  );
}
