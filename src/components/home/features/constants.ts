import { scenes } from '@/content/home';

/** Number of scenes the stage tells; each owns its own stretch of the scroll. */
export const SCENE_COUNT = scenes.length;

/** Scroll length of the intro, in svh, over which the heading copy paints and the image enlarges. */
export const ANIM_SVH = 160;
/** A short pause with the intro copy and its four labels fully settled. */
export const HOLD_SVH = 50;
/** The stretch of scroll over which the labels leave the row and fold onto the scene ring. */
export const RELAY_SVH = 100;
/** Scroll length of each scene, in svh. */
export const SCENE_SVH = 100;
export const RELAY_START_SVH = ANIM_SVH + HOLD_SVH;
export const SCENE_START_SVH = RELAY_START_SVH + RELAY_SVH;
export const RUNWAY_SVH = SCENE_START_SVH + SCENE_COUNT * SCENE_SVH;
/**
 * The runway's full height in svh: the viewport the stage pins over plus the scroll it consumes.
 * Its svh length also makes the runway the ruler the scroll clock reads, independent of the
 * stage's own height (which follows a collapsing mobile toolbar, see `h-dvh`).
 */
export const RUNWAY_HEIGHT_SVH = 100 + RUNWAY_SVH;

/** Scroll offset, in svh, at which scene `index` starts. */
export const sceneStart = (index: number) => SCENE_START_SVH + index * SCENE_SVH;

/** Share of the stage's height the backdrop's foot feathers through once the section starts leaving. */
export const EXIT_FEATHER = 0.3;
/** Stretch of scroll, in svh, over which the feather reaches its full length as the stage exits. */
export const EXIT_FEATHER_RAMP_SVH = 18;

/** Time constant of the ring labels' follow of the scroll, in milliseconds. */
export const RELAY_LAG_MS = 90;
/**
 * Share of the relay each following label waits before it starts folding onto the ring. Capped so
 * that however many scenes there are, the labels' starts still leave room for the last one.
 */
export const LABEL_RELAY_STAGGER =
	SCENE_COUNT > 1 ? Math.min(0.1, 0.9 / (SCENE_COUNT - 1)) : 0;
/** Angle, as a share of π, used to fit the ring's radius and label spread to the stage's height. */
export const RING_SPREAD_FRACTION = 0.2;
/** Horizontal station of the ring's centre, as a share of the stage width. */
export const RING_CENTER_X = 0.66;
/** How far past the wheel's last station the ring's root runs on, in radians. */
export const RING_ROOT_TAIL = 0.22;
/** Share of the stage the root's fade-out occupies, and the range that share is kept within, in px. */
export const RING_ROOT_FADE_SHARE = 0.18;
export const RING_ROOT_FADE_MIN = 90;
export const RING_ROOT_FADE_MAX = 180;
/** Id of the gradient that thins the ring's root out; one arc is drawn per page. */
export const RING_ARC_FADE_ID = 'ring-arc-root-fade';
/**
 * Opacity of the ring's hairline as it starts to draw and once it is fully drawn: a bright white
 * stroke that dims steadily with the scroll as it is drawn in.
 */
export const RING_ARC_DRAW_OPACITY = 0.85;
export const RING_ARC_REST_OPACITY = 0.22;
/** Width of the ring's hairline, in px. */
export const RING_ARC_STROKE_WIDTH = 2;
/** Id of the mask that clears the track under each label, so the hairline does not show through the glass. */
export const RING_ARC_MASK_ID = 'ring-arc-label-holes';
/** Pixels each hole grows past its label, so the hairline never grazes a pill's edge. */
export const RING_ARC_HOLE_PAD = 2;
/** Milliseconds a label's brightness takes to travel from one scene's highlight to the next. */
export const LABEL_LIT_MS = 460;
/**
 * Share of a wheel step by which the wheel trails the scroll. Label `i` lights exactly as scene
 * `i` starts, and the lag leaves that pill still this far short of the station at that moment, so
 * it is already glowing as it rides up into place a little later.
 */
export const LABEL_ACTIVATE_SHARE = 0.4;
/**
 * How far a label that is not the focused one is darkened. The label is dimmed by laying a dark
 * wash over it rather than by lowering its opacity: a see-through pill would also let the ring's
 * hairline show through its glass.
 */
export const LABEL_DIM = 0.5;

/** Milliseconds a scene cross-fade takes to run to completion once scrolling has triggered it. */
export const SCENE_FADE_MS = 400;

/**
 * Milliseconds the intro copy takes to clear once the labels begin folding. The fade runs on its
 * own clock rather than the scroll, so it arrives in one motion instead of trailing the fold.
 */
export const TITLE_DISMISS_MS = 620;

/** Share of a backdrop's cross-fade its copy waits before entering, and the share it then takes. */
export const SCENE_TEXT_ENTER_START = 0.42;
export const SCENE_TEXT_ENTER_SPAN = 0.58;
/** How much sooner the outgoing copy clears than its backdrop does. */
export const SCENE_TEXT_LEAVE_GAIN = 1.45;
/** Pixels the copy rises while it is faded out. */
export const SCENE_TEXT_RISE = 12;

/**
 * The scene copy's mobile font size, in px, and line height. Mirrors SCENE_TEXT's `text-[2rem]`
 * and SceneCopy's `leading-[1.5]`: the narrow layout reserves room under the rail from them, since
 * the copy itself is absolutely placed and never feeds back into the stage's measured layout.
 */
export const SCENE_TEXT_MOBILE_PX = 32;
export const SCENE_TEXT_LINE_HEIGHT = 1.5;

/** The width, in px, at which the stage swaps its ring layout for the narrow rail (Tailwind's `md`). */
export const MD_MIN_WIDTH = 768;

/** Share of the intro's scroll over which the heading chrome (timeline line, ghost row) dissolves. */
export const INTRO_CHROME_SHARE = 0.35;
/** Share of the intro's scroll at which the heading's suffix starts typing, and the share it spans. */
export const INTRO_TYPE_START = 0.35;
export const INTRO_TYPE_SPAN = 0.6;

/** Milliseconds between two typed characters of a scene's body. */
export const SCENE_TYPE_STEP = 32;

/** Backdrop swap follows the story's prints: the entering shot starts larger, lower and defocused, then settles. */
export const SCENE_ENTER_Y = 16;
export const SCENE_ENTER_SCALE = 0.04;
export const SCENE_ENTER_BLUR = 7;
export const SCENE_LEAVE_Y = 8;
export const SCENE_LEAVE_SCALE = 0.015;
export const SCENE_LEAVE_BLUR = 3;

/**
 * Share of the stage the defocus copy is rastered at before being scaled up. Blurring a full-screen
 * layer anew every frame drops frames; the soft copy keeps a fixed blur and only its opacity moves,
 * and rastering it at a quarter size makes that one blur cost a sixteenth of the pixels.
 */
export const SOFT_SCALE = 4;

/** Milliseconds a scene glass takes to blur-and-scale in. Typing inside it starts at the same time. */
export const GLASS_ENTER_MS = 260;

/** How strongly the scene glass is frosted as it enters, and how small it starts. */
export const GLASS_ENTER_BLUR_PX = 10;
export const GLASS_ENTER_BLUR = `${GLASS_ENTER_BLUR_PX}px`;
export const GLASS_ENTER_SCALE = 0.82;

/**
 * Share of the relay each label takes to scale in from its glass entry, and how far their starts
 * sit apart. The stagger is capped so the entrance never runs so late that the hand-off is squeezed.
 */
export const LABEL_ENTER_SHARE = 0.18;
export const LABEL_ENTER_STAGGER =
	SCENE_COUNT > 1 ? Math.min(0.035, 0.6 / (SCENE_COUNT - 1)) : 0;

/**
 * Pixels of blur a label's glass carries at full frost, and the share of the relay over which
 * that frost develops once the label has faded in. Fading a whole pill blends its frosted
 * backdrop with the sharp scene behind it, so its blur cannot be complete while the fade runs —
 * it would appear to snap on at the end. Instead the glass deepens from clear to fully frosted
 * over this stretch after the fade, carrying the blur in gradually.
 */
export const LABEL_FROST_PX = 10;
export const LABEL_FROST_RAMP_SHARE = 0.18;

/** Relay point at which the last label finishes entering; the staged hand-off below waits for it. */
export const LABEL_ENTER_END = LABEL_ENTER_SHARE + (SCENE_COUNT - 1) * LABEL_ENTER_STAGGER;

/**
 * Relay windows after the entrance. The entrance itself is two consecutive steps — the copy
 * arrives during the intro, then the labels scale in — and nothing fades or dims under it. A short
 * buffer of held scroll separates it from the hand-off, where the stage darkens, the first label
 * takes focus and the row folds onto the ring, all in parallel over the relay's remainder.
 */
export const HANDOFF_BUFFER_SHARE = 0.04;
/** The hand-off opens here and runs to the end of the relay. */
export const HANDOFF_START = LABEL_ENTER_END + HANDOFF_BUFFER_SHARE;
/** The share of the hand-off window still to run at `HANDOFF_START`. */
export const HANDOFF_SPAN = 1 - HANDOFF_START;

/** Share of the hand-off window the last label's fold leaves for the labels to travel one after another. */
export const LABEL_FOLD_SPAN = 1 - LABEL_RELAY_STAGGER * (SCENE_COUNT - 1);

/** Scroll offset, in svh, at which the hand-off begins; the first label takes focus there. */
export const FOCUS_START_SVH = RELAY_START_SVH + HANDOFF_START * RELAY_SVH;

/**
 * Narrow stages step through the scenes instead of scrubbing them: a touch gesture must travel
 * this far before it is claimed from the browser, and this far again before it asks for the next
 * scene. The cooldown after a step swallows the rest of a wheel's momentum.
 */
export const STEP_CAPTURE_PX = 8;
export const STEP_TRIGGER_PX = 28;
export const STEP_COOLDOWN_MS = 350;
/** Pixels within which the scroll counts as resting on a scene's offset. */
export const STEP_SETTLE_PX = 3;