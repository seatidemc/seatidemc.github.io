import { scenes } from '@/content/home';
import { SCENE_TEXT_RISE } from './constants';
import type { Geometry } from './geometry';
import { clamp01 } from './math';
import { SCENE_TEXT } from './presentation';
import { SceneBody } from './SceneBody';
import { sceneTextOpacity } from './sceneStyles';
import type { TypingState } from './useSceneTyping';

type SceneCopyProps = {
	fades: number[];
	typing: TypingState;
	hasTyped: (index: number) => boolean;
	/** How far the first scene's copy has faded in since its label landed. */
	firstCopyIn: number;
	geometry: Geometry | null;
	reduced: boolean;
};

/**
 * Scene copy lives at the centre of the ring and holds still for every scene. Only its opacity and
 * a short rise move, so the lit label carries the story.
 */
export function SceneCopy(props: SceneCopyProps) {
	const { fades, typing, hasTyped, firstCopyIn, geometry, reduced } = props;

	return (
		<div
			className="pointer-events-none absolute"
			style={
				geometry
					? {
							left: `${geometry.text.left}px`,
							width: `${geometry.text.width}px`,
							top: `${geometry.text.top}px`
						}
					: { opacity: 0 }
			}
		>
			{scenes.map((scene, index) => {
				const count = index === typing.scene ? typing.count : scene.body.length;
				const textOpacity = sceneTextOpacity(fades, index, {
					firstCopyIn,
					typingScene: typing.scene,
					hasTyped
				});
				const rise = (1 - clamp01(textOpacity)) * SCENE_TEXT_RISE;

				return (
					<div
						key={scene.label}
						className="absolute inset-x-0"
						style={{
							top: 0,
							opacity: textOpacity,
							// The keyword pills use backdrop-filter, whose composited layers can
							// leak through an opacity-0 ancestor; visibility closes them off.
							visibility: textOpacity > 0 ? 'visible' : 'hidden',
							transform: geometry?.text.beside
								? `translate3d(0, calc(-50% + ${rise}px), 0)`
								: `translate3d(0, ${rise}px, 0)`
						}}
					>
						<p
							className={`leading-[1.5] ${geometry?.text.beside ? 'text-balance text-center' : ''} ${SCENE_TEXT}`}
						>
							<SceneBody scene={scene} count={count} reduced={reduced} />
						</p>
					</div>
				);
			})}
		</div>
	);
}