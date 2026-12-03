import { navLinks } from '@/content/home';
import type { NavLink } from '@/content/home';

/** The white join button: the slider's last stop, drawn beside the section links rather than in the list. */
export const JOIN_LINK: NavLink = { label: '加入', href: '#join' };

/** Every item the slider may rest on, in bar order: the section links, then 加入. */
export const navItems: NavLink[] = [...navLinks, JOIN_LINK];

/** Position of 加入 among the slider's targets. */
export const JOIN_INDEX = navLinks.length;

/** Ids the scroll spy watches, in bar order. */
export const sectionIds = navItems.map((link) => link.href.slice(1));

/** Section id of the slider item at `index`. */
export const idOf = (index: number) => navItems[index].href.slice(1);

/** Scroll distance, in pixels, at which the bar condenses into the capsule. */
export const COMPACT_AT = 24;

/** How long a clicked section keeps the slider before scroll position takes over again. */
export const CLICK_HOLD = 1600;

/** Pixels the pointer must travel before a press on the active pill becomes a drag. */
export const DRAG_THRESHOLD = 4;

/** The page's signature easing curve, shared with `--ease-soft` in global.css. */
export const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

/** Smooth morph of the nav box as it condenses into the capsule. */
export const MORPH = { duration: 0.65, ease: EASE_SOFT } as const;

/** Spring the active pill travels on between nav items and snaps onto an item after a drag. */
export const SLIDER_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 } as const;

/** Fade of the glass as it first enters and as it leaves the sections, in milliseconds. */
export const PILL_FADE = 240;
export const PILL_FADE_TRANSITION = { duration: PILL_FADE / 1000, ease: EASE_SOFT } as const;

/** The mobile menu's drop-in: a short travel from under the bar, scaling up as it fades in. */
export const MOBILE_MENU = { duration: 0.32, ease: EASE_SOFT } as const;

/** The menu's exit dissolve: the glass and rows fade across the whole retreat. EASE_SOFT
 *  front-loads the fade and empties the panel in its first frames; a linear ramp keeps it
 *  visible until the end, so the exit reads as a fade rather than a disappearance. */
export const MOBILE_MENU_FADE = { duration: MOBILE_MENU.duration, ease: 'linear' } as const;

/** Spring the dragged pill changes width on as it moves between items of different widths. */
export const DRAG_WIDTH = { type: 'spring', stiffness: 520, damping: 42, mass: 0.6 } as const;

export const PILL_SURFACE =
	'rounded-full border border-white/15 bg-[linear-gradient(180deg,rgb(255_255_255/0.22),rgb(255_255_255/0.1))] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_10px_-4px_rgb(0_0_0/0.45)]';

/** The 加入 glass: white light disappears on white, so this layer is a smoked lens instead. A
 *  tint deep enough to read, a gloss across the upper left, a lit rim and a hairline edge. The
 *  button stays the brightest note in the bar, with the glass visibly on it. */
export const JOIN_SURFACE =
	'rounded-full border border-[rgb(9_14_20/0.12)] bg-[linear-gradient(135deg,rgb(255_255_255/0.65)_0%,rgb(255_255_255/0)_45%),linear-gradient(180deg,rgb(9_14_20/0.13),rgb(9_14_20/0.22))] shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(255_255_255/0.3),inset_0_0_16px_-2px_rgb(255_255_255/0.4),0_1px_3px_rgb(9_14_20/0.16)]';

/** Glass the active nav item carries, moving between items as the section changes. */
export const ACTIVE_PILL = `pointer-events-none absolute inset-0 ${PILL_SURFACE}`;

/** The same glass over the white join button. */
export const JOIN_PILL = `pointer-events-none absolute inset-0 ${JOIN_SURFACE}`;

export const HELD_PILL = 'pointer-events-none absolute left-0 top-0 z-[1]';

export const HELD_SURFACE = 'absolute inset-0';

/** One nav item's box, in the bar's layout pixels. */
export type ItemBox = { left: number; width: number; top: number; height: number };

/** A pill being dragged: where the press began, which item it is over, and the item boxes. */
export type PillDrag = {
	pointerId: number;
	startX: number;
	/** Pointer distance from the pill's left edge, so the pill does not jump under the finger. */
	grab: number;
	moved: boolean;
	index: number;
	items: ItemBox[];
	/** Left edge of the first item and right edge of the last, in the bar's layout space. */
	left: number;
	right: number;
};

/** Item whose centre lies nearest the pointer, measured along the list. */
export function nearestItem(x: number, items: ItemBox[]) {
	let nearest = 0;
	let distance = Infinity;
	items.forEach((item, index) => {
		const next = Math.abs(x - (item.left + item.width / 2));
		if (next < distance) {
			nearest = index;
			distance = next;
		}
	});
	return nearest;
}