import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { TIMELINE_LINE } from '@/components/home/milestone';
import { EXIT_FEATHER, RUNWAY_SVH } from './features/constants';
import { handoffOf, introChrome, introTyped, placeLabels } from './features/choreography';
import { clamp01, lerp, smooth } from './features/math';
import { PRESENT, SUFFIX, TITLE_GLOW, TITLE_TEXT } from './features/presentation';
import { PresentMilestone } from './features/PresentMilestone';
import { RelayLabels } from './features/RelayLabels';
import { RingArc } from './features/RingArc';
import { SceneCopy } from './features/SceneCopy';
import { StageBackdrop } from './features/StageBackdrop';
import { fadeOf, selectTypingScene } from './features/sceneStyles';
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

	const { reduced, progress, relay, spin, litLabel, arrived, leaving, fades } = useScrollTimeline({
		runwayRef,
		stageRef
	});

	const typingScene = selectTypingScene(fades, arrived);
	const { typing, hasTyped } = useSceneTyping(typingScene, reduced);

	const eased = reduced ? 1 : smooth(progress);
	const chrome = introChrome(progress, reduced);
	const handoff = handoffOf(relay, reduced);
	const introTypedCount = introTyped(progress, reduced);

	const canvasOpacity = 1 - clamp01(fadeOf(fades, 0) * 2);
	const titleCopyOpacity = Math.min(canvasOpacity, 1 - handoff);
	const labelPlacements = useMemo(
		() => placeLabels(geometry, spin, relay, reduced),
		[geometry, spin, relay, reduced]
	);
	const footFade = EXIT_FEATHER * 100 * leaving;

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
				opacity: 1 - handoff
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
			<div ref={runwayRef} className="relative" style={{ height: `calc(100svh + ${RUNWAY_SVH}svh)` }}>
				<div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
					<StageBackdrop
						presentInView={presentInView}
						imageStyle={imageStyle}
						fades={fades}
						reduced={reduced}
						eased={eased}
						handoff={handoff}
						footFade={footFade}
					/>

					<RingArc geometry={geometry} placements={labelPlacements} focus={handoff} />

					<span aria-hidden="true" className={TIMELINE_LINE} style={{ opacity: 1 - chrome }} />

					<div
						className="pointer-events-none absolute inset-0 flex items-center"
						style={{ opacity: 1 - chrome }}
					>
						<PresentMilestone
							presentRowRef={presentRowRef}
							presentInView={presentInView}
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
								active={presentYearInView}
								variant="left"
								className={`absolute inset-0 ${TITLE_GLOW}`}
							>
								<span aria-hidden="true" style={{ opacity: titleCopyOpacity }}>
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
							/>
						</h2>
					</div>

					<SceneCopy
						fades={fades}
						typing={typing}
						hasTyped={hasTyped}
						arrived={arrived}
						geometry={geometry}
						reduced={reduced}
					/>
				</div>
			</div>
		</section>
	);
}