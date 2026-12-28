import { createRouter } from '@tanstack/react-router';

import { rootRoute } from '@/routes/__root';
import { siteRoute } from '@/routes/site';
import { indexRoute } from '@/routes/index';
import { constantRoute } from '@/routes/constant';
import { constantChangelogRoute } from '@/routes/constant-changelog';
import { catchAllRoute } from '@/routes/catch-all';

const routeTree = rootRoute.addChildren([
	siteRoute.addChildren([indexRoute]),
	constantRoute,
	constantChangelogRoute,
	catchAllRoute
]);

export const router = createRouter({
	routeTree,
	context: {},
	defaultPreload: 'intent',
	scrollRestoration: true,
	defaultStructuralSharing: true,
	defaultPreloadStaleTime: 0
});

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router;
	}
}
