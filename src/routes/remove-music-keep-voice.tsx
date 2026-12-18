import { createFileRoute } from '@tanstack/react-router';
import { PriorityPage } from '../components/PriorityPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/remove-music-keep-voice')({head: () => pageHead('keep-voice'), component: Page});
function Page() { const controls = useStudioContext(); return <PriorityPage pageId="keep-voice" onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
