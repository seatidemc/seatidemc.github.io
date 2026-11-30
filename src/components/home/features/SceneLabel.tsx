import type { CSSProperties } from 'react';
import type { Scene } from '@/content/home';
import { Glass } from '@/components/ui/Glass';
import { GLASS_ENTER_SCALE, LABEL_DIM, LABEL_LIT_MS } from './constants';
import { SCENE_META } from './presentation';

const OVERLAY_CLASS = 'pointer-events-none absolute inset-0 rounded-[0.2em]';

const GLOW_SHADOW =
	'0 0 16px 2px rgb(255 255 255 / 0.4), 0 0 38px 10px rgb(255 255 255 / 0.16)';

const FROST_WASH =
	'radial-gradient(130% 150% at 50% 0%, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0.03) 48%, transparent 78%)';

type SceneLabelProps = {
	scene: Scene;
	index: number;
	/** How far the label has scaled in from its glass entry. */
	enter: number;
	/** Pixels of frost its glass carries this frame. */
	frost: number;
	dx: number;
	dy: number;
	lit: boolean;
	dimmed: boolean;
	/** How far the hand-off has run; below 1 the label's glows scrub with the scroll. */
	focus: number;
	registerRef: (el: HTMLSpanElement | null) => void;
};

/**
 * One scene's label: its glass pill, the glow that lights it when its scene is focused, and the
 * dark wash that dims it otherwise. The fold is a pure translate, so the pill keeps the row's size
 * all the way onto the ring.
 */
export function SceneLabel(props: SceneLabelProps) {
	const { scene, index, enter, frost, dx, dy, lit, dimmed, focus, registerRef } = props;
	const { Icon, color } = SCENE_META[index];
	const settled = enter >= 1;
	// During the hand-off the glow and the wash scrub with the scroll; afterwards they cross-fade
	// on their own transition.
	const scrub = focus < 1;
	const overlayTransition: CSSProperties = {
		transition: scrub ? 'none' : undefined,
		transitionDuration: scrub ? '0ms' : `${LABEL_LIT_MS}ms`
	};

	return (
		<span
			ref={registerRef}
			className="inline-block"
			// Only the glass behind the labels is frosted; the copy and icons stay sharp in every
			// phase. The entrance fades and scales the label in place; its glass starts clear and
			// takes on its frost over the scroll that follows (see labelFrost), so the backdrop
			// deepens into blur instead of switching to it at the fade's end.
			style={{
				opacity: enter,
				transform: settled
					? undefined
					: `scale(${GLASS_ENTER_SCALE + (1 - GLASS_ENTER_SCALE) * enter})`,
				willChange: settled ? undefined : 'opacity, transform'
			}}
		>
			<span
				className="inline-block will-change-transform"
				style={{ transform: `translate3d(${dx}px, ${dy}px, 0)` }}
			>
				<span className="relative inline-block">
					<span
						aria-hidden="true"
						className={`${OVERLAY_CLASS} transition-opacity`}
						style={{
							opacity: lit ? focus : 0,
							...overlayTransition,
							boxShadow: lit ? GLOW_SHADOW : 'none'
						}}
					/>
					<Glass
						as="span"
						interactive={false}
						tone={0.1}
						blur={frost}
						className="inline-flex items-center overflow-hidden rounded-[0.2em] px-[0.35em] py-[0.22em] leading-none [text-shadow:0_0_14px_rgb(255_255_255/0.4)]"
					>
						{/* Frost: a constant soft wash inside the glass, so the pill still reads as frosted
						    when the stage behind it has gone dark and there is nothing left to blur. */}
						<span
							aria-hidden="true"
							className={OVERLAY_CLASS}
							style={{ background: FROST_WASH }}
						/>
						{/* The same white lift in every pill, in every phase: focus is carried by the glow
						    and by the dark wash laid over the pill, never by the glass clearing. */}
						<span
							aria-hidden="true"
							className={`${OVERLAY_CLASS} bg-white`}
							style={{ opacity: 0.09 }}
						/>
						<span className="relative flex items-center gap-[0.3em]">
							<Icon
								shapeRendering="crispEdges"
								aria-hidden="true"
								className="size-[0.9em] shrink-0"
								style={{ color }}
							/>
							<span className="whitespace-nowrap">{scene.label}</span>
						</span>
						{/* A label out of focus recedes under this wash. The pill keeps its full
						    opacity, so the ring's hairline never shows through its glass. */}
						<span
							aria-hidden="true"
							className={`${OVERLAY_CLASS} bg-canvas-deep transition-opacity`}
							style={{
								opacity: dimmed ? LABEL_DIM * focus : 0,
								...overlayTransition
							}}
						/>
					</Glass>
				</span>
			</span>
		</span>
	);
}