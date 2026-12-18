import { createFileRoute, redirect } from '@tanstack/react-router';
import { getPathForRoute, resolveRouteFromLocation } from '../content/useCases';
export const Route = createFileRoute('/$')({beforeLoad: ({location}) => {throw redirect({to: getPathForRoute(resolveRouteFromLocation(location.pathname)), statusCode:301});}});
