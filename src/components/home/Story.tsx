import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Smile } from 'pixelarticons/react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { timeline } from '@/content/home';
import { TimelineBackdrop } from './TimelineBackdrop';

/** How much page scroll each era holds while the section stays pinned, in svh. */
const STEP_SVH = 60;

/** Placeholder copy under each era's title until the real per-era text is written. */
const ERA_BODY_PLACEHOLDER =
	'这里暂时是一段占位正文，用来确认当前时期在版式里的呈现效果；正式的文字内容稍后补充。';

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
 * The story section takes over the page scroll: the panel stays pinned for as long as the years
 * need, and progress through that scroll run picks the era on show. Only the active era is shown:
 * its year rolls over, its title and body settle in, and its screenshots come forward on the right.
 */
export function Story() {
	const [active, setActive] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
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

			const progress = Math.min(Math.max(-rect.top / total, 0), 0.9999);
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

	return (
		<section id="story" className="relative">
			<div
				ref={runRef}
				style={{ height: `calc(100svh + ${count * STEP_SVH}svh)` } as CSSProperties}
			>
				<div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
					<div className="relative mx-auto w-full max-w-[1200px] px-5">
						<SectionTitle
							align="center"
							className="mb-12 xl:mb-16"
							prefixIcon={Smile}
							prefixIconEndColor="#ffd400"
							delay={200}
						>
							一路走来
						</SectionTitle>

						<div className="grid gap-14 xl:grid-cols-12 xl:items-center xl:gap-10">
							<div className="xl:col-span-6">
								<p className="text-[clamp(3.5rem,7vw,5.5rem)] font-semibold leading-none tracking-[-0.03em] text-ink">
									<RollingYear year={entry.year} direction={direction} />
								</p>

								<div key={active} className="story-era-copy mt-5 flex flex-col gap-3">
									<p className="text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
										{entry.title}
									</p>
									<p className="max-w-md text-base leading-relaxed text-ink-faint sm:text-lg">
										{ERA_BODY_PLACEHOLDER}
									</p>
								</div>
							</div>

							<div className="relative hidden xl:col-span-6 xl:block">
								<div className="relative aspect-[4/3] w-full">
									<TimelineBackdrop entries={timeline} active={active} />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}