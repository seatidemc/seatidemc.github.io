import type { CSSProperties } from 'react';
import type { TimelineEntry } from '@/content/home';

/** A tile's cell in the twelve-column, nine-row backdrop grid. */
type Slot = {
	/** Zero-based column and row the tile starts on. */
	col: number;
	row: number;
	colSpan: number;
	rowSpan: number;
	/** Pixels the tile sits out of its cell, so the wall reads as hung rather than tiled. */
	nudgeX: number;
	nudgeY: number;
	/** Degrees the tile hangs off the grid, like a print pinned by hand. */
	rotate: number;
	/** Paint order inside the wall; the featured print can sit above its neighbours. */
	z?: number;
	/** How the print fills its cell; `square` gives a square map its own 1:1 frame. */
	fit?: 'cover' | 'square';
};

/** Timeline timings the stylesheet reads, in milliseconds. */
type TileStyle = CSSProperties & {
	'--tile-enter-delay': string;
	'--tile-exit-delay': string;
};

/**
 * Compositions by image count. Tiles keep a proportion close to the screenshots themselves, and
 * their cells sit on one grid while the nudges break its rows and columns apart.
 */
const LAYOUTS: Record<number, Slot[]> = {
	// One screenshot becomes the room itself: a single pane stretched over the whole section.
	1: [{ col: 0, row: 0, colSpan: 12, rowSpan: 9, nudgeX: 0, nudgeY: 0, rotate: 0 }],
	// Three large prints woven together; the lowest one sits over the seam of the other two.
	3: [
		{ col: 0, row: 0, colSpan: 7, rowSpan: 8, nudgeX: -26, nudgeY: -12, rotate: -2.4 },
		{ col: 5, row: 0, colSpan: 7, rowSpan: 8, nudgeX: 26, nudgeY: 6, rotate: 2 },
		{ col: 2, row: 3, colSpan: 8, rowSpan: 6, nudgeX: -10, nudgeY: 16, rotate: -1.6 }
	],
	// Four prints cover the whole section; the square map is the tall centrepiece on top.
	4: [
		{ col: 0, row: 0, colSpan: 7, rowSpan: 5, nudgeX: -30, nudgeY: -16, rotate: -2.4, z: 1 },
		{ col: 6, row: 0, colSpan: 6, rowSpan: 5, nudgeX: 30, nudgeY: 10, rotate: 2.2, z: 2 },
		{ col: 3, row: 0, colSpan: 6, rowSpan: 9, nudgeX: -6, nudgeY: 4, rotate: -1.4, z: 4, fit: 'square' },
		{ col: 0, row: 4, colSpan: 12, rowSpan: 5, nudgeX: 4, nudgeY: 12, rotate: 0.8, z: 3 }
	],
	// Six prints fill two overlapping rows from edge to edge.
	6: [
		{ col: 0, row: 0, colSpan: 5, rowSpan: 5, nudgeX: -22, nudgeY: -14, rotate: -2.2 },
		{ col: 3, row: 0, colSpan: 5, rowSpan: 5, nudgeX: 6, nudgeY: 10, rotate: 1.6 },
		{ col: 7, row: 0, colSpan: 5, rowSpan: 5, nudgeX: 22, nudgeY: -8, rotate: -1.4 },
		{ col: 0, row: 4, colSpan: 5, rowSpan: 5, nudgeX: 16, nudgeY: 16, rotate: 1.8 },
		{ col: 3, row: 4, colSpan: 5, rowSpan: 5, nudgeX: -8, nudgeY: -10, rotate: -1.6 },
		{ col: 7, row: 4, colSpan: 5, rowSpan: 5, nudgeX: 20, nudgeY: 12, rotate: 2.2 }
	]
};

/** Even fallback if an era ever carries an image count no composition was drawn for. */
function fallbackLayout(count: number): Slot[] {
	return Array.from({ length: count }, (_, index) => ({
		col: (index % 3) * 4,
		row: Math.floor(index / 3) * 3,
		colSpan: 4,
		rowSpan: 3,
		nudgeX: index % 2 === 0 ? 4 : -4,
		nudgeY: index % 2 === 0 ? 4 : -4,
		rotate: index % 2 === 0 ? -1 : 1
	}));
}

const slotFor = (count: number, index: number) => (LAYOUTS[count] ?? fallbackLayout(count))[index];

type TimelineBackdropProps = {
	entries: TimelineEntry[];
	/** Index of the entry whose card the pointer is over, or null when the timeline rests. */
	active: number | null;
};

/**
 * The wallpaper of the story section. Each era keeps its screenshots mounted but hidden; hovering
 * its card brings that wall forward while the previous one falls away. Keeping the images mounted
 * means the first hover never waits on the network. The reveal itself lives in `global.css`, so it
 * is one plain transition per tile rather than a tree of animated components.
 */
export function TimelineBackdrop({ entries, active }: TimelineBackdropProps) {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 isolate hidden overflow-hidden xl:block"
			style={{
				maskImage:
					'linear-gradient(to bottom, rgb(0 0 0 / 0) 0%, rgb(0 0 0 / 0.35) 7%, #000 17%, #000 83%, rgb(0 0 0 / 0.35) 93%, rgb(0 0 0 / 0) 100%)',
				WebkitMaskImage:
					'linear-gradient(to bottom, rgb(0 0 0 / 0) 0%, rgb(0 0 0 / 0.35) 7%, #000 17%, #000 83%, rgb(0 0 0 / 0.35) 93%, rgb(0 0 0 / 0) 100%)'
			}}
		>
			{entries.map((entry, groupIndex) => {
				const images = entry.images ?? [];
				if (images.length === 0) return null;

				const shown = active === groupIndex;

				return (
					<div
						key={entry.year}
						data-shown={shown ? 'true' : 'false'}
						style={{ zIndex: shown ? 2 : 1 }}
						className="timeline-wall absolute inset-0 grid grid-cols-12 grid-rows-9 gap-[clamp(10px,0.9vw,16px)]"
					>
						{images.map((src, index) => {
							const slot = slotFor(images.length, index);

							return (
								<div
									key={src}
									style={{
										gridColumn: `${slot.col + 1} / span ${slot.colSpan}`,
										gridRow: `${slot.row + 1} / span ${slot.rowSpan}`,
										transform: `translate3d(${slot.nudgeX}px, ${slot.nudgeY}px, 0) rotate(${slot.rotate}deg)`,
										zIndex: slot.z ?? index + 1
									}}
									className={
										slot.fit === 'square' ? 'flex items-end justify-center' : undefined
									}
								>
									<div
										className={[
											'timeline-tile relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] shadow-[0_24px_60px_-28px_rgb(0_0_0/0.85)]',
											// The square stops where the mask's top fade ends (17%), so its title
											// sits in full opacity instead of being wiped out by the section edge.
											slot.fit === 'square' ? 'aspect-square h-[83%]' : 'h-full w-full'
										].join(' ')}
										style={
											{
												// The lead-in lets the outgoing era clear before the next one lands.
												'--tile-enter-delay': `${150 + index * 52}ms`,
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

			{/* Settle the wall's far edges into the page so it has no hard seam. */}
			<div className="absolute inset-0 z-10 bg-[radial-gradient(120%_105%_at_50%_46%,rgb(11_16_21/0.14)_0%,rgb(11_16_21/0.4)_58%,rgb(11_16_21/0.84)_100%)]" />
		</div>
	);
}