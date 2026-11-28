import { useCallback, useEffect, useRef, useState } from 'react';
import { CLICK_HOLD, COMPACT_AT, PILL_FADE, sectionIds } from './config';

type PillState = {
	/** Section the glass sits on. */
	section: string;
	/** Whether the glass is lit. */
	shown: boolean;
	/** Whether this mount should fade in rather than travel in. */
	fresh: boolean;
};

/**
 * Owns which nav item is active: scroll position reports the section nearest the top of the
 * viewport, while a click holds its section until the page catches up. `pill` keeps the glass
 * mounted a beat longer than the active section so its fade-out has somewhere to play.
 */
export function useActiveSection() {
	const [barActive, setBarActive] = useState(false);
	const [active, setActive] = useState('');
	const [pill, setPill] = useState<PillState>({ section: '', shown: false, fresh: false });

	/** Section the scroll position last reported, readable without an extra render. */
	const scrollActive = useRef('');
	/** Section a click asked for; it keeps the slider until the page catches up. */
	const pinned = useRef<string | null>(null);
	const pinTimer = useRef<number | null>(null);

	const unpin = useCallback(() => {
		if (pinTimer.current !== null) {
			window.clearTimeout(pinTimer.current);
			pinTimer.current = null;
		}
		pinned.current = null;
	}, []);

	/** Answer a click at once, then hand the slider back to scroll position. */
	const selectSection = useCallback(
		(id: string) => {
			unpin();
			setActive(id);
			if (scrollActive.current === id) return;
			pinned.current = id;
			pinTimer.current = window.setTimeout(() => {
				pinTimer.current = null;
				pinned.current = null;
				setActive(scrollActive.current);
			}, CLICK_HOLD);
		},
		[unpin]
	);

	// The glass fades in with the first section and out when the page leaves them; moving between
	// sections keeps it lit, so the slider still only travels.
	useEffect(() => {
		if (active !== '') {
			setPill((prev) =>
				prev.section === active
					? { ...prev, shown: true }
					: { section: active, shown: true, fresh: prev.section === '' }
			);
			return;
		}

		setPill((prev) => (prev.section === '' ? prev : { ...prev, shown: false }));
		const timer = window.setTimeout(() => {
			setPill((prev) =>
				prev.shown || prev.section === '' ? prev : { section: '', shown: false, fresh: false }
			);
		}, PILL_FADE);
		return () => window.clearTimeout(timer);
	}, [active]);

	useEffect(() => {
		let raf = 0;
		const update = () => {
			raf = 0;

			setBarActive(window.scrollY > COMPACT_AT);

			const marker = window.scrollY + 140;
			let current = '';
			for (const id of sectionIds) {
				const el = document.getElementById(id);
				if (!el) continue;
				const top = el.getBoundingClientRect().top + window.scrollY;
				if (top <= marker) current = id;
			}
			const atBottom =
				window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 16;
			if (atBottom) current = 'join';

			scrollActive.current = current;

			// A click moves the slider right away. While the page glides to the
			// clicked section, scroll keeps reporting the section it is passing
			// through, so stay on the click until the scroll catches up.
			if (pinned.current !== null) {
				if (pinned.current !== current) return;
				unpin();
			}
			setActive(current);
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (raf) cancelAnimationFrame(raf);
			unpin();
		};
	}, [unpin]);

	// Scrolling by hand overrides a click in flight: let scroll position win again.
	useEffect(() => {
		const release = () => {
			if (pinned.current !== null) unpin();
		};
		const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
		const onKey = (event: KeyboardEvent) => {
			if (keys.includes(event.key)) release();
		};
		window.addEventListener('wheel', release, { passive: true });
		window.addEventListener('pointerdown', release, { passive: true });
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('wheel', release);
			window.removeEventListener('pointerdown', release);
			window.removeEventListener('keydown', onKey);
			unpin();
		};
	}, [unpin]);

	return { barActive, active, pill, setPill, selectSection };
}