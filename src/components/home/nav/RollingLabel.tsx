import { useState } from 'react';

type RollingLabelProps = {
	/** Label the chip shows now. */
	label: string;
	/** Position of the label in the nav order, which decides which way the roll travels. */
	index: number;
};

type RollState = {
	current: string;
	/** Nav position of `current`, so the next change knows its direction. */
	index: number;
	previous: string;
	/** Bumped on every change so the live and ghost spans remount and replay their animation. */
	seq: number;
	direction: 1 | -1;
};

/**
 * Blurred vertical roll between labels, the year-digit motion from the archived story: the new
 * label rises into place while the old one leaves, both softening at the chip's edges. Moving
 * forward through the nav rolls content up; moving back rolls it down.
 */
export function RollingLabel({ label, index }: RollingLabelProps) {
	const [state, setState] = useState<RollState>({
		current: label,
		index,
		previous: label,
		seq: 0,
		direction: 1
	});

	if (state.current !== label) {
		setState({
			current: label,
			index,
			previous: state.current,
			seq: state.seq + 1,
			direction: index >= state.index ? 1 : -1
		});
	}

	const rolling = state.previous !== state.current;

	return (
		<span
			data-dir={state.direction === 1 ? 'down' : 'up'}
			data-roll={rolling ? 'true' : 'false'}
			className="nav-roll"
		>
			{rolling ? (
				<span key={`${state.seq}-ghost`} aria-hidden="true" className="nav-roll-ghost">
					{state.previous}
				</span>
			) : null}
			<span key={rolling ? `${state.seq}-live` : 'live'} className="nav-roll-live">
				{state.current}
			</span>
		</span>
	);
}
