import { scenes } from '@/content/home';
import { labelEnter } from './choreography';
import type { LabelPlacement } from './geometry';
import { SceneLabel } from './SceneLabel';

type RelayLabelsProps = {
	placements: LabelPlacement[] | null;
	/** One stable ref setter per scene, in scene order. */
	labelSetters: ((el: HTMLSpanElement | null) => void)[];
	litLabel: number;
	focus: number;
	relay: number;
	reduced: boolean;
	/** Brings scene `index` to the station when its label is clicked or activated. */
	onSelect: (index: number) => void;
};

/**
 * The scenes' labels, held under the heading's sentence. Their glass entrance is scrubbed by
 * the relay; since they belong to the enlarged canvas they stay hidden until the intro has
 * finished enlarging it.
 */
export function RelayLabels(props: RelayLabelsProps) {
	const { placements, labelSetters, litLabel, focus, relay, reduced, onSelect } = props;

	return (
		<span className="mt-5 flex flex-wrap items-center gap-3 font-minecraft-sc text-[2.5rem] text-white md:gap-4 lg:text-[4rem]">
			{scenes.map((scene, index) => {
				const placement = placements?.[index];
				const lit = litLabel === index;

				return (
					<SceneLabel
						key={index}
						scene={scene}
						enter={labelEnter(relay, index, reduced)}
						dx={placement?.dx ?? 0}
						dy={placement?.dy ?? 0}
						lit={lit}
						// Every label out of focus is dimmed by the same rule, wherever the wheel has
						// carried it, so the movement itself never varies the treatment.
						dimmed={litLabel >= 0 && !lit}
						focus={focus}
						registerRef={labelSetters[index]}
						onSelect={() => onSelect(index)}
					/>
				);
			})}
		</span>
	);
}