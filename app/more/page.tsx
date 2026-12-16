import { redirect } from 'next/navigation';

// The More page was replaced by the five-item menu.
export default function MorePage() {
  redirect('/profile');
}
