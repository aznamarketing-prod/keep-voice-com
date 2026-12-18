import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '../components/LegalPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/licenses')({head: () => pageHead('licenses'), component: Page});
function Page() { const controls = useStudioContext(); return <LegalPage pageId="licenses" onNavigate={controls.onNavigate}/>; }
