import { useStudioContext } from './SiteLayout';
import { StudioView } from './StudioView';
export default function StudioPage() { const controls = useStudioContext(); return <StudioView {...controls}/>; }
