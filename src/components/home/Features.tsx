import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Blocks, Link, Sparkles, Users } from 'pixelarticons/react';
import { milestones, scenes } from '@/content/home';
import type { Scene, SceneItem } from '@/content/home';
import { Glass } from '@/components/ui/Glass';
import { Reveal } from '@/components/motion/Reveal';
import { useInView } from '@/components/motion/useInView';
import { NODE_GLOW, TIMELINE_LINE } from '@/components/home/milestone';

const ANIM_SVH = 160;
/** A short pause with the intro copy and its four labels fully settled. */
const HOLD_SVH = 50;
/** The stretch of scroll over which the labels leave the row and fold onto the scene ring. */
const RELAY_SVH = 100;
const SCENE_SVH = 100;
const RELAY_START_SVH = ANIM_SVH + HOLD_SVH;
const SCENE_START_SVH = RELAY_START_SVH + RELAY_SVH;
const RUNWAY_SVH = SCENE_START_SVH + scenes.length * SCENE_SVH;

/** Share of the stage's height the backdrop's foot feathers through once the section starts leaving. */
const EXIT_FEATHER = 0.16;
/** Stretch of scroll, in svh, over which the feather reaches its full length as the stage exits. */
const EXIT_FEATHER_RAMP_SVH = 18;

/** Time constant of the ring labels' follow of the scroll, in milliseconds. */
const RELAY_LAG_MS = 90;
/** Share of the relay each following label waits before it starts folding onto the ring. */
const LABEL_RELAY_STAGGER = 0.1;
/** Angle, as a share of π, used to fit the ring's radius and label spread to the stage's height. */
const RING_SPREAD_FRACTION = 0.2;
/** Horizontal station of the ring's centre, as a share of the stage width. */
const RING_CENTER_X = 0.66;
/** How far past the wheel's last station the ring's root runs on, in radians. */
const RING_ROOT_TAIL = 0.22;
/** Share of the stage the root's fade-out occupies, and the range that share is kept within, in px. */
const RING_ROOT_FADE_SHARE = 0.18;
const RING_ROOT_FADE_MIN = 90;
const RING_ROOT_FADE_MAX = 180;
/** Id of the gradient that thins the ring's root out; one arc is drawn per page. */
const RING_ARC_FADE_ID = 'ring-arc-root-fade';
/** Id of the mask that clears the track under each label, so the hairline does not show through the glass. */
const RING_ARC_MASK_ID = 'ring-arc-label-holes';
/** Pixels each hole grows past its label, so the hairline never grazes a pill's edge. */
const RING_ARC_HOLE_PAD = 2;
/** Milliseconds a label's brightness takes to travel from one scene's highlight to the next. */
const LABEL_LIT_MS = 460;
/**
 * Share of a wheel step by which the wheel trails the scroll. Label `i` lights exactly as scene
 * `i` starts, and the lag leaves that pill still this far short of the station at that moment, so
 * it is already glowing as it rides up into place a little later.
 */
const LABEL_ACTIVATE_SHARE = 0.4;
/**
 * How far a label that is not the focused one is darkened. The label is dimmed by laying a dark
 * wash over it rather than by lowering its opacity: a see-through pill would also let the ring's
 * hairline show through its glass.
 */
const LABEL_DIM = 0.5;

/** Milliseconds a scene cross-fade takes to run to completion once scrolling has triggered it. */
const SCENE_FADE_MS = 400;

const PRESENT = milestones[milestones.length - 1];
const SUFFIX = '的我们，是一个基于Paper服务端的生存玩法公益服务器。';
const SUFFIX_LENGTH = SUFFIX.length;

const YEAR_CLASS = 'font-minecraft-sc leading-none';

const TITLE_TEXT =
	'font-minecraft-sc text-[2.5rem] text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] md:text-[clamp(3rem,5.5vw,4.5rem)]';

/** The title's white bloom. It sits on the painted copy alone: a filter over the hidden layout copy would paint its glow. */
const TITLE_GLOW = 'drop-shadow-[0_0_18px_rgb(255_255_255/0.45)]';

const SCENE_ICONS = [Users, Blocks, Sparkles, Link];

/** Accents each scene's icon settles on, pulled from its backdrop: autumn amber, grass green, cherry pink, web blue. */
const SCENE_ICON_COLORS = ['#efb64a', '#8fd66e', '#f2a9d1', '#6ec1ff'];

const SCENE_TEXT =
	'font-minecraft-sc text-[1.5rem] text-white drop-shadow-[0_0_16px_rgb(255_255_255/0.4)] [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] md:text-[clamp(2rem,2.8vw,2.5rem)]';

const SCENE_TYPE_STEP = 32;

/** Backdrop swap follows the story's prints: the entering shot starts larger, lower and defocused, then settles. */
const SCENE_ENTER_Y = 16;
const SCENE_ENTER_SCALE = 0.04;
const SCENE_ENTER_BLUR = 7;
const SCENE_LEAVE_Y = 8;
const SCENE_LEAVE_SCALE = 0.015;
const SCENE_LEAVE_BLUR = 3;

/**
 * Share of the stage the defocus copy is rastered at before being scaled up. Blurring a full-screen
 * layer anew every frame drops frames; the soft copy keeps a fixed blur and only its opacity moves,
 * and rastering it at a quarter size makes that one blur cost a sixteenth of the pixels.
 */
const SOFT_SCALE = 4;

/** The old scene's text fades out across the whole backdrop swap, clearing as the next scene starts typing. */

/** Milliseconds a scene glass takes to blur-and-scale in. Typing inside it starts at the same time. */
const GLASS_ENTER_MS = 260;

/** How strongly the scene glass is frosted as it enters, and how small it starts. */
const GLASS_ENTER_BLUR_PX = 10;
const GLASS_ENTER_BLUR = `${GLASS_ENTER_BLUR_PX}px`;
const GLASS_ENTER_SCALE = 0.82;

/** Share of the relay each label takes to scale in from its glass entry, and how far their starts sit apart. */
const LABEL_ENTER_SHARE = 0.18;
const LABEL_ENTER_STAGGER = 0.035;

/**
 * Pixels of blur a label's glass carries at full frost, and the share of the relay over which
 * that frost develops once the label has faded in. Fading a whole pill blends its frosted
 * backdrop with the sharp scene behind it, so its blur cannot be complete while the fade runs —
 * it would appear to snap on at the end. Instead the glass deepens from clear to fully frosted
 * over this stretch after the fade, carrying the blur in gradually.
 */
const LABEL_FROST_PX = 10;
const LABEL_FROST_RAMP_SHARE = 0.18;

/** Relay point at which the last label finishes entering; the staged hand-off below waits for it. */
const LABEL_ENTER_END = LABEL_ENTER_SHARE + (scenes.length - 1) * LABEL_ENTER_STAGGER;

/**
 * Relay windows after the entrance. The entrance itself is two consecutive steps — the copy
 * arrives during the intro, then the labels scale in — and nothing fades or dims under it. A short
 * buffer of held scroll separates it from the hand-off, where the stage darkens, the first label
 * takes focus and the row folds onto the ring, all in parallel over the relay's remainder.
 */
const HANDOFF_BUFFER_SHARE = 0.04;
/** The hand-off opens here and runs to the end of the relay. */
const HANDOFF_START = LABEL_ENTER_END + HANDOFF_BUFFER_SHARE;

/** Scroll offset, in svh, at which the hand-off begins; the first label takes focus there. */
const FOCUS_START_SVH = RELAY_START_SVH + HANDOFF_START * RELAY_SVH;

type SceneSegment = { text: string; item?: SceneItem };

const sceneSegments = new WeakMap<Scene, SceneSegment[]>();

function getSceneSegments(scene: Scene): SceneSegment[] {
	const cached = sceneSegments.get(scene);
	if (cached) return cached;

	const segments: SceneSegment[] = [];
	let rest = scene.body;

	while (rest.length > 0) {
		let match: { index: number; item: SceneItem } | null = null;

		for (const item of scene.items) {
			const index = rest.indexOf(item.keyword);
			if (index < 0) continue;
			if (
				!match ||
				index < match.index ||
				(index === match.index && item.keyword.length > match.item.keyword.length)
			) {
				match = { index, item };
			}
		}

		if (!match) {
			segments.push({ text: rest });
			break;
		}

		if (match.index > 0) segments.push({ text: rest.slice(0, match.index) });
		segments.push({ text: match.item.keyword, item: match.item });
		rest = rest.slice(match.index + match.item.keyword.length);
	}

	sceneSegments.set(scene, segments);
	return segments;
}

function SceneItemIcon({ item }: { item: SceneItem }) {
	return (
		<img
			src={`/img/items/${item.texture}.png`}
			alt=""
			title={item.name}
			aria-hidden="true"
			draggable={false}
			width={16}
			height={16}
			className="mr-[0.12em] inline-block h-[1em] w-[1em] align-[-0.12em] [image-rendering:pixelated] drop-shadow-[0_2px_4px_rgb(0_0_0/0.5)]"
		/>
	);
}

function SceneBody({ scene, count }: { scene: Scene; count: number }) {
	const reduced = useReducedMotion();
	let offset = 0;

	return (
		<>
			{getSceneSegments(scene).map((segment, index) => {
				const start = offset;
				offset += segment.text.length;

				if (!segment.item) {
					const text = segment.text.slice(0, Math.max(0, count - start));
					return text ? <Fragment key={index}>{text}</Fragment> : null;
				}

				// The pill opens with its first character, and the keyword types in as the glass settles.
				if (count <= start) return null;
				const typed = segment.text.slice(0, Math.max(0, count - start));

				return (
					<motion.span
						key={index}
						className="mx-[0.14em] inline-block"
						initial={
							reduced
								? false
								: { opacity: 0, scale: GLASS_ENTER_SCALE, filter: `blur(${GLASS_ENTER_BLUR})` }
						}
						animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
						transition={{ duration: GLASS_ENTER_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
					>
						<Glass
							as="span"
							interactive={false}
							tone={0.1}
							blur={10}
							className="inline-block rounded-[0.2em] px-[0.18em] py-[0.16em] leading-none [text-shadow:0_0_14px_rgb(255_255_255/0.4)]"
						>
							<SceneItemIcon item={segment.item} />
							<span className="relative inline-block whitespace-nowrap">
								<span aria-hidden="true" className="invisible">
									{segment.text}
								</span>
								<span className="absolute inset-0">{typed}</span>
							</span>
						</Glass>
					</motion.span>
				);
			})}
		</>
	);
}

type Rect = { left: number; top: number; width: number; height: number };

/** A label's laid-out box inside the heading, and where the ring wants it. Both are heading-local. */
type LabelBox = Rect & {
	targetLeft: number;
	targetTop: number;
	/** Radius of the pill's rounded corners, used to shape the hole it cuts out of the track. */
	radius: number;
};

type SceneTextBox = {
	left: number;
	width: number;
	/** The copy's vertical centre beside the ring; the top of the block on narrow stages. */
	top: number;
	/** Wide stages set the copy in the ring's centre; narrow ones set it below the rail. */
	beside: boolean;
};

type Geometry = {
	stageW: number;
	stageH: number;
	start: Rect;
	finalLeft: number;
	finalTop: number;
	slot: Rect;
	labels: LabelBox[];
	text: SceneTextBox;
	/** The thin arc the labels settle on. Absent on stages too narrow to wear it. */
	ring: {
		centerX: number;
		centerY: number;
		radius: number;
		/** Angle between two neighbouring labels, and how far one scroll step turns the wheel. */
		angleStep: number;
	} | null;
};

const smooth = (p: number) => p * p * (3 - 2 * p);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const toRect = (rect: DOMRect, base: DOMRect): Rect => ({
	left: rect.left - base.left,
	top: rect.top - base.top,
	width: rect.width,
	height: rect.height
});

/**
 * A box's laid-out rect relative to an ancestor, in layout coordinates. Unlike
 * getBoundingClientRect this ignores any transform on the way up, so the image slot inside a
 * not-yet-revealed column is measured where it settles rather than where its entry holds it.
 */
const layoutRect = (el: HTMLElement, base: HTMLElement): Rect => {
	let left = 0;
	let top = 0;
	let node: HTMLElement | null = el;
	while (node && node !== base) {
		left += node.offsetLeft;
		top += node.offsetTop;
		node = node.offsetParent as HTMLElement | null;
	}
	return { left, top, width: el.offsetWidth, height: el.offsetHeight };
};

export function Features() {
	const reduced = useReducedMotion();
	const runwayRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const hostRef = useRef<HTMLDivElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const ghostWideRef = useRef<HTMLSpanElement>(null);
	const ghostCompactRef = useRef<HTMLSpanElement>(null);
	const slotRef = useRef<HTMLDivElement>(null);
	const labelRefs = useRef<(HTMLElement | null)[]>([]);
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
	const [progress, setProgress] = useState(0);
	/** 0 while the intro holds, 1 once the labels have folded onto the scene ring. */
	const [relay, setRelay] = useState(0);
	/** Wheel rotation in scene steps: label `i` reaches the ring's station at spin `i`. */
	const [spin, setSpin] = useState(0);
	/** Index of the scene whose label is lit; -1 while the labels still sit in the row. */
	const [litLabel, setLitLabel] = useState(-1);
	/** True from the moment the first label lands on the station until the wheel is scrolled back off it. */
	const [arrived, setArrived] = useState(false);
	/** How far the exiting stage has feathered its foot into the canvas, 0–1. */
	const [leaving, setLeaving] = useState(0);
	const [geometry, setGeometry] = useState<Geometry | null>(null);
	const [typing, setTyping] = useState({ scene: -1, count: 0 });
	// Scenes that have already typed once this page load: scrolling back shows their text whole.
	const typedScenesRef = useRef(new Set<number>());

	// Scene backdrops cross-fade on their own clock: scrolling only flips their targets.
	const fadeRef = useRef<number[]>(scenes.map(() => 0));
	const targetRef = useRef<number[]>(scenes.map(() => 0));
	const reducedRef = useRef(reduced);
	reducedRef.current = reduced;
	const [fades, setFades] = useState<number[]>(() => scenes.map(() => 0));

	const sceneStart = (index: number) => SCENE_START_SVH + index * SCENE_SVH;
	const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

	useLayoutEffect(() => {
		let cancelled = false;

		const measure = () => {
			const stage = stageRef.current;
			const host = hostRef.current;
			const title = titleRef.current;
			const slot = slotRef.current;
			const ghost = [ghostWideRef.current, ghostCompactRef.current].find(
				(el) => el && el.offsetParent !== null
			);
			if (!stage || !host || !title || !slot || !ghost) return;

			const stageRect = stage.getBoundingClientRect();
			const hostRect = host.getBoundingClientRect();
			const stageW = stage.clientWidth;
			const stageH = stage.clientHeight;
			const finalLeft = hostRect.left - stageRect.left + title.offsetLeft;
			const finalTop = hostRect.top - stageRect.top + title.offsetTop;

			// The labels are measured in the heading's own layout box, so the heading's intro transform
			// (and the labels' entry scale) can never skew the ring target they travel to.
			const boxes = labelRefs.current.map((el) => {
				if (!el) return null;
				// The pill rounds its corners at 0.2em, which the track's mask mirrors.
				const radius = (parseFloat(getComputedStyle(el).fontSize) || 16) * 0.2;
				return {
					left: el.offsetLeft,
					top: el.offsetTop,
					width: el.offsetWidth,
					height: el.offsetHeight,
					radius
				};
			});
			if (boxes.some((box) => !box)) return;
			const rows = boxes as (Rect & { radius: number })[];

			const contentRight = hostRect.left - stageRect.left + host.clientWidth - title.offsetLeft;
			const beside = stageW >= 768;

			let labels: LabelBox[];
			let text: SceneTextBox;
			let ring: Geometry['ring'] = null;

			if (beside) {
				// The circle's centre sits on the right; only its left arc becomes the labels' track.
				const centerX = stageW * RING_CENTER_X;
				const centerY = stageH / 2;
				const spreadCap = RING_SPREAD_FRACTION * Math.PI;
				const maxHalfHeight = Math.max(...rows.map((box) => box.height / 2));
				const maxHalfWidth = Math.max(...rows.map((box) => box.width / 2));

				// As large a radius as still shows the whole arc and keeps the pills on stage;
				// the bigger it is, the further left the track reaches across the page.
				const visibleCap = Math.min(centerY, stageH - centerY) / Math.sin(spreadCap);
				const horizontalCap = centerX - maxHalfWidth - 16;
				const radius = Math.max(120, Math.min(visibleCap, horizontalCap));

				// The wheel spans as much arc as the stage's height allows about the station, capped
				// so the circle keeps reading as a circle rather than as a straight line.
				const verticalRoom = Math.min(centerY, stageH - centerY) - maxHalfHeight - 16;
				const wheelSpan = Math.min(
					2 * spreadCap,
					2 * Math.asin(Math.max(0, Math.min(1, verticalRoom / radius)))
				);

				// The station is the circle's leftmost point, level with its centre. The first scene's
				// label rests there and the rest hang below it a step apart; a step per scene turns
				// the wheel, and labels past the stage's edge stay hidden until it brings them up.
				const angleStep = wheelSpan / Math.max(1, rows.length - 1);
				labels = rows.map((box, index) => {
					const angle = Math.PI - index * angleStep;
					return {
						...box,
						targetLeft:
							centerX + radius * Math.cos(angle) - box.width / 2 - finalLeft,
						targetTop:
							centerY + radius * Math.sin(angle) - box.height / 2 - finalTop
					};
				});

				// The pills nearest the station bound how far the copy may reach back towards the arc;
				// beyond that it takes all the room the stage's right side offers.
				const midRight = Math.max(
					...[0, 1].map((index) => {
						const angle = Math.PI - index * angleStep;
						return centerX + radius * Math.cos(angle) + rows[index].width / 2;
					})
				);
				const textWidth = Math.max(
					240,
					Math.min(
						720,
						2 * (stageW - centerX - 40),
						2 * (centerX - midRight - 24)
					)
				);
				text = {
					left: centerX - textWidth / 2,
					width: textWidth,
					top: centerY,
					beside: true
				};
				ring = { centerX, centerY, radius, angleStep };
			} else {
				// Too narrow for a ring: keep the old vertical rail with the copy underneath it.
				const gap = Math.max(10, Math.min(16, stageH * 0.018));
				const columnHeight =
					rows.reduce((sum, box) => sum + box.height, 0) +
					gap * Math.max(0, rows.length - 1);
				const narrowGap = Math.max(18, Math.min(40, stageH * 0.045));
				// Keep the rail high enough that the longest paragraph still ends inside the stage,
				// even on a short landscape phone.
				const narrowWidth = Math.max(220, contentRight - finalLeft);
				const lineChars = Math.max(1, Math.floor(narrowWidth / 24));
				const longestBody = scenes.reduce(
					(longest, scene) => Math.max(longest, scene.body.length),
					0
				);
				const narrowTextHeight = Math.ceil(longestBody / lineChars) * 24 * 1.5;
				const columnTop = Math.max(
					16,
					Math.min(
						stageH * 0.12,
						stageH - columnHeight - narrowGap - narrowTextHeight - 16
					)
				);

				let cursor = columnTop - finalTop;
				labels = rows.map((box) => {
					const targetTop = cursor;
					cursor += box.height + gap;
					return { ...box, targetLeft: 0, targetTop };
				});

				text = {
					left: finalLeft,
					width: Math.max(220, contentRight - finalLeft),
					top: columnTop + columnHeight + narrowGap,
					beside: false
				};
			}

			if (cancelled) return;
			setGeometry({
				stageW,
				stageH,
				start: toRect(ghost.getBoundingClientRect(), stageRect),
				finalLeft,
				finalTop,
				slot: layoutRect(slot, stage),
				labels,
				text,
				ring
			});
		};

		measure();
		window.addEventListener('resize', measure);
		void document.fonts.ready.then(measure).catch(() => undefined);
		return () => {
			cancelled = true;
			window.removeEventListener('resize', measure);
		};
	}, []);

	useEffect(() => {
		let raf = 0;
		let fadeRaf = 0;
		let fadeClock = 0;
		let relayRaf = 0;
		let relayClock = 0;
		let relayValue = 0;
		let relayTarget = 0;
		let started = false;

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

		const update = () => {
			raf = 0;
			const runway = runwayRef.current;
			const stage = stageRef.current;
			if (!runway || !stage) return;
			const stageH = stage.clientHeight || window.innerHeight;
			const scrolled = Math.max(0, -runway.getBoundingClientRect().top);
			const u = (scrolled / stageH) * 100;

			setProgress(Math.min(scrolled / ((ANIM_SVH / 100) * stageH), 1));
			syncFades(
				scenes.map((_, index) => (u >= sceneStart(index) ? 1 : 0)),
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
			const focusAt = reducedRef.current ? RELAY_START_SVH : FOCUS_START_SVH;
			const nextLit =
				u >= focusAt
					? Math.min(scenes.length - 1, Math.max(0, Math.floor(step)))
					: -1;
			setLitLabel((previous) => (previous === nextLit ? previous : nextLit));

			// The first label has landed: from here the scene copy is on its own clock, starting at
			// once even while its backdrop is still settling in.
			const nextArrived = u >= SCENE_START_SVH;
			setArrived((previous) => (previous === nextArrived ? previous : nextArrived));

			// The wheel turns with the scroll, trailing it by a stretch of a step (see
			// LABEL_ACTIVATE_SHARE): a label reaches the station a little after its scene starts, so
			// it lights while still climbing towards it. The last scene's label stops there.
			// Reduced motion snaps it a step at a time, in step with the lit label.
			const wheel = Math.min(
				scenes.length - 1,
				Math.max(0, step - LABEL_ACTIVATE_SHARE)
			);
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
		};
	}, []);

	const eased = reduced ? 1 : smooth(progress);
	const chrome = reduced ? 1 : Math.min(1, Math.max(0, progress / 0.35));

	/** The hand-off opens all three beats at once and carries them together to the relay's end. */
	const handoff = reduced ? relay : smooth(clamp01((relay - HANDOFF_START) / (1 - HANDOFF_START)));
	const darken = handoff;
	const focus = handoff;

	/**
	 * How far a label has scaled in, driven by the relay so it scrubs with the scroll rather than
	 * playing on its own clock. Reduced motion keeps the labels whole, since it skips the intro and
	 * never shrinks the canvas they belong to.
	 */
	const labelEnter = (index: number) => {
		if (reduced) return 1;
		return smooth(clamp01((relay - index * LABEL_ENTER_STAGGER) / LABEL_ENTER_SHARE));
	};

	/**
	 * How strongly a label's glass is frosted. A label starts clear as it fades in, and its frost
	 * develops over the scroll that follows, so the blur arrives gradually instead of appearing to
	 * snap on with the fade's last frame.
	 */
	const labelFrost = (index: number) => {
		if (reduced) return LABEL_FROST_PX;
		const fadeEnd = index * LABEL_ENTER_STAGGER + LABEL_ENTER_SHARE;
		return (
			LABEL_FROST_PX * smooth(clamp01((relay - fadeEnd) / LABEL_FROST_RAMP_SHARE))
		);
	};

	/**
	 * How far a label has folded onto the ring. The fold runs in parallel with the darkening and the
	 * focus, and inside that shared window the pills leave one after another.
	 */
	const labelMove = (index: number) => {
		if (reduced) return relay;
		const fold = clamp01((relay - HANDOFF_START) / (1 - HANDOFF_START));
		const spread = 1 - LABEL_RELAY_STAGGER * (scenes.length - 1);
		return smooth(clamp01((fold - index * LABEL_RELAY_STAGGER) / spread));
	};

	/** The intro copy and shot clear with the hand-off, so they hold still under the labels' entrance. */
	const relayCopyOpacity = 1 - handoff;
	const relayImageOpacity = 1 - handoff;

	/**
	 * Where each pill sits on the stage this frame, in stage pixels. The track is masked by these
	 * boxes, so the hairline passes behind the labels instead of showing through their glass.
	 */
	const labelPlacements = geometry
		? geometry.labels.map((box, index) => {
				const ring = geometry.ring;
				const move = labelMove(index);
				let targetLeft = box.targetLeft;
				let targetTop = box.targetTop;
				if (ring) {
					// The wheel rotates with the scroll: label 0 hangs a step below the
					// station, and each scene's label comes up to it in turn.
					const angle = Math.PI + (spin - index) * ring.angleStep;
					targetLeft =
						ring.centerX + ring.radius * Math.cos(angle) - box.width / 2 - geometry.finalLeft;
					targetTop =
						ring.centerY + ring.radius * Math.sin(angle) - box.height / 2 - geometry.finalTop;
				}
				const dx = (targetLeft - box.left) * move;
				const dy = (targetTop - box.top) * move;
				return {
					dx,
					dy,
					left: geometry.finalLeft + box.left + dx,
					top: geometry.finalTop + box.top + dy,
					width: box.width,
					height: box.height,
					radius: box.radius
				};
			})
		: null;

	const typed = reduced
		? SUFFIX_LENGTH
		: Math.min(
				SUFFIX_LENGTH,
				Math.max(0, Math.floor(((progress - 0.35) / 0.6) * SUFFIX_LENGTH))
			);

	const fadeOf = (index: number) => fades[index] ?? 0;

	/** How far a scene's backdrop has come in, and how far the next scene has pushed it out. */
	const sceneBackdropStyle = (index: number): CSSProperties => {
		const enter = fadeOf(index);
		if (reduced) {
			return { opacity: enter, visibility: enter > 0 ? 'visible' : 'hidden' };
		}

		const leave = index === scenes.length - 1 ? 0 : fadeOf(index + 1);
		const covered = leave >= 1;
		const visible = enter > 0 && !covered;

		const inEase = smooth(enter);
		const outEase = smooth(leave);
		const shift = (1 - inEase) * SCENE_ENTER_Y + outEase * SCENE_LEAVE_Y;
		const scale = (1 + (1 - inEase) * SCENE_ENTER_SCALE) * (1 + outEase * SCENE_LEAVE_SCALE);

		return {
			opacity: inEase,
			visibility: visible ? 'visible' : 'hidden',
			transform: shift === 0 && scale === 1 ? undefined : `translate3d(0, ${shift}px, 0) scale(${scale})`
		};
	};

	/**
	 * Opacity of the scene's fixed-blur copy: it carries the whole defocus as the shot enters and a
	 * share of it as the next scene pushes the shot out, while the sharp copy stays underneath.
	 */
	const sceneSoftOpacity = (index: number) => {
		if (reduced) return 0;
		const inEase = smooth(fadeOf(index));
		const leave = index === scenes.length - 1 ? 0 : fadeOf(index + 1);
		return Math.max(1 - inEase, smooth(leave) * (SCENE_LEAVE_BLUR / SCENE_ENTER_BLUR));
	};

	// Typing waits until the backdrop swap has fully settled, so scene text never types on a
	// translucent shot. The first scene is the exception: its copy starts the instant its label
	// lands on the station, ahead of its backdrop, so the wheel and the story change together.
	const activeScene = scenes.reduce((acc, _, index) => (fadeOf(index) >= 1 ? index : acc), -1);
	// A scene owns the stage only until the next backdrop starts moving in. From that moment its
	// typing stops, even though it stays active until the swap completes.
	const typingScene =
		activeScene >= 0 && fadeOf(activeScene + 1) === 0
			? activeScene
			: arrived && fadeOf(1) === 0
				? 0
				: -1;
	const canvasOpacity = 1 - clamp01(fadeOf(0) * 2);
	const sceneTextOpacity = (index: number) => {
		// A scene that has yet to type stays hidden, so one scrolled past before its backdrop settled
		// never flashes in. Once its copy is settled it rides the backdrop swap like the shot itself:
		// it fades in with its own backdrop and out with the next one, in either scroll direction.
		if (index !== typing.scene && !typedScenesRef.current.has(index)) return 0;
		// The copy shares the backdrop's clock, but leans on the ends: the outgoing paragraph clears
		// before the incoming one arrives, so the fixed centre never holds two of them. The first
		// scene skips the wait and shows as soon as its label lands.
		const enter =
			index === 0 && arrived
				? 1
				: smooth(clamp01((clamp01(fadeOf(index)) - 0.42) / 0.58));
		const leave = smooth(clamp01(clamp01(fadeOf(index + 1)) * 1.45));
		return Math.min(enter, 1 - leave);
	};

	useEffect(() => {
		if (typingScene < 0) return;
		const body = scenes[typingScene].body;

		// Typing runs at most once per scene per page load: a scene seen before shows its text whole.
		if (reduced || typedScenesRef.current.has(typingScene)) {
			setTyping({ scene: typingScene, count: body.length });
			return;
		}

		typedScenesRef.current.add(typingScene);
		let count = 0;
		setTyping({ scene: typingScene, count });

		const interval = window.setInterval(() => {
			count += 1;
			setTyping({ scene: typingScene, count });
			if (count >= body.length) window.clearInterval(interval);
		}, SCENE_TYPE_STEP);
		return () => window.clearInterval(interval);
	}, [typingScene, reduced]);

	const imageStyle: CSSProperties = geometry
		? {
				left: `${lerp(geometry.slot.left, 0, eased)}px`,
				top: `${lerp(geometry.slot.top, 0, eased)}px`,
				width: `${lerp(geometry.slot.width, geometry.stageW, eased)}px`,
				height: `${lerp(geometry.slot.height, geometry.stageH, eased)}px`,
				borderRadius: `${24 * (1 - eased)}px`,
				borderWidth: `${1 - eased}px`,
				borderColor: `rgb(255 255 255 / ${0.1 * (1 - eased)})`,
				boxShadow: `0 30px 70px -40px rgb(0 0 0 / ${0.9 * (1 - eased)})`,
				opacity: relayImageOpacity
			}
		: { opacity: 0 };

	// The heading carries the labels from here on, so only its copy fades; the labels themselves stay.
	const titleStyle: CSSProperties = geometry
		? {
				transform: `translate3d(${(geometry.start.left - geometry.finalLeft) * (1 - eased)}px, ${(geometry.start.top - geometry.finalTop) * (1 - eased)}px, 0)`,
				opacity: 1
			}
		: { opacity: 0 };
	const titleCopyOpacity = Math.min(canvasOpacity, relayCopyOpacity);

	// Only the left side of the ring is drawn. The track spans every station the wheel can put a
	// label on, and below the last one its root runs on a little further before thinning out, so
	// the hairline never ends in mid-air.
	const ringArc = (() => {
		if (!geometry?.ring) return null;
		const { centerX, centerY, radius, angleStep } = geometry.ring;
		const half = angleStep * (scenes.length - 1);
		const tail = Math.max(0, Math.min(RING_ROOT_TAIL, Math.PI / 2 - half));
		const lower = half + tail;
		const startX = centerX + radius * Math.cos(Math.PI - lower);
		const startY = centerY + radius * Math.sin(Math.PI - lower);
		const endX = centerX + radius * Math.cos(Math.PI + half);
		const endY = centerY + radius * Math.sin(Math.PI + half);
		// The stroke keeps its weight through the stations and thins to nothing along the root.
		// Where the root leaves the stage before it can finish, the fade is pulled up so the
		// hairline still dissolves instead of being cut by the stage edge.
		const fadeEnd = Math.min(centerY + radius * Math.sin(lower), geometry.stageH);
		const fadeSpan = Math.min(
			RING_ROOT_FADE_MAX,
			Math.max(RING_ROOT_FADE_MIN, geometry.stageH * RING_ROOT_FADE_SHARE)
		);
		const fadeStart = Math.max(
			0,
			Math.min(centerY + radius * Math.sin(half), fadeEnd - fadeSpan)
		);
		return {
			path: `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`,
			fadeStart,
			fadeEnd: Math.max(fadeEnd, fadeStart + 1)
		};
	})();

	// While the stage is pinned its backdrop fills the viewport; as it leaves, a canvas-coloured
	// gradient grows over its foot so the last scene settles into the FAQ's backdrop through a
	// plain gradient, with no hard line where the two sections meet.
	const footFade = EXIT_FEATHER * 100 * leaving;

	return (
		<section id="world" className="relative">
			<div
				ref={runwayRef}
				className="relative"
				style={{ height: `calc(100svh + ${RUNWAY_SVH}svh)` }}
			>
				<div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
					{/* The shots and the washes over them; the foot fade below paints over them both. */}
					<div className="pointer-events-none absolute inset-0">
						<Reveal
							active={presentInView}
							variant="right"
							delay={90}
							className="pointer-events-none absolute inset-0"
						>
							<div
								className="pointer-events-none absolute overflow-hidden border border-solid"
								style={imageStyle}
							>
								<img
									src={PRESENT.image}
									alt={PRESENT.imageAlt}
									loading="lazy"
									decoding="async"
									className="h-full w-full object-cover"
								/>
							</div>
						</Reveal>

						{scenes.map((scene, index) => (
							<div
								key={scene.image}
								className="pointer-events-none absolute inset-0"
								style={sceneBackdropStyle(index)}
							>
								<img
									src={scene.image}
									alt=""
									loading="lazy"
									decoding="async"
									className="absolute inset-0 h-full w-full object-cover"
								/>
								{/* Stationary defocus: the blur is rastered once, and only this copy's opacity moves. */}
								<img
									src={scene.image}
									alt=""
									aria-hidden="true"
									loading="lazy"
									decoding="async"
									draggable={false}
									className="absolute left-0 top-0 h-1/4 w-1/4 origin-top-left object-cover will-change-[opacity]"
									style={{
										transform: `scale(${SOFT_SCALE})`,
										filter: `blur(${SCENE_ENTER_BLUR / SOFT_SCALE}px)`,
										opacity: sceneSoftOpacity(index)
									}}
								/>
							</div>
						))}

						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 bg-canvas-deep"
							style={{ opacity: 0.12 * eased }}
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_10_14/0.38),rgb(7_10_14/0.03)_34%,rgb(7_10_14/0.04)_58%,rgb(7_10_14/0.45))]"
							style={{ opacity: eased }}
						/>
						{/* Once the row has entered, the sides darken a touch so the focused label and the copy
						    keep their contrast over the shot, while its centre stays open. */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(7_10_14/0.55),rgb(7_10_14/0.16)_24%,rgb(7_10_14/0.03)_52%,rgb(7_10_14/0.44))]"
							style={{ opacity: darken }}
						/>
						{/* The foot fade: as the section leaves, the backdrop's last stretch dissolves into
						    the canvas colour, the same colour the FAQ's head fades out of. */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-x-0 bottom-0"
							style={{
								height: `${footFade.toFixed(2)}%`,
								background: 'linear-gradient(to bottom, transparent 0%, var(--color-canvas) 100%)'
							}}
						/>
					</div>
					{/* A hairline arc: the labels ride it like a wheel, the copy stays at the circle's centre. */}
					{geometry?.ring && ringArc ? (
						<svg
							aria-hidden="true"
							className="pointer-events-none absolute inset-0"
							width={geometry.stageW}
							height={geometry.stageH}
							viewBox={`0 0 ${geometry.stageW} ${geometry.stageH}`}
							preserveAspectRatio="none"
							style={{ opacity: focus }}
						>
							<defs>
								<linearGradient
									id={RING_ARC_FADE_ID}
									gradientUnits="userSpaceOnUse"
									x1={0}
									y1={ringArc.fadeStart}
									x2={0}
									y2={ringArc.fadeEnd}
								>
									<stop offset={0} stopColor="rgb(255 255 255 / 0.22)" />
									<stop offset={1} stopColor="rgb(255 255 255 / 0)" />
								</linearGradient>
								{/* The glass is see-through, so the track is cut away under every pill rather
								    than left to show through it; each hole follows its label onto the wheel. */}
								<mask
									id={RING_ARC_MASK_ID}
									maskUnits="userSpaceOnUse"
									x={0}
									y={0}
									width={geometry.stageW}
									height={geometry.stageH}
								>
									<rect width={geometry.stageW} height={geometry.stageH} fill="white" />
									{labelPlacements?.map((pill, index) => (
										<rect
											key={index}
											x={pill.left - RING_ARC_HOLE_PAD}
											y={pill.top - RING_ARC_HOLE_PAD}
											width={pill.width + RING_ARC_HOLE_PAD * 2}
											height={pill.height + RING_ARC_HOLE_PAD * 2}
											rx={pill.radius + RING_ARC_HOLE_PAD}
											fill="black"
										/>
									))}
								</mask>
							</defs>
							<path
								d={ringArc.path}
								fill="none"
								stroke={`url(#${RING_ARC_FADE_ID})`}
								strokeWidth={1}
								strokeLinecap="round"
								mask={`url(#${RING_ARC_MASK_ID})`}
							/>
						</svg>
					) : null}

					<span aria-hidden="true" className={TIMELINE_LINE} style={{ opacity: 1 - chrome }} />

					<div
						className="pointer-events-none absolute inset-0 flex items-center"
						style={{ opacity: 1 - chrome }}
					>
						<div className="relative mx-auto w-full max-w-[1200px] px-5">
							<div
								ref={presentRowRef}
								className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] md:gap-x-10"
							>
								<div className="hidden md:order-1 md:flex md:justify-end">
									<span
										ref={setGhostWide}
										className={`invisible ${YEAR_CLASS} text-[clamp(3rem,5.5vw,4.5rem)]`}
									>
										{PRESENT.year}
									</span>
								</div>

								<div className="relative z-10 flex items-center justify-center self-start pt-3 md:order-2 md:self-stretch md:pt-0">
									<span
										aria-hidden="true"
										className={`block size-3.5 rounded-full bg-white ${NODE_GLOW}`}
									/>
								</div>

								<Reveal
									active={presentInView}
									variant="right"
									delay={90}
									className="min-w-0 md:order-3"
								>
									<div className="md:mr-auto md:max-w-[30rem]">
										<span
											ref={setGhostCompact}
											className={`invisible md:hidden ${YEAR_CLASS} text-[2.5rem]`}
										>
											{PRESENT.year}
										</span>
										<h3 className="mt-3 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.35] tracking-[-0.02em] text-ink md:mt-0">
											{PRESENT.title}
										</h3>
										<p className="mt-3 text-[15px] leading-[1.85] text-ink-soft">
											{PRESENT.body}
										</p>
										<div ref={slotRef} aria-hidden="true" className="mt-6 aspect-[16/9] w-full" />
									</div>
								</Reveal>
							</div>
						</div>
					</div>

					<div
						ref={hostRef}
						className="pointer-events-none absolute inset-0 mx-auto w-full max-w-[1200px] px-5"
					>
						<h2
							ref={titleRef}
							className={`absolute bottom-[clamp(3.5rem,9svh,7rem)] left-5 ${TITLE_TEXT}`}
							style={{ ...titleStyle, lineHeight: 1.3 }}
						>
							<span className="sr-only">
								{PRESENT.year}
								{SUFFIX}
							</span>
							<span aria-hidden="true" className="invisible">
								{PRESENT.year}
								{SUFFIX}
							</span>
							<Reveal
								active={presentYearInView}
								variant="left"
								className={`absolute inset-0 ${TITLE_GLOW}`}
							>
								<span aria-hidden="true" style={{ opacity: titleCopyOpacity }}>
									{PRESENT.year}
									{SUFFIX.slice(0, typed)}
								</span>
							</Reveal>

							{/* The four scenes' labels, held under the sentence. Their glass entrance is
							    scrubbed by the relay, and since they belong to the enlarged canvas they stay
							    hidden until the intro has finished enlarging it. */}
							<span className="mt-5 flex flex-wrap items-center gap-3 font-minecraft-sc text-[2.5rem] text-white md:gap-4 lg:text-[4rem]">
								{scenes.map((scene, index) => {
									const Icon = SCENE_ICONS[index];
									const placement = labelPlacements?.[index];
									const dx = placement?.dx ?? 0;
									const dy = placement?.dy ?? 0;
									const lit = litLabel === index;
									// Every label out of focus is dimmed by the same rule, wherever the wheel has
									// carried it, so the movement itself never varies the treatment.
									const dimmed = litLabel >= 0 && !lit;
									const enter = labelEnter(index);
									const settled = enter >= 1;
									return (
										<span
											key={scene.label}
											ref={(el) => {
												labelRefs.current[index] = el;
											}}
											className="inline-block"
											// Only the glass behind the labels is frosted; the copy and icons stay sharp in
											// every phase. The entrance fades and scales the label in place; its glass starts
											// clear and takes on its frost over the scroll that follows (see labelFrost), so
											// the backdrop deepens into blur instead of switching to it at the fade's end.
											style={{
												opacity: enter,
												transform: settled
													? undefined
													: `scale(${GLASS_ENTER_SCALE + (1 - GLASS_ENTER_SCALE) * enter})`,
												willChange: settled ? undefined : 'opacity, transform'
											}}
										>
											{/* The fold is a pure translate: the pill keeps the row's size all the way onto the ring. */}
											<span
												className="inline-block will-change-transform"
												style={{ transform: `translate3d(${dx}px, ${dy}px, 0)` }}
											>
												<span
													className="relative inline-block"
												>
													<span
														aria-hidden="true"
														className="pointer-events-none absolute inset-0 rounded-[0.2em] transition-opacity"
														style={{
															opacity: lit ? focus : 0,
															// The glow scrubs with the scroll during the hand-off, then keeps its
															// transition for the scene-to-scene crossfade.
															transition: focus < 1 ? 'none' : undefined,
															transitionDuration:
																focus < 1 ? '0ms' : `${LABEL_LIT_MS}ms`,
															boxShadow: lit
																? '0 0 16px 2px rgb(255 255 255 / 0.4), 0 0 38px 10px rgb(255 255 255 / 0.16)'
																: 'none'
														}}
													/>
													<Glass
														as="span"
														interactive={false}
														tone={0.1}
														blur={labelFrost(index)}
														className="inline-flex items-center overflow-hidden rounded-[0.2em] px-[0.35em] py-[0.22em] leading-none [text-shadow:0_0_14px_rgb(255_255_255/0.4)]"
													>
														{/* Frost: a constant soft wash inside the glass, so the pill still reads as frosted
														    when the stage behind it has gone dark and there is nothing left to blur. */}
														<span
															aria-hidden="true"
															className="pointer-events-none absolute inset-0 rounded-[0.2em]"
															style={{
																background:
																	'radial-gradient(130% 150% at 50% 0%, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0.03) 48%, transparent 78%)'
															}}
														/>
														{/* The same white lift in every pill, in every phase: focus is carried by the glow
														    and by the dark wash laid over the pill, never by the glass clearing. */}
														<span
															aria-hidden="true"
															className="pointer-events-none absolute inset-0 rounded-[0.2em] bg-white"
															style={{ opacity: 0.09 }}
														/>
														<span className="relative flex items-center gap-[0.3em]">
															<Icon
																shapeRendering="crispEdges"
																aria-hidden="true"
																className="size-[0.9em] shrink-0"
																style={{ color: SCENE_ICON_COLORS[index] }}
															/>
															<span className="whitespace-nowrap">{scene.label}</span>
														</span>
														{/* A label out of focus recedes under this wash. The pill keeps its full
														    opacity, so the ring's hairline never shows through its glass. */}
														<span
															aria-hidden="true"
															className="pointer-events-none absolute inset-0 rounded-[0.2em] bg-canvas-deep transition-opacity"
															style={{
																opacity: dimmed ? LABEL_DIM * focus : 0,
																// Like the glow, the wash scrubs with the scroll during the hand-off and
																// keeps its transition for the scene-to-scene handover afterwards.
																transition: focus < 1 ? 'none' : undefined,
																transitionDuration: focus < 1 ? '0ms' : `${LABEL_LIT_MS}ms`
															}}
														/>
													</Glass>
												</span>
											</span>
										</span>
									);
								})}
							</span>
						</h2>
					</div>

					{/* Scene copy lives at the centre of the ring and holds still for every scene. Only
					    its opacity and a short rise move, so the lit label carries the story. */}
					<div
						className="pointer-events-none absolute"
						style={
							geometry
								? {
										left: `${geometry.text.left}px`,
										width: `${geometry.text.width}px`,
										top: `${geometry.text.top}px`
									}
								: { opacity: 0 }
						}
					>
						{scenes.map((scene, index) => {
							const count =
								index === typing.scene ? typing.count : scene.body.length;
							const textOpacity = sceneTextOpacity(index);
							const rise = (1 - clamp01(textOpacity)) * 12;

							return (
								<div
									key={scene.label}
									className="absolute inset-x-0"
									style={{
										top: 0,
										opacity: textOpacity,
										// The keyword pills use backdrop-filter, whose composited layers can
										// leak through an opacity-0 ancestor; visibility closes them off.
										visibility: textOpacity > 0 ? 'visible' : 'hidden',
										transform: geometry?.text.beside
											? `translate3d(0, calc(-50% + ${rise}px), 0)`
											: `translate3d(0, ${rise}px, 0)`
									}}
								>
									<p
										className={`leading-[1.5] ${geometry?.text.beside ? 'text-balance text-center' : ''} ${SCENE_TEXT}`}
									>
										<SceneBody scene={scene} count={count} />
									</p>
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}