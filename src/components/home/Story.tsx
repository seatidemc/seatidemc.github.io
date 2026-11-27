import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Flag } from 'pixelarticons/react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { timeline } from '@/content/home';
import { TimelineBackdrop } from './TimelineBackdrop';

/** How much page scroll each era holds while the section stays pinned, in svh. */
const STEP_SVH = 60;

/**
 * The pinned panel's lead-in, in svh. The section title owns the panel for this stretch: it holds
 * for a moment, then types itself away in reverse, handing the panel over to the eras.
 */
const LEAD_SVH = 55;

/** Share of the lead the title holds whole before the reverse typing starts. */
const EXIT_HOLD = 0.2;

const STORY_TITLE = '开服历程';

/** The year is the only display-size line; the era copy below it sits at reading size. */
const ERA_HEADING_CLASS =
	'text-[clamp(3rem,6vw,4.75rem)] font-semibold leading-none tracking-[-0.02em]';

type RollingYearProps = {
	year: string;
	/** -1 when scrolling back through the eras, 1 when moving forward. */
	direction: 1 | -1;
};

/**
 * The era year with an odometer feel. Only the characters that actually change roll: the new digit
 * slides in from the side the scroll is heading while the old one leaves the other way, both
 * blurred as they move. Unchanged digits hold perfectly still.
 */
function RollingYear({ year, direction }: RollingYearProps) {
	const [state, setState] = useState({ current: year, previous: year, seq: 0 });

	// Adjust state during render so the outgoing digits exist on the very first frame of a change.
	if (state.current !== year) {
		setState({ current: year, previous: state.current, seq: state.seq + 1 });
	}

	const current = state.current.split('');
	const previous = state.previous.split('');

	return (
		<span data-dir={direction === 1 ? 'down' : 'up'} className="story-year inline-flex">
			{current.map((char, index) => {
				const rolled = previous[index] !== char;

				return (
					<span
						// Remounting a rolled digit replays its CSS animation for the new pair.
						key={rolled ? `${state.seq}-${index}` : index}
						className="year-digit"
						data-roll={rolled ? 'true' : 'false'}
					>
						{rolled ? (
							<span aria-hidden="true" className="year-digit-ghost">
								{previous[index] ?? ''}
							</span>
						) : null}
						<span className="year-digit-live">{char}</span>
					</span>
				);
			})}
		</span>
	);
}

/**
 * The story section takes over the page scroll. Its pinned panel opens with the section title:
 * once the title has typed itself in, continued scrolling types it back out, and the panel hands
 * over to the eras. From there the scroll run picks the era on show: its year rolls over and its
 * copy settles in over the era's screenshots, which fill the panel edge to edge.
 */
export function Story() {
	const [active, setActive] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
	const [lead, setLead] = useState(0);
	const [titleDone, setTitleDone] = useState(false);
	const activeRef = useRef(0);
	const runRef = useRef<HTMLDivElement>(null);
	const count = timeline.length;
	const entry = timeline[active];

	useEffect(() => {
		let raf = 0;

		const pick = () => {
			raf = 0;
			const run = runRef.current;
			if (!run) return;

			const rect = run.getBoundingClientRect();
			const total = rect.height - window.innerHeight;
			if (total <= 0) return;

			const offset = Math.min(Math.max(-rect.top, 0), total);
			const leadPx = (LEAD_SVH / 100) * window.innerHeight;

			// Snapped to a thousandth: fine enough for the reverse typing, and spares re-renders.
			const nextLead = Math.min(offset / leadPx, 1);
			const snappedLead = Math.round(nextLead * 1000) / 1000;
			setLead((prev) => (prev === snappedLead ? prev : snappedLead));

			const eraTotal = Math.max(total - leadPx, 1);
			const progress = Math.min(Math.max((offset - leadPx) / eraTotal, 0), 0.9999);
			const next = Math.min(count - 1, Math.floor(progress * count));

			if (next !== activeRef.current) {
				setDirection(next > activeRef.current ? 1 : -1);
				activeRef.current = next;
				setActive(next);
			}
		};

		const schedule = () => {
			if (raf) return;
			raf = requestAnimationFrame(pick);
		};

		pick();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (raf) cancelAnimationFrame(raf);
		};
	}, [count]);

	/** The title holds whole for the first stretch of the lead, then types back to empty. */
	const exitProgress = titleDone
		? Math.min(Math.max((lead - EXIT_HOLD) / (1 - EXIT_HOLD), 0), 1)
		: 0;
	/** The eras take over the moment the last character of the title has been typed away. */
	const erasShown =
		titleDone && Math.ceil(exitProgress * STORY_TITLE.length) >= STORY_TITLE.length;

	return (
		<section id="story" className="relative">
			<div
				ref={runRef}
				style={{ height: `calc(100svh + ${LEAD_SVH + count * STEP_SVH}svh)` } as CSSProperties}
			>
				<div className="sticky top-0 h-svh overflow-hidden">
					{/* The era screenshots run edge to edge behind the copy once the title has gone. */}
					<div className="story-wall absolute inset-0" data-shown={erasShown ? 'true' : 'false'}>
						<TimelineBackdrop entries={timeline} active={active} />

						<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(7_10_14/0.9)_0%,rgb(7_10_14/0.72)_45%,rgb(7_10_14/0.58)_100%)] sm:bg-[linear-gradient(90deg,rgb(7_10_14/0.94)_0%,rgb(7_10_14/0.8)_30%,rgb(7_10_14/0.34)_62%,rgb(7_10_14/0.1)_100%)]" />
						<div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,rgb(11_16_21/0.9),transparent)]" />
						<div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,rgb(11_16_21/0.9),transparent)]" />
					</div>

					{/* The section title owns the panel until it has typed itself away. */}
					<div
						className="story-title-phase absolute inset-0 flex items-center justify-center px-5"
						data-shown={erasShown ? 'false' : 'true'}
					>
						<SectionTitle
							align="center"
							prefixIcon={Flag}
							prefixIconEndColor="#ffd400"
							delay={200}
							exitProgress={exitProgress}
							onDone={() => setTitleDone(true)}
						>
							{STORY_TITLE}
						</SectionTitle>
					</div>

					{/* Once the title is gone, the eras take the panel and the copy floats on the wall. */}
					<div
						className="story-era-phase relative flex h-full w-full items-center"
						data-shown={erasShown ? 'true' : 'false'}
					>
						<div className="grid w-full grid-cols-1 px-5 sm:px-8 lg:px-14">
							<div className="max-w-[min(34rem,100%)]">
								<p className={`${ERA_HEADING_CLASS} text-ink`}>
									<RollingYear year={entry.year} direction={direction} />
								</p>

								<div key={active} className="story-era-copy mt-5">
									<p className="max-w-md text-base leading-relaxed text-ink-faint sm:text-lg">
										<strong className="font-semibold">{entry.title}</strong> {entry.body}
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}