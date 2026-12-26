import { useEffect } from 'react';

import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import './style.css';
import ConstantContent from './ConstantContent';

const TITLE = '永恒潮汐 ConstantSeatide';
const DESCRIPTION = '永恒潮汐是 Seatide 运行的一个小型模组服务器，每年不定期开放。';

export default function ConstantPage() {
	useEffect(() => {
		const prevTitle = document.title;
		const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
		const prevDescription = descMeta?.getAttribute('content') ?? null;
		const rootEl = document.documentElement;
		const hadRouteClass = rootEl.classList.contains('constant-route');

		rootEl.classList.add('constant-route');
		document.title = TITLE;
		descMeta?.setAttribute('content', DESCRIPTION);

		return () => {
			rootEl.classList.toggle('constant-route', hadRouteClass);
			document.title = prevTitle;
			if (descMeta && prevDescription !== null) {
				descMeta.setAttribute('content', prevDescription);
			}
		};
	}, []);

	return (
		<div className="constant-root min-h-screen bg-white text-slate-900">
			<ConstantContent />
		</div>
	);
}
