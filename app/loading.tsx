import { LoaderBlock } from '@/components/Loader';

// Shown inside the page frame while any page is being fetched.
export default function Loading() {
  return <LoaderBlock text="Loading…" minHeight={320} />;
}
