import { createFileRoute } from '@tanstack/react-router';
import { UseCasePage } from '../components/UseCasePage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/for/teachers')({head: () => pageHead('education'), component: Page});
function Page() { const controls = useStudioContext(); return <UseCasePage useCaseId="education" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
