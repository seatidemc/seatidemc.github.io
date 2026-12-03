import { motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import type { ReactNode } from 'react';
import { GlassSheen, useGlassHover } from '@/components/glassHover';

type GlassProps = {
	as?: 'div' | 'span' | 'a' | 'button';
	/** White tone the glass carries at full presence, from 0 (clear) to 1 (opaque). */
	tone?: number;
	/** Backdrop blur at full presence, in pixels. */
	blur?: number;
	/** Optional ramp for the whole surface (tint, rims, blur) from zero to full; defaults to fully up. */
	presence?: MotionValue<number>;
	/** Pixels the surface lifts under the pointer; zero keeps it planted. */
	lift?: number;
	/** Share the surface grows by under the pointer. */
	growth?: number;
	/** Whether the surface lifts and drags a specular spot under the pointer. */
	interactive?: boolean;
	className?: string;
	children?: ReactNode;
	id?: string;
	href?: string;
	target?: string;
	rel?: string;
	type?: 'button' | 'submit';
	role?: string;
	'aria-label'?: string;
	'aria-expanded'?: boolean;
	'aria-controls'?: string;
	'aria-current'?: 'true' | 'page';
	onClick?: () => void;
};

/**
 * Liquid-glass surface. Glass, blur, hairline edge and rims are driven by motion values, so the
 * surface can ramp up smoothly instead of snapping between classes. An interactive surface grows
 * slightly and drags a specular reflection with the pointer; the transform is skipped for
 * reduced-motion users.
 */
export function Glass({
	as = 'div',
	tone = 0.08,
	blur = 14,
	presence: presenceProp,
	lift = 0,
	growth = 0.02,
	interactive = true,
	className = '',
	children,
	id,
	href,
	target,
	rel,
	type = 'button',
	role,
	'aria-label': ariaLabel,
	'aria-expanded': ariaExpanded,
	'aria-controls': ariaControls,
	'aria-current': ariaCurrent,
	onClick
}: GlassProps) {
	const reduced = useReducedMotion();
	// Its own opaque presence keeps every existing caller static; a caller that fades the surface
	// in or out passes its own value, because element opacity would switch the backdrop filter off.
	const ownPresence = useMotionValue(1);
	const presence = presenceProp ?? ownPresence;
	// A non-interactive surface never changes its hover value, so this same style is its static glass.
	const hover = useGlassHover({ presence, tone, blur, lift, growth });
	// `lift` reads downwards; the card raises, so the applied offset is its negative.
	const raise = useTransform(hover.lift, (value) => -value);

	const style = interactive
		? {
				...hover.style,
				...(reduced ? {} : { y: raise, scale: hover.scale })
			}
		: hover.style;

	const classes = ['relative border', className].filter(Boolean).join(' ');

	const surface = (
		<>
			{interactive ? <GlassSheen sheen={hover.sheen} /> : null}
			{children}
		</>
	);

	const shared = {
		id,
		role,
		className: classes,
		style,
		'data-glass': '',
		'aria-label': ariaLabel,
		'aria-expanded': ariaExpanded,
		'aria-controls': ariaControls,
		'aria-current': ariaCurrent,
		onClick,
		...(interactive ? hover.handlers : {})
	};

	if (as === 'span') {
		return <motion.span {...shared}>{surface}</motion.span>;
	}

	if (as === 'a') {
		return (
			<motion.a {...shared} href={href} target={target} rel={rel}>
				{surface}
			</motion.a>
		);
	}

	if (as === 'button') {
		return (
			<motion.button {...shared} type={type}>
				{surface}
			</motion.button>
		);
	}

	return <motion.div {...shared}>{surface}</motion.div>;
}
