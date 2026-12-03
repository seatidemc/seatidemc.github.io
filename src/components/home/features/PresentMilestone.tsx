import type { RefObject } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { NODE_GLOW } from '@/components/home/milestone';
import { PRESENT, YEAR_CLASS } from './presentation';

type PresentMilestoneProps = {
	presentRowRef: RefObject<HTMLDivElement | null>;
	presentInView: boolean;
	/** True while this row is the milestone nearest the viewport's centre, as its year's tone is. */
	lit: boolean;
	setGhostWide: (el: HTMLSpanElement | null) => void;
	setGhostCompact: (el: HTMLSpanElement | null) => void;
	slotRef: RefObject<HTMLDivElement | null>;
};

/**
 * The present milestone's row, which reveals like the history entries. Its year is painted by the
 * intro heading, which starts on the ghost year's spot; the empty slot below the copy is where the
 * photograph grows out of.
 */
export function PresentMilestone(props: PresentMilestoneProps) {
	const { presentRowRef, presentInView, lit, setGhostWide, setGhostCompact, slotRef } = props;

	return (
		<div className="relative mx-auto w-full max-w-[1200px] px-5">
			<div
				ref={presentRowRef}
				data-timeline-row=""
				className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] md:gap-x-10"
			>
				<div className="hidden md:order-1 md:flex md:justify-end">
					<span
						ref={setGhostWide}
						className={`invisible ${YEAR_CLASS} text-[clamp(3rem,5.5vw,4.5rem)]`}
					>
						{PRESENT.year}
					</span>
				</div>

				<div className="relative z-10 flex items-center justify-center self-start pt-3 md:order-2 md:self-stretch md:pt-0">
					<span
						aria-hidden="true"
						className={[
							'block rounded-full transition-all duration-500',
							lit ? `size-3.5 bg-white ${NODE_GLOW}` : 'size-2.5 bg-white/35'
						].join(' ')}
					/>
				</div>

				<Reveal active={presentInView} variant="right" delay={90} className="min-w-0 md:order-3">
					<div
						className={[
							'transition-opacity duration-500 md:mr-auto md:max-w-[30rem]',
							lit ? 'opacity-100' : 'opacity-70'
						].join(' ')}
					>
						<span
							ref={setGhostCompact}
							className={`invisible md:hidden ${YEAR_CLASS} text-[2.5rem]`}
						>
							{PRESENT.year}
						</span>
						<h3 className="mt-3 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.35] tracking-[-0.02em] text-ink md:mt-0">
							{PRESENT.title}
						</h3>
						<p className="mt-3 text-[15px] leading-[1.85] text-ink-soft">
							{PRESENT.body}
						</p>
						<div ref={slotRef} aria-hidden="true" className="mt-6 aspect-[16/9] w-full" />
					</div>
				</Reveal>
			</div>
		</div>
	);
}