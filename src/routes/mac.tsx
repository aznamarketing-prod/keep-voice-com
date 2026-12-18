import { createFileRoute } from '@tanstack/react-router';
import { PriorityPage } from '../components/PriorityPage';
import { useStudioContext } from '../components/SiteLayout';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/mac')({head: () => pageHead('mac'), component: Page});
function Page() { const controls = useStudioContext(); return <PriorityPage pageId="mac" locale={controls.locale} onSelectLocale={controls.onSelectLocale} onNavigate={controls.onNavigate} onOpenDesktopApp={controls.onOpenDesktopApp}/>; }
