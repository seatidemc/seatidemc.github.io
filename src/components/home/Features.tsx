import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import {
	TIMELINE_LINE,
	YEAR_TONE_DIM,
	YEAR_TONE_LIT
} from '@/components/home/milestone';
import { useActiveTimelineRow } from '@/components/home/useTimelineFocus';
import {
	EXIT_FEATHER,
	RUNWAY_HEIGHT_SVH,
	TITLE_DISMISS_MS,
	sceneFocus
} from './features/constants';
import { handoffOf, introChrome, introTyped, placeLabels } from './features/choreography';
import { lerp, smooth } from './features/math';
import { PRESENT, SUFFIX, TITLE_TEXT } from './features/presentation';
import { PresentMilestone } from './features/PresentMilestone';
import { RelayLabels } from './features/RelayLabels';
import { RingArc } from './features/RingArc';
import { SceneCopy } from './features/SceneCopy';
import { StageBackdrop } from './features/StageBackdrop';
import { footMaskStyle, selectTypingScene } from './features/sceneStyles';
import { useNarrowLayout } from './features/useNarrowLayout';
import { useSceneStepper } from './features/useSceneStepper';
import { useSceneTyping } from './features/useSceneTyping';
import { useScrollTimeline } from './features/useScrollTimeline';
import { useStageGeometry } from './features/useStageGeometry';

export function Features() {
	const {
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
	} = useStageGeometry();

	const { reduced, progress, relay, spin, litLabel, arrived, firstCopyIn, leaving, fades } =
		useScrollTimeline({ runwayRef });

	// A label is a shortcut for the scroll that reaches its scene: put the page at the offset where
	// the wheel has turned that pill onto the station, and let the scroll clock — with its lagged
	// relay — carry the travel and the highlight exactly as a manual scroll would.
	const selectScene = useCallback(
		(index: number) => {
			const runway = runwayRef.current;
			if (!runway) return;
			// Same ruler as the timeline: the runway's own height in svh, so a collapsing mobile
			// toolbar cannot skew where the scene's offset lands.
			const ruler = runway.clientHeight / RUNWAY_HEIGHT_SVH;
			if (!(ruler > 0)) return;
			const top =
				window.scrollY + runway.getBoundingClientRect().top + sceneFocus(index) * ruler;
			window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
		},
		[reduced, runwayRef]
	);

	// The narrow layout stacks the present row under the rail, where its year belongs to the row's
	// copy: it fades in with that copy. Beside the ring the year is a column of its own, so it keeps
	// the ghost year's entry cue and slides in from its edge.
	const narrow = useNarrowLayout();

	// The narrow stage walks through its scenes one gesture at a time rather than scrubbing them
	// with the scroll; wide stages keep the continuous wheel.
	useSceneStepper({ runwayRef, enabled: narrow });

	// The present row competes for the same focus as the history entries above, so its year (which
	// the heading paints) and its copy dim and brighten as they take the focus over from them.
	const activeRow = useActiveTimelineRow();
	const presentLit = activeRow !== null && activeRow === presentRowRef.current;

	const typingScene = selectTypingScene(fades, arrived);
	const { typing, hasTyped } = useSceneTyping(typingScene, reduced);

	const eased = reduced ? 1 : smooth(progress);
	const chrome = introChrome(progress, reduced);
	const handoff = handoffOf(relay, reduced);
	const introTypedCount = introTyped(progress, reduced);

	// The labels begin folding exactly as the hand-off opens, so the copy and the ring ride this
	// cue rather than the scroll itself. It carries the relay's lag, keeping them with the pills.
	const panning = handoff > 0;

	// The first paint can land mid-stage (restored scroll, a deep link). Keep the one-shot
	// transitions off until a frame has passed, matching the scroll clock's snap on mount.
	const [live, setLive] = useState(false);
	useEffect(() => {
		const id = requestAnimationFrame(() => setLive(true));
		return () => cancelAnimationFrame(id);
	}, []);
	const snap = reduced || !live;

	const labelPlacements = useMemo(
		() => placeLabels(geometry, spin, relay, reduced),
		[geometry, spin, relay, reduced]
	);
	const footFade = EXIT_FEATHER * 100 * leaving;

	// The present shot grows to fill the stage and stays there, fully opaque. The scene backdrops
	// cross-fade in above it, so the canvas can never show between the two.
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
				// The photograph is the present row's as long as it still grows out of the slot, so it
				// keeps the row's tone: dimmed until the focus passes to it, full once it holds it.
				opacity: presentLit ? 1 : 0.7,
				transition: 'opacity 500ms var(--ease-soft)'
			}
		: { opacity: 0 };

	// The heading carries the labels from here on, so only its copy fades; the labels themselves stay.
	const titleStyle: CSSProperties = geometry
		? {
				transform: `translate3d(${(geometry.start.left - geometry.finalLeft) * (1 - eased)}px, ${(geometry.start.top - geometry.finalTop) * (1 - eased)}px, 0)`,
				opacity: 1
			}
		: { opacity: 0 };

	return (
		<section id="world" className="relative">
			<div ref={runwayRef} className="relative" style={{ height: `${RUNWAY_HEIGHT_SVH}svh` }}>
				{/* The stage follows the dynamic viewport, so a collapsing mobile toolbar cannot leave a
				    blank strip of runway below the pinned scene. The runway itself stays in svh, and the
				    scroll clock reads its length rather than the stage's, so the animation's ruler holds
				    steady while the stage grows and shrinks. */}
				<div ref={stageRef} className="sticky top-0 h-dvh overflow-hidden">
					{/* The foot feather masks the exiting stage as one layer: the backdrop and the
					    ring dissolve together, so the hairline is covered by the hand-off into the
					    canvas rather than running on past it. */}
					<div className="pointer-events-none absolute inset-0" style={footMaskStyle(footFade)}>
						<StageBackdrop
							presentInView={presentInView}
							imageStyle={imageStyle}
							fades={fades}
							reduced={reduced}
							eased={eased}
							handoff={handoff}
						/>

						<RingArc geometry={geometry} placements={labelPlacements} draw={handoff} />
					</div>

					<div className="pointer-events-none absolute inset-0 mx-auto w-full max-w-[1200px] px-5">
						<div aria-hidden="true" className="relative h-full">
							<span className={TIMELINE_LINE} style={{ opacity: 1 - chrome }} />
						</div>
					</div>

					{/* The present row is the history list's next milestone, not a row apart: on a narrow
					    stage it sits under the timeline line, one row's gap below the last entry, and only
					    the intro animation treats it specially. Beside the ring the row keeps the stage's
					    centre, where the ring's composition wants it. */}
					<div
						className="pointer-events-none absolute inset-0 flex items-start pt-[var(--milestone-gap)] md:items-center md:pt-0"
						style={{ opacity: 1 - chrome }}
					>
						<PresentMilestone
							presentRowRef={presentRowRef}
							presentInView={presentInView}
							lit={presentLit}
							setGhostWide={setGhostWide}
							setGhostCompact={setGhostCompact}
							slotRef={slotRef}
						/>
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
								active={narrow ? presentInView : presentYearInView}
								variant={narrow ? 'fade' : 'left'}
								delay={narrow ? 90 : 0}
								className="absolute inset-0"
							>
								<span
									aria-hidden="true"
									className={presentLit ? YEAR_TONE_LIT : YEAR_TONE_DIM}
									style={{
										opacity: panning ? 0 : 1,
										// The tone travels with the focus; the dismissal owns the opacity.
										transition: snap
											? 'none'
											: `opacity ${TITLE_DISMISS_MS}ms var(--ease-soft), color 500ms var(--ease-soft), filter 500ms var(--ease-soft)`
									}}
								>
									{PRESENT.year}
									{SUFFIX.slice(0, introTypedCount)}
								</span>
							</Reveal>

							<RelayLabels
								placements={labelPlacements}
								labelSetters={labelSetters}
								litLabel={litLabel}
								focus={handoff}
								relay={relay}
								reduced={reduced}
								onSelect={selectScene}
							/>
						</h2>
					</div>

					<SceneCopy
						fades={fades}
						typing={typing}
						hasTyped={hasTyped}
						firstCopyIn={firstCopyIn}
						geometry={geometry}
						reduced={reduced}
					/>
				</div>
			</div>
		</section>
	);
}