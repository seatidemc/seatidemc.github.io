import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Fires once when the element enters the viewport.
 * `enabled` skips the observer for elements whose visibility a parent already drives.
 * Falls back to `true` immediately for reduced-motion users and old browsers.
 */
export function useInView<T extends Element>(enabled = true) {
	const ref = useRef<T>(null);
	const [inView, setInView] = useState(false);
	const reduce = useReducedMotion();

	useEffect(() => {
		const el = ref.current;
		if (!enabled || !el) return;

		if (reduce || typeof IntersectionObserver === 'undefined') {
			setInView(true);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setInView(true);
					observer.disconnect();
				}
			},
			{ rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [enabled, reduce]);

	return { ref, inView };
}