import { createFileRoute } from '@tanstack/react-router';
import { PriorityPage } from '../components/PriorityPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';

export const Route = createFileRoute('/ur')({
  head: () => pageHead('ur'),
  component: Page,
});

function Page() {
  const controls = useStudioContext();
  return (
    <PriorityPage
      pageId="ur"
      onNavigate={controls.onNavigate}
      onOpenDesktopApp={controls.onOpenDesktopApp}
    />
  );
}
