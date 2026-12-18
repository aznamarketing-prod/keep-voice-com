import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '../components/LegalPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/terms')({head: () => pageHead('terms'), component: Page});
function Page() { const controls = useStudioContext(); return <LegalPage pageId="terms" onNavigate={controls.onNavigate}/>; }
