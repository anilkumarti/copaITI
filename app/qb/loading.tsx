import PageSkeleton from '@/components/PageSkeleton';

export default function Loading() {
  return <PageSkeleton title="PYQ &amp; Question Bank" parts={['chips', 'list', 'list']} />;
}
