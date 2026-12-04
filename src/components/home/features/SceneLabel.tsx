import { useLayoutEffect } from 'react';
import type { CSSProperties } from 'react';
import { useMotionValue } from 'motion/react';
import type { Scene } from '@/content/home';
import { Glass } from '@/components/ui/Glass';
import { GLASS_ENTER_SCALE, LABEL_DIM, LABEL_FROST_PX, LABEL_LIT_MS } from './constants';

const OVERLAY_CLASS = 'pointer-events-none absolute inset-0 rounded-[0.2em]';

const GLOW_SHADOW =
	'0 0 16px 2px rgb(255 255 255 / 0.4), 0 0 38px 10px rgb(255 255 255 / 0.16)';

const FROST_WASH =
	'radial-gradient(130% 150% at 50% 0%, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0.03) 48%, transparent 78%)';

type SceneLabelProps = {
	scene: Scene;
	/** How far the label has scaled in from its glass entry. */
	enter: number;
	dx: number;
	dy: number;
	lit: boolean;
	dimmed: boolean;
	/** How far the hand-off has run; below 1 the label's glows scrub with the scroll. */
	focus: number;
	registerRef: (el: HTMLSpanElement | null) => void;
	/** Brings this label's scene to the station; the scroll clock then lights it. */
	onSelect: () => void;
};

/**
 * One scene's label: its glass pill, the glow that lights it when its scene is focused, and the
 * dark wash that dims it otherwise. The fold is a pure translate, so the pill keeps the row's size
 * all the way onto the ring.
 */
export function SceneLabel(props: SceneLabelProps) {
	const { scene, enter, dx, dy, lit, dimmed, focus, registerRef, onSelect } = props;
	const { texture, name, text } = scene.label;
	const settled = enter >= 1;
	// The glass cannot fade with the pill's element opacity: any ancestor below 1 becomes a backdrop
	// root and switches its `backdrop-filter` off until the fade settles, which is what the old
	// delayed-frost workaround was hiding. Instead the surface's tint, rims and blur ramp through
	// `presence`, while the copy and the washes inside the glass fade on their own.
	const presence = useMotionValue(enter);
	useLayoutEffect(() => {
		presence.set(enter);
	}, [presence, enter]);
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
			// phase. The entrance scales the pill in place and ramps its glass through `presence`;
			// opacity never touches this tree, so the blur stays live while the label fades in.
			style={{
				transform: settled
					? undefined
					: `scale(${GLASS_ENTER_SCALE + (1 - GLASS_ENTER_SCALE) * enter})`,
				willChange: settled ? undefined : 'transform'
			}}
		>
			{/* The interaction rides the folded span, not the measured one: the fold is a translate on
			    this element, so hit testing, the cursor and the focus ring all sit on the pill where it
			    is actually painted rather than at its laid-out spot in the heading. */}
			<span
				className="pointer-events-auto inline-block cursor-pointer select-none rounded-[0.2em] will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-white/70"
				role="button"
				tabIndex={0}
				aria-label={`滚动到「${text}」`}
				aria-current={lit ? 'step' : undefined}
				onClick={onSelect}
				onKeyDown={(event) => {
					if (event.key !== 'Enter' && event.key !== ' ') return;
					event.preventDefault();
					onSelect();
				}}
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
						blur={LABEL_FROST_PX}
						presence={presence}
						className="inline-flex items-center overflow-hidden rounded-[0.2em] px-[0.35em] py-[0.22em] leading-none [text-shadow:0_0_14px_rgb(255_255_255/0.4)]"
					>
						{/* Frost: a constant soft wash inside the glass, so the pill still reads as frosted
						    when the stage behind it has gone dark and there is nothing left to blur. */}
						<span
							aria-hidden="true"
							className={OVERLAY_CLASS}
							style={{ background: FROST_WASH, opacity: enter }}
						/>
						{/* The same white lift in every pill, in every phase: focus is carried by the glow
						    and by the dark wash laid over the pill, never by the glass clearing. */}
						<span
							aria-hidden="true"
							className={`${OVERLAY_CLASS} bg-white`}
							style={{ opacity: 0.09 * enter }}
						/>
						<span
							className="relative flex items-center gap-[0.3em]"
							style={{ opacity: enter }}
						>
							{/* 16×16 的 Minecraft 材质按 2.5× / 3.5× 放大（移动端 40px、桌面 56px），
							    配合 pixelated 渲染保持像素边缘清晰。 */}
							<img
								src={`/img/items/${texture}.png`}
								alt=""
								title={name}
								aria-hidden="true"
								draggable={false}
								width={16}
								height={16}
								className="size-[2.5rem] shrink-0 [image-rendering:pixelated] drop-shadow-[0_2px_4px_rgb(0_0_0/0.45)] lg:size-[3.5rem]"
							/>
							<span className="whitespace-nowrap">{text}</span>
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