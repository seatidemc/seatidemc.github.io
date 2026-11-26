import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { Glass } from '@/components/ui/Glass';
import { timeline } from '@/content/home';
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

export function Story() {
	const [active, setActive] = useState<number | null>(null);
	/** True while the pointer rests on an entry: the wall comes forward and the rest recedes. */
	const hasWall = active !== null;

	/** Touch pointers fire enter on tap; only a hovering mouse should bring the wall forward. */
	const preview = (index: number, event: PointerEvent<HTMLDivElement>) => {
		if (event.pointerType !== 'touch') setActive(index);
	};

	return (
		<section id="story" className="relative overflow-hidden py-[clamp(4.5rem,9vw,8rem)]">
			<TimelineBackdrop entries={timeline} active={active} />

			<div className="relative mx-auto w-full max-w-[1600px] px-5">
				<div
					className="relative"
					style={railBleed}
					onPointerLeave={() => setActive(null)}
				>
					<ol className="grid gap-y-8 xl:grid-cols-6 xl:gap-x-6 xl:gap-y-0">
						{timeline.map((entry, index) => {
							/* The dot is 6px wide, so every rail segment stops 10px from a dot's centre,
							   leaving a 4px ring of bare background around it. */
							const nextIsWide = timeline[index + 1]?.present;
							const isActive = active === index;
							/* Hovering one card recedes the rest of the timeline, so the card under the
							   pointer keeps the lead while the wallpaper shows through the others. */
							const receding = hasWall && !isActive;
							const yearTone = isActive
								? 'text-brand-bright'
								: entry.present
									? 'text-brand'
									: 'text-ink';

							return (
								<Reveal
									as="li"
									key={entry.year}
									delay={index * 110}
									className={`relative ${entry.present ? 'xl:col-span-2' : ''}`}
								>
									<div
										className={[
											'flex h-full gap-4 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none xl:flex-col xl:gap-0',
											receding ? 'opacity-30' : 'opacity-100'
										].join(' ')}
										onPointerEnter={(event) => preview(index, event)}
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
													className={[
														'rail absolute left-[calc(50%+0.625rem)] top-[5.5px] hidden h-px bg-ink/15 xl:block',
														nextIsWide
															? 'right-[calc(-100%-1.625rem)]'
															: 'right-[calc(-50%-0.875rem)]'
													].join(' ')}
													aria-hidden="true"
												/>
											)}

											<span
												className={[
													'relative h-3 w-3 rounded-full',
													entry.present ? 'pulse-dot bg-brand-bright' : 'bg-brand'
												].join(' ')}
												aria-hidden="true"
											/>
										</div>

										<div className="relative flex min-w-0 flex-1 flex-col xl:mt-4">
											{/* The hovered card's own plane: dark enough to hold the text, but translucent
											    enough that the wallpaper still ghosts through, lit like the page's
											    bento tiles by a cool glow off the top-left corner. */}
											<span
												aria-hidden="true"
												className={[
													'pointer-events-none absolute inset-0 rounded-glass bg-[radial-gradient(135%_120%_at_0%_0%,rgb(96_141_181/0.18),transparent_58%),radial-gradient(90%_90%_at_100%_110%,rgb(38_66_110/0.16),transparent_62%),linear-gradient(160deg,rgb(20_28_38/0.55),rgb(12_17_23/0.58)_55%,rgb(9_13_18/0.62))] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
													hasWall && isActive ? 'opacity-100' : 'opacity-0'
												].join(' ')}
											/>
											<Glass
												tone={entry.present ? 0.13 : undefined}
												blur={entry.present ? 18 : undefined}
												lift={0}
												growth={0}
												className="relative flex flex-1 flex-col overflow-hidden rounded-glass p-5 sm:p-6"
											>
												{entry.present ? (
													<span
														aria-hidden="true"
														className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_110%_at_0%_0%,rgb(232_161_42/0.13),transparent_58%)]"
													/>
												) : null}
												<div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-8 xl:flex-col xl:gap-3">
													<div className="sm:w-44 sm:shrink-0 xl:w-auto">
														<div
															className={[
																'text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold tracking-[-0.02em] transition-colors duration-300',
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
															'max-w-[38em]',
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