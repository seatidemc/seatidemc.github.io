import { useEffect } from 'react';
import type { RefObject } from 'react';
import {
	FOCUS_START_SVH,
	RUNWAY_HEIGHT_SVH,
	RUNWAY_SVH,
	SCENE_COUNT,
	SCENE_START_SVH,
	SCENE_SVH,
	STEP_CAPTURE_PX,
	STEP_COOLDOWN_MS,
	STEP_SETTLE_PX,
	STEP_TRIGGER_PX
} from './constants';

/** The scroll offsets, in svh, at which each scene takes over. One gesture steps between them. */
const BOUNDARIES = Array.from(
	{ length: SCENE_COUNT },
	(_, index) => SCENE_START_SVH + index * SCENE_SVH
);

/**
 * svh a step lands past its scene's start. Each scene owns a `>=` threshold at that offset, and a
 * landing rounded a fraction short of it would leave the previous scene in charge.
 */
const STEP_PAST_SVH = 0.5;

type Direction = 1 | -1;

type Gesture = {
	startX: number;
	startY: number;
	dir: Direction;
	captured: boolean;
	stepped: boolean;
};

/**
 * Turns the narrow stage's scene stretch into atomic steps. Instead of letting the scroll scrub the
 * story by however far a flick happened to travel, each gesture carries the page exactly one scene
 * further: the browser's scroll is claimed once the labels take focus, the page is moved to the
 * next scene's offset in one go, and the rest of that gesture is swallowed, so a flick can never
 * skip a scene. Above the first scene and past the last one the scroll is left alone again.
 */
export function useSceneStepper(input: {
	runwayRef: RefObject<HTMLDivElement | null>;
	enabled: boolean;
}) {
	const { runwayRef, enabled } = input;

	useEffect(() => {
		const runway = runwayRef.current;
		if (!enabled || !runway) return;

		let unlockedAt = 0;
		let gesture: Gesture | null = null;
		/** Where the last step put the page, re-asserted once the gesture lets go of it. */
		let landedAt: number | null = null;
		const root = document.documentElement;
		const initialBehavior = root.style.scrollBehavior;

		/** Pixels one svh spans. The runway's height is written in svh, so it measures the ruler. */
		const ruler = () => runway.clientHeight / RUNWAY_HEIGHT_SVH;
		const runwayTop = () => runway.getBoundingClientRect().top + window.scrollY;
		/** How far the page has scrolled into the runway, in pixels. */
		const scrolledInto = () => window.scrollY - runwayTop();

		/** Where a step for this scene rests, in pixels scrolled into the runway. */
		const station = (boundary: number) => (boundary + STEP_PAST_SVH) * ruler();

		/** The scene a gesture in this direction should step to, if there is one. */
		const targetBoundary = (dir: Direction) => {
			const position = scrolledInto();
			if (dir > 0) {
				for (const boundary of BOUNDARIES) {
					if (station(boundary) > position + STEP_SETTLE_PX) return boundary;
				}
				return null;
			}
			for (let index = BOUNDARIES.length - 1; index >= 0; index -= 1) {
				if (station(BOUNDARIES[index]) < position - STEP_SETTLE_PX) {
					return BOUNDARIES[index];
				}
			}
			return null;
		};

		/** Whether a gesture in this direction belongs to the scene run. */
		const claimable = (dir: Direction) => {
			if (!(ruler() > 0)) return false;
			const position = scrolledInto();
			// Down: from the moment the labels take focus, while a later scene still exists.
			if (dir > 0) {
				return position >= FOCUS_START_SVH * ruler() && targetBoundary(1) !== null;
			}
			// Up: through the story back to the first scene; above it the intro scrolls normally.
			return position <= RUNWAY_SVH * ruler() && targetBoundary(-1) !== null;
		};

		const jumpTo = (top: number) => {
			root.style.scrollBehavior = 'auto';
			window.scrollTo(0, top);
			root.style.scrollBehavior = initialBehavior;
		};

		const step = (dir: Direction) => {
			const boundary = targetBoundary(dir);
			if (boundary === null) return;
			// The stage is pinned, so the move itself is invisible; the scene changes on its own
			// transitions once the new offset is in place. Jumping there at once keeps the switch
			// immediate instead of spending the gesture on a scroll nobody can see.
			const target = runwayTop() + station(boundary);
			landedAt = target;
			jumpTo(target);
			unlockedAt = performance.now() + STEP_COOLDOWN_MS;
		};

		const onWheel = (event: WheelEvent) => {
			if (Math.abs(event.deltaY) < 1 || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
			const dir: Direction = event.deltaY > 0 ? 1 : -1;
			if (!claimable(dir)) return;
			// Through a wheel's own momentum, keep the scroll still so one flick steps once.
			if (performance.now() < unlockedAt) {
				event.preventDefault();
				return;
			}
			event.preventDefault();
			step(dir);
		};

		const onTouchStart = (event: TouchEvent) => {
			landedAt = null;
			if (event.touches.length !== 1) {
				gesture = null;
				return;
			}
			gesture = {
				startX: event.touches[0].clientX,
				startY: event.touches[0].clientY,
				dir: 1,
				captured: false,
				stepped: false
			};
		};

		const onTouchMove = (event: TouchEvent) => {
			if (!gesture) return;
			if (event.touches.length !== 1) {
				gesture = null;
				return;
			}

			const touch = event.touches[0];
			const dy = gesture.startY - touch.clientY;
			const dx = gesture.startX - touch.clientX;

			if (!gesture.captured) {
				// Leave horizontal gestures, and gestures outside the scene run, to the browser.
				if (Math.abs(dy) < STEP_CAPTURE_PX) return;
				if (Math.abs(dx) > Math.abs(dy)) {
					gesture = null;
					return;
				}
				const dir: Direction = dy > 0 ? 1 : -1;
				if (!claimable(dir)) return;
				gesture.dir = dir;
				gesture.captured = true;
			}

			// The gesture belongs to the stepper now: no native scroll, and no momentum after it.
			event.preventDefault();
			if (!gesture.stepped && gesture.dir * dy >= STEP_TRIGGER_PX) {
				gesture.stepped = true;
				step(gesture.dir);
			}
		};

		const endGesture = () => {
			gesture = null;
			// The browser can drag the page a few pixels past the step before the gesture is fully
			// swallowed; put it back on the scene's offset as the finger lifts.
			if (landedAt !== null) {
				const target = landedAt;
				landedAt = null;
				if (Math.abs(window.scrollY - target) > STEP_SETTLE_PX) jumpTo(target);
			}
		};

		runway.addEventListener('wheel', onWheel, { passive: false });
		runway.addEventListener('touchstart', onTouchStart, { passive: true });
		runway.addEventListener('touchmove', onTouchMove, { passive: false });
		runway.addEventListener('touchend', endGesture);
		runway.addEventListener('touchcancel', endGesture);

		return () => {
			runway.removeEventListener('wheel', onWheel);
			runway.removeEventListener('touchstart', onTouchStart);
			runway.removeEventListener('touchmove', onTouchMove);
			runway.removeEventListener('touchend', endGesture);
			runway.removeEventListener('touchcancel', endGesture);
			root.style.scrollBehavior = initialBehavior;
		};
	}, [runwayRef, enabled]);
}
