import { HoySection } from '@/components/screens/HoySection';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Line } from '@/components/ui/Line';
import { Screen } from '@/components/ui/Screen';
import { Tile } from '@/components/ui/Tile';
import { topicGroups } from '@/content';
import { SCREENS } from '@/content/activities';

export default function Home() {
  const groups = topicGroups();
  return (
    <Screen kind="home">
      <Line as="h1" text="¿Qué quieres aprender?" focus />
      <ClientOnly>
        <HoySection />
      </ClientOnly>
      {groups.map((g) => (
        <div key={g.label} style={{ display: 'contents' }}>
          {groups.length > 1 && <Line as="h2" text={g.label} />}
          <nav className="menu" aria-label={groups.length > 1 ? g.label : 'Temas'}>
            {g.topics.map((t) => (
              <Tile key={t.id} href={`/${t.id}`} emoji={t.emoji} text={t.title} />
            ))}
          </nav>
        </div>
      ))}
      <nav className="menu more" aria-label="Examen, resultados y palabras">
        {(['examen', 'resultados', 'palabras'] as const).map((id) => (
          <Tile key={id} href={`/${id}`} emoji={SCREENS[id].emoji} text={SCREENS[id].title} />
        ))}
      </nav>
    </Screen>
  );
}
