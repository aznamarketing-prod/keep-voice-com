import { createFileRoute } from '@tanstack/react-router';
import { UseCasePage } from '../components/UseCasePage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/for/hearing-and-focus')({head: () => pageHead('accessibility'), component: Page});
function Page() { const controls = useStudioContext(); return <UseCasePage useCaseId="accessibility" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
