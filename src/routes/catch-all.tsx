import { createRoute, redirect } from '@tanstack/react-router';

import { rootRoute } from '@/routes/__root';

export const catchAllRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '$',
	beforeLoad: () => {
		throw redirect({ to: '/', replace: true });
	}
});
