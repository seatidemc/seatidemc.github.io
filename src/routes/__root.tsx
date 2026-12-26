import { Suspense } from 'react';
import { Outlet, createRootRoute } from '@tanstack/react-router';

import NotFoundRedirect from '@/routes/NotFoundRedirect';

function RootLayout() {
	return (
		<Suspense fallback={null}>
			<Outlet />
		</Suspense>
	);
}

export const rootRoute = createRootRoute({
	component: RootLayout,
	notFoundComponent: NotFoundRedirect
});
