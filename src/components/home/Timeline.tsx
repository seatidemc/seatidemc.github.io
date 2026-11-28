import { useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { milestones } from '@/content/home';

const NODE_GLOW =
	'shadow-[0_0_0_5px_rgb(255_255_255/0.07),0_0_10px_2px_rgb(255_255_255/0.65),0_0_28px_9px_rgb(255_255_255/0.32),0_0_60px_18px_rgb(255_255_255/0.14)]';

const YEAR_TONE_LIT = 'text-white drop-shadow-[0_0_18px_rgb(255_255_255/0.45)]';
const YEAR_TONE_DIM = 'text-white/40';

const YEAR_CLASS =
	'font-minecraft-sc inline-block leading-none transition-[color,filter] duration-500';

const CONTENT_MAX = 'md:max-w-[30rem]';

export function Timeline() {
	const [active, setActive] = useState(0);
	const itemsRef = useRef<(HTMLLIElement | null)[]>([]);

	useEffect(() => {
		let raf = 0;

		const update = () => {
			raf = 0;
			const marker = window.innerHeight / 2;
			let next = 0;
			let nearest = Number.POSITIVE_INFINITY;

			itemsRef.current.forEach((item, index) => {
				if (!item) return;
				const rect = item.getBoundingClientRect();
				const distance = Math.abs(rect.top + rect.height / 2 - marker);
				if (distance < nearest) {
					nearest = distance;
					next = index;
				}
			});

			setActive(next);
		};

		const schedule = () => {
			if (raf) return;
			raf = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (raf) cancelAnimationFrame(raf);
		};
	}, []);

	return (
		<section id="story" className="relative py-[clamp(4.5rem,9vw,8rem)]">
			<div className="mx-auto w-full max-w-[1200px] px-5">
				<Reveal className="mb-[clamp(3rem,7vw,5rem)]">
					<SectionTitle align="center">历程</SectionTitle>
				</Reveal>

				<div className="relative">
					<span
						aria-hidden="true"
						className="pointer-events-none absolute left-[13px] top-0 h-full w-px bg-gradient-to-b from-white/0 to-white/15 md:left-1/2"
					/>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute left-[13px] top-full h-[clamp(6rem,14vw,11rem)] w-px bg-gradient-to-b from-white/15 to-white/0 md:left-1/2"
					/>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute left-[13px] top-[calc(100%_+_clamp(6rem,14vw,11rem))] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.09),transparent_70%)] md:left-1/2"
					/>

					<ol className="flex flex-col gap-[clamp(4rem,9vw,7rem)]">
						{milestones.map((milestone, index) => {
							const flipped = index % 2 === 1;
							const lit = active === index;

							return (
								<li
									key={milestone.year}
									ref={(el) => {
										itemsRef.current[index] = el;
									}}
									className="relative grid grid-cols-[28px_minmax(0,1fr)] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] md:gap-x-10"
								>
									<Reveal
										variant={flipped ? 'right' : 'left'}
										className={[
											'hidden md:flex',
											flipped
												? 'md:order-3 md:justify-start'
												: 'md:order-1 md:justify-end'
										].join(' ')}
									>
										<span
											className={[
												YEAR_CLASS,
												'text-[clamp(3rem,5.5vw,4.5rem)]',
												lit ? YEAR_TONE_LIT : YEAR_TONE_DIM,
												flipped ? 'text-left' : 'text-right'
											].join(' ')}
										>
											{milestone.year}
										</span>
									</Reveal>

									<div className="relative z-10 flex items-center justify-center self-start pt-3 md:order-2 md:self-stretch md:pt-0">
										<span
											aria-hidden="true"
											className={[
												'block rounded-full transition-all duration-500',
												lit
													? `size-3.5 bg-white ${NODE_GLOW}`
													: 'size-2.5 bg-white/35'
											].join(' ')}
										/>
									</div>

									<Reveal
										variant={flipped ? 'left' : 'right'}
										delay={90}
										className={[
											'min-w-0',
											flipped ? 'md:order-1 md:text-right' : 'md:order-3'
										].join(' ')}
									>
										<div
											className={[
												'transition-opacity duration-500',
												lit ? 'opacity-100' : 'opacity-70',
												CONTENT_MAX,
												flipped ? 'md:ml-auto' : 'md:mr-auto'
											].join(' ')}
										>
											<span
												className={[
													YEAR_CLASS,
													'text-[2.5rem] md:hidden',
													lit ? YEAR_TONE_LIT : YEAR_TONE_DIM
												].join(' ')}
											>
												{milestone.year}
											</span>
											<h3 className="mt-3 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.35] tracking-[-0.02em] text-ink md:mt-0">
												{milestone.title}
											</h3>
											<p className="mt-3 text-[15px] leading-[1.85] text-ink-soft">
												{milestone.body}
											</p>
											<img
												src={milestone.image}
												alt={milestone.imageAlt}
												loading="lazy"
												decoding="async"
												className="mt-6 aspect-[16/9] w-full rounded-glass border border-white/10 object-cover shadow-[0_30px_70px_-40px_rgb(0_0_0/0.9)]"
											/>
										</div>
									</Reveal>
								</li>
							);
						})}
					</ol>
				</div>
			</div>
		</section>
	);
}