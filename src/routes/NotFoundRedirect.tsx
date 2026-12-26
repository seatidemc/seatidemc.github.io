import { Navigate } from '@tanstack/react-router';

export default function NotFoundRedirect() {
	return <Navigate to="/" replace />;
}
