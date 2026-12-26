import { createRoute, lazyRouteComponent } from '@tanstack/react-router';

import {
	CONSTANT_DESCRIPTION,
	CONSTANT_PATH,
	CONSTANT_TITLE,
	SITE_DESCRIPTION,
	SITE_TITLE
} from '@/constant/meta';
import { rootRoute } from '@/routes/__root';

const ConstantPage = lazyRouteComponent(
	() => import('@/constant/ConstantPage'),
	'default'
);

function enterConstantRoute() {
	document.documentElement.classList.add('constant-route');
	document.title = CONSTANT_TITLE;
	document
		.querySelector<HTMLMetaElement>('meta[name="description"]')
		?.setAttribute('content', CONSTANT_DESCRIPTION);
	document
		.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
		?.setAttribute('content', '#ffffff');
}

function leaveConstantRoute() {
	document.documentElement.classList.remove('constant-route');
	document.title = SITE_TITLE;
	document
		.querySelector<HTMLMetaElement>('meta[name="description"]')
		?.setAttribute('content', SITE_DESCRIPTION);
	document
		.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
		?.setAttribute('content', '#0b1015');
}

export const constantRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: CONSTANT_PATH,
	component: ConstantPage,
	onEnter: enterConstantRoute,
	onLeave: leaveConstantRoute
});
