import { Fragment, memo } from 'react';
import { motion } from 'motion/react';
import { scenes } from '@/content/home';
import type { Scene, SceneItem } from '@/content/home';
import { Glass } from '@/components/ui/Glass';
import {
	GLASS_ENTER_BLUR,
	GLASS_ENTER_MS,
	GLASS_ENTER_SCALE
} from './constants';

type SceneSegment = { text: string; start: number; item?: SceneItem };

/**
 * Marks that CJK typesetting forbids at the start of a line (行首禁则). Browsers keep these off a
 * line's head inside plain text, but a break opportunity remains on the far side of an atomic
 * inline, and the keyword pills are inline-block. A mark that follows a pill is therefore moved
 * into the pill's own no-break box, so a line can never open with it.
 */
const NO_LINE_START = /^[，。、；：？！）］｝〉》」』】〕…—～·,.;:!?)\]}]/;

/** The mark opening the run after `index`, when that run is a pill's and the mark must ride in it. */
function carriedMark(segments: SceneSegment[], index: number) {
	const pill = segments[index];
	const next = segments[index + 1];
	if (!pill?.item || !next || next.item || !NO_LINE_START.test(next.text)) return null;
	return { char: next.text[0], at: next.start };
}

/** Splits a scene's body into plain runs and keyword pills, keeping each run's offset in the body. */
function buildSegments(scene: Scene): SceneSegment[] {
	const segments: SceneSegment[] = [];
	let rest = scene.body;
	let start = 0;

	while (rest.length > 0) {
		let match: { index: number; item: SceneItem } | null = null;

		for (const item of scene.items) {
			const index = rest.indexOf(item.keyword);
			if (index < 0) continue;
			if (
				!match ||
				index < match.index ||
				(index === match.index && item.keyword.length > match.item.keyword.length)
			) {
				match = { index, item };
			}
		}

		if (!match) {
			segments.push({ text: rest, start });
			break;
		}

		if (match.index > 0) {
			const text = rest.slice(0, match.index);
			segments.push({ text, start });
			start += text.length;
		}
		segments.push({ text: match.item.keyword, start, item: match.item });
		start += match.item.keyword.length;
		rest = rest.slice(match.index + match.item.keyword.length);
	}

	return segments;
}

/** The scenes are module constants, so their split is built once. */
const SCENE_SEGMENTS = new Map<Scene, SceneSegment[]>(
	scenes.map((scene): [Scene, SceneSegment[]] => [scene, buildSegments(scene)])
);

const ENTER_FROM = { opacity: 0, scale: GLASS_ENTER_SCALE, filter: `blur(${GLASS_ENTER_BLUR})` };
const ENTER_TO = { opacity: 1, scale: 1, filter: 'blur(0px)' };
const ENTER_TRANSITION = { duration: GLASS_ENTER_MS / 1000, ease: [0.16, 1, 0.3, 1] } as const;

function SceneItemIcon({ item }: { item: SceneItem }) {
	return (
		<img
			src={`/img/items/${item.texture}.png`}
			alt=""
			title={item.name}
			aria-hidden="true"
			draggable={false}
			width={16}
			height={16}
			className="mr-[0.12em] inline-block h-[1em] w-[1em] align-[-0.12em] [image-rendering:pixelated] drop-shadow-[0_2px_4px_rgb(0_0_0/0.5)]"
		/>
	);
}

/** A scene's body, typed out to `count` characters, with its keyword pills as they open. */
export const SceneBody = memo(function SceneBody(props: {
	scene: Scene;
	count: number;
	reduced: boolean;
}) {
	const { scene, count, reduced } = props;
	const segments = SCENE_SEGMENTS.get(scene) ?? [];

	return (
		<>
			{segments.map((segment, index) => {
				const typedCount = Math.max(0, count - segment.start);
				// The pill before this run has taken its opening mark into its own box.
				const taken = index > 0 && carriedMark(segments, index - 1) !== null;

				if (!segment.item) {
					const text = segment.text.slice(taken ? 1 : 0, typedCount);
					return text ? <Fragment key={segment.start}>{text}</Fragment> : null;
				}

				// The pill opens with its first character, and the keyword types in as the glass settles.
				if (count <= segment.start) return null;
				const typed = segment.text.slice(0, typedCount);
				const carried = carriedMark(segments, index);

				const pill = (
					<motion.span
						className="mx-[0.14em] inline-block"
						initial={reduced ? false : ENTER_FROM}
						animate={ENTER_TO}
						transition={ENTER_TRANSITION}
					>
						<Glass
							as="span"
							interactive={false}
							tone={0.1}
							blur={10}
							className="inline-block rounded-[0.2em] px-[0.18em] py-[0.16em] leading-none [text-shadow:0_0_14px_rgb(255_255_255/0.4)]"
						>
							<SceneItemIcon item={segment.item} />
							<span className="relative inline-block whitespace-nowrap">
								<span aria-hidden="true" className="invisible">
									{segment.text}
								</span>
								<span className="absolute inset-0">{typed}</span>
							</span>
						</Glass>
					</motion.span>
				);

				// The mark types in with the run it opens; it shares the pill's no-break box, so a
				// wrap can never leave it at a line's head.
				return carried ? (
					<span key={segment.start} className="inline-block whitespace-nowrap">
						{pill}
						{count > carried.at ? carried.char : null}
					</span>
				) : (
					<Fragment key={segment.start}>{pill}</Fragment>
				);
			})}
		</>
	);
});