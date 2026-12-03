import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useInView } from '@/components/motion/useInView';
import { SCENE_COUNT } from './constants';
import { measureGeometry } from './geometry';
import type { Geometry } from './geometry';

/**
 * Owns the stage's element refs and keeps its layout measured. The measurement is repeated on
 * resize and once the web fonts are ready, since either can change the boxes the ring is fitted to.
 */
export function useStageGeometry() {
	const runwayRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const hostRef = useRef<HTMLDivElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const ghostWideRef = useRef<HTMLSpanElement>(null);
	const ghostCompactRef = useRef<HTMLSpanElement>(null);
	const slotRef = useRef<HTMLDivElement>(null);
	const labelRefs = useRef<(HTMLElement | null)[]>([]);
	// Stable per-index setters: the labels re-render every frame, and a fresh callback would make
	// React detach and reattach each pill's ref on every commit.
	const labelSetters = useMemo(
		() =>
			Array.from({ length: SCENE_COUNT }, (_, index) => (el: HTMLSpanElement | null) => {
				labelRefs.current[index] = el;
			}),
		[]
	);

	/** The present milestone's row, which reveals like the history entries once it enters the viewport. */
	const { ref: presentRowRef, inView: presentInView } = useInView<HTMLDivElement>();
	/**
	 * The present row's year is the intro heading's painted copy, which starts on the ghost year's
	 * spot. It is revealed by the ghost's own entry, so it slides in exactly when a history row's
	 * year would, rather than with the heading's much taller box.
	 */
	const { ref: ghostWideViewRef, inView: ghostWideInView } = useInView<HTMLSpanElement>();
	const { ref: ghostCompactViewRef, inView: ghostCompactInView } = useInView<HTMLSpanElement>();
	const presentYearInView = ghostWideInView || ghostCompactInView;
	const setGhostWide = useCallback((el: HTMLSpanElement | null) => {
		ghostWideRef.current = el;
		ghostWideViewRef.current = el;
	}, []);
	const setGhostCompact = useCallback((el: HTMLSpanElement | null) => {
		ghostCompactRef.current = el;
		ghostCompactViewRef.current = el;
	}, []);

	const [geometry, setGeometry] = useState<Geometry | null>(null);

	useLayoutEffect(() => {
		let cancelled = false;

		const measure = () => {
			const stage = stageRef.current;
			const host = hostRef.current;
			const title = titleRef.current;
			const slot = slotRef.current;
			// Only one of the two ghost years is laid out at a given width.
			const ghost = [ghostWideRef.current, ghostCompactRef.current].find(
				(el) => el && el.offsetParent !== null
			);
			if (!stage || !host || !title || !slot || !ghost) return;

			const next = measureGeometry({
				stage,
				host,
				title,
				slot,
				ghost,
				labels: labelRefs.current
			});
			if (cancelled || !next) return;
			setGeometry(next);
		};

		// The stage follows the dynamic viewport, so a collapsing mobile toolbar changes its height
		// without necessarily resizing the window. Observing the stage itself keeps the ring, slot and
		// photograph measured against the box they are actually drawn in.
		const observer =
			typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
		if (observer && stageRef.current) observer.observe(stageRef.current);

		measure();
		window.addEventListener('resize', measure);
		void document.fonts.ready.then(measure).catch(() => undefined);
		return () => {
			cancelled = true;
			observer?.disconnect();
			window.removeEventListener('resize', measure);
		};
	}, []);

	return {
		runwayRef,
		stageRef,
		hostRef,
		titleRef,
		slotRef,
		labelSetters,
		presentRowRef,
		presentInView,
		presentYearInView,
		setGhostWide,
		setGhostCompact,
		geometry
	};
}