import PageSkeleton from '@/components/PageSkeleton';

export default function Loading() {
  return <PageSkeleton title="Progress" parts={['tiles', 'card', 'grid']} />;
}
