import { useMemo } from 'react';
import {
	RING_ARC_DRAW_OPACITY,
	RING_ARC_FADE_ID,
	RING_ARC_HOLE_PAD,
	RING_ARC_MASK_ID,
	RING_ARC_REST_OPACITY,
	RING_ARC_STROKE_WIDTH
} from './constants';
import { computeRingArc } from './geometry';
import type { Geometry, LabelPlacement } from './geometry';
import { lerp } from './math';

/**
 * A hairline arc: the labels ride it like a wheel, the copy stays at the circle's centre. Only the
 * left side of the ring is drawn; the track is cut away under every pill so its hairline never
 * shows through their glass. The arc is dashed from its head, so it draws in from top to bottom as
 * the labels fold, and it is scrubbed by the fold rather than run on a timer, so the line follows
 * the scroll and retracts when the reader scrolls back. The stroke comes in as bright white and
 * dims steadily as the reader draws it, so it has settled into the faint hairline once complete.
 */
export function RingArc(props: {
	geometry: Geometry | null;
	placements: LabelPlacement[] | null;
	/** How far the fold has run, 0–1; the track is drawn over the same span. */
	draw: number;
}) {
	const { geometry, placements, draw } = props;
	const arc = useMemo(() => (geometry ? computeRingArc(geometry) : null), [geometry]);

	if (!geometry?.ring || !arc) return null;

	// The head and root of the arc run past the stage's edges, so the reveal is laid over the
	// stretch that shows: at rest the drawn head sits exactly on the top edge, and by the end of
	// the fold it has reached the foot. The off-stage lead and tail stay hidden either way.
	const revealed = arc.stageStart + (arc.stageEnd - arc.stageStart) * draw;

	// The stroke comes in bright white and dims steadily across the whole draw, so it has reached
	// the faint resting track by the time the ring is complete; scrolling back brightens it again.
	const strokeOpacity = lerp(RING_ARC_DRAW_OPACITY, RING_ARC_REST_OPACITY, draw);

	return (
		<svg
			aria-hidden="true"
			className="pointer-events-none absolute inset-0"
			width={geometry.stageW}
			height={geometry.stageH}
			viewBox={`0 0 ${geometry.stageW} ${geometry.stageH}`}
			preserveAspectRatio="none"
		>
			<defs>
				<linearGradient
					id={RING_ARC_FADE_ID}
					gradientUnits="userSpaceOnUse"
					x1={0}
					y1={arc.fadeStart}
					x2={0}
					y2={arc.fadeEnd}
				>
					<stop offset={0} stopColor="rgb(255 255 255)" />
					<stop offset={1} stopColor="rgb(255 255 255 / 0)" />
				</linearGradient>
				<mask
					id={RING_ARC_MASK_ID}
					maskUnits="userSpaceOnUse"
					x={0}
					y={0}
					width={geometry.stageW}
					height={geometry.stageH}
				>
					<rect width={geometry.stageW} height={geometry.stageH} fill="white" />
					{placements?.map((pill, index) => (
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
				d={arc.path}
				pathLength={1}
				fill="none"
				stroke={`url(#${RING_ARC_FADE_ID})`}
				strokeWidth={RING_ARC_STROKE_WIDTH}
				strokeLinecap="round"
				opacity={strokeOpacity}
				mask={`url(#${RING_ARC_MASK_ID})`}
				style={{
					// A full-length dash shifted out of the path hides the arc at rest; pulling the
					// offset to 0 draws it from the head down. No transition: the fold's own lagged
					// follow of the scroll already smooths it, and a timed transition would let the
					// draw finish while the reader is still scrolling.
					strokeDasharray: '1 1',
					strokeDashoffset: 1 - revealed
				}}
			/>
		</svg>
	);
}