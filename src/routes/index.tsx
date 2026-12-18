import { createFileRoute } from '@tanstack/react-router';
import StudioPage from '../components/StudioPage';
import { pageHead } from '../seo/pageHead';
export const Route = createFileRoute('/')({ head: () => pageHead('studio'), component: StudioPage });
