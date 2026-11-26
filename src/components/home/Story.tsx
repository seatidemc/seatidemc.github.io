import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { Reveal } from '@/components/motion/Reveal';
import { Glass } from '@/components/ui/Glass';
import { timeline } from '@/content/home';
import type { TimelineEntry } from '@/content/home';
import { TimelineBackdrop } from './TimelineBackdrop';

/** How far the centered content sits from the viewport edges, so the rail can run full-bleed. */
const railBleed = { '--rail-bleed': 'max((100vw - 1600px) / 2, 0px)' } as CSSProperties;

/** A pronunciation aside recedes so the main clause keeps the lead. */
function TimelineText({ text }: { text: string }) {
	return text.split(/(（[^）]*）)/).map((part, index) =>
		part.startsWith('（') ? (
			<span key={index} className="text-ink-faint">
				{part}
			</span>
		) : (
			part
		)
	);
}

/** Milliseconds between the characters of a story as it types out. */
const TYPE_STEP = 30;

/**
 * The band above the timeline. At rest it shows the section heading on one compact line; once an
 * era is selected its story types out there in large white type, and the timeline slides down to
 * make room. Nothing marks the typing position, so the line settles as plain text; reduced-motion
 * users get it whole at once.
 */
function TimelineStatement({ entry }: { entry: TimelineEntry | null }) {
	const reduced = useReducedMotion();
	const text = entry?.body ?? '';
	const [count, setCount] = useState(0);

	useEffect(() => {
		if (!text) {
			setCount(0);
			return;
		}
		if (reduced) {
			setCount(text.length);
			return;
		}

		setCount(0);
		let typed = 0;
		const id = window.setInterval(() => {
			typed += 1;
			setCount(typed);
			if (typed >= text.length) window.clearInterval(id);
		}, TYPE_STEP);
		return () => window.clearInterval(id);
	}, [text, reduced]);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none mb-[clamp(2.5rem,5vw,4rem)] hidden px-4 xl:block"
		>
			<p className="relative mx-auto max-w-[52ch] text-center text-[clamp(1.6rem,2.9vw,2.8rem)] font-medium leading-[1.5] tracking-[-0.01em] text-white">
				{entry ? (
					<>
						{/* An invisible copy of the whole story holds the final height, so typing never
						    nudges the timeline as lines fill in. */}
						<span className="invisible">
							<TimelineText text={text} />
						</span>
						<span className="absolute inset-0">
							<TimelineText text={text.slice(0, count)} />
						</span>
					</>
				) : (
					'发展历程'
				)}
			</p>
		</div>
	);
}

export function Story() {
	const [active, setActive] = useState<number | null>(null);
	/** The clicked entry, if any: the wall comes forward, the rest recedes, and that era's story
	 * types out above the timeline. Clicking it again clears the selection. */
	const hasWall = active !== null;
	/** The selected era, whose story types out above the timeline. */
	const activeEntry = active === null ? null : timeline[active];

	const toggle = (index: number) => {
		setActive((current) => (current === index ? null : index));
	};

	const listRef = useRef<HTMLOListElement>(null);

	/** A click anywhere outside the timeline clears the selection. */
	useEffect(() => {
		if (active === null) return;
		const dismiss = (event: PointerEvent) => {
			const list = listRef.current;
			if (list && event.target instanceof Node && list.contains(event.target)) return;
			setActive(null);
		};
		document.addEventListener('pointerdown', dismiss);
		return () => document.removeEventListener('pointerdown', dismiss);
	}, [active]);

	return (
		<section id="story" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<TimelineBackdrop entries={timeline} active={active} />

			<div className="relative mx-auto w-full max-w-[1600px] px-5">
				<div className="relative" style={railBleed}>
					<TimelineStatement entry={activeEntry} />

					<ol ref={listRef} className="grid gap-y-8 xl:grid-cols-5 xl:gap-x-6 xl:gap-y-0">
						{timeline.map((entry, index) => {
							/* The dot is 6px wide, so every rail segment stops 10px from a dot's centre,
							   leaving a 4px ring of bare background around it. */
							const isActive = active === index;
							/* Selecting one card recedes the rest of the timeline, so the chosen card keeps the
							   lead while the wallpaper shows through the others. */
							const receding = hasWall && !isActive;
							/* The year keeps its resting tone; only the card's glass answers the click. */
							const yearTone = entry.present ? 'text-brand' : 'text-ink';

							return (
								<Reveal
									as="li"
									key={entry.year}
									delay={index * 110}
									className="relative"
								>
									<div
										className={[
											'flex h-full cursor-pointer gap-4 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none xl:flex-col xl:gap-0',
											receding ? 'opacity-60' : 'opacity-100'
										].join(' ')}
										onClick={() => toggle(index)}
									>
										<div className="relative flex w-3 shrink-0 flex-col items-center justify-center xl:w-auto xl:flex-row xl:items-center">
											{index === 0 ? null : (
												<span
													className="rail-y absolute bottom-[calc(50%+0.625rem)] left-[5.5px] top-0 w-px bg-ink/15 xl:hidden"
													aria-hidden="true"
												/>
											)}
											{index === timeline.length - 1 ? (
												<span
													className="rail-y rail-dots-y absolute bottom-0 left-[3px] top-[calc(50%+0.625rem)] w-1.5 xl:hidden"
													aria-hidden="true"
												/>
											) : (
												<span
													className="rail-y absolute bottom-[-2rem] left-[5.5px] top-[calc(50%+0.625rem)] w-px bg-ink/15 xl:hidden"
													aria-hidden="true"
												/>
											)}

											{index === 0 ? (
												<span
													className="rail absolute left-[calc(-1.25rem-var(--rail-bleed))] right-[calc(50%+0.625rem)] top-[5.5px] hidden h-px bg-ink/15 xl:block"
													aria-hidden="true"
												/>
											) : null}
											{index === timeline.length - 1 ? (
												<span
													className="rail-future rail-dots-x absolute left-[calc(50%+0.625rem)] right-[calc(-1.25rem-var(--rail-bleed))] top-[3px] hidden h-1.5 xl:block"
													aria-hidden="true"
												/>
											) : (
												<span
													className="rail absolute left-[calc(50%+0.625rem)] right-[calc(-50%-0.875rem)] top-[5.5px] hidden h-px bg-ink/15 xl:block"
													aria-hidden="true"
												/>
											)}

											<span
												className={[
													'relative h-3 w-3 rounded-full transition-[filter] duration-500 motion-reduce:transition-none',
													entry.present ? 'pulse-dot bg-brand-bright' : 'bg-brand',
													isActive ? 'node-glow' : ''
												].join(' ')}
												aria-hidden="true"
											/>
										</div>

										<div className="relative flex min-w-0 flex-1 flex-col xl:mt-4">
											{/* The selected card answers with a still, solid dark pane drawn up behind it,
											    so the wallpaper stays out and the text always keeps its footing.
											    Nothing on it follows the pointer. */}
											<span
												aria-hidden="true"
												className={[
													'pointer-events-none absolute inset-0 rounded-glass bg-[rgb(10_15_22)] shadow-[inset_0_1px_0_0_rgb(255_255_255/0.1)] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
													hasWall && isActive ? 'opacity-100' : 'opacity-0'
												].join(' ')}
											/>
											<Glass
												tone={entry.present ? 0.13 : undefined}
												blur={entry.present ? 18 : undefined}
												interactive={false}
												className="relative flex flex-1 flex-col overflow-hidden rounded-glass p-5 sm:p-6"
											>
												{entry.present ? (
													<span
														aria-hidden="true"
														className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_110%_at_0%_0%,rgb(232_161_42/0.13),transparent_58%)]"
													/>
												) : null}
												{/* Every card keeps its year and title visible at all sizes. The body only lives
												    inline on smaller layouts; on the large layout it types out above to
												    keep the cards compact. */}
												<div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-8 xl:flex-1 xl:flex-col xl:items-center xl:justify-center xl:gap-2 xl:text-center">
													<div className="sm:w-44 sm:shrink-0 xl:w-auto">
														<div
															className={[
																'text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold tracking-[-0.02em]',
																yearTone
															].join(' ')}
														>
															{entry.year}
														</div>
														<div className="mt-1 text-[15px] font-medium text-ink">
															{entry.title}
														</div>
													</div>
													<p
														className={[
															'max-w-[38em] xl:sr-only',
															entry.present
																? 'text-[clamp(1.08rem,1.35vw,1.3rem)] leading-[1.72] tracking-[-0.01em] text-ink'
																: 'text-[14px] leading-[1.8] text-ink-soft'
														].join(' ')}
													>
														<TimelineText text={entry.body} />
													</p>
												</div>
											</Glass>
										</div>
									</div>
								</Reveal>
							);
						})}
					</ol>
				</div>
			</div>
		</section>
	);
}