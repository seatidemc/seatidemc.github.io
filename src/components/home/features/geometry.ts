import { scenes } from '@/content/home';
import {
	MD_MIN_WIDTH,
	RING_CENTER_X,
	RING_ROOT_FADE_MAX,
	RING_ROOT_FADE_MIN,
	RING_ROOT_FADE_SHARE,
	RING_ROOT_TAIL,
	RING_SPREAD_FRACTION,
	SCENE_COUNT,
	SCENE_TEXT_LINE_HEIGHT,
	SCENE_TEXT_MOBILE_PX
} from './constants';
import { clamp01 } from './math';

export type Rect = { left: number; top: number; width: number; height: number };

/** A label's laid-out box inside the heading. */
export type LabelBox = Rect & {
	/** Radius of the pill's rounded corners, used to shape the hole it cuts out of the track. */
	radius: number;
	/** Top of the label on the narrow layout's vertical rail. Unset beside the ring. */
	railTop?: number;
};

/** Where a label sits on the stage this frame, in stage pixels. */
export type LabelPlacement = {
	dx: number;
	dy: number;
	left: number;
	top: number;
	width: number;
	height: number;
	radius: number;
};

export type SceneTextBox = {
	left: number;
	width: number;
	/** The copy's vertical centre beside the ring; the top of the block on narrow stages. */
	top: number;
	/** Wide stages set the copy in the ring's centre; narrow ones set it below the rail. */
	beside: boolean;
};

export type Ring = {
	centerX: number;
	centerY: number;
	radius: number;
	/** Angle between two neighbouring labels, and how far one scroll step turns the wheel. */
	angleStep: number;
};

export type Geometry = {
	stageW: number;
	stageH: number;
	start: Rect;
	finalLeft: number;
	finalTop: number;
	slot: Rect;
	labels: LabelBox[];
	text: SceneTextBox;
	/** The thin arc the labels settle on. Absent on stages too narrow to wear it. */
	ring: Ring | null;
};

/** Where the ring wants a label whose wheel angle is `angle`, in stage pixels. */
export const ringTarget = (
	ring: Ring,
	angle: number,
	box: { width: number; height: number },
	finalLeft: number,
	finalTop: number
) => ({
	left: ring.centerX + ring.radius * Math.cos(angle) - box.width / 2 - finalLeft,
	top: ring.centerY + ring.radius * Math.sin(angle) - box.height / 2 - finalTop
});

/**
 * A box's laid-out rect relative to an ancestor, in layout coordinates. Unlike
 * getBoundingClientRect this ignores any transform on the way up, so the image slot inside a
 * not-yet-revealed column is measured where it settles rather than where its entry holds it.
 */
export const layoutRect = (el: HTMLElement, base: HTMLElement): Rect => {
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

/** The longest scene body, in characters; sizes the narrow layout's copy block. */
const LONGEST_BODY = scenes.reduce((longest, scene) => Math.max(longest, scene.body.length), 0);

/**
 * Measures the stage and lays out its labels, copy and ring. Returns null until every element the
 * layout depends on is mounted. The labels are measured in the heading's own layout box, so the
 * heading's intro transform (and the labels' entry scale) can never skew the ring target they
 * travel to.
 */
export function measureGeometry(input: {
	stage: HTMLElement;
	host: HTMLElement;
	title: HTMLElement;
	slot: HTMLElement;
	ghost: HTMLElement;
	labels: (HTMLElement | null)[];
}): Geometry | null {
	const { stage, host, title, slot, ghost, labels: labelEls } = input;

	const stageRect = stage.getBoundingClientRect();
	const hostRect = host.getBoundingClientRect();
	const stageW = stage.clientWidth;
	const stageH = stage.clientHeight;
	const finalLeft = hostRect.left - stageRect.left + title.offsetLeft;
	const finalTop = hostRect.top - stageRect.top + title.offsetTop;

	const boxes = labelEls.map((el) => {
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
	const rows = boxes.filter((box): box is Rect & { radius: number } => box !== null);
	if (rows.length !== boxes.length) return null;

	const contentRight = hostRect.left - stageRect.left + host.clientWidth - title.offsetLeft;
	const beside = stageW >= MD_MIN_WIDTH;

	// The heading paints the present year on its first line, whose box starts below the heading's
	// top by the line's half-leading. The ghost year is `leading-none`, so its top is its text top.
	// Measuring the ghost's layout rect (rather than its viewport rect) keeps an entry transform on
	// the row it sits in from moving the spot the heading starts on, and the half-leading is taken
	// off so the painted year's glyphs land on the ghost's, not below it.
	const titleStyle = getComputedStyle(title);
	const titleFontPx = parseFloat(titleStyle.fontSize);
	const titleLinePx = parseFloat(titleStyle.lineHeight);
	const halfLeading =
		Number.isFinite(titleFontPx) && Number.isFinite(titleLinePx)
			? Math.max(0, (titleLinePx - titleFontPx) / 2)
			: 0;
	const ghostRect = layoutRect(ghost, stage);

	let labels: LabelBox[];
	let text: SceneTextBox;
	let ring: Ring | null = null;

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
		ring = { centerX, centerY, radius, angleStep };
		// The wheel's targets are computed from the live spin at render time; only the rail below
		// needs a measured target.
		labels = rows;

		// The pills nearest the station bound how far the copy may reach back towards the arc;
		// beyond that it lies flush left and runs on to the page's right margin, so the copy
		// fills the room the stage leaves beside the ring.
		const midRight = Math.max(
			...rows.slice(0, 2).map((box, index) => {
				const angle = Math.PI - index * angleStep;
				return centerX + radius * Math.cos(angle) + box.width / 2;
			})
		);
		const halfWidth = Math.max(
			120,
			Math.min(360, stageW - centerX - 40, centerX - midRight - 24)
		);
		const left = centerX - halfWidth;
		text = {
			left,
			width: Math.max(240, stageW - 40 - left),
			top: centerY,
			beside: true
		};
	} else {
		// Too narrow for a ring: keep the old vertical rail with the copy underneath it.
		const gap = Math.max(10, Math.min(16, stageH * 0.018));
		const columnHeight =
			rows.reduce((sum, box) => sum + box.height, 0) + gap * Math.max(0, rows.length - 1);
		const narrowGap = Math.max(18, Math.min(40, stageH * 0.045));
		// Keep the rail high enough that the longest paragraph still ends inside the stage,
		// even on a short landscape phone.
		const textWidth = Math.max(220, contentRight - finalLeft);
		const lineChars = Math.max(1, Math.floor(textWidth / SCENE_TEXT_MOBILE_PX));
		const narrowTextHeight =
			Math.ceil(LONGEST_BODY / lineChars) * SCENE_TEXT_MOBILE_PX * SCENE_TEXT_LINE_HEIGHT;
		const columnTop = Math.max(
			16,
			Math.min(stageH * 0.12, stageH - columnHeight - narrowGap - narrowTextHeight - 16)
		);

		let cursor = columnTop - finalTop;
		labels = rows.map((box) => {
			const railTop = cursor;
			cursor += box.height + gap;
			return { ...box, railTop };
		});

		text = {
			left: finalLeft,
			width: textWidth,
			top: columnTop + columnHeight + narrowGap,
			beside: false
		};
	}

	return {
		stageW,
		stageH,
		start: { ...ghostRect, top: ghostRect.top - halfLeading },
		finalLeft,
		finalTop,
		slot: layoutRect(slot, stage),
		labels,
		text,
		ring
	};
}

/**
 * The left side of the ring as a single arc. The track spans every station the wheel can put a
 * label on, and below the last one its root runs on a little further before thinning out, so the
 * hairline never ends in mid-air.
 */
export function computeRingArc(geometry: Geometry): {
	path: string;
	fadeStart: number;
	fadeEnd: number;
	/** Path fraction where the arc crosses the stage's top edge. */
	stageStart: number;
	/** Path fraction where the arc crosses the stage's foot. */
	stageEnd: number;
} | null {
	if (!geometry.ring) return null;
	const { centerX, centerY, radius, angleStep } = geometry.ring;
	const half = angleStep * (SCENE_COUNT - 1);
	const tail = Math.max(0, Math.min(RING_ROOT_TAIL, Math.PI / 2 - half));
	const lower = half + tail;
	// The arc runs from its head above the station down to the root below it, so a dash reveal
	// draws it from top to bottom.
	const rootX = centerX + radius * Math.cos(Math.PI - lower);
	const rootY = centerY + radius * Math.sin(Math.PI - lower);
	const headX = centerX + radius * Math.cos(Math.PI + half);
	const headY = centerY + radius * Math.sin(Math.PI + half);
	// The stroke keeps its weight through the stations and thins to nothing along the root.
	// Where the root leaves the stage before it can finish, the fade is pulled up so the
	// hairline still dissolves instead of being cut by the stage edge.
	const fadeEnd = Math.min(rootY, geometry.stageH);
	const fadeSpan = Math.min(
		RING_ROOT_FADE_MAX,
		Math.max(RING_ROOT_FADE_MIN, geometry.stageH * RING_ROOT_FADE_SHARE)
	);
	const fadeStart = Math.max(0, Math.min(centerY + radius * Math.sin(half), fadeEnd - fadeSpan));

	// The arc's head and root both run off the stage. A reveal that waits for the head to reach the
	// top edge looks late: the first fifth of the path draws where nothing can be seen. These
	// fractions let the reveal be laid over the stretch that actually shows instead.
	const sweep = half + lower;
	const above = Math.min(Math.PI / 2, Math.asin(clamp01(centerY / radius)));
	const below = Math.min(Math.PI / 2, Math.asin(clamp01((geometry.stageH - centerY) / radius)));

	return {
		path: `M ${headX} ${headY} A ${radius} ${radius} 0 0 0 ${rootX} ${rootY}`,
		fadeStart,
		fadeEnd: Math.max(fadeEnd, fadeStart + 1),
		stageStart: clamp01((half - above) / sweep),
		stageEnd: clamp01((half + below) / sweep)
	};
}