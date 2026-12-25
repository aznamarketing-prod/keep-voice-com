import { createFileRoute } from '@tanstack/react-router';
import { ExtensionPage } from '../components/ExtensionPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';

export const Route = createFileRoute('/extension')({
  head: () => pageHead('extension'),
  component: Page,
});

function Page() {
  const controls = useStudioContext();
  return <ExtensionPage locale={controls.locale ?? 'en'} onNavigate={controls.onNavigate} />;
}
