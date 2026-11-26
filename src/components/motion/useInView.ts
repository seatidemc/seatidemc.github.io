import { useEffect, useRef, useState } from 'react';

type Options = {
	rootMargin?: string;
	threshold?: number;
	once?: boolean;
};

/**
 * Fires once when the element enters the viewport.
 * Falls back to `true` immediately for reduced-motion users and old browsers.
 */
export function useInView<T extends Element>(options: Options = {}) {
	const { rootMargin = '0px 0px -12% 0px', threshold = 0.12, once = true } = options;
	const ref = useRef<T>(null);
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || typeof IntersectionObserver === 'undefined') {
			setInView(true);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setInView(true);
						if (once) observer.disconnect();
					} else if (!once) {
						setInView(false);
					}
				}
			},
			{ rootMargin, threshold }
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [rootMargin, threshold, once]);

	return { ref, inView };
}