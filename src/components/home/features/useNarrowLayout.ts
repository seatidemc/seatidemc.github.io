import { useEffect, useState } from 'react';
import { MD_MIN_WIDTH } from './constants';

const NARROW_QUERY = `(max-width: ${MD_MIN_WIDTH - 1}px)`;

/**
 * True while the stage is narrow enough to use the vertical rail instead of the ring. Mirrors the
 * `md` breakpoint the layout itself switches on.
 */
export function useNarrowLayout() {
	const [narrow, setNarrow] = useState(
		() => typeof window !== 'undefined' && window.matchMedia(NARROW_QUERY).matches
	);

	useEffect(() => {
		const query = window.matchMedia(NARROW_QUERY);
		const update = () => setNarrow(query.matches);
		update();
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	}, []);

	return narrow;
}