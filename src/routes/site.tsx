import { Outlet, createRoute } from '@tanstack/react-router';

import Footer from '@/components/Footer';
import { rootRoute } from '@/routes/__root';

function SiteLayout() {
	return (
		<>
			<Outlet />
			<Footer />
		</>
	);
}

export const siteRoute = createRoute({
	getParentRoute: () => rootRoute,
	id: 'site',
	component: SiteLayout
});
