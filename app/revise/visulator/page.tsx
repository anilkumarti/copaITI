import { redirect } from 'next/navigation';
import { VISUAL_SUBJECTS } from '@/lib/visulator';

// With one subject there is nothing to choose: go straight to its photos. A list of subjects comes back when there are more.
export default function VisulatorPage() {
  redirect(`/revise/visulator/${VISUAL_SUBJECTS[0].slug}`);
}
