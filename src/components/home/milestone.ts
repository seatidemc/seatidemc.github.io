/** Glow a lit milestone node throws off. */
export const NODE_GLOW =
	'shadow-[0_0_0_5px_rgb(255_255_255/0.07),0_0_10px_2px_rgb(255_255_255/0.65),0_0_28px_9px_rgb(255_255_255/0.32),0_0_60px_18px_rgb(255_255_255/0.14)]';

/** The hairline running the length of a milestone list, feathered only at its two ends. */
export const TIMELINE_LINE =
	'pointer-events-none absolute inset-y-0 left-[13px] w-px bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.15)_3rem,rgb(255_255_255/0.15)_calc(100%_-_3rem),transparent)] md:left-1/2';

/** A year's tone while its row is the one nearest the viewport's centre. */
export const YEAR_TONE_LIT = 'text-white drop-shadow-[0_0_18px_rgb(255_255_255/0.45)]';

/**
 * A year's tone while another row holds the focus. The glow fades to clear rather than being
 * dropped, so it travels with the colour instead of blinking out mid-transition.
 */
export const YEAR_TONE_DIM = 'text-white/40 drop-shadow-[0_0_18px_rgb(255_255_255/0)]';

/** How a year's tone travels between the two states. */
export const YEAR_TONE_TRANSITION = 'transition-[color,filter] duration-500';
