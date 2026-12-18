import { createFileRoute } from '@tanstack/react-router';
import { PriorityPage } from '../components/PriorityPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';

export const Route = createFileRoute('/bn')({
  head: () => pageHead('bn'),
  component: Page,
});

function Page() {
  const controls = useStudioContext();
  return (
    <PriorityPage
      pageId="bn"
      onNavigate={controls.onNavigate}
      onOpenDesktopApp={controls.onOpenDesktopApp}
    />
  );
}
