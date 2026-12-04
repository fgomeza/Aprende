import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ActivityView } from '@/components/activities/ActivityView';
import { SubjectSync } from '@/components/SubjectSync';
import { Track } from '@/components/Track';
import { Back } from '@/components/ui/Back';
import { Screen } from '@/components/ui/Screen';
import { allTopics, getTopic } from '@/content';
import { ACTIVITIES, activitiesFor, isActivityId } from '@/content/activities';

type Props = { params: Promise<{ topic: string; activity: string }> };

function resolve(topicId: string, activity: string) {
  const t = getTopic(topicId);
  if (!t || !isActivityId(activity) || !ACTIVITIES[activity].has(t)) return null;
  return { t, a: activity };
}

export function generateStaticParams() {
  return allTopics().flatMap((t) => activitiesFor(t).map((activity) => ({ topic: t.id, activity })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic, activity } = await params;
  const r = resolve(topic, activity);
  return { title: r ? `${ACTIVITIES[r.a].title} · ${r.t.title}` : undefined };
}

export default async function ActivityPage({ params }: Props) {
  const { topic, activity } = await params;
  const r = resolve(topic, activity);
  if (!r) redirect('/');
  return (
    <>
      <Back href={`/${r.t.id}`} label={r.t.title} />
      <SubjectSync topic={r.t.id} />
      <Track act={r.a} topic={r.t.id} />
      <Screen kind={r.a}>
        <ActivityView topicId={r.t.id} activity={r.a} />
      </Screen>
    </>
  );
}
