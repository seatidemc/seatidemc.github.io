import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { scenes } from '@/content/home';
import { SCENE_ENTER_BLUR, SOFT_SCALE } from './constants';
import { PRESENT } from './presentation';
import { sceneBackdropStyle, sceneSoftOpacity } from './sceneStyles';

/** Stationary defocus: the blur is rastered once, and only this copy's opacity moves. */
const SOFT_COPY_STYLE: CSSProperties = {
	transform: `scale(${SOFT_SCALE})`,
	filter: `blur(${SCENE_ENTER_BLUR / SOFT_SCALE}px)`
};

/** The stage keeps its top and dissolves out over its last stretch, so the page behind shows through. */
function footMaskStyle(fade: number): CSSProperties {
	if (fade <= 0) return {};
	const image = `linear-gradient(to bottom, black calc(100% - ${fade.toFixed(2)}%), transparent 100%)`;
	return { maskImage: image, WebkitMaskImage: image };
}

type StageBackdropProps = {
	presentInView: boolean;
	imageStyle: CSSProperties;
	fades: number[];
	reduced: boolean;
	eased: number;
	handoff: number;
	footFade: number;
};

/**
 * The shots and the washes over them: the present milestone's photograph, the cross-fading scene
 * backdrops, and the gradients that carry the pinned stage into the FAQ. The foot fade paints over
 * them all as the section leaves.
 */
export function StageBackdrop(props: StageBackdropProps) {
	const { presentInView, imageStyle, fades, reduced, eased, handoff, footFade } = props;
	const backdropStyles = useMemo(
		() => scenes.map((_, index) => sceneBackdropStyle(fades, index, reduced)),
		[fades, reduced]
	);
	const softOpacities = useMemo(
		() => scenes.map((_, index) => sceneSoftOpacity(fades, index, reduced)),
		[fades, reduced]
	);

	return (
		<div className="pointer-events-none absolute inset-0" style={footMaskStyle(footFade)}>
			<Reveal
				active={presentInView}
				variant="right"
				delay={90}
				className="pointer-events-none absolute inset-0"
			>
				<div
					className="pointer-events-none absolute overflow-hidden border border-solid"
					style={imageStyle}
				>
					<img
						src={PRESENT.image}
						alt={PRESENT.imageAlt}
						loading="lazy"
						decoding="async"
						className="h-full w-full object-cover"
					/>
				</div>
			</Reveal>

			{scenes.map((scene, index) => (
				<div
					key={scene.image}
					className="pointer-events-none absolute inset-0"
					style={backdropStyles[index]}
				>
					<img
						src={scene.image}
						alt=""
						loading="lazy"
						decoding="async"
						className="absolute inset-0 h-full w-full object-cover"
					/>
					<img
						src={scene.image}
						alt=""
						aria-hidden="true"
						loading="lazy"
						decoding="async"
						draggable={false}
						className="absolute left-0 top-0 h-1/4 w-1/4 origin-top-left object-cover will-change-[opacity]"
						style={{ ...SOFT_COPY_STYLE, opacity: softOpacities[index] }}
					/>
				</div>
			))}

			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-canvas-deep"
				style={{ opacity: 0.12 * eased }}
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_10_14/0.38),rgb(7_10_14/0.03)_34%,rgb(7_10_14/0.04)_58%,rgb(7_10_14/0.45))]"
				style={{ opacity: eased }}
			/>
			{/* Once the row has entered, the sides darken a touch so the focused label and the copy
			    keep their contrast over the shot, while its centre stays open. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(7_10_14/0.55),rgb(7_10_14/0.16)_24%,rgb(7_10_14/0.03)_52%,rgb(7_10_14/0.44))]"
				style={{ opacity: handoff }}
			/>
			{/* The foot fade is a mask on the whole layer (see footMaskStyle): the stage's last stretch
			    opens up to the page behind it, whose warm team glow continues underneath. */}
		</div>
	);
}