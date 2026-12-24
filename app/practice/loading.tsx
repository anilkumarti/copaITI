import PageSkeleton from '@/components/PageSkeleton';

export default function Loading() {
  return <PageSkeleton title="Practice" sub={false} parts={['hero', 'grid', 'card']} />;
}
