import { createFileRoute } from '@tanstack/react-router';
import { UseCasePage } from '../components/UseCasePage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/for/study-and-transcription')({head: () => pageHead('language-transcription'), component: Page});
function Page() { const controls = useStudioContext(); return <UseCasePage useCaseId="language-transcription" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
