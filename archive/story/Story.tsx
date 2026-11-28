import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { Flag } from 'pixelarticons/react';
import { useInView } from '@/components/motion/useInView';
import { TitleIcon } from '@/components/ui/SectionTitle';
import { timeline } from './timeline';
import type { TimelineEntry } from './timeline';
import { TimelineBackdrop } from './TimelineBackdrop';

const STEP_SVH = 60;

const LEAD_SVH = 55;

const EXIT_TRIGGER = 0.2;

const REWIND_TRIGGER = 0.1;

const STORY_TITLE = '开服历程';

const TITLE_TYPE_STEP = 45;

const YEAR_TYPE_STEP = 120;

const YEAR_TYPE_DELAY = 180;

const DIALOGUE_TYPE_STEP = 22;

const DIALOGUE_TYPE_DELAY = 200;

type HeaderStage = 'idle' | 'typing' | 'whole' | 'exiting' | 'year';

type RollingYearProps = {
	year: string;
	direction: 1 | -1;
};

function RollingYear({ year, direction }: RollingYearProps) {
	const [state, setState] = useState({ current: year, previous: year, seq: 0 });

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
	onDone: () => void;
};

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
	play: boolean;
};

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
	const titleCountRef = useRef(0);
	const leadRef = useRef(0);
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

	useEffect(() => {
		if (stage === 'whole' && leadRef.current >= EXIT_TRIGGER) setStage('exiting');
	}, [stage]);

	const erasShown = stage === 'year';
	const titleTyped = stage === 'whole' || stage === 'exiting' || stage === 'year';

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
					<div className="story-wall absolute inset-0" data-shown={erasShown ? 'true' : 'false'}>
						<TimelineBackdrop entries={timeline} active={active} />

						<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(7_10_14/0.65)_0%,rgb(7_10_14/0.3)_26%,rgb(7_10_14/0.08)_56%,transparent_76%)]" />
						<div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,rgb(11_16_21/0.9),transparent)]" />
						<div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,rgb(11_16_21/0.9),transparent)]" />
					</div>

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