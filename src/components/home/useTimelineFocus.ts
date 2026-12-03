import { useEffect, useState } from 'react';

/** Marks a row of the milestone rail. Every marked row competes for the focus, wherever it sits. */
const ROW_SELECTOR = '[data-timeline-row]';

/**
 * The milestone row nearest the viewport's centre: the one that reads at full brightness. Rows are
 * measured together rather than per list, so the history entries and the present row the features
 * stage carries hand the focus over as one continuous rail.
 */
export function useActiveTimelineRow() {
	const [active, setActive] = useState<Element | null>(null);

	useEffect(() => {
		let raf = 0;

		const update = () => {
			raf = 0;
			const marker = window.innerHeight / 2;
			let next: Element | null = null;
			let nearest = Number.POSITIVE_INFINITY;

			document.querySelectorAll(ROW_SELECTOR).forEach((row) => {
				const rect = row.getBoundingClientRect();
				const distance = Math.abs(rect.top + rect.height / 2 - marker);
				if (distance < nearest) {
					nearest = distance;
					next = row;
				}
			});

			setActive((previous) => (previous === next ? previous : next));
		};

		const schedule = () => {
			if (raf) return;
			raf = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (raf) cancelAnimationFrame(raf);
		};
	}, []);

	return active;
}
