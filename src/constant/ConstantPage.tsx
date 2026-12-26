import { useEffect, useRef } from 'react';

import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import './style.css';
import { mountConstantPage } from './mount';

const TITLE = '永恒潮汐 ConstantSeatide';
const DESCRIPTION = '永恒潮汐 ConstantSeatide — 永恒潮汐是一个小型模组服务器，每年不定期开放。';

export default function ConstantPage() {
	const hostRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const host = hostRef.current;
		if (!host) return;

		const prevTitle = document.title;
		const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
		const prevDescription = descMeta?.getAttribute('content') ?? null;
		const rootEl = document.documentElement;
		const hadRouteClass = rootEl.classList.contains('constant-route');

		rootEl.classList.add('constant-route');
		document.title = TITLE;
		descMeta?.setAttribute('content', DESCRIPTION);

		const unmount = mountConstantPage(host);

		return () => {
			unmount();
			rootEl.classList.toggle('constant-route', hadRouteClass);
			document.title = prevTitle;
			if (descMeta && prevDescription !== null) {
				descMeta.setAttribute('content', prevDescription);
			}
		};
	}, []);

	return <div ref={hostRef} className="constant-root" />;
}
