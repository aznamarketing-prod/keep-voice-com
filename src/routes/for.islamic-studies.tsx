import { createFileRoute } from '@tanstack/react-router';
import { UseCasePage } from '../components/UseCasePage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/for/islamic-studies')({head: () => pageHead('religious-education'), component: Page});
function Page() { const controls = useStudioContext(); return <UseCasePage useCaseId="religious-education" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
