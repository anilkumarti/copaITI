import { redirect } from 'next/navigation';

// Notes are part of the topic page now. Kept for old links.
export default async function TopicNotesPage(props: { params: Promise<{ topicId: string }> }) {
  redirect(`/learn/${(await props.params).topicId}`);
}
