import PageSkeleton from '@/components/PageSkeleton';

// Shown inside the page frame while any page without its own outline is being fetched.
export default function Loading() {
  return <PageSkeleton title="Loading…" parts={['card', 'grid']} />;
}
