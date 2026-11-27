import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { Flag } from 'pixelarticons/react';
import { useInView } from '@/components/motion/useInView';
import { TitleIcon } from '@/components/ui/SectionTitle';
import { timeline } from '@/content/home';
import type { TimelineEntry } from '@/content/home';
import { TimelineBackdrop } from './TimelineBackdrop';

/** How much page scroll each era holds while the section stays pinned, in svh. */
const STEP_SVH = 60;

/**
 * The pinned panel's lead-in, in svh. The header owns the panel for this stretch: it holds while
 * the lead scrolls by, then a downward scroll triggers its label to type itself away in reverse,
 * handing the panel over to the eras. Scrolling back up triggers it to type itself in again.
 */
const LEAD_SVH = 55;

/**
 * Share of the lead scrolled before the label starts typing back out. The scroll only trips the
 * trigger; the typing itself then runs on its own clock.
 */
const EXIT_TRIGGER = 0.2;

/** Share of the lead scrolled back up before the label types itself in again. */
const REWIND_TRIGGER = 0.1;

const STORY_TITLE = '开服历程';

/** Milliseconds between the characters as the header label types itself out. */
const TITLE_TYPE_STEP = 45;

/** Milliseconds between the characters as the earliest year types itself in. */
const YEAR_TYPE_STEP = 120;

/** Pause after the label has gone before the earliest year starts typing. */
const YEAR_TYPE_DELAY = 180;

/** Milliseconds between the characters as the era's dialogue types itself out. */
const DIALOGUE_TYPE_STEP = 22;

/** Pause after an era takes the panel before its dialogue starts typing. */
const DIALOGUE_TYPE_DELAY = 200;

/**
 * The header's run. `idle` waits for the panel to scroll into view; `typing` fills the label in;
 * `whole` waits for a downward scroll; `exiting` types the label away on its own clock; `year`
 * shows the eras with the year in the label's place.
 */
type HeaderStage = 'idle' | 'typing' | 'whole' | 'exiting' | 'year';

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

type TypedYearProps = {
	year: string;
	/** Called once the year has finished typing (immediately for reduced-motion users). */
	onDone: () => void;
};

/**
 * The earliest year, typed out one character at a time as the panel hands over to the eras. Only
 * this first year types; every year after it rolls like the odometer.
 */
function TypedYear({ year, onDone }: TypedYearProps) {
	const reduced = useReducedMotion();
	const [count, setCount] = useState(0);
	const doneRef = useRef(false);

	useEffect(() => {
		if (reduced) {
			setCount(year.length);
			return;
		}

		setCount(0);
		let typed = 0;
		let interval = 0;
		const start = window.setTimeout(() => {
			interval = window.setInterval(() => {
				typed += 1;
				setCount(typed);
				if (typed >= year.length) window.clearInterval(interval);
			}, YEAR_TYPE_STEP);
		}, YEAR_TYPE_DELAY);
		return () => {
			window.clearTimeout(start);
			window.clearInterval(interval);
		};
	}, [year, reduced]);

	useEffect(() => {
		if (doneRef.current || count < year.length) return;
		doneRef.current = true;
		onDone();
	}, [count, year.length, onDone]);

	return <span className="story-year inline-flex">{year.slice(0, count)}</span>;
}

type StoryDialogueProps = {
	entry: TimelineEntry;
	/** Whether the eras own the panel; the dialogue only types while they do. */
	play: boolean;
};

/**
 * The era's copy as an NPC dialogue: the title leads in the brighter ink, the rest follows, and
 * the whole line types itself out when the era takes the panel. The full line sits invisibly in
 * the layout so the box keeps its size while the text fills in, and reduced-motion users get it
 * whole at once.
 */
function StoryDialogue({ entry, play }: StoryDialogueProps) {
	const reduced = useReducedMotion();
	const text = `${entry.title} ${entry.body}`;
	const [count, setCount] = useState(0);

	useEffect(() => {
		if (!play) return;

		if (reduced) {
			setCount(text.length);
			return;
		}

		setCount(0);
		let typed = 0;
		let interval = 0;
		const start = window.setTimeout(() => {
			interval = window.setInterval(() => {
				typed += 1;
				setCount(typed);
				if (typed >= text.length) window.clearInterval(interval);
			}, DIALOGUE_TYPE_STEP);
		}, DIALOGUE_TYPE_DELAY);
		return () => {
			window.clearTimeout(start);
			window.clearInterval(interval);
		};
	}, [play, text, reduced]);

	const titleShown = text.slice(0, Math.min(count, entry.title.length));
	const restShown = count > entry.title.length ? text.slice(entry.title.length, count) : '';

	return (
		<p className="font-minecraft-sc relative text-[1.5rem] leading-[1.6] text-ink-soft sm:text-[2rem]">
			<span className="sr-only">{text}</span>
			<span className="invisible" aria-hidden="true">
				{text}
			</span>
			<span className="absolute inset-0" aria-hidden="true">
				<strong className="font-normal text-ink">{titleShown}</strong>
				{restShown}
			</span>
		</p>
	);
}

/**
 * The story section takes over the page scroll. Its pinned panel opens with the label and icon in
 * the top-left corner: once the label has typed itself in, a downward scroll triggers it to type
 * itself back out from the end while the icon stays, and the earliest year types itself in just
 * past that icon. From there the scroll run picks the era on show: its year rolls over in place
 * while its copy types itself out in an NPC dialogue box along the bottom of the panel. The
 * scroll only trips the typing; the typing itself runs on its own clock.
 */
export function Story() {
	const reduced = useReducedMotion();
	const { ref: titleRef, inView: titleInView } = useInView<HTMLHeadingElement>();
	const [stage, setStage] = useState<HeaderStage>('idle');
	const [titleCount, setTitleCount] = useState(0);
	const [typedEra, setTypedEra] = useState<number | null>(null);
	const [active, setActive] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
	const activeRef = useRef(0);
	const runRef = useRef<HTMLDivElement>(null);
	/** Characters of the label on show; a ref so the typing intervals read it without re-running. */
	const titleCountRef = useRef(0);
	/** Lead progress last seen by the scroll listener, for spotting trigger crossings. */
	const leadRef = useRef(0);
	/** The stage last committed, readable from the scroll listener. */
	const stageRef = useRef<HeaderStage>('idle');
	const count = timeline.length;
	const entry = timeline[active];

	useEffect(() => {
		stageRef.current = stage;
	}, [stage]);

	const setTitleVisible = useCallback((next: number) => {
		titleCountRef.current = next;
		setTitleCount(next);
	}, []);

	/** The label types itself in once the panel scrolls into view, and again after a rewind. */
	useEffect(() => {
		if (stage !== 'typing') return;

		if (reduced) {
			setTitleVisible(STORY_TITLE.length);
			setStage('whole');
			return;
		}

		let interval = 0;
		const start = window.setTimeout(() => {
			interval = window.setInterval(() => {
				const next = Math.min(titleCountRef.current + 1, STORY_TITLE.length);
				setTitleVisible(next);
				if (next >= STORY_TITLE.length) {
					window.clearInterval(interval);
					setStage('whole');
				}
			}, TITLE_TYPE_STEP);
		}, 200);
		return () => {
			window.clearTimeout(start);
			window.clearInterval(interval);
		};
	}, [reduced, setTitleVisible, stage]);

	/** A trip of the exit trigger sets the label typing away on its own clock. */
	useEffect(() => {
		if (stage !== 'exiting') return;

		if (reduced) {
			setTitleVisible(0);
			setStage('year');
			return;
		}

		const interval = window.setInterval(() => {
			const next = Math.max(titleCountRef.current - 1, 0);
			setTitleVisible(next);
			if (next <= 0) {
				window.clearInterval(interval);
				setStage('year');
			}
		}, TITLE_TYPE_STEP);
		return () => window.clearInterval(interval);
	}, [reduced, setTitleVisible, stage]);

	// The panel comes into view long before it pins; the typewriter starts with that first sight.
	useEffect(() => {
		if (stage === 'idle' && titleInView) setStage('typing');
	}, [stage, titleInView]);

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
			const nextLead = Math.min(offset / leadPx, 1);
			const previousLead = leadRef.current;
			leadRef.current = nextLead;

			// Scroll only trips the typing: moving down past the trigger starts the label typing
			// away, moving back up past the rewind starts it typing in.
			if (
				previousLead < EXIT_TRIGGER &&
				nextLead >= EXIT_TRIGGER &&
				stageRef.current === 'whole'
			) {
				setStage('exiting');
			} else if (
				previousLead >= REWIND_TRIGGER &&
				nextLead < REWIND_TRIGGER &&
				(stageRef.current === 'exiting' || stageRef.current === 'year')
			) {
				setStage('typing');
			}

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

	// Loaded or scrolled straight past the trigger: let the label type away as soon as it is whole.
	useEffect(() => {
		if (stage === 'whole' && leadRef.current >= EXIT_TRIGGER) setStage('exiting');
	}, [stage]);

	/** The eras take the panel the moment the last character of the label has been typed away. */
	const erasShown = stage === 'year';
	/** The icon settles on its colour once the label has finished typing in. */
	const titleTyped = stage === 'whole' || stage === 'exiting' || stage === 'year';

	// The earliest year types in each time the panel comes back from the label.
	useEffect(() => {
		if (stage !== 'year') setTypedEra(null);
	}, [stage]);

	const firstYearTyping = erasShown && active === 0 && typedEra === null;

	return (
		<section id="story" className="relative">
			<div
				ref={runRef}
				style={{ height: `calc(100svh + ${LEAD_SVH + count * STEP_SVH}svh)` } as CSSProperties}
			>
				<div className="sticky top-0 h-svh overflow-hidden">
					{/* The era screenshots run edge to edge behind the copy once the label has gone. */}
					<div className="story-wall absolute inset-0" data-shown={erasShown ? 'true' : 'false'}>
						<TimelineBackdrop entries={timeline} active={active} />

						<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(7_10_14/0.96)_0%,rgb(7_10_14/0.86)_45%,rgb(7_10_14/0.76)_100%)] sm:bg-[linear-gradient(90deg,rgb(7_10_14/0.98)_0%,rgb(7_10_14/0.9)_30%,rgb(7_10_14/0.62)_62%,rgb(7_10_14/0.36)_100%)]" />
						<div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,rgb(11_16_21/0.9),transparent)]" />
						<div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,rgb(11_16_21/0.9),transparent)]" />
					</div>

					{/*
					 * The section header holds the top-left corner for the whole run. Its label types
					 * itself in, then a scroll trips it typing away from the end, leaving the icon
					 * behind for the era year to take the label's place.
					 */}
					<h2
						ref={titleRef}
						className="story-header font-minecraft-sc absolute inset-x-0 top-0 z-10 px-5 pt-24 text-[2rem] leading-[1.1] text-ink sm:px-8 sm:pt-28 sm:text-[4rem] lg:px-14"
					>
						<span className="sr-only">{erasShown ? entry.year : STORY_TITLE}</span>
						<span aria-hidden="true">
							<TitleIcon
								Icon={Flag}
								endColor="#ffd400"
								typed={titleTyped}
								className="mr-[0.25em]"
							/>
							{erasShown ? (
								firstYearTyping ? (
									<TypedYear year={entry.year} onDone={() => setTypedEra(active)} />
								) : (
									<RollingYear year={entry.year} direction={direction} />
								)
							) : (
								STORY_TITLE.slice(0, titleCount)
							)}
						</span>
					</h2>

					{/* Once the label is gone, the era's dialogue sits in an NPC box along the bottom. */}
					<div
						aria-hidden={erasShown ? undefined : true}
						className="story-era-phase relative flex h-full w-full items-end"
						data-shown={erasShown ? 'true' : 'false'}
					>
						<div className="w-full px-5 pb-10 sm:px-8 sm:pb-12 lg:px-14 lg:pb-16">
							<div className="npc-dialog mx-auto w-full max-w-[64rem]">
								<div className="relative z-10 p-5 sm:p-6">
									<StoryDialogue key={active} entry={entry} play={erasShown} />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}