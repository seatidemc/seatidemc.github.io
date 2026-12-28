import { createRoute, lazyRouteComponent } from '@tanstack/react-router';

import {
	CONSTANT_CHANGELOG_DESCRIPTION,
	CONSTANT_CHANGELOG_TITLE
} from '@/constant/meta';
import { rootRoute } from '@/routes/__root';
import { enterConstantRoute, leaveConstantRoute } from '@/routes/constant';

const ChangelogPage = lazyRouteComponent(
	() => import('@/constant/ChangelogPage'),
	'default'
);

export const constantChangelogRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/constant/changelog',
	component: ChangelogPage,
	onEnter: () =>
		enterConstantRoute(CONSTANT_CHANGELOG_TITLE, CONSTANT_CHANGELOG_DESCRIPTION),
	onLeave: leaveConstantRoute
});
