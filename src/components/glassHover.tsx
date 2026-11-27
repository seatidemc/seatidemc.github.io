import { glassEdge, glassShade } from '@/components/glass';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import type { PointerEvent } from 'react';

/** Pixels a hovered card lifts, and the share it grows by. */
const LIFT = 8;
const GROWTH = 0.012;

/** Tone a hover adds to the glass. */
const TONE = 0.08;

/** Blur a hover frosts into the glass, in pixels. */
const BLUR = 8;

/** Saturation and brightness a hover pulls out of the backdrop. */
const SATURATE = 0.45;
const BRIGHT = 0.09;

/** Radius of the specular spot the pointer drags across the glass, in pixels, and the light it carries. */
const SPECULAR_RADIUS = 400;
const SPECULAR_TONE = 0.14;

/** Light of the fixed gloss lying across the upper left of a hovered card. */
const GLOSS_TONE = 0.1;

/** Spring the lift and its light travel on. */
const SPRING = { type: 'spring', stiffness: 340, damping: 28, mass: 0.6 } as const;

/**
 * Pointer response of a glass card: the card grows (and optionally lifts) and frosted deeper, and a
 * specular spot follows the pointer across it. The style it returns keeps the card's own presence
 * ramp, so the glass still comes up with the card it belongs to.
 */
export function useGlassHover(props: {
	/** Share of the card's glass that is up, from zero to one. */
	presence: MotionValue<number>;
	/** Glass tone the card carries at full presence. */
	tone: number;
	/** Blur the card carries at full presence, in pixels. */
	blur: number;
	/** Pixels the surface lifts on hover; zero keeps it planted. */
	lift?: number;
	/** Share the surface grows by on hover. */
	growth?: number;
}) {
	const liftAmount = props.lift ?? LIFT;
	const growthAmount = props.growth ?? GROWTH;
	const hover = useMotionValue(0);
	const spotX = useMotionValue(0);
	const spotY = useMotionValue(0);

	const tint = useTransform<number, string>([props.presence, hover], ([presence, lifted]) =>
		`rgba(255, 255, 255, ${((props.tone + TONE * lifted) * presence).toFixed(4)})`
	);
	const edge = useTransform<number, string>([props.presence, hover], ([presence, lifted]) =>
		glassEdge(presence, lifted)
	);
	const shade = useTransform<number, string>([props.presence, hover], ([presence, lifted]) =>
		glassShade(presence, lifted)
	);
	const glass = useTransform<number, string>([props.presence, hover], ([presence, lifted]) => {
		if (presence < 0.02) return 'none';
		const blur = `blur(${(props.blur * presence + BLUR * presence * lifted).toFixed(2)}px)`;
		if (lifted < 0.01) return blur;
		return `${blur} saturate(${(1 + SATURATE * lifted).toFixed(3)}) brightness(${(1 + BRIGHT * lifted).toFixed(3)})`;
	});
	const sheen = useTransform<number, string>([spotX, spotY, hover], ([x, y, lifted]) => {
		const spot = SPECULAR_TONE * lifted;
		// The spot falls off through a long tail, so its edge never reads as a disc.
		return [
			`radial-gradient(${SPECULAR_RADIUS}px circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(255, 255, 255, ${spot.toFixed(4)}) 0%, rgba(255, 255, 255, ${(spot * 0.62).toFixed(4)}) 26%, rgba(255, 255, 255, ${(spot * 0.26).toFixed(4)}) 54%, rgba(255, 255, 255, 0) 100%)`,
			`linear-gradient(135deg, rgba(255, 255, 255, ${(GLOSS_TONE * lifted).toFixed(4)}) 0%, rgba(255, 255, 255, 0) 46%)`
		].join(', ');
	});

	const trackPointer = (event: PointerEvent<HTMLElement>) => {
		const rect = event.currentTarget.getBoundingClientRect();
		spotX.set(event.clientX - rect.left);
		spotY.set(event.clientY - rect.top);
	};

	const lift = useTransform(hover, (value) => liftAmount * value);
	const scale = useTransform(hover, (value) => 1 + growthAmount * value);

	return {
		/** Pointer presence of the card, for composing any motion of the card itself. */
		hover,
		/** Glass, edge and shade of the card. */
		style: {
			backgroundColor: tint,
			borderColor: edge,
			boxShadow: shade,
			backdropFilter: glass,
			WebkitBackdropFilter: glass
		},
		/** Reflection across the glass, drawn by `GlassSheen`. */
		sheen,
		handlers: {
			onPointerEnter: (event: PointerEvent<HTMLElement>) => {
				trackPointer(event);
				animate(hover, 1, SPRING);
			},
			onPointerMove: trackPointer,
			onPointerLeave: () => animate(hover, 0, SPRING)
		},
		/** Pixels the card lifts off its rest position. */
		lift,
		/** Share the card grows by. */
		scale
	};
}

/**
 * Glass of a pane that only follows its own presence, for surfaces the pointer does not answer.
 */
export function useGlassPresence(props: {
	/** Share of the pane's glass that is up, from zero to one. */
	presence: MotionValue<number>;
	/** Glass tone the pane carries at full presence. */
	tone: number;
	/** Blur the pane carries at full presence, in pixels. */
	blur: number;
}) {
	const tint = useTransform(props.presence, (value) =>
		`rgba(255, 255, 255, ${(props.tone * value).toFixed(4)})`
	);
	const edge = useTransform(props.presence, (value) => glassEdge(value));
	const shade = useTransform(props.presence, (value) => glassShade(value));
	const glass = useTransform(props.presence, (value) =>
		value < 0.02 ? 'none' : `blur(${(props.blur * value).toFixed(2)}px)`
	);

	return {
		backgroundColor: tint,
		borderColor: edge,
		boxShadow: shade,
		backdropFilter: glass,
		WebkitBackdropFilter: glass
	};
}

/** Reflection a hover drags across the glass, drawn over the card's surface. */
export function GlassSheen(props: { sheen: MotionValue<string> }) {
	return (
		<span
			aria-hidden
			className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
		>
			<motion.span style={{ backgroundImage: props.sheen }} className="absolute inset-0" />
		</span>
	);
}