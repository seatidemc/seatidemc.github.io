import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useReducedMotion } from 'motion/react';
import { scenes } from '@/content/home';
import {
	ANIM_SVH,
	EXIT_FEATHER_RAMP_SVH,
	FOCUS_START_SVH,
	LABEL_ACTIVATE_SHARE,
	RELAY_LAG_MS,
	RELAY_START_SVH,
	RELAY_SVH,
	RUNWAY_HEIGHT_SVH,
	RUNWAY_SVH,
	SCENE_COUNT,
	SCENE_FADE_MS,
	SCENE_START_SVH,
	SCENE_SVH,
	sceneStart
} from './constants';
import { clamp01 } from './math';

/**
 * Turns the page's scroll into the stage's clock. Progress, relay, wheel spin, lit label and the
 * exit feather are all derived here; the two animations that run on their own clock (the relay's
 * lagged follow and the backdrop cross-fade) are driven by requestAnimationFrame.
 */
export function useScrollTimeline(props: { runwayRef: RefObject<HTMLDivElement | null> }) {
	const { runwayRef } = props;
	const reduced = useReducedMotion() ?? false;
	const reducedRef = useRef(reduced);
	reducedRef.current = reduced;

	const [progress, setProgress] = useState(0);
	/** 0 while the intro holds, 1 once the labels have folded onto the scene ring. */
	const [relay, setRelay] = useState(0);
	/** Wheel rotation in scene steps: label `i` reaches the ring's station at spin `i`. */
	const [spin, setSpin] = useState(0);
	/** Index of the scene whose label is lit; -1 while the labels still sit in the row. */
	const [litLabel, setLitLabel] = useState(-1);
	/** True from the moment the first label lands on the station until the wheel is scrolled back off it. */
	const [arrived, setArrived] = useState(false);
	/** How far the first scene's copy has faded in once its label lands, 0–1. */
	const [firstCopyIn, setFirstCopyIn] = useState(0);
	/** How far the exiting stage has feathered its foot into the canvas, 0–1. */
	const [leaving, setLeaving] = useState(0);
	/** Scene backdrops cross-fade on their own clock: scrolling only flips their targets. */
	const [fades, setFades] = useState<number[]>(() => scenes.map(() => 0));

	useEffect(() => {
		let raf = 0;
		let fadeRaf = 0;
		let fadeClock = 0;
		let relayRaf = 0;
		let relayClock = 0;
		let relayValue = 0;
		let relayTarget = 0;
		let copyRaf = 0;
		let copyClock = 0;
		let copyValue = 0;
		let copyTarget = 0;
		let started = false;

		const fadeRef = { current: scenes.map(() => 0) };
		const targetRef = { current: scenes.map(() => 0) };

		// The fold follows the scroll through a short exponential lag, so a coarse wheel step still
		// reads as one continuous fold instead of a jump. Reduced motion snaps on the spot.
		const syncRelay = (target: number, snap: boolean) => {
			relayTarget = target;

			if (reducedRef.current || snap) {
				if (relayRaf) {
					cancelAnimationFrame(relayRaf);
					relayRaf = 0;
				}
				relayClock = 0;
				if (relayValue !== target) {
					relayValue = target;
					setRelay(target);
				}
				return;
			}

			if (relayRaf) return;
			if (Math.abs(target - relayValue) < 0.0004) {
				if (relayValue !== target) {
					relayValue = target;
					setRelay(target);
				}
				return;
			}

			const step = (now: number) => {
				const dt = relayClock === 0 ? 16 : now - relayClock;
				relayClock = now;
				const gap = relayTarget - relayValue;

				if (Math.abs(gap) < 0.0006) {
					relayValue = relayTarget;
					setRelay(relayValue);
					relayRaf = 0;
					relayClock = 0;
					return;
				}

				relayValue += gap * (1 - Math.exp(-dt / RELAY_LAG_MS));
				setRelay(relayValue);
				relayRaf = requestAnimationFrame(step);
			};

			relayRaf = requestAnimationFrame(step);
		};

		const syncFades = (targets: number[], snap: boolean) => {
			targetRef.current = targets;

			if (reducedRef.current || snap) {
				if (fadeRaf) {
					cancelAnimationFrame(fadeRaf);
					fadeRaf = 0;
				}
				fadeClock = 0;
				if (targets.some((value, index) => value !== fadeRef.current[index])) {
					fadeRef.current = [...targets];
					setFades([...targets]);
				}
				return;
			}

			if (fadeRaf) return;
			if (targets.every((value, index) => value === fadeRef.current[index])) return;

			const step = (now: number) => {
				const dt = fadeClock === 0 ? 0 : now - fadeClock;
				fadeClock = now;

				let moving = false;
				const next = fadeRef.current.map((value, index) => {
					const target = targetRef.current[index] ?? 0;
					const gap = target - value;
					if (gap === 0) return value;
					const delta = dt / SCENE_FADE_MS;
					if (Math.abs(gap) <= delta) return target;
					moving = true;
					return value + Math.sign(gap) * delta;
				});

				fadeRef.current = next;
				setFades(next);

				fadeRaf = moving ? requestAnimationFrame(step) : 0;
				if (!fadeRaf) fadeClock = 0;
			};

			fadeRaf = requestAnimationFrame(step);
		};

		// The first scene's copy waits for its label to land, so it cannot ride the backdrop's fade
		// (which starts with the fold). It gets its own ramp on the same clock, started at arrival.
		const syncFirstCopy = (target: number, snap: boolean) => {
			copyTarget = target;

			if (reducedRef.current || snap) {
				if (copyRaf) {
					cancelAnimationFrame(copyRaf);
					copyRaf = 0;
				}
				copyClock = 0;
				if (copyValue !== target) {
					copyValue = target;
					setFirstCopyIn(target);
				}
				return;
			}

			if (copyRaf) return;
			if (Math.abs(copyTarget - copyValue) < 0.0004) {
				if (copyValue !== copyTarget) {
					copyValue = copyTarget;
					setFirstCopyIn(copyTarget);
				}
				return;
			}

			const step = (now: number) => {
				const dt = copyClock === 0 ? 0 : now - copyClock;
				copyClock = now;
				const gap = copyTarget - copyValue;
				const delta = dt / SCENE_FADE_MS;

				if (Math.abs(gap) <= delta) {
					copyValue = copyTarget;
					setFirstCopyIn(copyValue);
					copyRaf = 0;
					copyClock = 0;
					return;
				}

				copyValue += Math.sign(gap) * delta;
				setFirstCopyIn(copyValue);
				copyRaf = requestAnimationFrame(step);
			};

			copyRaf = requestAnimationFrame(step);
		};

		const update = () => {
			raf = 0;
			const runway = runwayRef.current;
			if (!runway) return;
			// The constants are stated in svh and the runway's height is written in svh, so the runway
			// is the ruler they must be measured against: its height holds exactly RUNWAY_HEIGHT_SVH
			// small-viewport units. Reading the ruler from here rather than from the stage keeps the
			// clock steady while the stage follows a collapsing mobile toolbar.
			const smallViewport = runway.clientHeight / (RUNWAY_HEIGHT_SVH / 100);
			if (!(smallViewport > 0)) return;
			const scrolled = Math.max(0, -runway.getBoundingClientRect().top);
			const u = (scrolled / smallViewport) * 100;

			setProgress(Math.min(scrolled / ((ANIM_SVH / 100) * smallViewport), 1));

			// The hand-off opens here: the row starts folding and the first scene dissolves in over
			// the present shot. The shot is full-stage by ANIM_SVH, so turning scene 0 this early can
			// only cross-fade it over an opaque photo, never expose the canvas between them.
			const panAt = reducedRef.current ? RELAY_START_SVH : FOCUS_START_SVH;
			const firstFadeAt = Math.max(ANIM_SVH, panAt);
			syncFades(
				scenes.map((_, index) => (u >= (index === 0 ? firstFadeAt : sceneStart(index)) ? 1 : 0)),
				!started
			);

			const relayGoal = reducedRef.current
				? u >= RELAY_START_SVH
					? 1
					: 0
				: clamp01((u - RELAY_START_SVH) / RELAY_SVH);
			syncRelay(relayGoal, !started);

			// The first label lights as the hand-off opens, in parallel with the darkening and the
			// fold, so it is already glowing while it travels to the station; the rest light in turn
			// exactly as their scene's backdrop and copy start to turn, and the wheel's lag below
			// leaves them still a stretch short of the station at that moment, so all three turn
			// together. Nothing is lit while the row is still entering.
			const step = (u - SCENE_START_SVH) / SCENE_SVH;
			const nextLit =
				u >= panAt
					? Math.min(SCENE_COUNT - 1, Math.max(0, Math.floor(step)))
					: -1;
			setLitLabel((previous) => (previous === nextLit ? previous : nextLit));

			// The first label has landed: from here the scene copy is on its own clock, starting at
			// once even while its backdrop is still settling in.
			const nextArrived = u >= SCENE_START_SVH;
			setArrived((previous) => (previous === nextArrived ? previous : nextArrived));
			syncFirstCopy(nextArrived ? 1 : 0, !started);

			// The wheel turns with the scroll, trailing it by a stretch of a step (see
			// LABEL_ACTIVATE_SHARE): a label reaches the station a little after its scene starts, so
			// it lights while still climbing towards it. The last scene's label stops there.
			// Reduced motion snaps it a step at a time, in step with the lit label.
			const wheel = Math.min(SCENE_COUNT - 1, Math.max(0, step - LABEL_ACTIVATE_SHARE));
			const nextSpin = reducedRef.current ? Math.max(0, nextLit) : wheel;
			setSpin((previous) => (previous === nextSpin ? previous : nextSpin));

			// Once the runway is spent the stage slides away. Feathering its foot into the canvas
			// hands the scene over to the FAQ; reduced motion takes the feather in one step.
			const nextLeaving = reducedRef.current
				? u > RUNWAY_SVH
					? 1
					: 0
				: clamp01((u - RUNWAY_SVH) / EXIT_FEATHER_RAMP_SVH);
			setLeaving((previous) => (previous === nextLeaving ? previous : nextLeaving));

			started = true;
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
			if (fadeRaf) cancelAnimationFrame(fadeRaf);
			if (relayRaf) cancelAnimationFrame(relayRaf);
			if (copyRaf) cancelAnimationFrame(copyRaf);
		};
	}, [runwayRef]);

	return { reduced, progress, relay, spin, litLabel, arrived, firstCopyIn, leaving, fades };
}