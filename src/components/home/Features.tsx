import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Blocks, Link, Sparkles, Users } from 'pixelarticons/react';
import { milestones, scenes } from '@/content/home';
import type { Scene, SceneItem } from '@/content/home';
import { Glass } from '@/components/ui/Glass';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { NODE_GLOW, TIMELINE_LINE } from '@/components/home/milestone';

const ANIM_SVH = 160;
const HOLD_SVH = 60;
const SCENE_SVH = 100;
const SCENE_START_SVH = ANIM_SVH + HOLD_SVH;
const RUNWAY_SVH = SCENE_START_SVH + scenes.length * SCENE_SVH;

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

const SCENE_LAYOUT = [
	'inset-x-5 bottom-[12svh]',
	'inset-x-5 top-[22svh]',
	'inset-x-5 top-1/2 -translate-y-1/2',
	'inset-x-5 bottom-[12svh]'
];

/** A scene's label is its heading; it keeps the title scale, a step above the body copy. */
const SCENE_TITLE_SCALE = 'text-[1.75rem] md:text-[3.5rem]';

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
const GLASS_ENTER_BLUR = '10px';
const GLASS_ENTER_SCALE = 0.82;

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

type Geometry = {
	stageW: number;
	stageH: number;
	start: Rect;
	finalLeft: number;
	finalTop: number;
	slot: Rect;
};

const smooth = (p: number) => p * p * (3 - 2 * p);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const toRect = (rect: DOMRect, base: DOMRect): Rect => ({
	left: rect.left - base.left,
	top: rect.top - base.top,
	width: rect.width,
	height: rect.height
});

export function Features() {
	const reduced = useReducedMotion();
	const runwayRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const hostRef = useRef<HTMLDivElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const ghostWideRef = useRef<HTMLSpanElement>(null);
	const ghostCompactRef = useRef<HTMLSpanElement>(null);
	const slotRef = useRef<HTMLDivElement>(null);
	const [progress, setProgress] = useState(0);
	const [geometry, setGeometry] = useState<Geometry | null>(null);
	const [typing, setTyping] = useState({ scene: -1, count: 0 });
	// The latest typing state, so a scene resumed by scrolling back continues from where it stopped.
	const typingRef = useRef(typing);
	typingRef.current = typing;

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

			if (cancelled) return;
			setGeometry({
				stageW: stage.clientWidth,
				stageH: stage.clientHeight,
				start: toRect(ghost.getBoundingClientRect(), stageRect),
				finalLeft: hostRect.left - stageRect.left + title.offsetLeft,
				finalTop: hostRect.top - stageRect.top + title.offsetTop,
				slot: toRect(slot.getBoundingClientRect(), stageRect)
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
		let started = false;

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
		};
	}, []);

	const eased = reduced ? 1 : smooth(progress);
	const chrome = reduced ? 1 : Math.min(1, Math.max(0, progress / 0.35));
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

	// Typing waits until the backdrop swap has fully settled, so scene text never types on a translucent shot.
	const activeScene = scenes.reduce((acc, _, index) => (fadeOf(index) >= 1 ? index : acc), -1);
	// A scene owns the stage only until the next backdrop starts moving in. From that moment its
	// typing stops, even though it stays active until the swap completes.
	const typingScene = activeScene >= 0 && fadeOf(activeScene + 1) === 0 ? activeScene : -1;
	const canvasOpacity = 1 - clamp01(fadeOf(0) * 2);
	const sceneTextOpacity = (index: number) => {
		// Only the scene that actually got to type shows text: one scrolled past before its backdrop
		// settled never flashes in. Its copy then rides its own backdrop and the incoming one, so it
		// dims from the moment the swap starts and is gone exactly when the next scene's typing begins.
		if (index !== typing.scene) return 0;
		return Math.min(clamp01(fadeOf(index)), 1 - clamp01(fadeOf(index + 1)));
	};

	useEffect(() => {
		if (typingScene < 0) return;
		const body = scenes[typingScene].body;
		if (reduced) {
			setTyping({ scene: typingScene, count: body.length });
			return;
		}

		// Continue from what was already typed if scrolling brought this scene back into view.
		let count = typingRef.current.scene === typingScene ? typingRef.current.count : 0;
		setTyping({ scene: typingScene, count });
		if (count >= body.length) return;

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
				boxShadow: `0 30px 70px -40px rgb(0 0 0 / ${0.9 * (1 - eased)})`
			}
		: { opacity: 0 };

	const titleStyle: CSSProperties = geometry
		? {
				transform: `translate3d(${(geometry.start.left - geometry.finalLeft) * (1 - eased)}px, ${(geometry.start.top - geometry.finalTop) * (1 - eased)}px, 0)`,
				opacity: canvasOpacity
			}
		: { opacity: 0 };

	return (
		<section id="world" className="relative">
			<div
				ref={runwayRef}
				className="relative"
				style={{ height: `calc(100svh + ${RUNWAY_SVH}svh)` }}
			>
				<div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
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

					<span aria-hidden="true" className={TIMELINE_LINE} style={{ opacity: 1 - chrome }} />

					<div
						className="pointer-events-none absolute inset-0 flex items-center"
						style={{ opacity: 1 - chrome }}
					>
						<div className="relative mx-auto w-full max-w-[1200px] px-5">
							<div className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] md:gap-x-10">
								<div className="hidden md:order-1 md:flex md:justify-end">
									<span
										ref={ghostWideRef}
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

								<div className="min-w-0 md:order-3">
									<div className="md:mr-auto md:max-w-[30rem]">
										<span
											ref={ghostCompactRef}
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
								</div>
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
							<span aria-hidden="true" className={`absolute inset-0 ${TITLE_GLOW}`}>
								{PRESENT.year}
								{SUFFIX.slice(0, typed)}
							</span>
						</h2>

						{scenes.map((scene, index) => {
							const Icon = SCENE_ICONS[index];
							const count =
								index === typing.scene ? typing.count : scene.body.length;
							const textOpacity = sceneTextOpacity(index);

							return (
								<div
									key={scene.label}
									className={`absolute ${SCENE_LAYOUT[index]}`}
									style={{ opacity: textOpacity }}
								>
									{/* Mounted with its scene so the heading types as the scene arrives. */}
									{textOpacity > 0 ? (
										<SectionTitle
											className="[text-shadow:0_1px_6px_rgb(0_0_0/0.6)]"
											textClassName={SCENE_TITLE_SCALE}
											prefixIcon={Icon}
											prefixIconEndColor={SCENE_ICON_COLORS[index]}
										>
											{scene.label}
										</SectionTitle>
									) : null}
									<p className={`mt-4 leading-[1.5] ${SCENE_TEXT}`}>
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