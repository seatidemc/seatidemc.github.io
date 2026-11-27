import type { CSSProperties } from 'react';
import type { TimelineEntry } from '@/content/home';

/** A tile's cell in the twelve-column, six-row bento grid. */
type Cell = {
	col: number;
	row: number;
	colSpan: number;
	rowSpan: number;
};

/** Timeline timings the stylesheet reads, in milliseconds. */
type TileStyle = CSSProperties & {
	'--tile-enter-delay': string;
	'--tile-exit-delay': string;
};

/**
 * Regular bento compositions by image count. Every tile sits flush in its cell, so the grid stays
 * tidy and nothing overlaps.
 */
const LAYOUTS: Record<number, Cell[]> = {
	// A single screenshot fills the whole panel.
	1: [{ col: 0, row: 0, colSpan: 12, rowSpan: 6 }],
	// One large print beside two stacked ones.
	3: [
		{ col: 0, row: 0, colSpan: 7, rowSpan: 6 },
		{ col: 7, row: 0, colSpan: 5, rowSpan: 3 },
		{ col: 7, row: 3, colSpan: 5, rowSpan: 3 }
	],
	// A clean 2×2.
	4: [
		{ col: 0, row: 0, colSpan: 6, rowSpan: 3 },
		{ col: 6, row: 0, colSpan: 6, rowSpan: 3 },
		{ col: 0, row: 3, colSpan: 6, rowSpan: 3 },
		{ col: 6, row: 3, colSpan: 6, rowSpan: 3 }
	],
	// Three across, two down.
	6: [
		{ col: 0, row: 0, colSpan: 4, rowSpan: 3 },
		{ col: 4, row: 0, colSpan: 4, rowSpan: 3 },
		{ col: 8, row: 0, colSpan: 4, rowSpan: 3 },
		{ col: 0, row: 3, colSpan: 4, rowSpan: 3 },
		{ col: 4, row: 3, colSpan: 4, rowSpan: 3 },
		{ col: 8, row: 3, colSpan: 4, rowSpan: 3 }
	]
};

/** Even fallback if an era ever carries an image count no composition was drawn for. */
function fallbackLayout(count: number): Cell[] {
	return Array.from({ length: count }, (_, index) => ({
		col: (index % 3) * 4,
		row: Math.floor(index / 3) * 3,
		colSpan: 4,
		rowSpan: 3
	}));
}

const cellFor = (count: number, index: number) => (LAYOUTS[count] ?? fallbackLayout(count))[index];

type TimelineBackdropProps = {
	entries: TimelineEntry[];
	/** Index of the era the pointer is over, or null when the story list rests. */
	active: number | null;
};

/**
 * The panel beside the story list. Each era keeps its screenshots mounted but hidden; hovering its
 * line brings that bento grid forward while the previous one falls away. Keeping the images mounted
 * means the first hover never waits on the network. The reveal itself lives in `global.css`, so it
 * is one plain transition per tile.
 */
export function TimelineBackdrop({ entries, active }: TimelineBackdropProps) {
	return (
		<div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate overflow-hidden">
			{entries.map((entry, groupIndex) => {
				const images = entry.images ?? [];
				if (images.length === 0) return null;

				const shown = active === groupIndex;

				return (
					<div
						key={entry.year}
						data-shown={shown ? 'true' : 'false'}
						style={{ zIndex: shown ? 2 : 1 }}
						className="timeline-wall absolute inset-0 grid grid-cols-12 grid-rows-6 gap-[clamp(8px,0.7vw,14px)]"
					>
						{images.map((src, index) => {
							const cell = cellFor(images.length, index);

							return (
								<div
									key={src}
									style={{
										gridColumn: `${cell.col + 1} / span ${cell.colSpan}`,
										gridRow: `${cell.row + 1} / span ${cell.rowSpan}`,
										zIndex: index + 1
									}}
								>
									<div
										className="timeline-tile relative h-full w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] shadow-[0_24px_60px_-28px_rgb(0_0_0/0.85)]"
										style={
											{
												// The lead-in lets the outgoing era clear before the next one lands.
												'--tile-enter-delay': `${120 + index * 45}ms`,
												'--tile-exit-delay': `${(images.length - 1 - index) * 10}ms`
											} as TileStyle
										}
									>
										<img
											src={src}
											alt=""
											loading="lazy"
											decoding="async"
											fetchPriority="low"
											className="h-full w-full object-cover saturate-[0.92]"
										/>
										<span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(7_10_14/0.35),transparent_58%)]" />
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