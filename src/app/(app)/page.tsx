import { HomeMenu } from '@/components/screens/HomeMenu';
import { HoySection } from '@/components/screens/HoySection';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Line } from '@/components/ui/Line';
import { Screen } from '@/components/ui/Screen';
import { subjects } from '@/content';
import { HOY_ENABLED } from '@/lib/features';

export default function Home() {
  const list = subjects().map((s) => ({
    id: s.id,
    label: s.label,
    emoji: s.emoji,
    topics: s.topics.map((t) => ({ id: t.id, title: t.title, emoji: t.emoji })),
  }));
  return (
    <Screen kind="home">
      <Line as="h1" text="¿Qué quieres aprender?" focus />
      {/* Client only: the saved subject decides what the menu shows. */}
      <ClientOnly>
        <HomeMenu subjects={list}>{HOY_ENABLED && <HoySection />}</HomeMenu>
      </ClientOnly>
    </Screen>
  );
}
