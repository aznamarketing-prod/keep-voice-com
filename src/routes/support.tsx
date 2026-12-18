import { createFileRoute } from '@tanstack/react-router';
import { SupportPage } from '../components/SupportPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';

export const Route = createFileRoute('/support')({
  head: () => pageHead('support'),
  component: Page,
});

function Page() {
  const controls = useStudioContext();
  return (
    <SupportPage
      onNavigate={controls.onNavigate}
      onOpenDesktopApp={controls.onOpenDesktopApp}
    />
  );
}
