import type { SVGProps } from 'react';

/**
 * The logo's three yellows, read top to bottom. The lune takes the top one, the tide bars the
 * middle, and the base the low one, so the ramp stays visible.
 */
const TOP = '#ffe816';
const MID = '#ffcf1e';
const LOW = '#ffb526';

/**
 * The Seatide moon as a 20×20 pixel mark: the lune opening up-left, as in the logo, with the
 * logo's three horizontal tide slots subtracted from the moon. The bars are never painted
 * themselves, only removed, so nothing shows outside the lune and the moon reads as four bands.
 * The three flat yellows stand in for the logo's smooth gradient, which a pixel icon cannot hold,
 * and they keep the mark crisp at a heading icon's size.
 *
 * The grid, one cell per pixel (t = TOP, m = MID, b = LOW; the blank rows are the three slots):
 *
 * ..........t.........
 * ...........ttt......
 * ............ttt.....
 * ............tttt....
 * .............tttt...
 * .............tttt...
 * .............ttttt..
 * .............ttttt..
 * .............ttttt..
 * .............ttttt..
 * ....................
 * ............mmmmmm..
 * ....................
 * ...........mmmmmmm..
 * ....................
 * .........bbbbbbbb...
 * ........bbbbbbbb....
 * ..bbbbbbbbbbbbb.....
 * ....bbbbbbbbb.......
 * .......bbbb.........
 */
export function SeatideMoonIcon(props: SVGProps<SVGSVGElement>) {
	return (
		<svg viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true" {...props}>
			<path
				fill={TOP}
				d="M10 0h1v1h-1zM11 1h3v1h-3zM12 2h3v1h-3zM12 3h4v1h-4zM13 4h4v1h-4zM13 5h4v1h-4zM13 6h5v1h-5zM13 7h5v1h-5zM13 8h5v1h-5zM13 9h5v1h-5z"
			/>
			<path fill={MID} d="M12 11h6v1h-6zM11 13h7v1h-7z" />
			<path
				fill={LOW}
				d="M9 15h8v1h-8zM8 16h8v1h-8zM2 17h13v1h-13zM4 18h9v1h-9zM7 19h4v1h-4z"
			/>
		</svg>
	);
}
