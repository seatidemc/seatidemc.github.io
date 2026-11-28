import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { TimelineEntry } from './timeline';

type PrintPlace = {
	x: number;
	y: number;
	width: number;
	tilt: number;
	ratio: string;
};

const WIDE: PrintPlace[][] = [
	[{ x: 61, y: 50, width: 40, tilt: -3, ratio: '3 / 2' }],
	[
		{ x: 31, y: 32, width: 31, tilt: -6.5, ratio: '3 / 2' },
		{ x: 54, y: 24, width: 28, tilt: 4.5, ratio: '16 / 9' },
		{ x: 76, y: 38, width: 29, tilt: 8, ratio: '3 / 2' },
		{ x: 25, y: 68, width: 28, tilt: 5, ratio: '16 / 9' },
		{ x: 50, y: 68, width: 31, tilt: -4, ratio: '3 / 2' },
		{ x: 75, y: 60, width: 27, tilt: -7.5, ratio: '3 / 2' }
	],
	[
		{ x: 26, y: 26, width: 40, tilt: -2, ratio: '2.4' },
		{ x: 52, y: 32, width: 44, tilt: 3, ratio: '2.4' },
		{ x: 77, y: 25, width: 39, tilt: 1.5, ratio: '2.4' },
		{ x: 38, y: 71, width: 43, tilt: 2.5, ratio: '2.4' },
		{ x: 66, y: 66, width: 41, tilt: -3.5, ratio: '2.4' }
	],
	[
		{ x: 27, y: 34, width: 24, tilt: -6, ratio: '1 / 1' },
		{ x: 49, y: 27, width: 27, tilt: 3, ratio: '3 / 2' },
		{ x: 70, y: 50, width: 25, tilt: -3, ratio: '3 / 2' },
		{ x: 47, y: 70, width: 26, tilt: 6, ratio: '3 / 2' }
	]
];

const COMPACT: PrintPlace[][] = [
	[{ x: 55, y: 46, width: 68, tilt: -3, ratio: '3 / 2' }],
	[
		{ x: 29, y: 23, width: 53, tilt: -7, ratio: '3 / 2' },
		{ x: 72, y: 30, width: 50, tilt: 5, ratio: '16 / 9' },
		{ x: 34, y: 51, width: 55, tilt: 4, ratio: '3 / 2' },
		{ x: 70, y: 55, width: 48, tilt: -6, ratio: '3 / 2' },
		{ x: 30, y: 79, width: 48, tilt: 6, ratio: '16 / 9' },
		{ x: 71, y: 81, width: 51, tilt: -4, ratio: '3 / 2' }
	],
	[
		{ x: 40, y: 12, width: 64, tilt: 2, ratio: '2.4' },
		{ x: 58, y: 31, width: 68, tilt: -3, ratio: '2.4' },
		{ x: 42, y: 50, width: 64, tilt: 3, ratio: '2.4' },
		{ x: 58, y: 69, width: 66, tilt: -2, ratio: '2.4' },
		{ x: 42, y: 88, width: 62, tilt: 2, ratio: '2.4' }
	],
	[
		{ x: 30, y: 27, width: 46, tilt: -6, ratio: '1 / 1' },
		{ x: 63, y: 23, width: 52, tilt: 4, ratio: '3 / 2' },
		{ x: 34, y: 57, width: 52, tilt: 5, ratio: '3 / 2' },
		{ x: 66, y: 71, width: 48, tilt: -4, ratio: '3 / 2' }
	]
];

function fallbackPlace(index: number): PrintPlace {
	return {
		x: 26 + (index % 3) * 24,
		y: 26 + Math.floor(index / 3) * 26,
		width: 28,
		tilt: ((index * 7) % 11) - 5,
		ratio: '3 / 2'
	};
}

type PrintStyle = CSSProperties & {
	'--print-x': string;
	'--print-y': string;
	'--print-width': string;
	'--print-ratio': string;
	'--print-tilt': string;
	'--print-in-delay': string;
	'--print-out-delay': string;
};

function useCompactStage() {
	const [compact, setCompact] = useState(
		() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
	);

	useEffect(() => {
		const query = window.matchMedia('(max-width: 767px)');
		const update = () => setCompact(query.matches);
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	}, []);

	return compact;
}

type TimelineBackdropProps = {
	entries: TimelineEntry[];
	active: number | null;
};

export function TimelineBackdrop({ entries, active }: TimelineBackdropProps) {
	const compact = useCompactStage();
	const layouts = compact ? COMPACT : WIDE;

	return (
		<div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate overflow-hidden">
			{entries.map((entry, groupIndex) => {
				const images = entry.images ?? [];
				if (images.length === 0) return null;

				const shown = active === groupIndex;
				const places = layouts[groupIndex] ?? [];

				return (
					<div
						key={entry.year}
						data-shown={shown ? 'true' : 'false'}
						style={{ zIndex: shown ? 2 : 1 }}
						className="story-collage"
					>
						{images.map((src, index) => {
							const place = places[index] ?? fallbackPlace(index);

							return (
								<div
									key={src}
									className="story-print-slot"
									style={
										{
											zIndex: index + 1,
											'--print-x': `${place.x}%`,
											'--print-y': `${place.y}%`,
											'--print-width': `${place.width}%`,
											'--print-ratio': place.ratio,
											'--print-tilt': `${place.tilt}deg`,
											'--print-in-delay': `${140 + index * 55}ms`,
											'--print-out-delay': `${(images.length - 1 - index) * 12}ms`
										} as PrintStyle
									}
								>
									<div className="story-print">
										<span className="story-print-frame">
											<img
												src={src}
												alt=""
												loading="lazy"
												decoding="async"
												fetchPriority="low"
											/>
										</span>
									</div>
								</div>
							);
						})}
					</div>
				);
			})}
		</div>
	);
}