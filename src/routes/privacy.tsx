import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '../components/LegalPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/privacy')({head: () => pageHead('privacy'), component: Page});
function Page() { const controls = useStudioContext(); return <LegalPage pageId="privacy" onNavigate={controls.onNavigate}/>; }
