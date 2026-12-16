import { redirect } from 'next/navigation';

// Past tests now live on Progress, and papers stay with their subject.
export default function ArchivePage() {
  redirect('/progress#tests');
}
