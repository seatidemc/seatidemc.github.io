import type { CSSProperties } from 'react';
import { scenes } from '@/content/home';
import {
	SCENE_COUNT,
	SCENE_ENTER_BLUR,
	SCENE_ENTER_SCALE,
	SCENE_ENTER_Y,
	SCENE_LEAVE_BLUR,
	SCENE_LEAVE_SCALE,
	SCENE_LEAVE_Y,
	SCENE_TEXT_ENTER_SPAN,
	SCENE_TEXT_ENTER_START,
	SCENE_TEXT_LEAVE_GAIN
} from './constants';
import { clampEase, smooth } from './math';

export const fadeOf = (fades: number[], index: number) => fades[index] ?? 0;

/**
 * The stage keeps its top and dissolves out over its last stretch, so the page behind shows
 * through. The mask is applied to the exiting stage as a whole — backdrop and ring alike — so
 * everything on it feathers out together.
 */
export const footMaskStyle = (fade: number): CSSProperties => {
	if (fade <= 0) return {};
	const image = `linear-gradient(to bottom, black calc(100% - ${fade.toFixed(2)}%), transparent 100%)`;
	return { maskImage: image, WebkitMaskImage: image };
};

/** How far the scene after `index` has come in; the last scene has nothing following it. */
const nextFade = (fades: number[], index: number) =>
	index === SCENE_COUNT - 1 ? 0 : fadeOf(fades, index + 1);

/** How far a scene's backdrop has come in, and how far the next scene has pushed it out. */
export const sceneBackdropStyle = (
	fades: number[],
	index: number,
	reduced: boolean
): CSSProperties => {
	const enter = fadeOf(fades, index);
	if (reduced) {
		return { opacity: enter, visibility: enter > 0 ? 'visible' : 'hidden' };
	}

	const leave = nextFade(fades, index);
	const covered = leave >= 1;
	const visible = enter > 0 && !covered;

	const inEase = smooth(enter);
	const outEase = smooth(leave);
	const shift = (1 - inEase) * SCENE_ENTER_Y + outEase * SCENE_LEAVE_Y;
	const scale = (1 + (1 - inEase) * SCENE_ENTER_SCALE) * (1 + outEase * SCENE_LEAVE_SCALE);

	return {
		opacity: inEase,
		visibility: visible ? 'visible' : 'hidden',
		transform:
			shift === 0 && scale === 1 ? undefined : `translate3d(0, ${shift}px, 0) scale(${scale})`
	};
};

/**
 * Opacity of the scene's fixed-blur copy: it carries the whole defocus as the shot enters and a
 * share of it as the next scene pushes the shot out, while the sharp copy stays underneath.
 */
export const sceneSoftOpacity = (fades: number[], index: number, reduced: boolean) => {
	if (reduced) return 0;
	const inEase = smooth(fadeOf(fades, index));
	return Math.max(
		1 - inEase,
		smooth(nextFade(fades, index)) * (SCENE_LEAVE_BLUR / SCENE_ENTER_BLUR)
	);
};

/**
 * A scene's copy fades in with its own backdrop and out with the next one, in either scroll
 * direction. A scene that has yet to type stays hidden, so one scrolled past before its backdrop
 * settled never flashes in.
 */
export const sceneTextOpacity = (
	fades: number[],
	index: number,
	state: { firstCopyIn: number; typingScene: number; hasTyped: (index: number) => boolean }
) => {
	if (index !== state.typingScene && !state.hasTyped(index)) return 0;
	// The copy shares the backdrop's clock, but leans on the ends: the outgoing paragraph clears
	// before the incoming one arrives, so the fixed centre never holds two of them. The first
	// scene's backdrop turns as the hand-off opens, ahead of its label landing, so its copy waits
	// for that landing and then fades in on its own ramp.
	const enter =
		index === 0
			? state.firstCopyIn
			: clampEase((fadeOf(fades, index) - SCENE_TEXT_ENTER_START) / SCENE_TEXT_ENTER_SPAN);
	const leave = clampEase(nextFade(fades, index) * SCENE_TEXT_LEAVE_GAIN);
	return Math.min(enter, 1 - leave);
};

/**
 * The scene whose copy should be typing, if any. A scene owns the stage only until the next
 * backdrop starts moving in; from that moment its typing stops, even though it stays active until
 * the swap completes. The first scene is the exception: its copy starts the instant its label lands
 * on the station, ahead of its backdrop, so the wheel and the story change together.
 */
export const selectTypingScene = (fades: number[], arrived: boolean) => {
	const activeScene = scenes.reduce(
		(active, _, index) => (fadeOf(fades, index) >= 1 ? index : active),
		-1
	);
	// Scene 0's backdrop turns ahead of its label landing, so only the `arrived` branch below may
	// hand the stage to it; any higher scene at 1 is still selected here.
	if (activeScene > 0 && fadeOf(fades, activeScene + 1) === 0) return activeScene;
	return arrived && fadeOf(fades, 1) === 0 ? 0 : -1;
};