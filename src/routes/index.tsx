import { createRoute } from '@tanstack/react-router';

import Index from '@/pages/Index';
import { siteRoute } from '@/routes/site';

export const indexRoute = createRoute({
	getParentRoute: () => siteRoute,
	path: '/',
	component: Index
});
