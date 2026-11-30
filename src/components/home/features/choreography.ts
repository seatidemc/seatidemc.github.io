import {
	HANDOFF_SPAN,
	HANDOFF_START,
	INTRO_CHROME_SHARE,
	INTRO_TYPE_SPAN,
	INTRO_TYPE_START,
	LABEL_ENTER_SHARE,
	LABEL_ENTER_STAGGER,
	LABEL_FOLD_SPAN,
	LABEL_FROST_PX,
	LABEL_FROST_RAMP_SHARE,
	LABEL_RELAY_STAGGER
} from './constants';
import type { Geometry, LabelPlacement } from './geometry';
import { ringTarget } from './geometry';
import { clamp01, clampEase, smooth } from './math';
import { SUFFIX_LENGTH } from './presentation';

/** Share of the relay the hand-off has run, before its easing. */
const foldOf = (relay: number) => clamp01((relay - HANDOFF_START) / HANDOFF_SPAN);

/** The hand-off's eased share; the darkening, the focus and the fold all ride it together. */
export const handoffOf = (relay: number, reduced: boolean) =>
	reduced ? relay : smooth(foldOf(relay));

/** How far a label has scaled in, driven by the relay so it scrubs with the scroll. */
export const labelEnter = (relay: number, index: number, reduced: boolean) => {
	if (reduced) return 1;
	return clampEase((relay - index * LABEL_ENTER_STAGGER) / LABEL_ENTER_SHARE);
};

/**
 * How strongly a label's glass is frosted. A label starts clear as it fades in, and its frost
 * develops over the scroll that follows, so the blur arrives gradually instead of appearing to
 * snap on with the fade's last frame.
 */
export const labelFrost = (relay: number, index: number, reduced: boolean) => {
	if (reduced) return LABEL_FROST_PX;
	const fadeEnd = index * LABEL_ENTER_STAGGER + LABEL_ENTER_SHARE;
	return LABEL_FROST_PX * clampEase((relay - fadeEnd) / LABEL_FROST_RAMP_SHARE);
};

/**
 * How far a label has folded onto the ring. The fold runs in parallel with the darkening and the
 * focus, and inside that shared window the pills leave one after another.
 */
export const labelFold = (relay: number, index: number, reduced: boolean) => {
	if (reduced) return relay;
	return clampEase((foldOf(relay) - index * LABEL_RELAY_STAGGER) / LABEL_FOLD_SPAN);
};

/**
 * Where each pill sits on the stage this frame, in stage pixels. The track is masked by these
 * boxes, so the hairline passes behind the labels instead of showing through their glass.
 */
export const placeLabels = (
	geometry: Geometry | null,
	spin: number,
	relay: number,
	reduced: boolean
): LabelPlacement[] | null => {
	if (!geometry) return null;

	return geometry.labels.map((box, index) => {
		const move = labelFold(relay, index, reduced);
		const { ring } = geometry;
		let targetLeft = 0;
		let targetTop = box.railTop ?? box.top;
		if (ring) {
			// The wheel rotates with the scroll: label 0 hangs a step below the
			// station, and each scene's label comes up to it in turn.
			const angle = Math.PI + (spin - index) * ring.angleStep;
			const target = ringTarget(ring, angle, box, geometry.finalLeft, geometry.finalTop);
			targetLeft = target.left;
			targetTop = target.top;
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
	});
};

/** How far the heading's chrome (timeline line, ghost row) has dissolved, 0–1. */
export const introChrome = (progress: number, reduced: boolean) =>
	reduced ? 1 : clamp01(progress / INTRO_CHROME_SHARE);

/** Characters of the heading's suffix painted so far. */
export const introTyped = (progress: number, reduced: boolean) => {
	if (reduced) return SUFFIX_LENGTH;
	return Math.min(
		SUFFIX_LENGTH,
		Math.max(0, Math.floor(((progress - INTRO_TYPE_START) / INTRO_TYPE_SPAN) * SUFFIX_LENGTH))
	);
};