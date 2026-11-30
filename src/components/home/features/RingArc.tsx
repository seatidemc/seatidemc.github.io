import { useMemo } from 'react';
import { RING_ARC_FADE_ID, RING_ARC_HOLE_PAD, RING_ARC_MASK_ID, RING_DRAW_MS } from './constants';
import { computeRingArc } from './geometry';
import type { Geometry, LabelPlacement } from './geometry';

/**
 * A hairline arc: the labels ride it like a wheel, the copy stays at the circle's centre. Only the
 * left side of the ring is drawn; the track is cut away under every pill so its hairline never
 * shows through their glass. The arc is dashed from its head, so it draws in from top to bottom
 * as the labels begin to fold.
 */
export function RingArc(props: {
	geometry: Geometry | null;
	placements: LabelPlacement[] | null;
	/** True once the labels begin folding; draws the hairline in. */
	drawn: boolean;
	/** Follow reduced motion or the first mount: no transition, snap to the end state. */
	snap: boolean;
}) {
	const { geometry, placements, drawn, snap } = props;
	const arc = useMemo(() => (geometry ? computeRingArc(geometry) : null), [geometry]);

	if (!geometry?.ring || !arc) return null;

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
					<stop offset={0} stopColor="rgb(255 255 255 / 0.22)" />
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
				strokeWidth={1}
				strokeLinecap="round"
				mask={`url(#${RING_ARC_MASK_ID})`}
				style={{
					// A full-length dash shifted out of the path hides the arc at rest; pulling the
					// offset to 0 draws it from the head down. Reversing the offset retracts it.
					strokeDasharray: '1 1',
					strokeDashoffset: drawn ? 0 : 1,
					transition: snap ? 'none' : `stroke-dashoffset ${RING_DRAW_MS}ms var(--ease-soft)`
				}}
			/>
		</svg>
	);
}