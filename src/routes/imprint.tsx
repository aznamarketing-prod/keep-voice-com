import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '../components/LegalPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/imprint')({head: () => pageHead('imprint'), component: Page});
function Page() { const controls = useStudioContext(); return <LegalPage pageId="imprint" onNavigate={controls.onNavigate}/>; }
