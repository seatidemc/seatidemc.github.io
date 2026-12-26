import { StrictMode, Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import {
	Navigate,
	Outlet,
	RouterProvider,
	createRootRoute,
	createRoute,
	createRouter,
	redirect,
	useRouterState
} from '@tanstack/react-router';

import './styles/global.css';
import reportWebVitals from './reportWebVitals.ts';
import Index from '@/pages/Index.tsx';
import Footer from '@/components/Footer.tsx';

const ConstantPage = lazy(() => import('@/constant/ConstantPage.tsx'));

function RootLayout() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const isConstant = pathname === '/constant' || pathname.startsWith('/constant/');

	return (
		<>
			<Outlet />
			{!isConstant && <Footer />}
		</>
	);
}

function NotFoundRedirect() {
	return <Navigate to="/" replace />;
}

const rootRoute = createRootRoute({
	component: RootLayout,
	notFoundComponent: NotFoundRedirect
});

const indexRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/',
	component: Index
});

const constantRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/constant',
	component: () => (
		<Suspense fallback={null}>
			<ConstantPage />
		</Suspense>
	)
});

const catchAllRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '$',
	beforeLoad: () => {
		throw redirect({ to: '/', replace: true });
	}
});

const routeTree = rootRoute.addChildren([indexRoute, constantRoute, catchAllRoute]);

const router = createRouter({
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

const rootElement = document.getElementById('app');
if (rootElement && !rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement);
	root.render(
		<StrictMode>
			<RouterProvider router={router} />
		</StrictMode>
	);
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
