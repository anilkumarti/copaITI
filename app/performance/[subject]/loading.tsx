import PageSkeleton from '@/components/PageSkeleton';

export default function Loading() {
  return <PageSkeleton title="Performance" parts={['chips', 'card', 'tiles', 'card']} />;
}
