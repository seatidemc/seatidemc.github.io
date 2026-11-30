import { useMemo } from 'react';
import { RING_ARC_FADE_ID, RING_ARC_HOLE_PAD, RING_ARC_MASK_ID } from './constants';
import { computeRingArc } from './geometry';
import type { Geometry, LabelPlacement } from './geometry';

/**
 * A hairline arc: the labels ride it like a wheel, the copy stays at the circle's centre. Only the
 * left side of the ring is drawn; the track is cut away under every pill so its hairline never
 * shows through their glass.
 */
export function RingArc(props: {
	geometry: Geometry | null;
	placements: LabelPlacement[] | null;
	focus: number;
}) {
	const { geometry, placements, focus } = props;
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
			style={{ opacity: focus }}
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
				fill="none"
				stroke={`url(#${RING_ARC_FADE_ID})`}
				strokeWidth={1}
				strokeLinecap="round"
				mask={`url(#${RING_ARC_MASK_ID})`}
			/>
		</svg>
	);
}