import { createFileRoute } from '@tanstack/react-router';
import { UseCasePage } from '../components/UseCasePage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/for/creators')({head: () => pageHead('creators'), component: Page});
function Page() { const controls = useStudioContext(); return <UseCasePage useCaseId="creators" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
