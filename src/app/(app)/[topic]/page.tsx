import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SubjectSync } from '@/components/SubjectSync';
import { Back } from '@/components/ui/Back';
import { Emoji } from '@/components/ui/Emoji';
import { Line } from '@/components/ui/Line';
import { Screen } from '@/components/ui/Screen';
import { Tile } from '@/components/ui/Tile';
import { allTopics, getTopic } from '@/content';
import { ACTIVITIES, activitiesFor } from '@/content/activities';

type Props = { params: Promise<{ topic: string }> };

export function generateStaticParams() {
  return allTopics().map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getTopic((await params).topic)?.title };
}

export default async function TopicPage({ params }: Props) {
  const t = getTopic((await params).topic);
  if (!t) redirect('/');
  return (
    <>
      <Back href="/" label="Inicio" />
      <SubjectSync topic={t.id} />
      <Screen kind="topic">
        <Emoji>{t.emoji}</Emoji>
        <Line as="h1" text={t.title} focus />
        <nav className="menu" aria-label="Actividades">
          {activitiesFor(t).map((id) => (
            <Tile key={id} href={`/${t.id}/${id}`} emoji={ACTIVITIES[id].emoji} text={ACTIVITIES[id].title} />
          ))}
        </nav>
      </Screen>
    </>
  );
}
