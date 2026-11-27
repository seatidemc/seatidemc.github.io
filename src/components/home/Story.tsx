import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { timeline } from '@/content/home';
import { TimelineBackdrop } from './TimelineBackdrop';

/** How much page scroll each era holds while the section stays pinned, in svh. */
const STEP_SVH = 60;

/**
 * The story section takes over the page scroll: the panel stays pinned for as long as the years
 * need, and progress through that scroll run picks the era on show. The active era's line gains
 * weight, its year turns white, and its screenshots come forward on the right in a bento grid.
 */
export function Story() {
	const [active, setActive] = useState(0);
	const runRef = useRef<HTMLDivElement>(null);
	const count = timeline.length;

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
			setActive(Math.min(count - 1, Math.floor(progress * count)));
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
						<SectionTitle align="center" className="mb-10 xl:mb-14" delay={200}>
							一路走来
						</SectionTitle>
						<div className="grid gap-14 xl:grid-cols-12 xl:items-center xl:gap-10">
							<div className="xl:col-span-6">
								<ul className="flex flex-col">
									{timeline.map((entry, index) => {
										const isActive = active === index;

										return (
											<Reveal as="li" key={entry.year} delay={index * 90}>
												<div
													aria-current={isActive ? 'true' : undefined}
													className={[
														'flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 py-4 text-5xl tracking-[-0.02em] transition-[font-weight,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
														isActive ? 'font-semibold' : 'font-normal'
													].join(' ')}
												>
													<span
														className={[
															'transition-colors duration-500 motion-reduce:transition-none',
															isActive ? 'text-white' : 'text-ink-faint'
														].join(' ')}
													>
														{entry.year}
													</span>
													<span className="text-ink">{entry.title}</span>
												</div>
											</Reveal>
										);
									})}
								</ul>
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